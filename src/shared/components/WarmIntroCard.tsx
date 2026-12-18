import { useEffect } from 'react';
import { WordIllustration } from '../art/WordIllustration';
import { StorybookButton } from './StorybookButton';
import { voiceEngine } from '../../core/audio/voiceEngine';
import type { WordItem } from '../../curriculum/types';

/** Introduces a new vocabulary word with illustration, audio replay, and play trigger. */
export function WarmIntroCard({
  word,
  onReady,
}: {
  word: WordItem;
  onReady: () => void;
}) {
  useEffect(() => {
    void voiceEngine.speakWord(word.audioKey, word.word);
  }, [word]);

  return (
    <div
      data-testid="warm-intro-card"
      className="absolute inset-0 z-30 bg-[#FFF9EC]/95 flex flex-col items-center justify-center gap-4 p-4"
    >
      <div className="bg-white border-4 border-[#382C4E] rounded-[36px] px-10 py-6 shadow-xl flex flex-col items-center gap-3">
        <span className="text-sm font-black uppercase tracking-wider text-[#FF8A7A]">Say Hi!</span>
        <WordIllustration wordId={word.id} size={110} />
        <div className="text-3xl font-black">{word.word}</div>
        <div className="flex gap-3">
          <StorybookButton
            color="#BDE6F9"
            ariaLabel="Hear word again"
            onClick={() => void voiceEngine.speakWord(word.audioKey, word.word)}
          >
            <span>🔊</span>
          </StorybookButton>
          <StorybookButton color="#69DB7C" onClick={onReady}>
            <span data-testid="warm-intro-go" className="text-xl">
              Let&apos;s Play!
            </span>
          </StorybookButton>
        </div>
      </div>
    </div>
  );
}
