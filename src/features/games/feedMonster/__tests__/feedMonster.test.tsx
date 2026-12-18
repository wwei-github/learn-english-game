import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { generateFeedMonsterPrompts } from '../feedMonsterLogic';
import { GameProvider } from '../../../../state/GameContext';
import { FeedMonsterGame } from '../FeedMonsterGame';
import { App } from '../../../../App';
import { createDefaultProgressState, loadProgressState, saveProgressState } from '../../../../core/storage/progressStore';
import { createInitialMastery } from '../../../../curriculum/leitnerScheduler';
import { sfxEngine } from '../../../../core/audio/sfxEngine';
import { voiceEngine } from '../../../../core/audio/voiceEngine';

describe('FeedMonster', () => {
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
    vi.spyOn(sfxEngine, 'play').mockImplementation(() => {});
    vi.spyOn(voiceEngine, 'speakText').mockResolvedValue();
    vi.spyOn(voiceEngine, 'speakWord').mockResolvedValue();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('generates 5 tier-adaptive prompts with 3-4 options each', () => {
    const prompts = generateFeedMonsterPrompts('fruit-meadow', 2, {}, 5);
    expect(prompts).toHaveLength(5);
    for (const p of prompts) {
      expect(p.options.length).toBeGreaterThanOrEqual(3);
      expect(p.options.some((o) => o.id === p.targetWord.id)).toBe(true);
    }
  });

  it('shows WarmIntroCard for box === 0 words and dismisses when clicking warm-intro-go', () => {
    window.localStorage.clear();
    render(
      <GameProvider>
        <FeedMonsterGame islandId="fruit-meadow" onBack={() => {}} />
      </GameProvider>
    );

    expect(screen.getByTestId('warm-intro-card')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('warm-intro-go'));
    expect(screen.queryByTestId('warm-intro-card')).not.toBeInTheDocument();
  });

  it('shows funny burp mood instead of red X on wrong food tap/feed and re-queues', () => {
    window.localStorage.clear();
    render(
      <GameProvider>
        <FeedMonsterGame islandId="fruit-meadow" onBack={() => {}} />
      </GameProvider>
    );

    fireEvent.click(screen.getByTestId('warm-intro-go'));
    fireEvent.click(screen.getByTestId('repeat-order-btn'));
    expect(screen.getByTestId('char-monster')).toBeInTheDocument();

    const orderText = screen.getByTestId('monster-speech-bubble').textContent ?? '';
    const optionButtons = screen.getAllByTestId(/^food-option-/);
    expect(optionButtons.length).toBeGreaterThanOrEqual(3);

    const wrongBtn = optionButtons.find((btn) => {
      const id = btn.getAttribute('data-testid')?.replace('food-option-', '') ?? '';
      return !orderText.toLowerCase().includes(id);
    });
    expect(wrongBtn).toBeDefined();

    fireEvent.click(wrongBtn!);
    expect(screen.getByTestId('monster-speech-bubble').textContent).toMatch(/^Oops! That's /);
    expect(screen.getByTestId('round-progress')).toHaveTextContent('1 / 6');
    expect(sfxEngine.play).toHaveBeenCalledWith('burp');

    // Second miss reduces choices to 2 (adaptive 2-choice scaffolding)
    fireEvent.click(wrongBtn!);
    expect(screen.getAllByTestId(/^food-option-/)).toHaveLength(2);
  });

  it('feeds target word cleanly and cleans up pending timers on unmount', () => {
    vi.useFakeTimers();
    const seeded = createDefaultProgressState();
    const fruitIds = ['apple', 'banana', 'orange', 'pear', 'grape'];
    for (const id of fruitIds) {
      seeded.wordMastery[id] = {
        ...createInitialMastery(id),
        box: 1,
        nextReviewAt: Date.now() + 60_000,
      };
    }
    saveProgressState(seeded);

    const { unmount } = render(
      <GameProvider>
        <FeedMonsterGame islandId="fruit-meadow" onBack={() => {}} />
      </GameProvider>
    );

    expect(screen.queryByTestId('warm-intro-card')).not.toBeInTheDocument();

    const orderText = screen.getByTestId('monster-speech-bubble').textContent ?? '';
    const targetBtn = screen.getAllByTestId(/^food-option-/).find((btn) => {
      const id = btn.getAttribute('data-testid')?.replace('food-option-', '') ?? '';
      return orderText.toLowerCase().includes(id);
    });
    expect(targetBtn).toBeDefined();
    expect(targetBtn!.className).toContain('min-w-[110px]');
    expect(targetBtn!.className).toContain('min-h-[104px]');

    fireEvent.click(targetBtn!);
    expect(sfxEngine.play).toHaveBeenCalledWith('chime');

    // Unmount before 550ms advanceTimer and 4000ms idleTimer fire
    unmount();
    act(() => {
      vi.advanceTimersByTime(5000);
    });
  });

  it('completes a 5-word round, awards 4 stars, and routes back via App', () => {
    vi.useFakeTimers();
    const seeded = createDefaultProgressState();
    for (const id of ['apple', 'banana', 'orange', 'pear', 'grape']) {
      seeded.wordMastery[id] = {
        ...createInitialMastery(id),
        box: 1,
        nextReviewAt: Date.now() + 60_000,
      };
    }
    saveProgressState(seeded);

    render(<App />);
    fireEvent.click(screen.getByText('👾 Feed'));
    expect(screen.queryByTestId('route-fallback')).not.toBeInTheDocument();
    expect(screen.getByTestId('char-monster')).toBeInTheDocument();

    for (let step = 0; step < 5; step++) {
      const orderText = screen.getByTestId('monster-speech-bubble').textContent ?? '';
      const targetBtn = screen.getAllByTestId(/^food-option-/).find((btn) => {
        const id = btn.getAttribute('data-testid')?.replace('food-option-', '') ?? '';
        return orderText.toLowerCase().includes(id);
      });
      expect(targetBtn).toBeDefined();
      fireEvent.click(targetBtn!);
      if (step < 4) {
        act(() => {
          vi.advanceTimersByTime(600);
        });
      }
    }

    expect(screen.getByTestId('round-summary')).toBeInTheDocument();
    expect(sfxEngine.play).toHaveBeenCalledWith('fanfare');
    expect(loadProgressState().totalStars).toBe(4);

    fireEvent.click(screen.getByText('Back to Map'));
    expect(screen.getByTestId('hud-mastered-count')).toBeInTheDocument();
  });
});
