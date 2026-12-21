import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { applySyncState } from './agent.ts';
import type { StateApplier } from './agent.ts';
import { loadConfig, saveConfig } from './config.ts';

test('applies state changes only when the state changes', async () => {
  const calls: string[] = [];
  const target: StateApplier = {
    pause: async () => { calls.push('pause'); },
    resume: async () => { calls.push('resume'); },
  };

  let last = await applySyncState(target, 'RUNNING', null);
  assert.equal(last, 'RUNNING');
  last = await applySyncState(target, 'RUNNING', last);
  assert.equal(last, 'RUNNING');
  last = await applySyncState(target, 'PAUSED', last);
  assert.equal(last, 'PAUSED');
  last = await applySyncState(target, 'PAUSED', last);
  assert.equal(last, 'PAUSED');
  assert.deepEqual(calls, ['resume', 'pause']);
});

test('skips engine calls when no engine is configured', async () => {
  assert.equal(await applySyncState(null, 'PAUSED', null), null);
});

test('saves and loads the agent config', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'synce-agent-'));
  const path = join(dir, 'config.json');
  const config = { serverUrl: 'http://localhost:3000', token: 't'.repeat(32), deviceId: 'd1' };

  await saveConfig(config, path);

  assert.deepEqual(await loadConfig(path), config);
  assert.equal(JSON.parse(await readFile(path, 'utf8')).token, config.token);
  if (process.platform !== 'win32') {
    assert.equal((await stat(path)).mode & 0o777, 0o600);
  }
});
