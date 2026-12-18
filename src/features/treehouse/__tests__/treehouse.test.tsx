import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { computeSpatialSentence, getNextUnlockableGift } from '../treehouseLogic';
import { createDefaultProgressState, saveProgressState } from '../../../core/storage/progressStore';
import { getAllFurniture } from '../../../curriculum/curriculumRepository';
import { GameProvider } from '../../../state/GameContext';
import { TreehouseScreen } from '../TreehouseScreen';
import { voiceEngine } from '../../../core/audio/voiceEngine';

describe('treehouseLogic', () => {
  it('computes on/under spatial English sentences when a pet is near furniture', () => {
    const furniture = getAllFurniture();
    const layout = [{ itemId: 'furn-bed', kind: 'furniture' as const, x: 0.6, y: 0.6 }];

    expect(computeSpatialSentence('The fox', { x: 0.6, y: 0.45 }, layout, furniture)).toBe(
      'The fox is on the blue bed!'
    );
    expect(computeSpatialSentence('The fox', { x: 0.6, y: 0.78 }, layout, furniture)).toBe(
      'The fox is under the blue bed!'
    );
    expect(computeSpatialSentence('The fox', { x: 0.1, y: 0.1 }, layout, furniture)).toBe(
      'The fox is in the treehouse!'
    );
  });

  it('finds next unlockable gift milestone from earned stars', () => {
    const state = { ...createDefaultProgressState(), totalStars: 5 };
    const gift = getNextUnlockableGift(state);
    expect(gift?.id).toBe('furn-chair');
  });
});

describe('TreehouseScreen', () => {
  beforeEach(() => {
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
    vi.spyOn(voiceEngine, 'speakText').mockResolvedValue();
    vi.spyOn(voiceEngine, 'speakWord').mockResolvedValue();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('unlocks a new furniture gift when star threshold is met and speaks on interaction', () => {
    const seeded = { ...createDefaultProgressState(), totalStars: 10 };
    saveProgressState(seeded);

    render(
      <GameProvider>
        <TreehouseScreen onBack={() => {}} />
      </GameProvider>
    );

    expect(screen.getByTestId('treehouse-stage')).toBeInTheDocument();
    const giftBtn = screen.getByTestId('treehouse-gift-btn');
    fireEvent.click(giftBtn);

    expect(screen.getByTestId('treehouse-banner')).toHaveTextContent('Yay! Cozy Chair!');
    expect(screen.getByTestId('art-chair')).toBeInTheDocument();
  });
});
