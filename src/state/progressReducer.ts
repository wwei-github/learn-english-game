import {
  createDefaultProgressState,
  type ProgressState,
  type TreehousePlacement,
} from '../core/storage/progressStore';
import {
  createInitialMastery,
  recordAnswer,
  type GameKind,
  type SkillTag,
} from '../curriculum/leitnerScheduler';
import type { DifficultyTier, IslandId } from '../curriculum/types';

export const ISLAND_2_STAR_THRESHOLD = 12;

export type ProgressAction =
  | { type: 'SET_TIER'; tier: DifficultyTier }
  | { type: 'ADD_STARS'; amount: number }
  | {
      type: 'RECORD_WORD_RESULT';
      wordId: string;
      isCorrect: boolean;
      firstTry: boolean;
      assisted: boolean;
      gameKind: GameKind;
      skillTag?: SkillTag;
      nowMs?: number;
    }
  | { type: 'COMPLETE_WORD_TRAIN'; islandId: IslandId }
  | { type: 'SET_SILLY_MODE'; enabled: boolean }
  | { type: 'SET_UNLOCK_ALL'; enabled: boolean }
  | { type: 'SET_SOUND'; enabled: boolean }
  | { type: 'SET_VOICE'; enabled: boolean }
  | { type: 'UNLOCK_PET'; petId: string }
  | { type: 'UNLOCK_FURNITURE'; furnitureId: string }
  | { type: 'UPDATE_TREEHOUSE_LAYOUT'; layout: TreehousePlacement[] }
  | { type: 'RESET_PROGRESS' };

/** Returns true when an island is playable via progression stars or Parent Gate unlock. */
export function isIslandUnlocked(state: ProgressState, islandId: IslandId): boolean {
  if (islandId === 'fruit-meadow' || state.parentUnlockAll) return true;
  return state.totalStars >= ISLAND_2_STAR_THRESHOLD;
}

/** Returns true when Silly Mode is unlocked on an island via train completion or Parent Gate. */
export function isSillyModeAvailable(state: ProgressState, islandId: IslandId): boolean {
  return state.parentUnlockAll || state.completedTrainIslands.includes(islandId);
}

/** Pure reducer managing player stars, Leitner mastery, stickers, treehouse, and settings. */
export function progressReducer(
  state: ProgressState,
  action: ProgressAction
): ProgressState {
  switch (action.type) {
    case 'SET_TIER':
      return { ...state, selectedTier: action.tier };
    case 'ADD_STARS':
      return { ...state, totalStars: Math.max(0, state.totalStars + action.amount) };
    case 'RECORD_WORD_RESULT': {
      const prev = state.wordMastery[action.wordId] ?? createInitialMastery(action.wordId);
      const nextRecord = recordAnswer(prev, {
        isCorrect: action.isCorrect,
        firstTry: action.firstTry,
        assisted: action.assisted,
        gameKind: action.gameKind,
        tier: state.selectedTier,
        skillTag: action.skillTag,
        nowMs: action.nowMs ?? Date.now(),
      });
      const unlockedStickers =
        action.isCorrect && !state.unlockedStickers.includes(action.wordId)
          ? [...state.unlockedStickers, action.wordId]
          : state.unlockedStickers;
      return {
        ...state,
        wordMastery: { ...state.wordMastery, [action.wordId]: nextRecord },
        unlockedStickers,
      };
    }
    case 'COMPLETE_WORD_TRAIN': {
      const completed = state.completedTrainIslands.includes(action.islandId)
        ? state.completedTrainIslands
        : [...state.completedTrainIslands, action.islandId];
      return { ...state, completedTrainIslands: completed };
    }
    case 'SET_SILLY_MODE':
      return { ...state, sillyModeEnabled: action.enabled };
    case 'SET_UNLOCK_ALL':
      return { ...state, parentUnlockAll: action.enabled };
    case 'SET_SOUND':
      return { ...state, soundEnabled: action.enabled };
    case 'SET_VOICE':
      return { ...state, voiceEnabled: action.enabled };
    case 'UNLOCK_PET': {
      if (state.unlockedPets.includes(action.petId)) return state;
      const placed = state.treehouseLayout.some((p) => p.itemId === action.petId)
        ? state.treehouseLayout
        : [...state.treehouseLayout, { itemId: action.petId, kind: 'pet' as const, x: 0.45, y: 0.72 }];
      return {
        ...state,
        unlockedPets: [...state.unlockedPets, action.petId],
        treehouseLayout: placed,
      };
    }
    case 'UNLOCK_FURNITURE': {
      if (state.unlockedFurniture.includes(action.furnitureId)) return state;
      const placed = state.treehouseLayout.some((p) => p.itemId === action.furnitureId)
        ? state.treehouseLayout
        : [...state.treehouseLayout, { itemId: action.furnitureId, kind: 'furniture' as const, x: 0.25, y: 0.74 }];
      return {
        ...state,
        unlockedFurniture: [...state.unlockedFurniture, action.furnitureId],
        treehouseLayout: placed,
      };
    }
    case 'UPDATE_TREEHOUSE_LAYOUT':
      return { ...state, treehouseLayout: action.layout };
    case 'RESET_PROGRESS':
      return createDefaultProgressState();
  }
}
