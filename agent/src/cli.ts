import { randomBytes } from 'node:crypto';
import { hostname } from 'node:os';
import { parseArgs } from 'node:util';
import { AgentApi } from './api.ts';
import type { SyncState } from './api.ts';
import { applySyncState } from './agent.ts';
import { defaultConfigPath, loadConfig, saveConfig } from './config.ts';
import type { AgentConfig } from './config.ts';
import { SyncthingClient } from './syncthing.ts';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function parse(argv: string[]) {
  return parseArgs({
    args: argv,
    options: {
      server: { type: 'string' },
      name: { type: 'string' },
      platform: { type: 'string' },
      config: { type: 'string' },
      'syncthing-url': { type: 'string' },
      'syncthing-api-key': { type: 'string' },
      interval: { type: 'string' },
    },
  }).values;
}

async function enroll(argv: string[]) {
  const values = parse(argv);
  const configPath = values.config || defaultConfigPath();
  let existing: AgentConfig | null = null;
  try {
    existing = await loadConfig(configPath);
  } catch {
    existing = null;
  }

  const serverUrl = values.server || existing?.serverUrl;
  if (!serverUrl) {
    throw new Error('--server is required');
  }
  const name = values.name || hostname();
  const platform = values.platform || process.platform;
  const token = randomBytes(24).toString('hex');
  const api = new AgentApi(serverUrl);
  const result = await api.enroll({ name, platform, token });

  const config: AgentConfig = { serverUrl, token, deviceId: result.deviceId, name, platform };
  if (values['syncthing-url']) {
    config.syncthingUrl = values['syncthing-url'];
  }
  if (values['syncthing-api-key']) {
    config.syncthingApiKey = values['syncthing-api-key'];
  }
  await saveConfig(config, configPath);

  console.log(`Pairing code: ${result.pairingCode}`);
  console.log(`Approve device ${result.deviceId} in the Synce app. Waiting for approval...`);

  for (;;) {
    const me = await api.me(token);
    if (me.status === 'APPROVED') {
      console.log(`Device approved: ${me.name}`);
      return;
    }
    await sleep(5000);
  }
}

async function run(argv: string[]) {
  const values = parse(argv);
  const configPath = values.config || defaultConfigPath();
  const config = await loadConfig(configPath);
  const api = new AgentApi(config.serverUrl);
  const engine = config.syncthingUrl && config.syncthingApiKey
    ? new SyncthingClient(config.syncthingUrl, config.syncthingApiKey)
    : null;
  const interval = Number(values.interval || process.env.SYNCE_AGENT_INTERVAL || 10000);
  let lastState: SyncState | null = null;
  let lastFolders = '';

  for (;;) {
    try {
      const me = await api.me(config.token);
      if (me.status !== 'APPROVED') {
        throw new Error(`Device is ${me.status}`);
      }
      const { state } = await api.state(config.token);
      lastState = await applySyncState(engine, state, lastState);
      const folders = await api.folders(config.token);
      const signature = folders.map((folder) => `${folder.id}:${folder.name}`).join(',');
      if (signature !== lastFolders) {
        lastFolders = signature;
        console.log(`Folders: ${folders.map((folder) => folder.name).join(', ') || 'none'}`);
      }
    } catch (error) {
      console.error(error instanceof Error ? error.message : error);
    }
    await sleep(interval);
  }
}

async function status(argv: string[]) {
  const values = parse(argv);
  const configPath = values.config || defaultConfigPath();
  const config = await loadConfig(configPath);
  const api = new AgentApi(config.serverUrl);
  console.log(JSON.stringify(await api.me(config.token), null, 2));
}

async function main() {
  const command = process.argv[2] || 'run';
  const rest = process.argv.slice(3);
  if (command === 'enroll') {
    await enroll(rest);
  } else if (command === 'run') {
    await run(rest);
  } else if (command === 'status') {
    await status(rest);
  } else {
    throw new Error(`Unknown command: ${command}`);
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
