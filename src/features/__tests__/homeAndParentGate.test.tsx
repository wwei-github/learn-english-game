import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { App } from '../../App';
import { createDefaultProgressState, saveProgressState } from '../../core/storage/progressStore';
import { createInitialMastery } from '../../curriculum/leitnerScheduler';
import { GameProvider } from '../../state/GameContext';
import { HomeMapScreen } from '../homeMap/HomeMapScreen';
import { StickerBookScreen } from '../stickerBook/StickerBookScreen';

describe('HomeMap & ParentGate', () => {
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
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('opens ParentGate via math gate, switches tier, and unlocks Island 2', () => {
    window.localStorage.clear();
    render(
      <GameProvider>
        <HomeMapScreen onNavigate={() => {}} />
      </GameProvider>
    );

    expect(screen.getByTestId('island-lock-cozy-home')).toBeInTheDocument();
    expect(screen.getByTestId('hud-mastered-count').className).toContain('min-h-[56px]');

    fireEvent.click(screen.getByTestId('parent-gate-button'));
    expect(screen.getByTestId('parent-math-challenge')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('math-option-7'));
    expect(screen.getByText('Level 2')).toBeInTheDocument();
    expect(screen.getByTestId('parent-mastery-summary')).toHaveTextContent('Mastered: 0 / 60');

    fireEvent.click(screen.getByText('Level 2'));
    fireEvent.click(screen.getByTestId('unlock-all-toggle'));
    fireEvent.click(screen.getByTestId('close-parent-gate'));

    expect(screen.queryByTestId('island-lock-cozy-home')).not.toBeInTheDocument();
    expect(screen.getByTestId('hud-mastered-count')).toHaveTextContent('0 / 60');
  });

  it('navigates to sticker-book when hud-mastered-count badge is clicked', () => {
    window.localStorage.clear();
    const onNavigate = vi.fn();
    render(
      <GameProvider>
        <HomeMapScreen onNavigate={onNavigate} />
      </GameProvider>
    );

    fireEvent.click(screen.getByTestId('hud-mastered-count'));
    expect(onNavigate).toHaveBeenCalledWith({ name: 'sticker-book' });
  });

  it('shows locked silhouettes, mastered counter, touch-sized filters, and due badges in StickerBookScreen', () => {
    const seeded = createDefaultProgressState();
    seeded.unlockedStickers = ['apple'];
    seeded.wordMastery = {
      apple: {
        ...createInitialMastery('apple'),
        box: 2,
        correctCount: 2,
        attemptCount: 2,
        nextReviewAt: Date.now() - 1000,
      },
    };
    saveProgressState(seeded);

    render(
      <GameProvider>
        <StickerBookScreen onBack={() => {}} />
      </GameProvider>
    );
    expect(screen.getByText('Word Stickers')).toBeInTheDocument();
    expect(screen.getByTestId('sticker-mastered-count')).toHaveTextContent('0 / 60');
    expect(screen.getByTestId('art-apple')).toBeInTheDocument();

    const allBtn = screen.getByRole('button', { name: 'All' });
    const masteredBtn = screen.getByRole('button', { name: '👑 Mastered' });
    const reviewBtn = screen.getByRole('button', { name: '💧 Review' });
    expect(allBtn.className).toContain('min-h-[56px]');
    expect(masteredBtn.className).toContain('min-h-[56px]');
    expect(reviewBtn.className).toContain('min-h-[56px]');

    fireEvent.click(reviewBtn);
    const appleArt = screen.getByTestId('art-apple');
    const appleCard = appleArt.closest('button');
    expect(appleCard).not.toBeNull();
    expect(within(appleCard as HTMLElement).getByText('💧')).toBeInTheDocument();
    expect(screen.queryByTestId('art-banana')).not.toBeInTheDocument();

    fireEvent.click(masteredBtn);
    expect(screen.queryByTestId('art-apple')).not.toBeInTheDocument();

    fireEvent.click(allBtn);
    expect(screen.getByTestId('art-apple')).toBeInTheDocument();
  });

  it('navigates into TreehouseScreen and returns cleanly to HomeMap', () => {
    window.localStorage.clear();
    render(<App />);

    fireEvent.click(screen.getByText('🏡 Treehouse'));
    expect(screen.getByTestId('treehouse-stage')).toBeInTheDocument();
    const backBtn = screen.getByRole('button', { name: /← Map/ });

    fireEvent.click(backBtn);
    expect(screen.getByTestId('hud-mastered-count')).toBeInTheDocument();
  });
});
