import { BadRequestException, ForbiddenException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { createHash, randomBytes, timingSafeEqual } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { AgentGatewayService } from '../gateway/agent-gateway.service';

export const DEVICE_PLATFORMS = ['windows', 'android', 'macos', 'linux'] as const;

const PAIRING_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const PAIRING_TTL_MS = 10 * 60 * 1000;
const MIN_TOKEN_LENGTH = 32;

const publicDeviceSelect = {
    id: true,
    name: true,
    platform: true,
    engineDeviceId: true,
    engineVersion: true,
    status: true,
    lastSeenAt: true,
    approvedAt: true,
    createdAt: true,
} as const;

export interface EnrollInput {
    name?: string;
    platform?: string;
    token?: string;
    engineDeviceId?: string;
    engineVersion?: string;
}

export function hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
}

function safeEqual(left: string, right: string): boolean {
    const a = Buffer.from(left);
    const b = Buffer.from(right);
    return a.length === b.length && timingSafeEqual(a, b);
}

function newPairingCode(): string {
    return Array.from(randomBytes(6), (byte) => PAIRING_ALPHABET[byte % PAIRING_ALPHABET.length]).join('');
}

function normalizeCode(code: string): string {
    return (code || '').trim().toUpperCase().replace(/[\s-]/g, '');
}

@Injectable()
export class DevicesService {
    constructor(
        private prisma: PrismaService,
        private gateway: AgentGatewayService,
    ) { }

    async enroll(input: EnrollInput) {
        const name = typeof input.name === 'string' ? input.name.trim() : '';
        if (!name || name.length > 64) {
            throw new BadRequestException('name is required and must be at most 64 characters');
        }
        const platform = input.platform || '';
        if (!(DEVICE_PLATFORMS as readonly string[]).includes(platform)) {
            throw new BadRequestException(`platform must be one of ${DEVICE_PLATFORMS.join(', ')}`);
        }
        const token = typeof input.token === 'string' ? input.token : '';
        if (token.length < MIN_TOKEN_LENGTH) {
            throw new BadRequestException(`token must be at least ${MIN_TOKEN_LENGTH} characters`);
        }

        const tokenHash = hashToken(token);
        const existing = await this.prisma.device.findUnique({ where: { tokenHash } });
        if (existing) {
            if (existing.status === 'REVOKED') {
                throw new UnauthorizedException('This device was revoked');
            }
            if (existing.status === 'APPROVED') {
                return { deviceId: existing.id, status: existing.status, pairingCode: null, expiresAt: null };
            }
            const expired = !existing.pairingExpiresAt || existing.pairingExpiresAt.getTime() < Date.now();
            if (expired) {
                const refreshed = await this.prisma.device.update({
                    where: { id: existing.id },
                    data: { pairingCode: newPairingCode(), pairingExpiresAt: new Date(Date.now() + PAIRING_TTL_MS) },
                });
                return { deviceId: refreshed.id, status: refreshed.status, pairingCode: refreshed.pairingCode, expiresAt: refreshed.pairingExpiresAt };
            }
            return { deviceId: existing.id, status: existing.status, pairingCode: existing.pairingCode, expiresAt: existing.pairingExpiresAt };
        }

        const expiresAt = new Date(Date.now() + PAIRING_TTL_MS);
        let lastError: unknown;
        for (let attempt = 0; attempt < 3; attempt++) {
            try {
                const device = await this.prisma.device.create({
                    data: {
                        name,
                        platform,
                        engineDeviceId: input.engineDeviceId ? input.engineDeviceId.slice(0, 128) : null,
                        engineVersion: input.engineVersion ? input.engineVersion.slice(0, 64) : null,
                        tokenHash,
                        pairingCode: newPairingCode(),
                        pairingExpiresAt: expiresAt,
                    },
                });
                return { deviceId: device.id, status: device.status, pairingCode: device.pairingCode, expiresAt };
            } catch (error) {
                if ((error as { code?: string })?.code !== 'P2002' || attempt === 2) {
                    throw error;
                }
                lastError = error;
            }
        }
        throw lastError;
    }

    async authenticate(token: string) {
        const device = await this.prisma.device.findUnique({ where: { tokenHash: hashToken(token) } });
        if (!device || device.status === 'REVOKED') {
            throw new UnauthorizedException('Unknown device');
        }
        return device;
    }

