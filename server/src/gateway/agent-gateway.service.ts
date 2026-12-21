import { Injectable, OnApplicationBootstrap, OnApplicationShutdown } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import type { IncomingMessage } from 'node:http';
import type { Duplex } from 'node:stream';
import type { RawData } from 'ws';
import { WebSocket, WebSocketServer } from 'ws';
import type { SyncState } from '@prisma/client';
import { hashToken } from '../devices/devices.service';
import { PrismaService } from '../prisma/prisma.service';

type AgentConnection = {
    socket: WebSocket;
    deviceId: string;
    userId: string;
};

const statusText: Record<number, string> = {
    401: 'Unauthorized',
    403: 'Forbidden',
    500: 'Internal Server Error',
    503: 'Service Unavailable',
};

const folderSelect = {
    id: true,
    name: true,
    createdAt: true,
    updatedAt: true,
} as const;

const peerSelect = {
    id: true,
    name: true,
    platform: true,
    engineDeviceId: true,
    engineVersion: true,
} as const;

@Injectable()
export class AgentGatewayService implements OnApplicationBootstrap, OnApplicationShutdown {
    private wss: WebSocketServer | null = null;
    private connections = new Map<string, AgentConnection>();

    constructor(
        private prisma: PrismaService,
        private adapterHost: HttpAdapterHost,
    ) { }

    onApplicationBootstrap() {
        const server = this.adapterHost.httpAdapter?.getHttpServer();
        if (!server) {
            return;
        }
        this.wss = new WebSocketServer({ noServer: true });
        server.on('upgrade', this.handleUpgrade);
    }

    onApplicationShutdown() {
        const server = this.adapterHost.httpAdapter?.getHttpServer();
        server?.off('upgrade', this.handleUpgrade);
        for (const connection of this.connections.values()) {
            connection.socket.terminate();
        }
        this.connections.clear();
        this.wss?.close();
        this.wss = null;
    }

    private handleUpgrade = (request: IncomingMessage, socket: Duplex, head: Buffer) => {
        const pathname = new URL(request.url || '/', 'http://localhost').pathname;
        if (pathname !== '/agent/ws') {
            socket.destroy();
            return;
        }
        const rawHeader = request.headers.authorization;
        const header = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader;
        const token = (header || '').replace(/^Bearer\s+/i, '');
        if (!token) {
            this.reject(socket, 401);
            return;
        }
        this.upgrade(request, socket, head, token);
    };

    private reject(socket: Duplex, status: number) {
        socket.write(`HTTP/1.1 ${status} ${statusText[status] || 'Error'}\r\nConnection: close\r\n\r\n`);
        socket.destroy();
    }

    private async upgrade(request: IncomingMessage, socket: Duplex, head: Buffer, token: string) {
        try {
            const device = await this.prisma.device.findUnique({ where: { tokenHash: hashToken(token) } });
            if (!device || device.status === 'REVOKED') {
                this.reject(socket, 401);
                return;
            }
            if (device.status !== 'APPROVED' || !device.userId) {
                this.reject(socket, 403);
                return;
            }
            const wss = this.wss;
            if (!wss) {
                this.reject(socket, 503);
                return;
            }
            wss.handleUpgrade(request, socket, head, (ws) => {
                void this.register(ws, device.id, device.userId!);
            });
        } catch {
            this.reject(socket, 500);
        }
    }

    private async register(socket: WebSocket, deviceId: string, userId: string) {
        const existing = this.connections.get(deviceId);
        if (existing && existing.socket !== socket) {
            existing.socket.close();
        }
        const connection: AgentConnection = { socket, deviceId, userId };
        this.connections.set(deviceId, connection);
        socket.on('close', () => {
            if (this.connections.get(deviceId)?.socket === socket) {
                this.connections.delete(deviceId);
            }
        });
        socket.on('error', () => socket.terminate());
        socket.on('message', (data) => this.onMessage(connection, data));
        try {
            await this.prisma.device.update({ where: { id: deviceId }, data: { lastSeenAt: new Date() } });
            await this.sendSnapshot(connection);
        } catch {
            socket.close();
        }
    }

    private onMessage(connection: AgentConnection, data: RawData) {
        let message: { type?: string };
        try {
            message = JSON.parse(data.toString()) as { type?: string };
        } catch {
            return;
        }
        if (message.type === 'ping') {
            this.send(connection, { type: 'pong' });
        }
    }

    private send(connection: AgentConnection, payload: unknown) {
        if (connection.socket.readyState !== WebSocket.OPEN) {
            return;
        }
        try {
            connection.socket.send(JSON.stringify(payload));
        } catch {
            return;
        }
    }

    private async snapshot(userId: string, deviceId: string) {
        const [user, folders, devices] = await Promise.all([
            this.prisma.user.findUnique({
                where: { id: userId },
                select: { syncState: true },
            }),
            this.prisma.folder.findMany({
                where: { userId },
                select: folderSelect,
                orderBy: { name: 'asc' },
            }),
            this.prisma.device.findMany({
                where: {
                    userId,
                    status: 'APPROVED',
                    engineDeviceId: { not: null },
                    id: { not: deviceId },
                },
                select: peerSelect,
                orderBy: { name: 'asc' },
            }),
        ]);
        return { user, folders, devices };
    }

    private async sendSnapshot(connection: AgentConnection) {
        const { user, folders, devices } = await this.snapshot(connection.userId, connection.deviceId);
        if (user) {
            this.send(connection, { type: 'state', state: user.syncState });
        }
        this.send(connection, { type: 'folders', folders });
        this.send(connection, { type: 'devices', devices });
    }

    notifyState(userId: string, state: SyncState) {
        for (const connection of this.connections.values()) {
            if (connection.userId === userId) {
                this.send(connection, { type: 'state', state });
            }
        }
    }

    async notifyFolders(userId: string) {
        try {
            const folders = await this.prisma.folder.findMany({
                where: { userId },
                select: folderSelect,
                orderBy: { name: 'asc' },
            });
            for (const connection of this.connections.values()) {
                if (connection.userId === userId) {
                    this.send(connection, { type: 'folders', folders });
                }
            }
        } catch {
            return;
        }
    }

    async notifyDevices(userId: string) {
        try {
            const devices = await this.prisma.device.findMany({
                where: {
                    userId,
                    status: 'APPROVED',
                    engineDeviceId: { not: null },
                },
                select: peerSelect,
                orderBy: { name: 'asc' },
            });
            for (const connection of this.connections.values()) {
                if (connection.userId === userId) {
                    this.send(connection, {
                        type: 'devices',
                        devices: devices.filter((device) => device.id !== connection.deviceId),
                    });
                }
            }
        } catch {
            return;
        }
    }

    disconnectDevice(deviceId: string) {
        const connection = this.connections.get(deviceId);
        if (!connection) {
            return;
        }
        this.connections.delete(deviceId);
        connection.socket.close(1008, 'Device revoked');
    }
}
