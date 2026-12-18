import { useState } from 'react';
import { getAllWords, getIslands } from '../../curriculum/curriculumRepository';
import { getMasteryStats } from '../../curriculum/leitnerScheduler';
import { ISLAND_2_STAR_THRESHOLD, isIslandUnlocked } from '../../state/progressReducer';
import { useGame } from '../../state/GameContext';
import { useDeviceClass } from '../../core/layout/SafePlayStage';
import { StorybookButton } from '../../shared/components/StorybookButton';
import { ParentGateModal } from '../parentGate/ParentGateModal';
import type { IslandId } from '../../curriculum/types';

export type AppRoute =
  | { name: 'home' }
  | { name: 'feed-monster'; islandId: IslandId }
  | { name: 'word-train'; islandId: IslandId }
  | { name: 'bubble-pop'; islandId: IslandId }
  | { name: 'treehouse' }
  | { name: 'sticker-book' };

/** World hub displaying player HUD, unlocked islands with mini-game entries, and Parent Gate access. */
export function HomeMapScreen({ onNavigate }: { onNavigate: (route: AppRoute) => void }) {
  const { state } = useGame();
  const device = useDeviceClass();
  const touchTargetClass =
    device === 'expanded' ? 'min-h-[72px] min-w-[72px]' : 'min-h-[56px] min-w-[56px]';
  const [parentOpen, setParentOpen] = useState(false);
  const islands = getIslands();
  const stats = getMasteryStats(getAllWords(), state.wordMastery, Date.now());

  return (
    <div className="flex-1 flex flex-col justify-between gap-2 relative">
      {/* Top HUD */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <div className="px-3.5 py-2 rounded-full bg-white border-[3px] border-[#382C4E] font-black text-base shadow-sm">
            ⭐ {state.totalStars}
          </div>
          <button
            type="button"
            data-testid="hud-mastered-count"
            onClick={() => onNavigate({ name: 'sticker-book' })}
            className={`${touchTargetClass} px-3.5 py-2 rounded-full bg-[#FFF9DB] border-[3px] border-[#382C4E] font-black text-base shadow-sm active:scale-95 flex items-center justify-center`}
          >
            👑 {stats.masteredCount} / {stats.totalWords}
          </button>
          <div className="px-3.5 py-2 rounded-full bg-[#FFE066] border-[3px] border-[#382C4E] font-black text-base">
            Level {state.selectedTier}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <StorybookButton color="#FFD166" onClick={() => onNavigate({ name: 'treehouse' })}>
            <span>🏡 Treehouse</span>
          </StorybookButton>
          <StorybookButton color="#FFB5E8" onClick={() => onNavigate({ name: 'sticker-book' })}>
            <span>📘 Stickers</span>
          </StorybookButton>
          <StorybookButton
            color="#FFFFFF"
            ariaLabel="Parents"
            onClick={() => setParentOpen(true)}
          >
            <span data-testid="parent-gate-button">⚙️</span>
          </StorybookButton>
        </div>
      </div>

      {/* Island Cards */}
      <div className="flex-1 grid grid-cols-2 gap-4 items-center py-1">
        {islands.map((island) => {
          const unlocked = isIslandUnlocked(state, island.id);
          return (
            <div
              key={island.id}
              style={{ backgroundColor: island.themeColor }}
              className="h-full max-h-[280px] rounded-[32px] border-4 border-[#382C4E] p-4 flex flex-col justify-between shadow-[0_6px_0_#382C4E] relative"
            >
              <div>
                <h2 className="text-2xl font-black">{island.title}</h2>
                <p className="text-sm font-bold opacity-80">{island.subtitle}</p>
              </div>

              {!unlocked ? (
                <div
                  data-testid={`island-lock-${island.id}`}
                  className="flex-1 flex flex-col items-center justify-center gap-1"
                >
                  <span className="text-4xl">🎈🔒</span>
                  <span className="font-black text-lg">
                    {state.totalStars} / {ISLAND_2_STAR_THRESHOLD} ⭐
                  </span>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  <StorybookButton
                    color="#FFFFFF"
                    onClick={() => onNavigate({ name: 'feed-monster', islandId: island.id })}
                  >
                    <span>👾 Feed</span>
                  </StorybookButton>
                  <StorybookButton
                    color="#FFFFFF"
                    onClick={() => onNavigate({ name: 'word-train', islandId: island.id })}
                  >
                    <span>🚂 Train</span>
                  </StorybookButton>
                  <StorybookButton
                    color="#FFFFFF"
                    onClick={() => onNavigate({ name: 'bubble-pop', islandId: island.id })}
                  >
                    <span>🫧 Pop</span>
                  </StorybookButton>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <ParentGateModal open={parentOpen} onClose={() => setParentOpen(false)} />
    </div>
  );
}
