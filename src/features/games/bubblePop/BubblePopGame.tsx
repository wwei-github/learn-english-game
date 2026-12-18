import { useEffect, useMemo, useRef, useState } from 'react';
import { generateBubblePrompts, splitPhonicsGap, type BubblePrompt } from './bubblePopLogic';
import { useGame } from '../../../state/GameContext';
import { useDeviceClass } from '../../../core/layout/SafePlayStage';
import type { IslandId, WordItem } from '../../../curriculum/types';
import type { SkillTag } from '../../../curriculum/leitnerScheduler';
import { StorybookButton } from '../../../shared/components/StorybookButton';
import { WordIllustration } from '../../../shared/art/WordIllustration';
import { StarBurstOverlay } from '../../../shared/components/StarBurstOverlay';
import { WarmIntroCard } from '../../../shared/components/WarmIntroCard';
import { sfxEngine } from '../../../core/audio/sfxEngine';
import { voiceEngine } from '../../../core/audio/voiceEngine';

/** Tier-adaptive bubble pop mini-game (listening pictures, phonics gap, and full spelling). */
export function BubblePopGame({
  islandId,
  onBack,
}: {
  islandId: IslandId;
  onBack: () => void;
}) {
  const { state, dispatch } = useGame();
  const deviceClass = useDeviceClass();
  const touchClass =
    deviceClass === 'expanded' ? 'min-h-[72px] min-w-[72px]' : 'min-h-[56px] min-w-[56px]';

  const initialPrompts = useMemo(
    () => generateBubblePrompts(islandId, state.selectedTier, state.wordMastery, 5),
    [islandId, state.selectedTier]
  );

  const [queue, setQueue] = useState<Array<BubblePrompt & { isRetry?: boolean }>>(initialPrompts);
  const [index, setIndex] = useState(0);
  const [spelled, setSpelled] = useState('');
  const [missesOnCurrent, setMissesOnCurrent] = useState(0);
  const [introWordId, setIntroWordId] = useState<string | null>(null);
  const [seenIntroIds, setSeenIntroIds] = useState<Record<string, boolean>>({});
  const [wiggleId, setWiggleId] = useState<string | null>(null);
  const [doneStars, setDoneStars] = useState<number | null>(null);

  const advanceTimer = useRef<number | null>(null);
  const wiggleTimer = useRef<number | null>(null);
  const isAdvancingRef = useRef(false);

  const current = queue[index];

  useEffect(() => {
    return () => {
      if (advanceTimer.current !== null) window.clearTimeout(advanceTimer.current);
      if (wiggleTimer.current !== null) window.clearTimeout(wiggleTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!current) return;
    isAdvancingRef.current = false;
    setSpelled('');
    const rec = state.wordMastery[current.target.id];
    const isBrandNew = !rec || rec.box === 0;
    if (isBrandNew && !seenIntroIds[current.target.id] && !current.isRetry) {
      setIntroWordId(current.target.id);
      return;
    }
    setIntroWordId(null);
    void voiceEngine.speakWord(current.target.audioKey, current.target.word);
  }, [index, current, seenIntroIds]);

  const advanceRound = (wordId: string, skillTag: SkillTag) => {
    if (isAdvancingRef.current) return;
    isAdvancingRef.current = true;
    const firstTry = !current?.isRetry && missesOnCurrent === 0;
    const assisted = missesOnCurrent >= 2;
    dispatch({
      type: 'RECORD_WORD_RESULT',
      wordId,
      isCorrect: true,
      firstTry,
      assisted,
      gameKind: 'bubble-pop',
      skillTag,
    });
    if (index + 1 >= queue.length) {
      dispatch({ type: 'ADD_STARS', amount: 4 });
      sfxEngine.play('fanfare');
      setDoneStars(4);
    } else {
      advanceTimer.current = window.setTimeout(() => {
        setMissesOnCurrent(0);
        setIndex((i) => i + 1);
      }, 450);
    }
  };

  const recordMiss = (skillTag: SkillTag) => {
    if (!current) return;
    const nextMisses = missesOnCurrent + 1;
    setMissesOnCurrent(nextMisses);
    if (nextMisses === 1 && !current.isRetry) {
      setQueue((prev) => [...prev, { ...current, isRetry: true }]);
    }
    dispatch({
      type: 'RECORD_WORD_RESULT',
      wordId: current.target.id,
      isCorrect: false,
      firstTry: !current.isRetry && nextMisses === 1,
      assisted: false,
      gameKind: 'bubble-pop',
      skillTag,
    });
  };

  const canTap = () => Boolean(current) && doneStars === null && introWordId === null && !isAdvancingRef.current;

  const handleTier1Pop = (choice: WordItem) => {
    if (!canTap() || !current) return;
    if (choice.id === current.target.id) {
      sfxEngine.play('pop');
      advanceRound(current.target.id, 'listening');
    } else {
      sfxEngine.play('boing');
      setWiggleId(choice.id);
      recordMiss('listening');
      void voiceEngine.speakWord(choice.audioKey, choice.word);
      if (wiggleTimer.current !== null) window.clearTimeout(wiggleTimer.current);
      wiggleTimer.current = window.setTimeout(() => setWiggleId(null), 500);
    }
  };

  const handleTier2Letter = (letter: string) => {
    if (!canTap() || !current) return;
    if (letter === current.missingLetter) {
      sfxEngine.play('pop');
      void voiceEngine.speakWord(current.target.audioKey, current.target.word);
      advanceRound(current.target.id, 'phonics');
    } else {
      sfxEngine.play('boing');
      recordMiss('phonics');
      void voiceEngine.speakText(letter);
    }
  };

  const handleTier3Letter = (letter: string) => {
    if (!canTap() || !current) return;
    const expected = current.target.word[spelled.length];
    if (letter === expected) {
      sfxEngine.play('pop');
      const next = spelled + letter;
      setSpelled(next);
      void voiceEngine.speakText(letter);
      if (next === current.target.word) {
        void voiceEngine.speakWord(current.target.audioKey, current.target.word);
        advanceRound(current.target.id, 'spelling');
      }
    } else {
      sfxEngine.play('boing');
      recordMiss('spelling');
      void voiceEngine.speakText(letter);
    }
  };

  if (!current) return null;
  const gap = splitPhonicsGap(current.target);
  const tier1Choices =
    missesOnCurrent >= 2
      ? [
          current.target,
          ...current.pictureChoices.filter((c) => c.id !== current.target.id).slice(0, 1),
        ]
      : current.pictureChoices;
  const expectedNextLetter =
    state.selectedTier === 2
      ? current.missingLetter
      : current.target.word[spelled.length];

  return (
    <div className="flex-1 flex flex-col justify-between relative">
      <div className="flex items-center justify-between">
        <StorybookButton color="#FFE066" onClick={onBack}>
          <span>← Map</span>
        </StorybookButton>
        <div className="px-4 py-2 rounded-full bg-white border-[3px] border-[#382C4E] font-black">
          🫧 {index + 1} / {queue.length}
        </div>
        <StorybookButton
          color="#BDE6F9"
          onClick={() => void voiceEngine.speakWord(current.target.audioKey, current.target.word)}
        >
          <span>🔊 Word</span>
        </StorybookButton>
      </div>

      {state.selectedTier === 1 ? (
        <div className="flex-1 flex items-center justify-center gap-5 flex-wrap">
          {tier1Choices.map((choice) => {
            const highlightScaffold = missesOnCurrent >= 2 && choice.id === current.target.id;
            return (
              <button
                key={choice.id}
                type="button"
                data-testid={`bubble-item-${choice.id}`}
                onClick={() => handleTier1Pop(choice)}
                className={`${touchClass} w-28 h-28 rounded-full bg-[#E6F7FF]/90 border-4 border-[#382C4E] shadow-lg flex items-center justify-center animate-gentle-bounce ${
                  wiggleId === choice.id ? 'scale-90 opacity-60' : ''
                } ${highlightScaffold ? 'ring-4 ring-[#69DB7C]' : ''}`}
              >
                <WordIllustration wordId={choice.id} size={74} />
              </button>
            );
          })}
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          <div className="bg-white border-[3px] border-[#382C4E] rounded-3xl px-8 py-4 flex items-center gap-5">
            <WordIllustration wordId={current.target.id} size={76} />
            <div className="text-4xl font-black tracking-widest">
              {state.selectedTier === 2
                ? `${gap.prefix}_${gap.suffix}`
                : current.target.word
                    .split('')
                    .map((ch, idx) => (idx < spelled.length ? ch : '_'))
                    .join(' ')}
            </div>
          </div>

          <div className="flex gap-3 flex-wrap justify-center">
            {current.letterChoices.map((letter) => {
              const highlightLetter = missesOnCurrent >= 2 && letter === expectedNextLetter;
              return (
                <button
                  key={letter}
                  type="button"
                  data-testid={`bubble-letter-${letter}`}
                  onClick={() =>
                    state.selectedTier === 2
                      ? handleTier2Letter(letter)
                      : handleTier3Letter(letter)
                  }
                  className={`${touchClass} w-16 h-16 rounded-full bg-[#FFE066] border-[3px] border-[#382C4E] shadow-[0_4px_0_#382C4E] text-2xl font-black active:translate-y-1 ${
                    highlightLetter ? 'ring-4 ring-[#69DB7C]' : ''
                  }`}
                >
                  {letter}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {introWordId === current.target.id && (
        <WarmIntroCard
          word={current.target}
          onReady={() => {
            setSeenIntroIds((prev) => ({ ...prev, [current.target.id]: true }));
            setIntroWordId(null);
          }}
        />
      )}

      {doneStars !== null && <StarBurstOverlay starsEarned={doneStars} onContinue={onBack} />}
    </div>
  );
}
