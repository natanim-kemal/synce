import { NotFoundException } from '@nestjs/common';
import { SyncState } from '@prisma/client';
import { SyncService } from './sync.service';
import { PrismaService } from '../prisma/prisma.service';

describe('SyncService', () => {
  let service: SyncService;
  let prisma: any;
  let gateway: any;

  beforeEach(() => {
    prisma = {
      user: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
    };
    gateway = { notifyState: jest.fn() };
    service = new SyncService(prisma as PrismaService, gateway);
  });

  it('is defined', () => {
    expect(service).toBeDefined();
  });

  it('reads the stored sync state for a user', async () => {
    prisma.user.findUnique.mockResolvedValue({ syncState: 'PAUSED' });

    await expect(service.getState('u1')).resolves.toEqual({ state: 'PAUSED' });
    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { id: 'u1' },
      select: { syncState: true },
    });
  });

  it('throws when the user does not exist', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(service.getState('missing')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('updates the sync state for a user', async () => {
    prisma.user.update.mockResolvedValue({ syncState: 'PAUSED' });

    await expect(service.setState('u1', SyncState.PAUSED)).resolves.toEqual({ state: 'PAUSED' });
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'u1' },
      data: { syncState: SyncState.PAUSED },
      select: { syncState: true },
    });
    expect(gateway.notifyState).toHaveBeenCalledWith('u1', SyncState.PAUSED);
  });
});
