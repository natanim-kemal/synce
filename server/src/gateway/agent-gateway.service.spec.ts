import { WebSocket } from 'ws';
import { AgentGatewayService } from './agent-gateway.service';
import { PrismaService } from '../prisma/prisma.service';

function fakeSocket() {
  return {
    readyState: WebSocket.OPEN,
    send: jest.fn(),
    close: jest.fn(),
    terminate: jest.fn(),
    on: jest.fn(),
  } as any;
}

function sent(socket: any): any[] {
  return socket.send.mock.calls.map(([payload]: [string]) => JSON.parse(payload));
}

describe('AgentGatewayService', () => {
  let service: AgentGatewayService;
  let prisma: any;

  beforeEach(() => {
    prisma = {
      device: {
        findUnique: jest.fn(),
        findMany: jest.fn(),
        update: jest.fn().mockResolvedValue({}),
      },
      user: { findUnique: jest.fn() },
      folder: { findMany: jest.fn() },
    };
    const adapterHost = { httpAdapter: { getHttpServer: () => null } };
    service = new AgentGatewayService(prisma as PrismaService, adapterHost as any);
  });

  it('sends the initial snapshot when a device connects', async () => {
    const socket = fakeSocket();
    prisma.user.findUnique.mockResolvedValue({ syncState: 'PAUSED' });
    prisma.folder.findMany.mockResolvedValue([{ id: 'f1', name: 'Books' }]);
    prisma.device.findMany.mockResolvedValue([{ id: 'd2', name: 'Phone', engineDeviceId: 'P2' }]);

    await (service as any).register(socket, 'd1', 'u1');

    expect(prisma.device.update).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'd1' },
      data: expect.objectContaining({ lastSeenAt: expect.any(Date) }),
    }));
    expect(sent(socket)).toEqual([
      { type: 'state', state: 'PAUSED' },
      { type: 'folders', folders: [{ id: 'f1', name: 'Books' }] },
      { type: 'devices', devices: [{ id: 'd2', name: 'Phone', engineDeviceId: 'P2' }] },
    ]);
  });

  it('pushes state changes only to connections of the same user', () => {
    const own = { socket: fakeSocket(), deviceId: 'd1', userId: 'u1' };
    const other = { socket: fakeSocket(), deviceId: 'd2', userId: 'u2' };
    (service as any).connections.set('d1', own);
    (service as any).connections.set('d2', other);

    service.notifyState('u1', 'PAUSED');

    expect(sent(own.socket)).toEqual([{ type: 'state', state: 'PAUSED' }]);
    expect(sent(other.socket)).toEqual([]);
  });

  it('excludes the receiving device from pushed peer lists', async () => {
    const own = { socket: fakeSocket(), deviceId: 'd1', userId: 'u1' };
    (service as any).connections.set('d1', own);
    prisma.device.findMany.mockResolvedValue([
      { id: 'd1', name: 'Desk', engineDeviceId: 'P1' },
      { id: 'd2', name: 'Phone', engineDeviceId: 'P2' },
    ]);

    await service.notifyDevices('u1');

    expect(sent(own.socket)).toEqual([
      { type: 'devices', devices: [{ id: 'd2', name: 'Phone', engineDeviceId: 'P2' }] },
    ]);
  });

  it('pushes folders and closes revoked device sockets', async () => {
    const socket = fakeSocket();
    (service as any).connections.set('d1', { socket, deviceId: 'd1', userId: 'u1' });
    prisma.folder.findMany.mockResolvedValue([{ id: 'f1', name: 'Books' }]);

    await service.notifyFolders('u1');
    service.disconnectDevice('d1');

    expect(sent(socket)).toEqual([{ type: 'folders', folders: [{ id: 'f1', name: 'Books' }] }]);
    expect(socket.close).toHaveBeenCalledWith(1008, 'Device revoked');
    expect((service as any).connections.has('d1')).toBe(false);
  });
});
