import { useEffect, useState } from 'react';
import { SafePlayStage } from './core/layout/SafePlayStage';
import { GameProvider, useGame } from './state/GameContext';
import { HomeMapScreen, type AppRoute } from './features/homeMap/HomeMapScreen';
import { StickerBookScreen } from './features/stickerBook/StickerBookScreen';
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
      {route.name === 'sticker-book' && (
        <StickerBookScreen onBack={() => setRoute({ name: 'home' })} />
      )}
      {route.name !== 'home' && route.name !== 'sticker-book' && (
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
