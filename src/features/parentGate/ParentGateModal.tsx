import { useState } from 'react';
import { getAllWords } from '../../curriculum/curriculumRepository';
import { getMasteryStats } from '../../curriculum/leitnerScheduler';
import { useGame } from '../../state/GameContext';
import { StorybookButton } from '../../shared/components/StorybookButton';
import { sfxEngine } from '../../core/audio/sfxEngine';
import { voiceEngine } from '../../core/audio/voiceEngine';

/** Math-gated parent settings modal displaying mastery stats, tier selection, and audio/progress controls. */
export function ParentGateModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, dispatch } = useGame();
  const [verified, setVerified] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!open) return null;

  const stats = getMasteryStats(getAllWords(), state.wordMastery, Date.now());

  const handleClose = () => {
    setVerified(false);
    setConfirmReset(false);
    onClose();
  };

  return (
    <div className="absolute inset-0 z-50 bg-[#382C4E]/50 flex items-center justify-center p-4">
      <div className="bg-[#FFF9EC] border-4 border-[#382C4E] rounded-[32px] p-6 w-full max-w-lg shadow-2xl flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-black">Parents</h2>
          <StorybookButton color="#FFE066" ariaLabel="Close Parents" onClick={handleClose}>
            <span data-testid="close-parent-gate">✕</span>
          </StorybookButton>
        </div>

        {!verified ? (
          <div data-testid="parent-math-challenge" className="flex flex-col items-center gap-4 py-3">
            <div className="text-3xl font-black">3 + 4 = ?</div>
            <div className="flex gap-3">
              {[5, 7, 9].map((num) => (
                <StorybookButton
                  key={num}
                  color="#BDE6F9"
                  onClick={() => {
                    if (num === 7) setVerified(true);
                  }}
                >
                  <span data-testid={`math-option-${num}`} className="text-xl">
                    {num}
                  </span>
                </StorybookButton>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <div
              data-testid="parent-mastery-summary"
              className="bg-white rounded-2xl border-2 border-[#382C4E] px-4 py-2.5 flex flex-wrap justify-between gap-2 text-sm font-black"
            >
              <span>👑 Mastered: {stats.masteredCount} / {stats.totalWords}</span>
              <span>🌱 Learning: {stats.learningCount}</span>
              <span>💧 Due: {stats.dueCount}</span>
              <span>Fruit: {stats.byIsland['fruit-meadow'].mastered}/{stats.byIsland['fruit-meadow'].total}</span>
              <span>Home: {stats.byIsland['cozy-home'].mastered}/{stats.byIsland['cozy-home'].total}</span>
            </div>

            <div className="flex gap-2">
              {([1, 2, 3] as const).map((tier) => (
                <StorybookButton
                  key={tier}
                  color={state.selectedTier === tier ? '#69DB7C' : '#FFFFFF'}
                  onClick={() => dispatch({ type: 'SET_TIER', tier })}
                  className="flex-1"
                >
                  <span>Level {tier}</span>
                </StorybookButton>
              ))}
            </div>

            <div className="flex gap-3">
              <StorybookButton
                color={state.parentUnlockAll ? '#69DB7C' : '#FFFFFF'}
                onClick={() => dispatch({ type: 'SET_UNLOCK_ALL', enabled: !state.parentUnlockAll })}
                className="flex-1"
              >
                <span data-testid="unlock-all-toggle">
                  Unlock All: {state.parentUnlockAll ? 'ON' : 'OFF'}
                </span>
              </StorybookButton>
              <StorybookButton
                color={state.voiceEnabled ? '#BDE6F9' : '#FFFFFF'}
                onClick={() => {
                  const next = !state.voiceEnabled;
                  dispatch({ type: 'SET_VOICE', enabled: next });
                  voiceEngine.setEnabled(next);
                }}
              >
                <span>Voice: {state.voiceEnabled ? 'ON' : 'OFF'}</span>
              </StorybookButton>
              <StorybookButton
                color={state.soundEnabled ? '#BDE6F9' : '#FFFFFF'}
                onClick={() => {
                  const next = !state.soundEnabled;
                  dispatch({ type: 'SET_SOUND', enabled: next });
                  sfxEngine.setEnabled(next);
                }}
              >
                <span>Sound: {state.soundEnabled ? 'ON' : 'OFF'}</span>
              </StorybookButton>
            </div>

            <div className="flex justify-end pt-1">
              {!confirmReset ? (
                <StorybookButton color="#FFADAD" onClick={() => setConfirmReset(true)}>
                  <span>Reset Progress</span>
                </StorybookButton>
              ) : (
                <StorybookButton
                  color="#FF6B6B"
                  onClick={() => {
                    dispatch({ type: 'RESET_PROGRESS' });
                    setConfirmReset(false);
                  }}
                >
                  <span>Confirm Reset</span>
                </StorybookButton>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
