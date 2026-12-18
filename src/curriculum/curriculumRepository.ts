import {
  COZY_HOME_ISLAND,
  COZY_HOME_TRAIN_BLOCKS,
  COZY_HOME_WORDS,
  TREEHOUSE_FURNITURE,
  TREEHOUSE_PETS,
} from './data/cozyHome';
import {
  FRUIT_MEADOW_ISLAND,
  FRUIT_MEADOW_TRAIN_BLOCKS,
  FRUIT_MEADOW_WORDS,
} from './data/fruitMeadow';
import type {
  DifficultyTier,
  FurnitureDefinition,
  IslandConfig,
  IslandId,
  PetDefinition,
  WordItem,
  WordTrainBlock,
} from './types';

const ISLANDS: IslandConfig[] = [FRUIT_MEADOW_ISLAND, COZY_HOME_ISLAND];
const ALL_WORDS: WordItem[] = [...FRUIT_MEADOW_WORDS, ...COZY_HOME_WORDS];
const ALL_BLOCKS: WordTrainBlock[] = [
  ...FRUIT_MEADOW_TRAIN_BLOCKS,
  ...COZY_HOME_TRAIN_BLOCKS,
];

/** Returns all configured islands in progression order. */
export function getIslands(): IslandConfig[] {
  return ISLANDS;
}

/** Looks up an island config by id, falling back to Fruit Meadow. */
export function getIslandById(id: IslandId): IslandConfig {
  return ISLANDS.find((island) => island.id === id) ?? FRUIT_MEADOW_ISLAND;
}

/** Returns all 60 curriculum words across both islands. */
export function getAllWords(): WordItem[] {
  return ALL_WORDS;
}

/** Returns words for a given island, optionally filtered by maximum difficulty tier. */
export function getWordsForIsland(
  islandId: IslandId,
  tier?: DifficultyTier
): WordItem[] {
  return ALL_WORDS.filter(
    (word) => word.islandId === islandId && (tier === undefined || word.minTier <= tier)
  );
}

/** Returns WordTrain blocks for an island, or across all islands when requested. */
export function getTrainBlocks(
  islandId?: IslandId,
  includeAllIslands = false
): WordTrainBlock[] {
  if (includeAllIslands || !islandId) {
    return ALL_BLOCKS;
  }
  return ALL_BLOCKS.filter((block) => block.islandId === islandId);
}

/** Returns all unlockable treehouse pets. */
export function getAllPets(): PetDefinition[] {
  return TREEHOUSE_PETS;
}

/** Returns all unlockable treehouse furniture items. */
export function getAllFurniture(): FurnitureDefinition[] {
  return TREEHOUSE_FURNITURE;
}
