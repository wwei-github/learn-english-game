import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { act, createElement } from 'react';
import {
  createDefaultProgressState,
  loadProgressState,
  saveProgressState,
} from '../../core/storage/progressStore';
import {
  ISLAND_2_STAR_THRESHOLD,
  isIslandUnlocked,
  isSillyModeAvailable,
  progressReducer,
} from '../progressReducer';
import { GameProvider, useGame } from '../GameContext';

describe('progressStore', () => {
  it('recovers safely to defaults on corrupt JSON', () => {
    const fakeStorage = {
      getItem: () => '{broken json',
      setItem: () => {},
    } as unknown as Storage;
    const loaded = loadProgressState(fakeStorage);
    expect(loaded).toEqual(createDefaultProgressState());
  });

  it('round-trips saved state', () => {
    const store = new Map<string, string>();
    const fakeStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
    } as unknown as Storage;
    const state = { ...createDefaultProgressState(), totalStars: 15, selectedTier: 2 as const };
    saveProgressState(state, fakeStorage);
    expect(loadProgressState(fakeStorage).totalStars).toBe(15);
    expect(loadProgressState(fakeStorage).selectedTier).toBe(2);
  });

  it('falls back to defaults on schemaVersion mismatch', () => {
    const fakeStorage = {
      getItem: () => JSON.stringify({ schemaVersion: 99, totalStars: 50 }),
      setItem: () => {},
    } as unknown as Storage;
    expect(loadProgressState(fakeStorage)).toEqual(createDefaultProgressState());
  });

  it('sanitizes malformed field types per field when schemaVersion matches', () => {
    const defaults = createDefaultProgressState();
    const fakeStorage = {
      getItem: () =>
        JSON.stringify({
          schemaVersion: 1,
          selectedTier: 99,
          totalStars: 'bad',
          parentUnlockAll: 'yes',
          sillyModeEnabled: 1,
          soundEnabled: null,
          voiceEnabled: false,
          wordMastery: null,
          unlockedStickers: null,
          unlockedPets: 'pet-fox',
          unlockedFurniture: { a: 1 },
          completedTrainIslands: null,
          treehouseLayout: 'bad',
        }),
      setItem: () => {},
    } as unknown as Storage;
    const loaded = loadProgressState(fakeStorage);
    expect(loaded).toEqual({
      ...defaults,
      voiceEnabled: false,
    });
  });
});

describe('progressReducer', () => {
  it('unlocks Island 2 at 12 stars or when parentUnlockAll is enabled', () => {
    let state = createDefaultProgressState();
    expect(isIslandUnlocked(state, 'fruit-meadow')).toBe(true);
    expect(isIslandUnlocked(state, 'cozy-home')).toBe(false);

    state = progressReducer(state, { type: 'ADD_STARS', amount: ISLAND_2_STAR_THRESHOLD });
    expect(isIslandUnlocked(state, 'cozy-home')).toBe(true);

    let locked = createDefaultProgressState();
    locked = progressReducer(locked, { type: 'SET_UNLOCK_ALL', enabled: true });
    expect(isIslandUnlocked(locked, 'cozy-home')).toBe(true);
    expect(isSillyModeAvailable(locked, 'fruit-meadow')).toBe(true);
  });

  it('lights up word sticker on correct answer and resets cleanly', () => {
    let state = createDefaultProgressState();
    state = progressReducer(state, {
      type: 'RECORD_WORD_RESULT',
      wordId: 'apple',
      isCorrect: true,
      firstTry: true,
      assisted: false,
      gameKind: 'feed-monster',
      skillTag: 'listening',
      nowMs: 1000,
    });
    expect(state.unlockedStickers).toContain('apple');
    expect(state.wordMastery.apple.box).toBe(1);

    state = progressReducer(state, { type: 'RESET_PROGRESS' });
    expect(state).toEqual(createDefaultProgressState());
  });

  it('unlocks silly mode on train completion and adds unlocked pets/furniture to treehouse', () => {
    let state = createDefaultProgressState();
    expect(isSillyModeAvailable(state, 'fruit-meadow')).toBe(false);
    state = progressReducer(state, { type: 'COMPLETE_WORD_TRAIN', islandId: 'fruit-meadow' });
    expect(isSillyModeAvailable(state, 'fruit-meadow')).toBe(true);

    state = progressReducer(state, { type: 'UNLOCK_PET', petId: 'pet-bunny' });
    state = progressReducer(state, { type: 'UNLOCK_FURNITURE', furnitureId: 'furn-lamp' });
    expect(state.unlockedPets).toContain('pet-bunny');
    expect(state.unlockedFurniture).toContain('furn-lamp');
    expect(state.treehouseLayout.some((p) => p.itemId === 'pet-bunny')).toBe(true);
    expect(state.treehouseLayout.some((p) => p.itemId === 'furn-lamp')).toBe(true);
  });
});

function Probe() {
  const { state, dispatch } = useGame();
  return createElement(
    'div',
    null,
    createElement('span', { 'data-testid': 'stars' }, String(state.totalStars)),
    createElement('button', { onClick: () => dispatch({ type: 'ADD_STARS', amount: 3 }) }, 'add')
  );
}

describe('GameContext', () => {
  it('provides persisted state and dispatch via GameProvider and useGame', () => {
    const store = new Map<string, string>();
    const fakeStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
      clear: () => store.clear(),
      key: (i: number) => Array.from(store.keys())[i] ?? null,
      get length() {
        return store.size;
      },
    } as Storage;
    vi.stubGlobal('localStorage', fakeStorage);
    try {
      render(createElement(GameProvider, null, createElement(Probe)));
      expect(screen.getByTestId('stars').textContent).toBe('0');
      act(() => {
        screen.getByText('add').click();
      });
      expect(screen.getByTestId('stars').textContent).toBe('3');
      expect(loadProgressState(fakeStorage).totalStars).toBe(3);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
