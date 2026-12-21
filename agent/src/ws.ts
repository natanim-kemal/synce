import WebSocket from 'ws';
import type { DevicePeer, Folder, SyncState } from './api.ts';

export type AgentHandlers = {
  onOpen(): void;
  onState(state: SyncState): void;
  onFolders(folders: Folder[]): void;
  onDevices(devices: DevicePeer[]): void;
};

export class AgentSocket {
  private serverUrl: string;
  private token: string;
  private handlers: AgentHandlers;
  private ws: WebSocket | null = null;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private reconnectDelay = 1000;
  private stopped = false;

  constructor(serverUrl: string, token: string, handlers: AgentHandlers) {
    this.serverUrl = serverUrl;
    this.token = token;
    this.handlers = handlers;
  }

  start() {
    this.stopped = false;
    this.open();
  }

  stop() {
    this.stopped = true;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.ws?.close();
    this.ws = null;
  }

  private url() {
    const base = this.serverUrl.replace(/^http/i, 'ws').replace(/\/+$/, '');
    return `${base}/agent/ws`;
  }

  private open() {
    const ws = new WebSocket(this.url(), {
      headers: { authorization: `Bearer ${this.token}` },
    });
    this.ws = ws;
    ws.on('open', () => {
      this.reconnectDelay = 1000;
      this.handlers.onOpen();
    });
    ws.on('message', (data) => {
      try {
        const message = JSON.parse(data.toString()) as { type?: string; [key: string]: unknown };
        if (message.type === 'state') {
          this.handlers.onState(message.state as SyncState);
        } else if (message.type === 'folders') {
          this.handlers.onFolders(message.folders as Folder[]);
        } else if (message.type === 'devices') {
          this.handlers.onDevices(message.devices as DevicePeer[]);
        }
      } catch (error) {
        console.error(`Invalid agent message: ${error instanceof Error ? error.message : error}`);
      }
    });
    ws.on('close', () => {
      if (this.ws !== ws) {
        return;
      }
      this.ws = null;
      this.scheduleReconnect();
    });
    ws.on('error', (error) => {
      console.error(`Agent socket error: ${error.message}`);
    });
  }

  private scheduleReconnect() {
    if (this.stopped || this.reconnectTimer) {
      return;
    }
    const delay = this.reconnectDelay;
    this.reconnectDelay = Math.min(delay * 2, 30000);
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.open();
    }, delay);
  }
}
