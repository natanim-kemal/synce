import type { SyncState } from './api.ts';

export type StateApplier = {
  pause(): Promise<void>;
  resume(): Promise<void>;
};

export async function applySyncState(
  target: StateApplier | null,
  state: SyncState,
  last: SyncState | null,
): Promise<SyncState | null> {
  if (!target || state === last) {
    return last;
  }
  if (state === 'PAUSED') {
    await target.pause();
  } else {
    await target.resume();
  }
  return state;
}
