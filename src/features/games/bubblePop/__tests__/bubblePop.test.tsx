import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { generateBubblePrompts, splitPhonicsGap } from '../bubblePopLogic';
import { getWordsForIsland } from '../../../../curriculum/curriculumRepository';
import { createDefaultProgressState, saveProgressState } from '../../../../core/storage/progressStore';
import { createInitialMastery } from '../../../../curriculum/leitnerScheduler';
import { GameProvider } from '../../../../state/GameContext';
import { BubblePopGame } from '../BubblePopGame';
import { voiceEngine } from '../../../../core/audio/voiceEngine';

describe('bubblePopLogic', () => {
  it('splits a word at its phonics missingIndex', () => {
    const cat = getWordsForIsland('cozy-home').find((w) => w.id === 'cat')!;
    expect(splitPhonicsGap(cat)).toEqual({
      prefix: 'c',
      missingLetter: 'a',
      suffix: 't',
    });
  });

  it('generates 5 prompts across tiers', () => {
    expect(generateBubblePrompts('fruit-meadow', 1, {}, 5)).toHaveLength(5);
    expect(
      generateBubblePrompts('cozy-home', 2, {}, 5)[0].letterChoices.length
    ).toBeGreaterThanOrEqual(3);
  });
});

describe('BubblePopGame', () => {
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
    vi.spyOn(voiceEngine, 'speakWord').mockResolvedValue();
    vi.spyOn(voiceEngine, 'speakText').mockResolvedValue();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('shows WarmIntroCard for unseen words, dismisses on click, and renders picture bubbles', () => {
    render(
      <GameProvider>
        <BubblePopGame islandId="fruit-meadow" onBack={() => {}} />
      </GameProvider>
    );

    expect(screen.getByTestId('warm-intro-card')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('warm-intro-go'));
    expect(screen.queryByTestId('warm-intro-card')).not.toBeInTheDocument();

    const bubbles = screen.getAllByTestId(/^bubble-item-/);
    expect(bubbles.length).toBeGreaterThanOrEqual(3);
    expect(bubbles[0].className).toContain('min-h-[56px]');
  });

  it('supports Tier 2 phonics gap-fill and cleans up advance timers on unmount', () => {
    vi.useFakeTimers();
    const seeded = createDefaultProgressState();
    seeded.selectedTier = 2;
    for (const w of getWordsForIsland('cozy-home', 2)) {
      seeded.wordMastery[w.id] = {
        ...createInitialMastery(w.id),
        box: 1,
        nextReviewAt: Date.now() - 1000,
      };
    }
    saveProgressState(seeded);

    const { unmount } = render(
      <GameProvider>
        <BubblePopGame islandId="cozy-home" onBack={() => {}} />
      </GameProvider>
    );

    const letterBtns = screen.getAllByTestId(/^bubble-letter-/);
    expect(letterBtns.length).toBeGreaterThanOrEqual(3);
    expect(letterBtns[0].className).toContain('min-h-[56px]');
    fireEvent.click(letterBtns[0]);
    act(() => {
      vi.advanceTimersByTime(100);
    });
    unmount();
  });
});
