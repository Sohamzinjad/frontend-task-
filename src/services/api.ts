import { createSeedState } from '../data/seed';
import type { AppState } from '../types';
import { loadState } from './storage';

export const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

/**
 * Simulated async API entry point.
 * Swap this module for real HTTP requests without changing UI or context consumers.
 */
export async function getInitialState(): Promise<AppState> {
  await delay(400);
  return loadState() ?? createSeedState();
}
