import { useEffect, useState } from 'react';
import { SafePlayStage } from './core/layout/SafePlayStage';
import { GameProvider, useGame } from './state/GameContext';
import { HomeMapScreen, type AppRoute } from './features/homeMap/HomeMapScreen';
import { StickerBookScreen } from './features/stickerBook/StickerBookScreen';
import { FeedMonsterGame } from './features/games/feedMonster/FeedMonsterGame';
import { WordTrainGame } from './features/games/wordTrain/WordTrainGame';
import { BubblePopGame } from './features/games/bubblePop/BubblePopGame';
import { StorybookButton } from './shared/components/StorybookButton';
import { sfxEngine } from './core/audio/sfxEngine';
import { voiceEngine } from './core/audio/voiceEngine';

function AppShell() {
  const [route, setRoute] = useState<AppRoute>({ name: 'home' });
  const { state } = useGame();

  useEffect(() => {
    sfxEngine.setEnabled(state.soundEnabled);
    voiceEngine.setEnabled(state.voiceEnabled);
  }, [state.soundEnabled, state.voiceEnabled]);

  useEffect(() => {
    const unlock = () => {
      sfxEngine.unlock();
      voiceEngine.unlock();
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, []);

  return (
    <SafePlayStage>
      {route.name === 'home' && <HomeMapScreen onNavigate={setRoute} />}
      {route.name === 'feed-monster' && (
        <FeedMonsterGame islandId={route.islandId} onBack={() => setRoute({ name: 'home' })} />
      )}
      {route.name === 'word-train' && (
        <WordTrainGame islandId={route.islandId} onBack={() => setRoute({ name: 'home' })} />
      )}
      {route.name === 'bubble-pop' && (
        <BubblePopGame islandId={route.islandId} onBack={() => setRoute({ name: 'home' })} />
      )}
      {route.name === 'sticker-book' && (
        <StickerBookScreen onBack={() => setRoute({ name: 'home' })} />
      )}
      {route.name === 'treehouse' && (
        <div
          data-testid="route-fallback"
          className="flex-1 flex flex-col items-center justify-center gap-4"
        >
          <div className="text-5xl">🏝️</div>
          <StorybookButton color="#FFE066" onClick={() => setRoute({ name: 'home' })}>
            <span>← Map</span>
          </StorybookButton>
        </div>
      )}
    </SafePlayStage>
  );
}

/** Root Wordling Island application wrapped in global game progress state. */
export function App() {
  return (
    <GameProvider>
      <AppShell />
    </GameProvider>
  );
}

export default App;
