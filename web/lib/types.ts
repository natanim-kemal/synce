export type FileItem = {
  id: string;
  originalName: string;
  size: number;
  hash: string;
  uploadedAt: string;
  lastModified: string;
  version: number;
};

export type Device = {
  id: string;
  name: string;
  platform: string;
  engineDeviceId: string | null;
  engineVersion: string | null;
  status: 'PENDING' | 'APPROVED' | 'REVOKED';
  lastSeenAt: string | null;
  approvedAt: string | null;
  createdAt: string;
};

export type Folder = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
};

export type SyncState = 'RUNNING' | 'PAUSED';
