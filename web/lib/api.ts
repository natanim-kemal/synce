import type { Device, FileItem, Folder, SyncState } from './types';

export const TOKEN_KEY = 'synce_token';
export const EMAIL_KEY = 'synce_email';
export const DEVICE_KEY = 'synce_device_id';

export class ApiError extends Error {}

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function getEmail(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(EMAIL_KEY);
}

export function setSession(token: string, email: string) {
  window.localStorage.setItem(TOKEN_KEY, token);
  window.localStorage.setItem(EMAIL_KEY, email);
}

export function clearSession() {
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(EMAIL_KEY);
}

export function getDeviceId(): string {
  const existing = window.localStorage.getItem(DEVICE_KEY);
  if (existing) return existing;
  const id = 'web-' + crypto.randomUUID();
  window.localStorage.setItem(DEVICE_KEY, id);
  return id;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers = new Headers(init.headers);
  if (token) headers.set('authorization', `Bearer ${token}`);
  if (init.body && !(init.body instanceof FormData)) headers.set('content-type', 'application/json');
  const response = await fetch(`/api${path}`, { ...init, headers });
  const text = await response.text();
  let body: unknown = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }
  if (!response.ok) {
    if (response.status === 401) clearSession();
    const message = (body as { message?: string | string[] })?.message;
    throw new ApiError(Array.isArray(message) ? message.join(', ') : message || `Request failed with ${response.status}`);
  }
  return body as T;
}

export const api = {
  async login(email: string, password: string) {
    return request<{ accessToken: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  async register(email: string, password: string) {
    return request<{ accessToken: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  files() {
    return request<FileItem[]>('/files');
  },

  deleteFile(id: string) {
    return request<{ count: number }>(`/files/${id}`, { method: 'DELETE' });
  },

  async downloadUrl(id: string) {
    const { url } = await request<{ url: string }>(`/api/file-url/${id}`);
    window.open(url, '_blank', 'noopener');
  },

  upload(file: File, onProgress: (percent: number) => void) {
    return new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', '/api/files/upload');
      const token = getToken();
      if (token) xhr.setRequestHeader('authorization', `Bearer ${token}`);
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
      };
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          onProgress(100);
          resolve();
        } else {
          let message = `Upload failed with ${xhr.status}`;
          try {
            const parsed = JSON.parse(xhr.responseText);
            message = Array.isArray(parsed.message) ? parsed.message.join(', ') : parsed.message || message;
          } catch {}
          reject(new ApiError(message));
        }
      };
      xhr.onerror = () => reject(new ApiError('Upload failed'));
      const form = new FormData();
      form.append('file', file);
      form.append('deviceId', getDeviceId());
      xhr.send(form);
    });
  },

  devices() {
    return request<Device[]>('/sync/devices');
  },

  pair(code: string, deviceId?: string) {
    return request<Device>(deviceId ? `/sync/devices/${deviceId}/pair` : '/sync/devices/pair', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
  },

  revoke(deviceId: string) {
    return request<{ id: string; status: string }>(`/sync/devices/${deviceId}`, { method: 'DELETE' });
  },

  folders() {
    return request<Folder[]>('/sync/folders');
  },

  createFolder(name: string) {
    return request<Folder>('/sync/folders', { method: 'POST', body: JSON.stringify({ name }) });
  },

  deleteFolder(id: string) {
    return request<{ id: string; deleted: boolean }>(`/sync/folders/${id}`, { method: 'DELETE' });
  },

  async syncState() {
    const { state } = await request<{ state: SyncState }>('/sync/state');
    return state;
  },

  async setSyncState(action: 'start' | 'pause' | 'resume') {
    const { state } = await request<{ state: SyncState }>(`/sync/${action}`, { method: 'POST' });
    return state;
  },
};
