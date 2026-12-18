import type { DifficultyTier, IslandId, WordItem } from './types';

export type GameKind = 'feed-monster' | 'word-train' | 'bubble-pop';
export type SkillTag = 'listening' | 'phonics' | 'spelling' | 'grammar';
export type MasteryBox = 0 | 1 | 2 | 3 | 4;

export interface MasteryRecord {
  wordId: string;
  box: MasteryBox;
  correctCount: number;
  attemptCount: number;
  seenGames: GameKind[];
  passedPhonics: boolean;
  passedSpelling: boolean;
  passedGrammar: boolean;
  lastPromotedAt: number;
  nextReviewAt: number;
}

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

const BOX_INTERVALS_MS: Record<MasteryBox, number> = {
  0: 0,
  1: 12 * HOUR,
  2: 3 * DAY,
  3: 7 * DAY,
  4: 14 * DAY,
};

/** Creates a fresh Box 0 mastery record for a curriculum word. */
export function createInitialMastery(wordId: string): MasteryRecord {
  return {
    wordId,
    box: 0,
    correctCount: 0,
    attemptCount: 0,
    seenGames: [],
    passedPhonics: false,
    passedSpelling: false,
    passedGrammar: false,
    lastPromotedAt: 0,
    nextReviewAt: 0,
  };
}

/** Checks whether a record satisfies tier-specific diversity/skill criteria for Box 4. */
export function meetsMasteryCriteria(record: MasteryRecord, tier: DifficultyTier): boolean {
  if (tier === 1) {
    return record.seenGames.length >= 2;
  }
  if (tier === 2) {
    return record.passedPhonics || record.passedGrammar;
  }
  return record.passedSpelling && record.passedGrammar;
}

/** Returns true when a word has reached Box 4 True Mastery. */
export function isWordFullyMastered(record?: MasteryRecord): boolean {
  return record?.box === 4;
}

/** Returns true when a Box 4 word is due for a golden-polish refresh review. */
export function needsPolish(record: MasteryRecord | undefined, nowMs: number): boolean {
  return Boolean(record && record.box === 4 && record.nextReviewAt <= nowMs);
}

/** Returns true when a learned word (Box 1-4) is due for review. */
export function isWordDue(record: MasteryRecord | undefined, nowMs: number): boolean {
  return Boolean(record && record.box >= 1 && record.nextReviewAt <= nowMs);
}

/** Updates a word's Leitner box and skill badges after an attempt. */
export function recordAnswer(
  record: MasteryRecord,
  params: {
    isCorrect: boolean;
    firstTry: boolean;
    assisted: boolean;
    gameKind: GameKind;
    tier: DifficultyTier;
    skillTag?: SkillTag;
    nowMs: number;
  }
): MasteryRecord {
  const { isCorrect, firstTry, assisted, gameKind, tier, skillTag, nowMs } = params;
  const seenGames = record.seenGames.includes(gameKind)
    ? record.seenGames
    : [...record.seenGames, gameKind];
  const unassistedFirstTry = isCorrect && firstTry && !assisted;
  const passedPhonics = record.passedPhonics || (unassistedFirstTry && skillTag === 'phonics');
  const passedSpelling = record.passedSpelling || (unassistedFirstTry && skillTag === 'spelling');
  const passedGrammar = record.passedGrammar || (unassistedFirstTry && skillTag === 'grammar');

  const updatedBase: MasteryRecord = {
    ...record,
    seenGames,
    passedPhonics,
    passedSpelling,
    passedGrammar,
    correctCount: record.correctCount + (isCorrect ? 1 : 0),
    attemptCount: record.attemptCount + 1,
  };

  if (!isCorrect) {
    if (record.box === 4) {
      return { ...updatedBase, box: 4, nextReviewAt: nowMs };
    }
    return {
      ...updatedBase,
      box: record.box === 0 ? 0 : 1,
      nextReviewAt: nowMs,
    };
  }

  if (!unassistedFirstTry) {
    return updatedBase;
  }

  // Refresh overdue Mastered word without dropping its crown
  if (record.box === 4) {
    return {
      ...updatedBase,
      box: 4,
      lastPromotedAt: nowMs,
      nextReviewAt: nowMs + BOX_INTERVALS_MS[4],
    };
  }

  const canPromoteByTime = record.box === 0 || nowMs >= record.nextReviewAt;
  if (!canPromoteByTime) {
    return updatedBase;
  }

  let nextBox = Math.min(4, record.box + 1) as MasteryBox;
  if (nextBox === 4 && !meetsMasteryCriteria(updatedBase, tier)) {
    nextBox = 3;
  }

  return {
    ...updatedBase,
    box: nextBox,
    lastPromotedAt: nextBox > record.box ? nowMs : record.lastPromotedAt,
    nextReviewAt: nextBox > record.box ? nowMs + BOX_INTERVALS_MS[nextBox] : record.nextReviewAt,
  };
}