    async authenticateApproved(token: string) {
        const device = await this.authenticate(token);
        if (device.status !== 'APPROVED' || !device.userId) {
            throw new ForbiddenException('Device is not approved yet');
        }
        return device as typeof device & { userId: string };
    }

    async me(token: string) {
        const device = await this.authenticate(token);
        const seenAt = new Date();
        await this.prisma.device.update({ where: { id: device.id }, data: { lastSeenAt: seenAt } });
        return {
            id: device.id,
            name: device.name,
            platform: device.platform,
            status: device.status,
            userId: device.userId,
            engineDeviceId: device.engineDeviceId,
            engineVersion: device.engineVersion,
            lastSeenAt: seenAt,
        };
    }

    async updateEngine(token: string, input: { engineDeviceId?: string; engineVersion?: string }) {
        const device = await this.authenticate(token);
        const data: { engineDeviceId?: string; engineVersion?: string } = {};
        if (input.engineDeviceId !== undefined) {
            const id = typeof input.engineDeviceId === 'string' ? input.engineDeviceId.trim() : '';
            if (!id || id.length > 128) {
                throw new BadRequestException('engineDeviceId must be 1-128 characters');
            }
            data.engineDeviceId = id;
        }
        if (input.engineVersion !== undefined) {
            const version = typeof input.engineVersion === 'string' ? input.engineVersion.trim() : '';
            if (!version || version.length > 64) {
                throw new BadRequestException('engineVersion must be 1-64 characters');
            }
            data.engineVersion = version;
        }
        if (Object.keys(data).length === 0) {
            throw new BadRequestException('engineDeviceId or engineVersion is required');
        }
        const updated = await this.prisma.device.update({
            where: { id: device.id },
            data,
            select: { id: true, engineDeviceId: true, engineVersion: true },
        });
        if (device.userId) {
            await this.gateway.notifyDevices(device.userId);
        }
        return updated;
    }

    async listPeers(token: string) {
        const device = await this.authenticateApproved(token);
        return this.prisma.device.findMany({
            where: {
                userId: device.userId,
                status: 'APPROVED',
                engineDeviceId: { not: null },
                id: { not: device.id },
            },
            select: { id: true, name: true, platform: true, engineDeviceId: true, engineVersion: true },
            orderBy: { name: 'asc' },
        });
    }

    async list(userId: string) {
        return this.prisma.device.findMany({
            where: { userId, status: { not: 'REVOKED' } },
            select: publicDeviceSelect,
            orderBy: { createdAt: 'desc' },
        });
    }

    async get(userId: string, deviceId: string) {
        const device = await this.prisma.device.findFirst({
            where: { id: deviceId, userId, status: { not: 'REVOKED' } },
            select: publicDeviceSelect,
        });
        if (!device) {
            throw new NotFoundException('Device not found');
        }
        return device;
    }

    async approve(userId: string, deviceId: string | null, rawCode: string) {
        const code = normalizeCode(rawCode);
        if (!code) {
            throw new BadRequestException('code is required');
        }

        const device = deviceId
            ? await this.prisma.device.findUnique({ where: { id: deviceId } })
            : await this.prisma.device.findUnique({ where: { pairingCode: code } });

        if (!device || device.status !== 'PENDING' || !device.pairingCode || !safeEqual(device.pairingCode, code)) {
            throw new BadRequestException('Invalid pairing code');
        }
        if (device.pairingExpiresAt && device.pairingExpiresAt.getTime() < Date.now()) {
            throw new BadRequestException('Pairing code expired');
        }
        if (device.userId && device.userId !== userId) {
            throw new BadRequestException('Invalid pairing code');
        }

        const approved = await this.prisma.device.update({
            where: { id: device.id },
            data: {
                userId,
                status: 'APPROVED',
                approvedAt: new Date(),
                pairingCode: null,
                pairingExpiresAt: null,
            },
            select: publicDeviceSelect,
        });
        await this.gateway.notifyDevices(userId);
        return approved;
    }

    async revoke(userId: string, deviceId: string) {
        const result = await this.prisma.device.updateMany({
            where: { id: deviceId, userId, status: { not: 'REVOKED' } },
            data: { status: 'REVOKED', tokenHash: null, pairingCode: null, pairingExpiresAt: null },
        });
        if (result.count === 0) {
            throw new NotFoundException('Device not found');
        }
        this.gateway.disconnectDevice(deviceId);
        await this.gateway.notifyDevices(userId);
        return { id: deviceId, status: 'REVOKED' };
    }
}
