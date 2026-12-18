import { describe, expect, it } from 'vitest';
import {
  getAllFurniture,
  getAllPets,
  getAllWords,
  getIslandById,
  getIslands,
  getTrainBlocks,
  getWordsForIsland,
} from '../curriculumRepository';

describe('curriculumRepository', () => {
  it('provides 2 islands and 60 unique words (30 per island)', () => {
    const islands = getIslands();
    expect(islands).toHaveLength(2);

    const allWords = getAllWords();
    expect(allWords).toHaveLength(60);
    expect(new Set(allWords.map((w) => w.id)).size).toBe(60);

    expect(getWordsForIsland('fruit-meadow')).toHaveLength(30);
    expect(getWordsForIsland('cozy-home')).toHaveLength(30);
  });

  it('filters island words by difficulty tier and looks up islands by id', () => {
    expect(getIslandById('fruit-meadow').unlockStars).toBe(0);
    expect(getIslandById('cozy-home').unlockStars).toBe(12);

    const tier1 = getWordsForIsland('fruit-meadow', 1);
    const tier2 = getWordsForIsland('fruit-meadow', 2);
    const tier3 = getWordsForIsland('fruit-meadow', 3);
    expect(tier1.length).toBeGreaterThan(0);
    expect(tier1.every((w) => w.minTier <= 1)).toBe(true);
    expect(tier2.length).toBeGreaterThan(tier1.length);
    expect(tier3).toHaveLength(30);
  });

  it('has valid phonics metadata for every word', () => {
    for (const word of getAllWords()) {
      expect(word.phonics.phonemes.length).toBeGreaterThan(0);
      expect(word.phonics.missingIndex).toBeGreaterThanOrEqual(0);
      expect(word.phonics.missingIndex).toBeLessThan(word.phonics.phonemes.length);
    }
  });

  it('provides word train blocks across subject, verb, and complement roles', () => {
    const blocks = getTrainBlocks(undefined, true);
    expect(blocks.some((b) => b.role === 'subject')).toBe(true);
    expect(blocks.some((b) => b.role === 'verb')).toBe(true);
    expect(blocks.some((b) => b.role === 'complement')).toBe(true);

    const fruitBlocks = getTrainBlocks('fruit-meadow');
    expect(fruitBlocks.length).toBeGreaterThan(0);
    expect(fruitBlocks.every((b) => b.islandId === 'fruit-meadow')).toBe(true);
  });

  it('provides pets and furniture for the treehouse', () => {
    expect(getAllPets().length).toBeGreaterThanOrEqual(3);
    expect(getAllFurniture().length).toBeGreaterThanOrEqual(6);
  });
});
