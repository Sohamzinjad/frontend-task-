import { beforeEach, describe, expect, it } from 'vitest';
import { createSeedState } from '../data/seed';
import { clearState, loadState, saveState } from './storage';

describe('storage service', () => {
  beforeEach(() => {
    clearState();
  });

  it('saves and loads valid AppState', () => {
    const seed = createSeedState();
    saveState(seed);
    expect(loadState()).toEqual(seed);
  });

  it('returns null and clears storage when stored JSON, version, or shape is invalid', () => {
    localStorage.setItem('joineazy:v1', '{not valid json');
    expect(loadState()).toBeNull();
    expect(localStorage.getItem('joineazy:v1')).toBeNull();

    localStorage.setItem(
      'joineazy:v1',
      JSON.stringify({ version: 99, data: createSeedState() }),
    );
    expect(loadState()).toBeNull();
    expect(localStorage.getItem('joineazy:v1')).toBeNull();

    localStorage.setItem(
      'joineazy:v1',
      JSON.stringify({ version: 2, data: { users: 'bad-shape' } }),
    );
    expect(loadState()).toBeNull();
  });
});
