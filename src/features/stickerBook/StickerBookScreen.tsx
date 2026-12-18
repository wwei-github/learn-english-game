import { useState } from 'react';
import { getAllWords } from '../../curriculum/curriculumRepository';
import {
  getMasteryStats,
  isWordDue,
  isWordFullyMastered,
} from '../../curriculum/leitnerScheduler';
import { useDeviceClass } from '../../core/layout/SafePlayStage';
import { useGame } from '../../state/GameContext';
import { WordIllustration } from '../../shared/art/WordIllustration';
import { StorybookButton } from '../../shared/components/StorybookButton';
import { voiceEngine } from '../../core/audio/voiceEngine';

type StickerFilter = 'all' | 'mastered' | 'review';

/** Displays collected and locked word stickers with mastery filters and tap-to-pronounce audio. */
export function StickerBookScreen({ onBack }: { onBack: () => void }) {
  const { state } = useGame();
  const device = useDeviceClass();
  const touchTargetClass =
    device === 'expanded' ? 'min-h-[72px] min-w-[72px]' : 'min-h-[56px] min-w-[56px]';
  const [filter, setFilter] = useState<StickerFilter>('all');
  const words = getAllWords();
  const now = Date.now();
  const stats = getMasteryStats(words, state.wordMastery, now);

  const visibleWords = words.filter((word) => {
    const rec = state.wordMastery[word.id];
    if (filter === 'mastered') return isWordFullyMastered(rec);
    if (filter === 'review') return isWordDue(rec, now);
    return true;
  });

  return (
    <div className="flex-1 flex flex-col gap-3 overflow-hidden">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <StorybookButton color="#FFE066" onClick={onBack}>
          <span>← Map</span>
        </StorybookButton>
        <h1 className="text-2xl font-black">Word Stickers</h1>
        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 rounded-full bg-white border-2 border-[#382C4E] font-black text-sm">
            ✨ {state.unlockedStickers.length} / {words.length}
          </div>
          <div
            data-testid="sticker-mastered-count"
            className="px-3 py-1.5 rounded-full bg-[#FFE066] border-2 border-[#382C4E] font-black text-sm"
          >
            👑 {stats.masteredCount} / {words.length}
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        {(['all', 'mastered', 'review'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`${touchTargetClass} px-4 py-1.5 rounded-full border-2 border-[#382C4E] font-black text-sm flex items-center justify-center ${
              filter === tab ? 'bg-[#BDE6F9]' : 'bg-white'
            }`}
          >
            {tab === 'all' ? 'All' : tab === 'mastered' ? '👑 Mastered' : '💧 Review'}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto grid grid-cols-4 sm:grid-cols-6 gap-3 pb-3 pr-1">
        {visibleWords.map((word) => {
          const rec = state.wordMastery[word.id];
          const unlocked = state.parentUnlockAll || state.unlockedStickers.includes(word.id);
          const mastered = isWordFullyMastered(rec);
          const due = isWordDue(rec, now);
          const boxStars = mastered ? '👑' : rec?.box === 3 ? '⭐⭐' : rec?.box === 2 ? '⭐' : '';

          return (
            <button
              key={word.id}
              type="button"
              onClick={() => {
                if (unlocked) void voiceEngine.speakWord(word.audioKey, word.word);
              }}
              className={`relative rounded-3xl border-[3px] p-2 flex flex-col items-center justify-center gap-1 min-h-[104px] active:scale-95 transition-transform ${
                mastered ? 'bg-[#FFF9DB] border-[#F59F00]' : 'bg-white/95 border-[#382C4E]'
              }`}
            >
              {due && <span className="absolute top-1.5 right-2 text-sm">💧</span>}
              {boxStars && <span className="absolute top-1.5 left-2 text-xs">{boxStars}</span>}
              <WordIllustration wordId={word.id} size={54} silhouette={!unlocked} />
              <span className="text-sm font-extrabold">
                {unlocked ? word.word : '🔒'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
