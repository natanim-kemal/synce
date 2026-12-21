import { join } from 'node:path';
import type { SyncthingConfig, SyncthingFolder } from './syncthing.ts';

export type Peer = {
  name: string;
  engineDeviceId: string | null;
};

export type FolderInfo = {
  id: string;
  name: string;
};

export interface SyncthingConfigStore {
  getConfig(): Promise<SyncthingConfig>;
  addDevice(deviceID: string, name: string): Promise<unknown>;
  addFolder(folder: SyncthingFolder): Promise<unknown>;
  updateFolder(folder: SyncthingFolder): Promise<unknown>;
}

export function sanitizeFolderName(name: string) {
  return name.replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^\.+|[.]+$/g, '') || 'folder';
}

export function folderPath(baseDir: string, folder: FolderInfo) {
  return join(baseDir, `${sanitizeFolderName(folder.name)}-${folder.id.slice(0, 8)}`);
}

export async function provisionSyncthing(
  store: SyncthingConfigStore,
  selfId: string,
  peers: Peer[],
  folders: FolderInfo[],
  baseDir: string,
) {
  const config = await store.getConfig();
  const knownDevices = new Set((config.devices || []).map((device) => device.deviceID).filter(Boolean));
  let devicesAdded = 0;

  const shareIds = [selfId];
  for (const peer of peers) {
    const id = peer.engineDeviceId?.trim();
    if (!id || id === selfId) {
      continue;
    }
    if (!shareIds.includes(id)) {
      shareIds.push(id);
    }
    if (!knownDevices.has(id)) {
      await store.addDevice(id, peer.name || 'Synce device');
      knownDevices.add(id);
      devicesAdded++;
    }
  }

  const existingFolders = new Map((config.folders || []).map((folder) => [folder.id, folder]));
  let foldersAdded = 0;
  let foldersUpdated = 0;

  for (const folder of folders) {
    const existing = existingFolders.get(folder.id);
    if (!existing) {
      await store.addFolder({
        id: folder.id,
        label: folder.name,
        path: folderPath(baseDir, folder),
        type: 'sendreceive',
        devices: shareIds.map((deviceID) => ({ deviceID })),
      });
      foldersAdded++;
      continue;
    }
    const existingDevices = existing.devices || [];
    const have = new Set(existingDevices.map((device) => device.deviceID));
    const missing = shareIds.filter((id) => !have.has(id));
    if (missing.length > 0) {
      await store.updateFolder({
        ...existing,
        devices: [...existingDevices, ...missing.map((deviceID) => ({ deviceID }))],
      });
      foldersUpdated++;
    }
  }

  return { devicesAdded, foldersAdded, foldersUpdated };
}