/** Selects words weighted toward due reviews and unseen words ahead of scheduled ones. */
export function selectWeightedWords(
  words: WordItem[],
  masteryMap: Record<string, MasteryRecord>,
  count: number,
  nowMs: number,
  randomFn: () => number = Math.random
): WordItem[] {
  const scored = words.map((word) => {
    const rec = masteryMap[word.id];
    let priority = 2;
    if (!rec || rec.box === 0) {
      priority = 3;
    } else if (rec.nextReviewAt <= nowMs) {
      priority = 4;
    } else if (rec.box === 4) {
      priority = 0;
    } else {
      priority = 1;
    }
    return { word, priority, tie: randomFn() };
  });

  scored.sort((a, b) => b.priority - a.priority || a.tie - b.tie);
  return scored.slice(0, Math.min(count, scored.length)).map((s) => s.word);
}

/** Composes an interleaved round starting with a warm-up win, then new/learning and due words. */
export function composeRoundWords(
  words: WordItem[],
  masteryMap: Record<string, MasteryRecord>,
  count: number,
  nowMs: number,
  randomFn: () => number = Math.random
): WordItem[] {
  const picked: WordItem[] = [];
  const used = new Set<string>();
  const addWord = (word: WordItem | undefined) => {
    if (word && !used.has(word.id) && picked.length < count) {
      used.add(word.id);
      picked.push(word);
    }
  };

  // Slot 1: Warm-up familiar/learned word for quick confidence win
  const warmUpPool = words.filter((w) => {
    const rec = masteryMap[w.id];
    return rec && rec.box >= 1 && rec.nextReviewAt > nowMs;
  });
  if (warmUpPool.length > 0) {
    addWord(warmUpPool[Math.floor(randomFn() * warmUpPool.length)]);
  }

  // Due words + New/Learning words
  const duePool = words.filter((w) => {
    const rec = masteryMap[w.id];
    return rec && rec.box >= 1 && rec.nextReviewAt <= nowMs;
  });
  const newOrLearningPool = words.filter((w) => {
    const rec = masteryMap[w.id];
    return !rec || rec.box <= 1;
  });

  for (const w of newOrLearningPool.slice(0, 3)) addWord(w);
  for (const w of duePool.slice(0, 2)) addWord(w);

  if (picked.length < count) {
    const fallback = selectWeightedWords(
      words.filter((w) => !used.has(w.id)),
      masteryMap,
      count - picked.length,
      nowMs,
      randomFn
    );
    for (const w of fallback) addWord(w);
  }

  return picked;
}

/** Aggregates total, learning, due, and per-island mastery statistics. */
export function getMasteryStats(
  words: WordItem[],
  masteryMap: Record<string, MasteryRecord>,
  nowMs: number
): {
  totalWords: number;
  masteredCount: number;
  learningCount: number;
  dueCount: number;
  byIsland: Record<IslandId, { total: number; mastered: number }>;
} {
  let masteredCount = 0;
  let learningCount = 0;
  let dueCount = 0;
  const byIsland: Record<IslandId, { total: number; mastered: number }> = {
    'fruit-meadow': { total: 0, mastered: 0 },
    'cozy-home': { total: 0, mastered: 0 },
  };

  for (const word of words) {
    byIsland[word.islandId].total += 1;
    const rec = masteryMap[word.id];
    if (!rec || rec.box === 0) continue;
    if (rec.box === 4) {
      masteredCount += 1;
      byIsland[word.islandId].mastered += 1;
    } else {
      learningCount += 1;
    }
    if (isWordDue(rec, nowMs)) {
      dueCount += 1;
    }
  }

  return {
    totalWords: words.length,
    masteredCount,
    learningCount,
    dueCount,
    byIsland,
  };
}
