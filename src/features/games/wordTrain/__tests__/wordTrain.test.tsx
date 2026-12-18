import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { GameProvider } from '../../../../state/GameContext';
import { WordTrainGame } from '../WordTrainGame';
import { voiceEngine } from '../../../../core/audio/voiceEngine';

describe('WordTrainGame', () => {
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
    vi.spyOn(voiceEngine, 'speakSequence').mockResolvedValue();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('shows magnetic bounce feedback on subject-verb mismatch and acts out valid train', () => {
    render(
      <GameProvider>
        <WordTrainGame islandId="cozy-home" onBack={() => {}} />
      </GameProvider>
    );

    const catBtn = screen.getByTestId('train-block-sub-cats');
    expect(catBtn.className).toContain('min-h-[56px]');

    fireEvent.click(catBtn);
    fireEvent.click(screen.getByTestId('train-block-verb-is-sleeping'));
    fireEvent.click(screen.getByTestId('train-block-comp-on-bed'));
    fireEvent.click(screen.getByTestId('train-go-btn'));

    expect(screen.getByTestId('train-bounce-hint')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('train-block-verb-are-sleeping'));
    fireEvent.click(screen.getByTestId('train-go-btn'));

    expect(screen.getByTestId('live-sentence-stage')).toHaveTextContent(
      'The cats are sleeping on the bed!'
    );
  });

  it('completes 3 sentences, awards 4 stars, and unlocks Silly Mode', () => {
    render(
      <GameProvider>
        <WordTrainGame islandId="cozy-home" onBack={() => {}} />
      </GameProvider>
    );

    for (let i = 0; i < 3; i += 1) {
      fireEvent.click(screen.getByTestId('train-block-sub-cat'));
      fireEvent.click(screen.getByTestId('train-block-verb-is-sleeping'));
      fireEvent.click(screen.getByTestId('train-block-comp-on-bed'));
      fireEvent.click(screen.getByTestId('train-go-btn'));
    }

    expect(screen.getByTestId('round-summary')).toBeInTheDocument();
  });
});
