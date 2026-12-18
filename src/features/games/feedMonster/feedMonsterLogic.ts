import { getWordsForIsland } from '../../../curriculum/curriculumRepository';
import { composeRoundWords, type MasteryRecord } from '../../../curriculum/leitnerScheduler';
import type { DifficultyTier, IslandId, WordItem } from '../../../curriculum/types';

export interface MonsterPrompt {
  targetWord: WordItem;
  targetCount: number;
  spokenOrder: string;
  options: WordItem[];
}

/** Generates a golden-ratio round of Feed the Monster prompts adapted to island and tier. */
export function generateFeedMonsterPrompts(
  islandId: IslandId,
  tier: DifficultyTier,
  masteryMap: Record<string, MasteryRecord>,
  count = 5
): MonsterPrompt[] {
  const pool = getWordsForIsland(islandId, tier).filter(
    (w) =>
      w.category === 'fruit' ||
      w.category === 'animal' ||
      w.category === 'object' ||
      w.category === 'furniture'
  );
  const targets = composeRoundWords(pool, masteryMap, count, Date.now());

  return targets.map((targetWord) => {
    const targetCount = tier === 1 ? 1 : 2;
    const distractors = pool.filter((w) => w.id !== targetWord.id).slice(0, 3);
    const options = [targetWord, ...distractors].sort((a, b) => a.id.localeCompare(b.id));
    const spokenOrder =
      tier === 1
        ? `I want ${targetWord.article} ${targetWord.word}!`
        : tier === 2
        ? `Give me ${targetCount} ${targetWord.plural}!`
        : `Give me ${targetCount} ${targetWord.plural}, please!`;
    return { targetWord, targetCount, spokenOrder, options };
  });
}
