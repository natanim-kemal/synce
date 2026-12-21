import { Injectable, NotFoundException } from '@nestjs/common';
import { SyncState } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AgentGatewayService } from '../gateway/agent-gateway.service';

@Injectable()
export class SyncService {
    constructor(
        private prisma: PrismaService,
        private gateway: AgentGatewayService,
    ) { }

    async getState(userId: string) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: { syncState: true },
        });
        if (!user) {
            throw new NotFoundException('User not found');
        }
        return { state: user.syncState };
    }

    async setState(userId: string, state: SyncState) {
        const user = await this.prisma.user.update({
            where: { id: userId },
            data: { syncState: state },
            select: { syncState: true },
        });
        this.gateway.notifyState(userId, user.syncState);
        return { state: user.syncState };
    }

    async getChanges(userId: string, since: Date, limit: number = 100, cursor?: string) {
        const cursorObj = cursor ? { id: cursor } : undefined;
        
        const [newFiles, updatedFiles, deletedFiles] = await Promise.all([
            this.prisma.file.findMany({
                where: {
                    userId,
                    uploadedAt: { gt: since },
                    deletedAt: null,
                },
                take: limit,
                cursor: cursorObj,
                skip: cursor ? 1 : 0,
                orderBy: { uploadedAt: 'asc' },
            }),

            this.prisma.file.findMany({
                where: {
                    userId,
                    lastModified: { gt: since },
                    uploadedAt: { lte: since },
                    deletedAt: null,
                },
                take: limit,
                orderBy: { lastModified: 'asc' },
            }),

            this.prisma.file.findMany({
                where: {
                    userId,
                    deletedAt: { gt: since },
                },
                select: { id: true, originalName: true, deletedAt: true },
                take: limit,
                orderBy: { deletedAt: 'asc' },
            }),
        ]);

        const lastFile = newFiles.length > 0 ? newFiles[newFiles.length - 1] : null;

        return {
            serverTimestamp: new Date(),
            nextCursor: lastFile?.id || null,
            changes: {
                new: newFiles,
                updated: updatedFiles,
                deleted: deletedFiles.map(f => ({ id: f.id, name: f.originalName })),
            },
        };
    }
}
