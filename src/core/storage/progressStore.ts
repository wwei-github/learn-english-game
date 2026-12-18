import type { MasteryRecord } from '../../curriculum/leitnerScheduler';
import type { DifficultyTier, IslandId } from '../../curriculum/types';

export const PROGRESS_SCHEMA_VERSION = 1;
const STORAGE_KEY = 'wordling_island_progress_v1';

export interface TreehousePlacement {
  itemId: string;
  kind: 'pet' | 'furniture';
  x: number;
  y: number;
}

export interface ProgressState {
  schemaVersion: number;
  selectedTier: DifficultyTier;
  totalStars: number;
  parentUnlockAll: boolean;
  sillyModeEnabled: boolean;
  soundEnabled: boolean;
  voiceEnabled: boolean;
  wordMastery: Record<string, MasteryRecord>;
  unlockedStickers: string[];
  unlockedPets: string[];
  unlockedFurniture: string[];
  completedTrainIslands: IslandId[];
  treehouseLayout: TreehousePlacement[];
}

/** Creates the initial default progress state for a fresh player. */
export function createDefaultProgressState(): ProgressState {
  return {
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    selectedTier: 1,
    totalStars: 0,
    parentUnlockAll: false,
    sillyModeEnabled: false,
    soundEnabled: true,
    voiceEnabled: true,
    wordMastery: {},
    unlockedStickers: [],
    unlockedPets: ['pet-fox'],
    unlockedFurniture: ['furn-bed'],
    completedTrainIslands: [],
    treehouseLayout: [
      { itemId: 'furn-bed', kind: 'furniture', x: 0.68, y: 0.72 },
      { itemId: 'pet-fox', kind: 'pet', x: 0.34, y: 0.74 },
    ],
  };
}

/** Loads persisted progress from Storage, falling back safely on missing or corrupt data. */
export function loadProgressState(
  storage: Storage | undefined = typeof window !== 'undefined' ? window.localStorage : undefined
): ProgressState {
  if (!storage) return createDefaultProgressState();
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgressState();
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    if (!parsed || parsed.schemaVersion !== PROGRESS_SCHEMA_VERSION) {
      return createDefaultProgressState();
    }
    return { ...createDefaultProgressState(), ...parsed };
  } catch {
    return createDefaultProgressState();
  }
}

/** Persists progress state to Storage while ignoring quota/storage errors. */
export function saveProgressState(
  state: ProgressState,
  storage: Storage | undefined = typeof window !== 'undefined' ? window.localStorage : undefined
): void {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors cleanly
  }
}
