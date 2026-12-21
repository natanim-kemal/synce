export type EnrollInput = {
  name: string;
  platform: string;
  token: string;
  engineDeviceId?: string;
  engineVersion?: string;
};

export type EnrollResult = {
  deviceId: string;
  pairingCode: string;
  expiresAt?: string;
};

export type DeviceInfo = {
  id: string;
  name: string;
  platform: string;
  status: string;
  engineDeviceId?: string | null;
  engineVersion?: string | null;
};

export type DevicePeer = {
  id: string;
  name: string;
  platform: string;
  engineDeviceId: string | null;
  engineVersion?: string | null;
};

export type Folder = {
  id: string;
  name: string;
};

export type SyncState = 'RUNNING' | 'PAUSED';

export class AgentApi {
  private serverUrl: string;

  constructor(serverUrl: string) {
    this.serverUrl = serverUrl.replace(/\/+$/, '');
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const response = await fetch(`${this.serverUrl}${path}`, init);
    const text = await response.text();
    let body: any = null;
    try {
      body = text ? JSON.parse(text) : null;
    } catch {
      body = text;
    }
    if (!response.ok) {
      const message = typeof body?.message === 'string'
        ? body.message
        : Array.isArray(body?.message)
          ? body.message.join(', ')
          : `Request failed with ${response.status}`;
      throw new Error(message);
    }
    return body as T;
  }

  enroll(input: EnrollInput) {
    return this.request<EnrollResult>('/agent/enroll', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(input),
    });
  }

  private authorized(token: string): Record<string, string> {
    return { authorization: `Bearer ${token}` };
  }

  me(token: string) {
    return this.request<DeviceInfo>('/agent/me', { headers: this.authorized(token) });
  }

  updateEngine(token: string, input: { engineDeviceId: string; engineVersion: string }) {
    return this.request<{ id: string; engineDeviceId: string; engineVersion: string }>('/agent/me', {
      method: 'PATCH',
      headers: { ...this.authorized(token), 'content-type': 'application/json' },
      body: JSON.stringify(input),
    });
  }

  devices(token: string) {
    return this.request<DevicePeer[]>('/agent/devices', { headers: this.authorized(token) });
  }

  folders(token: string) {
    return this.request<Folder[]>('/agent/folders', { headers: this.authorized(token) });
  }

  state(token: string) {
    return this.request<{ state: SyncState }>('/agent/state', { headers: this.authorized(token) });
  }
}
