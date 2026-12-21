import { randomBytes } from 'node:crypto';
import { hostname } from 'node:os';
import { parseArgs } from 'node:util';
import { AgentApi } from './api.ts';
import type { DevicePeer, Folder, SyncState } from './api.ts';
import { applySyncState } from './agent.ts';
import { defaultBaseDir, defaultConfigPath, loadConfig, saveConfig } from './config.ts';
import type { AgentConfig } from './config.ts';
import { provisionSyncthing } from './provision.ts';
import { SyncthingClient } from './syncthing.ts';
import { AgentSocket } from './ws.ts';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function parse(argv: string[]) {
  return parseArgs({
    args: argv,
    options: {
      server: { type: 'string' },
      name: { type: 'string' },
      platform: { type: 'string' },
      config: { type: 'string' },
      'data-dir': { type: 'string' },
      'syncthing-url': { type: 'string' },
      'syncthing-api-key': { type: 'string' },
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
  const syncthingUrl = values['syncthing-url'] || existing?.syncthingUrl;
  const syncthingApiKey = values['syncthing-api-key'] || existing?.syncthingApiKey;
  let engineDeviceId: string | undefined;
  let engineVersion: string | undefined;
  if (syncthingUrl && syncthingApiKey) {
    try {
      const info = await new SyncthingClient(syncthingUrl, syncthingApiKey).systemInfo();
      engineDeviceId = info.engineDeviceId;
      engineVersion = info.engineVersion;
    } catch (error) {
      console.warn(`Syncthing not reachable during enroll: ${error instanceof Error ? error.message : error}`);
    }
  }

  const token = randomBytes(24).toString('hex');
  const api = new AgentApi(serverUrl);
  const result = await api.enroll({ name, platform, token, engineDeviceId, engineVersion });

  const dataDir = values['data-dir'] || existing?.baseDir;
  const config: AgentConfig = { serverUrl, token, deviceId: result.deviceId, name, platform };
  if (dataDir) {
    config.baseDir = dataDir;
  }
  if (syncthingUrl) {
    config.syncthingUrl = syncthingUrl;
  }
  if (syncthingApiKey) {
    config.syncthingApiKey = syncthingApiKey;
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
  const baseDir = values['data-dir'] || config.baseDir || defaultBaseDir();
  const api = new AgentApi(config.serverUrl);
  const engine = config.syncthingUrl && config.syncthingApiKey
    ? new SyncthingClient(config.syncthingUrl, config.syncthingApiKey)
    : null;

  let folders: Folder[] = [];
  let peers: DevicePeer[] = [];
  let desiredState: SyncState | null = null;
  let lastState: SyncState | null = null;
  let lastFolders = '';
  let chain: Promise<void> = Promise.resolve();
  let retryTimer: NodeJS.Timeout | null = null;

  function scheduleRetry() {
    if (retryTimer) {
      return;
    }
    retryTimer = setTimeout(() => {
      retryTimer = null;
      enqueue();
    }, 10000);
  }

  async function provisionNow() {
    if (!engine) {
      const signature = folders.map((folder) => `${folder.id}:${folder.name}`).join(',');
      if (signature !== lastFolders) {
        lastFolders = signature;
        console.log(`Folders: ${folders.map((folder) => folder.name).join(', ') || 'none'}`);
      }
      return;
    }
    const info = await engine.systemInfo();
    const me = await api.me(config.token);
    if (me.engineDeviceId !== info.engineDeviceId || me.engineVersion !== info.engineVersion) {
      await api.updateEngine(config.token, info);
    }
    const result = await provisionSyncthing(engine, info.engineDeviceId, peers, folders, baseDir);
    if (result.devicesAdded || result.foldersAdded || result.foldersUpdated) {
      console.log(`Provisioned Syncthing: ${result.devicesAdded} devices, ${result.foldersAdded} new folders, ${result.foldersUpdated} updated folders`);
    }
    if (desiredState) {
      lastState = await applySyncState(engine, desiredState, lastState);
    }
  }

  function enqueue() {
    chain = chain.then(provisionNow).catch((error) => {
      console.error(error instanceof Error ? error.message : error);
      scheduleRetry();
    });
  }

  const socket = new AgentSocket(config.serverUrl, config.token, {
    onOpen: () => enqueue(),
    onState: (state) => {
      desiredState = state;
      enqueue();
    },
    onFolders: (next) => {
      folders = next;
      enqueue();
    },
    onDevices: (next) => {
      peers = next;
      enqueue();
    },
  });
  socket.start();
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
