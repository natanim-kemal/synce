import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { FoldersService } from './folders.service';
import { PrismaService } from '../prisma/prisma.service';
import { DevicesService } from '../devices/devices.service';

describe('FoldersService', () => {
    let service: FoldersService;
    let prisma: any;
    let devices: any;
    let gateway: any;

    beforeEach(() => {
        prisma = {
            folder: {
                create: jest.fn(),
                findMany: jest.fn(),
                deleteMany: jest.fn(),
            },
        };
        devices = { authenticateApproved: jest.fn() };
        gateway = { notifyFolders: jest.fn() };
        service = new FoldersService(prisma as PrismaService, devices as DevicesService, gateway);
    });

    it('creates a folder with a trimmed name', async () => {
        prisma.folder.create.mockResolvedValue({ id: 'f1', name: 'Books' });

        const result = await service.create('u1', '  Books  ');

        expect(result).toEqual({ id: 'f1', name: 'Books' });
        expect(prisma.folder.create).toHaveBeenCalledWith(expect.objectContaining({
            data: { userId: 'u1', name: 'Books' },
        }));
        expect(gateway.notifyFolders).toHaveBeenCalledWith('u1');
    });

    it('rejects an empty or oversized name', async () => {
        await expect(service.create('u1', '   ')).rejects.toBeInstanceOf(BadRequestException);
        await expect(service.create('u1', 'x'.repeat(65))).rejects.toBeInstanceOf(BadRequestException);
        expect(prisma.folder.create).not.toHaveBeenCalled();
    });

    it('maps a duplicate folder name to a conflict', async () => {
        prisma.folder.create.mockRejectedValue({ code: 'P2002' });

        await expect(service.create('u1', 'Books')).rejects.toBeInstanceOf(ConflictException);
    });

    it('removes a folder the user owns', async () => {
        prisma.folder.deleteMany.mockResolvedValue({ count: 1 });

        await expect(service.remove('u1', 'f1')).resolves.toEqual({ id: 'f1', deleted: true });
        expect(prisma.folder.deleteMany).toHaveBeenCalledWith({ where: { id: 'f1', userId: 'u1' } });
        expect(gateway.notifyFolders).toHaveBeenCalledWith('u1');
    });

    it('returns not found when the folder is not owned by the user', async () => {
        prisma.folder.deleteMany.mockResolvedValue({ count: 0 });

        await expect(service.remove('u1', 'missing')).rejects.toBeInstanceOf(NotFoundException);
    });

    it('lists folders for the approved device owner', async () => {
        devices.authenticateApproved.mockResolvedValue({ id: 'd1', userId: 'u1' });
        prisma.folder.findMany.mockResolvedValue([{ id: 'f1', name: 'Books' }]);

        const result = await service.listForDevice('t'.repeat(32));

        expect(devices.authenticateApproved).toHaveBeenCalledWith('t'.repeat(32));
        expect(prisma.folder.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { userId: 'u1' } }));
        expect(result).toEqual([{ id: 'f1', name: 'Books' }]);
    });
});
