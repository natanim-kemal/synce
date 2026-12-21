export type SyncthingDevice = {
  deviceID: string;
  name?: string;
  [key: string]: unknown;
};

export type SyncthingFolder = {
  id: string;
  label?: string;
  path?: string;
  devices?: { deviceID: string }[];
  [key: string]: unknown;
};

export type SyncthingConfig = {
  devices: SyncthingDevice[];
  folders: SyncthingFolder[];
};

export class SyncthingClient {
  private url: string;
  private apiKey: string;

  constructor(url: string, apiKey: string) {
    this.url = url.replace(/\/+$/, '');
    this.apiKey = apiKey;
  }

  private jsonHeaders(): Record<string, string> {
    return { 'X-API-Key': this.apiKey, 'content-type': 'application/json' };
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const response = await fetch(`${this.url}${path}`, {
      ...init,
      headers: { 'X-API-Key': this.apiKey, ...(init.headers || {}) },
    });
    if (!response.ok) {
      throw new Error(`Syncthing ${init.method || 'GET'} ${path} failed with ${response.status}`);
    }
    const text = await response.text();
    return (text ? JSON.parse(text) : null) as T;
  }

  async pause() {
    await this.request('/rest/system/pause', { method: 'POST' });
  }

  async resume() {
    await this.request('/rest/system/resume', { method: 'POST' });
  }

  async systemInfo() {
    const [status, version] = await Promise.all([
      this.request<{ myID: string }>('/rest/system/status'),
      this.request<{ version: string }>('/rest/system/version'),
    ]);
    return { engineDeviceId: status.myID, engineVersion: version.version };
  }

  getConfig() {
    return this.request<SyncthingConfig>('/rest/config');
  }

  addDevice(deviceID: string, name: string) {
    return this.request('/rest/config/devices', {
      method: 'POST',
      headers: this.jsonHeaders(),
      body: JSON.stringify({ deviceID, name, addresses: ['dynamic'] }),
    });
  }

  addFolder(folder: SyncthingFolder) {
    return this.request('/rest/config/folders', {
      method: 'POST',
      headers: this.jsonHeaders(),
      body: JSON.stringify(folder),
    });
  }

  updateFolder(folder: SyncthingFolder) {
    return this.request(`/rest/config/folders/${encodeURIComponent(folder.id)}`, {
      method: 'PUT',
      headers: this.jsonHeaders(),
      body: JSON.stringify(folder),
    });
  }
}
