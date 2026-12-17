import { createSeedState } from '../data/seed';
import type { AppState } from '../types';
import { loadState } from './storage';

export interface GetInitialStateOptions {
  ignoreErrorParam?: boolean;
  simulateError?: boolean;
}

export const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

/**
 * Simulated async API entry point.
 * Swap this module for real HTTP requests without changing UI or context consumers.
 */
export async function getInitialState(
  options: GetInitialStateOptions = {},
): Promise<AppState> {
  await delay(400);

  const hasErrorQueryParam =
    !options.ignoreErrorParam &&
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('error') === '1';

  if (options.simulateError || hasErrorQueryParam) {
    throw new Error('Simulated network error while loading dashboard data.');
  }

  return loadState() ?? createSeedState();
}
