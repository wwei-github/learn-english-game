import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react';
import {
  loadProgressState,
  saveProgressState,
  type ProgressState,
} from '../core/storage/progressStore';
import { progressReducer, type ProgressAction } from './progressReducer';

interface GameContextValue {
  state: ProgressState;
  dispatch: Dispatch<ProgressAction>;
}

const GameContext = createContext<GameContextValue | null>(null);

/** Provides global persisted game progress state and dispatch to child components. */
export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(progressReducer, undefined, () => loadProgressState());

  useEffect(() => {
    saveProgressState(state);
  }, [state]);

  return (
    <GameContext.Provider value={{ state, dispatch }}>
      {children}
    </GameContext.Provider>
  );
}

/** Reads the GameContext value; throws if called outside GameProvider. */
export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}
