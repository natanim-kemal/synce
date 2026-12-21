import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';

export type AgentConfig = {
  serverUrl: string;
  token: string;
  deviceId?: string;
  name?: string;
  platform?: string;
  baseDir?: string;
  syncthingUrl?: string;
  syncthingApiKey?: string;
};

export function defaultConfigPath() {
  return process.env.SYNCE_AGENT_CONFIG || join(homedir(), '.synce-agent', 'config.json');
}

export function defaultBaseDir() {
  return join(homedir(), 'Synce');
}

export async function loadConfig(path = defaultConfigPath()): Promise<AgentConfig> {
  return JSON.parse(await readFile(path, 'utf8')) as AgentConfig;
}

export async function saveConfig(config: AgentConfig, path = defaultConfigPath()) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, JSON.stringify(config, null, 2), { mode: 0o600 });
}
