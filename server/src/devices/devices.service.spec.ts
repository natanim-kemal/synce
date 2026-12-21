import { DevicesService } from './devices.service';
import { PrismaService } from '../prisma/prisma.service';

describe('DevicesService', () => {
  let service: DevicesService;
  let prisma: any;
  let gateway: any;

  beforeEach(() => {
    prisma = {
      device: {
        create: jest.fn(),
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        findMany: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
      },
    };
    gateway = { notifyDevices: jest.fn(), disconnectDevice: jest.fn() };
    service = new DevicesService(prisma as PrismaService, gateway);
  });

  it('enrolls a pending device and stores only a hash of the token', async () => {
    prisma.device.findUnique.mockResolvedValue(null);
    prisma.device.create.mockImplementation(({ data }: any) => ({ id: 'd1', ...data }));

    const result = await service.enroll({ name: ' Desk ', platform: 'windows', token: 'x'.repeat(32) });

    expect(result.deviceId).toBe('d1');
    expect(result.pairingCode).toMatch(/^[A-Z2-9]{6}$/);
    const data = prisma.device.create.mock.calls[0][0].data;
    expect(data.name).toBe('Desk');
    expect(data.status).toBeUndefined();
    expect(data.tokenHash).toHaveLength(64);
    expect(data.tokenHash).not.toContain('x'.repeat(32));
  });

  it('rejects a token shorter than 32 characters', async () => {
    await expect(service.enroll({ name: 'Desk', platform: 'windows', token: 'short' }))
      .rejects.toThrow('token must be at least 32 characters');
    expect(prisma.device.create).not.toHaveBeenCalled();
  });

  it('approves a pending device by code and binds it to the user', async () => {
    prisma.device.findUnique.mockResolvedValue({
      id: 'd1', status: 'PENDING', pairingCode: 'ABC234', pairingExpiresAt: new Date(Date.now() + 60_000), userId: null,
    });
    prisma.device.update.mockResolvedValue({ id: 'd1', status: 'APPROVED' });

    await service.approve('u1', null, 'abc-234');

    expect(prisma.device.update).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'd1' },
      data: expect.objectContaining({ userId: 'u1', status: 'APPROVED', pairingCode: null }),
    }));
    expect(gateway.notifyDevices).toHaveBeenCalledWith('u1');
  });

  it('rejects a wrong pairing code', async () => {
    prisma.device.findUnique.mockResolvedValue({
      id: 'd1', status: 'PENDING', pairingCode: 'ABC234', pairingExpiresAt: new Date(Date.now() + 60_000), userId: null,
    });

    await expect(service.approve('u1', null, 'ZZZ999')).rejects.toThrow('Invalid pairing code');
    expect(prisma.device.update).not.toHaveBeenCalled();
  });

  it('refuses a revoked device token', async () => {
    prisma.device.findUnique.mockResolvedValue({ id: 'd1', status: 'REVOKED' });

    await expect(service.authenticate('t'.repeat(32))).rejects.toThrow('Unknown device');
  });

  it('rejects an unapproved device token', async () => {
    prisma.device.findUnique.mockResolvedValue({ id: 'd1', status: 'PENDING', userId: null });

    await expect(service.authenticateApproved('t'.repeat(32))).rejects.toThrow('Device is not approved yet');
  });

  it('returns the approved device owner', async () => {
    prisma.device.findUnique.mockResolvedValue({ id: 'd1', status: 'APPROVED', userId: 'u1' });

    await expect(service.authenticateApproved('t'.repeat(32))).resolves.toMatchObject({ id: 'd1', userId: 'u1' });
  });

  it('lists other approved devices with an engine id as peers', async () => {
    prisma.device.findUnique.mockResolvedValue({ id: 'd1', status: 'APPROVED', userId: 'u1' });
    prisma.device.findMany.mockResolvedValue([{ id: 'd2', name: 'Phone', engineDeviceId: 'P1' }]);

    await expect(service.listPeers('t'.repeat(32))).resolves.toEqual([{ id: 'd2', name: 'Phone', engineDeviceId: 'P1' }]);
    expect(prisma.device.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({
        userId: 'u1',
        status: 'APPROVED',
        engineDeviceId: { not: null },
        id: { not: 'd1' },
      }),
    }));
  });

  it('refuses peer listing for an unapproved device', async () => {
    prisma.device.findUnique.mockResolvedValue({ id: 'd1', status: 'PENDING', userId: null });

    await expect(service.listPeers('t'.repeat(32))).rejects.toThrow('Device is not approved yet');
    expect(prisma.device.findMany).not.toHaveBeenCalled();
  });

  it('updates engine device info', async () => {
    prisma.device.findUnique.mockResolvedValue({ id: 'd1', status: 'APPROVED', userId: 'u1' });
    prisma.device.update.mockResolvedValue({ id: 'd1', engineDeviceId: 'P1', engineVersion: 'v2' });

    await expect(service.updateEngine('t'.repeat(32), { engineDeviceId: ' P1 ', engineVersion: ' v2 ' }))
      .resolves.toEqual({ id: 'd1', engineDeviceId: 'P1', engineVersion: 'v2' });
    expect(prisma.device.update).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'd1' },
      data: { engineDeviceId: 'P1', engineVersion: 'v2' },
    }));
  });

  it('rejects empty engine info updates', async () => {
    prisma.device.findUnique.mockResolvedValue({ id: 'd1', status: 'APPROVED', userId: 'u1' });

    await expect(service.updateEngine('t'.repeat(32), {})).rejects.toThrow('engineDeviceId or engineVersion is required');
    await expect(service.updateEngine('t'.repeat(32), { engineDeviceId: '  ' }))
      .rejects.toThrow('engineDeviceId must be 1-128 characters');
    expect(prisma.device.update).not.toHaveBeenCalled();
  });
});
