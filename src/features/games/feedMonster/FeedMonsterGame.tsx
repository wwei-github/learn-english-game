import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { generateFeedMonsterPrompts, type MonsterPrompt } from './feedMonsterLogic';
import { useGame } from '../../../state/GameContext';
import { CharacterIllustration, WordIllustration } from '../../../shared/art/WordIllustration';
import { StorybookButton } from '../../../shared/components/StorybookButton';
import { AnimatedHandHint } from '../../../shared/components/AnimatedHandHint';
import { StarBurstOverlay } from '../../../shared/components/StarBurstOverlay';
import { WarmIntroCard } from '../../../shared/components/WarmIntroCard';
import { sfxEngine } from '../../../core/audio/sfxEngine';
import { voiceEngine } from '../../../core/audio/voiceEngine';
import type { IslandId, WordItem } from '../../../curriculum/types';

/** Mini-Game 1: Feed the Monster listening and vocabulary round with gentle error recovery. */
export function FeedMonsterGame({
  islandId,
  onBack,
}: {
  islandId: IslandId;
  onBack: () => void;
}) {
  const { state, dispatch } = useGame();
  const initialPrompts = useMemo(
    () => generateFeedMonsterPrompts(islandId, state.selectedTier, state.wordMastery, 5),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [islandId, state.selectedTier]
  );

  const [queue, setQueue] = useState<Array<MonsterPrompt & { isRetry?: boolean }>>(initialPrompts);
  const [index, setIndex] = useState(0);
  const [fedCount, setFedCount] = useState(0);
  const [missesOnCurrent, setMissesOnCurrent] = useState(0);
  const [introWordId, setIntroWordId] = useState<string | null>(null);
  const [seenIntroIds, setSeenIntroIds] = useState<Record<string, boolean>>({});
  const [mood, setMood] = useState<'idle' | 'happy' | 'burp'>('idle');
  const [bubbleText, setBubbleText] = useState('');
  const [onboardingHint, setOnboardingHint] = useState(false);
  const [idleHintActive, setIdleHintActive] = useState(false);
  const [doneStars, setDoneStars] = useState<number | null>(null);

  const idleTimer = useRef<number | null>(null);
  const onboardingTimer = useRef<number | null>(null);
  const advanceTimer = useRef<number | null>(null);
  const burpTimer = useRef<number | null>(null);
  const isAdvancingRef = useRef(false);
  const idleHintUsedRef = useRef(false);

  const current = queue[index];

  const clearIdleTimer = useCallback(() => {
    if (idleTimer.current) {
      window.clearTimeout(idleTimer.current);
      idleTimer.current = null;
    }
  }, []);

  const clearOnboardingTimer = useCallback(() => {
    if (onboardingTimer.current) {
      window.clearTimeout(onboardingTimer.current);
      onboardingTimer.current = null;
    }
  }, []);

  const scheduleIdleHint = useCallback(() => {
    clearIdleTimer();
    idleTimer.current = window.setTimeout(() => {
      idleHintUsedRef.current = true;
      setIdleHintActive(true);
    }, 4000);
  }, [clearIdleTimer]);

  useEffect(() => {
    return () => {
      clearIdleTimer();
      clearOnboardingTimer();
      if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
      if (burpTimer.current) window.clearTimeout(burpTimer.current);
    };
  }, [clearIdleTimer, clearOnboardingTimer]);

  useEffect(() => {
    if (!current) return;
    isAdvancingRef.current = false;
    const rec = state.wordMastery[current.targetWord.id];
    const isBrandNew = !rec || rec.box === 0;
    if (isBrandNew && !seenIntroIds[current.targetWord.id] && !current.isRetry) {
      setIntroWordId(current.targetWord.id);
      setOnboardingHint(false);
      setIdleHintActive(false);
      clearIdleTimer();
      clearOnboardingTimer();
      return;
    }
    setIntroWordId(null);
    setBubbleText(current.spokenOrder);
    void voiceEngine.speakText(current.spokenOrder);
    idleHintUsedRef.current = false;
    setIdleHintActive(false);
    clearOnboardingTimer();
    if (index === 0) {
      setOnboardingHint(true);
      onboardingTimer.current = window.setTimeout(() => setOnboardingHint(false), 3000);
    } else {
      setOnboardingHint(false);
    }
    scheduleIdleHint();
    return () => {
      clearIdleTimer();
      clearOnboardingTimer();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, current, seenIntroIds, clearIdleTimer, clearOnboardingTimer, scheduleIdleHint]);

  const visibleOptions = useMemo(() => {
    if (!current) return [];
    if (missesOnCurrent < 2) return current.options;
    const distractor = current.options.find((o) => o.id !== current.targetWord.id);
    return distractor ? [current.targetWord, distractor] : [current.targetWord];
  }, [current, missesOnCurrent]);

  const handleFeed = (item: WordItem) => {
    if (!current || doneStars !== null || introWordId !== null || isAdvancingRef.current) return;
    clearOnboardingTimer();
    setOnboardingHint(false);

    if (item.id === current.targetWord.id) {
      sfxEngine.play('chime');
      setMood('happy');
      const nextFed = fedCount + 1;
      if (nextFed >= current.targetCount) {
        clearIdleTimer();
        const assisted = idleHintActive || idleHintUsedRef.current || missesOnCurrent >= 2;
        const firstTry = !current.isRetry && missesOnCurrent === 0;
        dispatch({
          type: 'RECORD_WORD_RESULT',
          wordId: item.id,
          isCorrect: true,
          firstTry,
          assisted,
          gameKind: 'feed-monster',
          skillTag: 'listening',
        });
        if (index + 1 >= queue.length) {
          clearIdleTimer();
          dispatch({ type: 'ADD_STARS', amount: 4 });
          sfxEngine.play('fanfare');
          setDoneStars(4);
        } else {
          isAdvancingRef.current = true;
          if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
          advanceTimer.current = window.setTimeout(() => {
            setMood('idle');
            setFedCount(0);
            setMissesOnCurrent(0);
            setBubbleText('');
            setIndex((i) => i + 1);
          }, 550);
        }
      } else {
        setFedCount(nextFed);
        setIdleHintActive(false);
        scheduleIdleHint();
      }
    } else {
      sfxEngine.play('burp');
      setMood('burp');
      setIdleHintActive(false);
      scheduleIdleHint();
      const nextMisses = missesOnCurrent + 1;
      setMissesOnCurrent(nextMisses);
      if (nextMisses === 1 && !current.isRetry) {
        setQueue((prev) => [...prev, { ...current, isRetry: true }]);
      }
      dispatch({
        type: 'RECORD_WORD_RESULT',
        wordId: current.targetWord.id,
        isCorrect: false,
        firstTry: !current.isRetry && nextMisses === 1,
        assisted: false,
        gameKind: 'feed-monster',
        skillTag: 'listening',
      });
      const funnyMsg = `Oops! That's ${item.article} ${item.word}! ${current.spokenOrder}`;
      setBubbleText(funnyMsg);
      void voiceEngine.speakText(funnyMsg);
      if (burpTimer.current) window.clearTimeout(burpTimer.current);
      burpTimer.current = window.setTimeout(() => setMood('idle'), 900);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between relative">
      <div className="flex items-center justify-between">
        <StorybookButton color="#FFE066" onClick={onBack}>
          <span>← Map</span>
        </StorybookButton>
        <div
          data-testid="round-progress"
          className="px-4 py-2 rounded-full bg-white border-[3px] border-[#382C4E] font-black"
        >
          {index + 1} / {queue.length}
        </div>
        <StorybookButton
          color="#BDE6F9"
          onClick={() => current && void voiceEngine.speakText(current.spokenOrder)}
        >
          <span data-testid="repeat-order-btn">🔊 Listen</span>
        </StorybookButton>
      </div>

      {current && (
        <div className="flex-1 flex items-center justify-around gap-4">
          <div className="flex flex-col items-center gap-2">
            <div
              data-testid="monster-speech-bubble"
              className="bg-white border-[3px] border-[#382C4E] rounded-3xl px-5 py-3 font-black text-lg max-w-xs text-center shadow-sm"
            >
              {bubbleText}
            </div>
            <div className="relative">
              <CharacterIllustration id="monster" mood={mood} size={140} />
              <div className="text-center font-black text-sm">
                {fedCount} / {current.targetCount}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 relative">
            {visibleOptions.map((opt, idx) => {
              const highlightScaffold = missesOnCurrent >= 2 && opt.id === current.targetWord.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`food-option-${opt.id}`}
                  onClick={() => handleFeed(opt)}
                  className={`relative bg-white rounded-3xl border-[3px] border-[#382C4E] shadow-[0_5px_0_#382C4E] p-3 flex flex-col items-center gap-1 min-w-[110px] min-h-[104px] active:translate-y-1 ${
                    highlightScaffold ? 'ring-4 ring-[#69DB7C]' : ''
                  }`}
                >
                  <WordIllustration wordId={opt.id} size={64} />
                  {state.selectedTier > 1 && <span className="font-black text-sm">{opt.word}</span>}
                  {idx === 0 && (
                    <div className="absolute -bottom-3 -right-3">
                      <AnimatedHandHint visible={onboardingHint || idleHintActive} />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {current && introWordId === current.targetWord.id && (
        <WarmIntroCard
          word={current.targetWord}
          onReady={() => {
            setBubbleText(current.spokenOrder);
            setSeenIntroIds((prev) => ({ ...prev, [current.targetWord.id]: true }));
            setIntroWordId(null);
          }}
        />
      )}

      {doneStars !== null && (
        <StarBurstOverlay starsEarned={doneStars} onContinue={onBack} />
      )}
    </div>
  );
}
