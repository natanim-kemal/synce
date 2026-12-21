export class SyncthingClient {
  private url: string;
  private apiKey: string;

  constructor(url: string, apiKey: string) {
    this.url = url.replace(/\/+$/, '');
    this.apiKey = apiKey;
  }

  async pause() {
    await this.call('pause');
  }

  async resume() {
    await this.call('resume');
  }

  private async call(action: 'pause' | 'resume') {
    const response = await fetch(`${this.url}/rest/system/${action}`, {
      method: 'POST',
      headers: { 'X-API-Key': this.apiKey },
    });
    if (!response.ok) {
      throw new Error(`Syncthing ${action} failed with ${response.status}`);
    }
  }
}
