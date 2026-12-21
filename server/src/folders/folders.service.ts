import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DevicesService } from '../devices/devices.service';
import { AgentGatewayService } from '../gateway/agent-gateway.service';
import { PrismaService } from '../prisma/prisma.service';

const publicFolderSelect = {
    id: true,
    name: true,
    createdAt: true,
    updatedAt: true,
} as const;

@Injectable()
export class FoldersService {
    constructor(
        private prisma: PrismaService,
        private devices: DevicesService,
        private gateway: AgentGatewayService,
    ) { }

    async create(userId: string, rawName: string) {
        const name = typeof rawName === 'string' ? rawName.trim() : '';
        if (!name || name.length > 64) {
            throw new BadRequestException('name is required and must be at most 64 characters');
        }
        try {
            const folder = await this.prisma.folder.create({
                data: { userId, name },
                select: publicFolderSelect,
            });
            await this.gateway.notifyFolders(userId);
            return folder;
        } catch (error) {
            if ((error as { code?: string })?.code === 'P2002') {
                throw new ConflictException('Folder already exists');
            }
            throw error;
        }
    }

    async list(userId: string) {
        return this.prisma.folder.findMany({
            where: { userId },
            select: publicFolderSelect,
            orderBy: { name: 'asc' },
        });
    }

    async remove(userId: string, folderId: string) {
        const result = await this.prisma.folder.deleteMany({
            where: { id: folderId, userId },
        });
        if (result.count === 0) {
            throw new NotFoundException('Folder not found');
        }
        await this.gateway.notifyFolders(userId);
        return { id: folderId, deleted: true };
    }

    async listForDevice(token: string) {
        const device = await this.devices.authenticateApproved(token);
        return this.list(device.userId);
    }
}
