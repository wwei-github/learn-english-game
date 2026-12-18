import { getWordsForIsland } from '../../../curriculum/curriculumRepository';
import { composeRoundWords, type MasteryRecord } from '../../../curriculum/leitnerScheduler';
import type { DifficultyTier, IslandId, WordItem } from '../../../curriculum/types';

export interface BubblePrompt {
  target: WordItem;
  pictureChoices: WordItem[];
  letterChoices: string[];
  missingLetter: string;
}

/** Splits a word around its target phonics missingIndex. */
export function splitPhonicsGap(word: WordItem): {
  prefix: string;
  missingLetter: string;
  suffix: string;
} {
  const idx = Math.min(word.word.length - 1, Math.max(0, word.phonics.missingIndex));
  return {
    prefix: word.word.slice(0, idx),
    missingLetter: word.word[idx],
    suffix: word.word.slice(idx + 1),
  };
}

/** Generates interleaved 5-prompt rounds for picture, phonics gap, and spelling modes. */
export function generateBubblePrompts(
  islandId: IslandId,
  tier: DifficultyTier,
  masteryMap: Record<string, MasteryRecord>,
  count = 5
): BubblePrompt[] {
  const pool = getWordsForIsland(islandId, tier);
  const targets = composeRoundWords(pool, masteryMap, count, Date.now());
  const alphabet = ['a', 'e', 'i', 'o', 'u', 'b', 'c', 'p', 't', 'r', 's'];

  return targets.map((target) => {
    const distractors = pool.filter((w) => w.id !== target.id).slice(0, 3);
    const pictureChoices = [target, ...distractors].sort((a, b) => a.id.localeCompare(b.id));
    const { missingLetter } = splitPhonicsGap(target);
    const extraLetters = alphabet.filter((l) => !target.word.includes(l)).slice(0, 3);
    const letterChoices =
      tier === 3
        ? Array.from(new Set([...target.word.split(''), ...extraLetters.slice(0, 2)])).sort()
        : Array.from(new Set([missingLetter, ...extraLetters])).sort();

    return { target, pictureChoices, letterChoices, missingLetter };
  });
}
