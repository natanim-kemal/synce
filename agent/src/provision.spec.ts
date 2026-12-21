import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { folderPath, provisionSyncthing, sanitizeFolderName } from './provision.ts';
import type { SyncthingConfigStore } from './provision.ts';
import type { SyncthingDevice, SyncthingFolder } from './syncthing.ts';

class FakeSyncthing implements SyncthingConfigStore {
  devices: SyncthingDevice[] = [{ deviceID: 'SELF' }];
  folders: SyncthingFolder[] = [];
  calls: string[] = [];

  async getConfig() {
    return {
      devices: this.devices.map((device) => ({ ...device })),
      folders: this.folders.map((folder) => ({ ...folder })),
    };
  }

  async addDevice(deviceID: string, name: string) {
    this.calls.push(`addDevice:${deviceID}`);
    this.devices.push({ deviceID, name });
  }

  async addFolder(folder: SyncthingFolder) {
    this.calls.push(`addFolder:${folder.id}`);
    this.folders.push(folder);
  }

  async updateFolder(folder: SyncthingFolder) {
    this.calls.push(`updateFolder:${folder.id}`);
    this.folders = this.folders.map((existing) => (existing.id === folder.id ? folder : existing));
  }
}

test('adds peers and folders with a safe local path', async () => {
  const store = new FakeSyncthing();
  const peers = [
    { name: 'Phone', engineDeviceId: 'PEER1' },
    { name: 'NoEngine', engineDeviceId: null },
  ];
  const folders = [{ id: '12345678-abcd', name: 'My Books' }];

  const result = await provisionSyncthing(store, 'SELF', peers, folders, '/data');

  assert.deepEqual(result, { devicesAdded: 1, foldersAdded: 1, foldersUpdated: 0 });
  assert.equal(store.folders[0].id, '12345678-abcd');
  assert.equal(store.folders[0].label, 'My Books');
  assert.equal(store.folders[0].path, join('/data', 'My_Books-12345678'));
  assert.deepEqual(store.folders[0].devices, [{ deviceID: 'SELF' }, { deviceID: 'PEER1' }]);
});

test('does nothing when peers and folders are already provisioned', async () => {
  const store = new FakeSyncthing();
  const peers = [{ name: 'Phone', engineDeviceId: 'PEER1' }];
  const folders = [{ id: 'folder-1', name: 'Books' }];
  await provisionSyncthing(store, 'SELF', peers, folders, '/data');
  store.calls = [];

  const result = await provisionSyncthing(store, 'SELF', peers, folders, '/data');

  assert.deepEqual(result, { devicesAdded: 0, foldersAdded: 0, foldersUpdated: 0 });
  assert.deepEqual(store.calls, []);
});

test('shares new peers into existing folders without changing their path', async () => {
  const store = new FakeSyncthing();
  store.devices.push({ deviceID: 'PEER1', name: 'Phone' });
  store.folders.push({
    id: 'folder-1',
    label: 'Books',
    path: '/custom/path',
    devices: [{ deviceID: 'SELF' }],
  });

  const result = await provisionSyncthing(
    store,
    'SELF',
    [{ name: 'Phone', engineDeviceId: 'PEER1' }],
    [{ id: 'folder-1', name: 'Books' }],
    '/data',
  );

  assert.deepEqual(result, { devicesAdded: 0, foldersAdded: 0, foldersUpdated: 1 });
  assert.deepEqual(store.calls, ['updateFolder:folder-1']);
  assert.equal(store.folders[0].path, '/custom/path');
  assert.deepEqual(store.folders[0].devices, [{ deviceID: 'SELF' }, { deviceID: 'PEER1' }]);
});

test('sanitizes folder names and keeps paths unique by id', () => {
  assert.equal(sanitizeFolderName('..'), 'folder');
  assert.ok(!sanitizeFolderName('../evil/name').includes('/'));
  assert.notEqual(
    folderPath('/data', { id: 'aaaaaaaa-1', name: 'Same' }),
    folderPath('/data', { id: 'bbbbbbbb-1', name: 'Same' }),
  );
});
