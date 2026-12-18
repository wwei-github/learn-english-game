import type { DifficultyTier, IslandId, WordCategory, WordItem } from '../types';

/** Creates a factory function that builds WordItem entries bound to a specific island. */
export function createWordFactory(islandId: IslandId) {
  return (
    id: string,
    word: string,
    category: WordCategory,
    minTier: DifficultyTier,
    color: string,
    missingIndex: number,
    phonemes: string[],
    plural = `${word}s`
  ): WordItem => ({
    id,
    word,
    plural,
    article: /^[aeiou]/i.test(word) ? 'an' : 'a',
    islandId,
    category,
    minTier,
    color,
    phonics: { missingIndex, phonemes },
    audioKey: id,
  });
}
