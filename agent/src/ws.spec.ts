import test from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { WebSocketServer } from 'ws';
import { AgentSocket } from './ws.ts';

test('receives snapshots over a websocket with a bearer token', async () => {
  const wss = new WebSocketServer({ port: 0 });
  await new Promise<void>((resolve) => wss.once('listening', () => resolve()));
  const port = (wss.address() as AddressInfo).port;
  let authHeader = '';
  wss.on('connection', (ws, request) => {
    authHeader = String(request.headers.authorization || '');
    ws.send(JSON.stringify({ type: 'state', state: 'PAUSED' }));
    ws.send(JSON.stringify({ type: 'folders', folders: [{ id: 'f1', name: 'Books' }] }));
    ws.send(JSON.stringify({ type: 'devices', devices: [] }));
  });

  const received: unknown[] = [];
  let socket: AgentSocket | null = null;
  try {
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('timed out waiting for messages')), 5000);
      const done = () => {
        if (received.length === 3) {
          clearTimeout(timer);
          resolve();
        }
      };
      socket = new AgentSocket('http://127.0.0.1:' + port, 't'.repeat(32), {
        onOpen: () => undefined,
        onState: (state) => {
          received.push({ type: 'state', state });
          done();
        },
        onFolders: (folders) => {
          received.push({ type: 'folders', folders });
          done();
        },
        onDevices: (devices) => {
          received.push({ type: 'devices', devices });
          done();
        },
      });
      socket.start();
    });
  } finally {
    socket?.stop();
    await new Promise<void>((resolve) => wss.close(() => resolve()));
  }

  assert.equal(authHeader, `Bearer ${'t'.repeat(32)}`);
  assert.deepEqual(received, [
    { type: 'state', state: 'PAUSED' },
    { type: 'folders', folders: [{ id: 'f1', name: 'Books' }] },
    { type: 'devices', devices: [] },
  ]);
});
