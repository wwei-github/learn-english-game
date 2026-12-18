import { describe, expect, it } from 'vitest';
import {
  composeRoundWords,
  createInitialMastery,
  getMasteryStats,
  isWordFullyMastered,
  needsPolish,
  recordAnswer,
  selectWeightedWords,
} from '../leitnerScheduler';
import { getAllWords, getTrainBlocks, getWordsForIsland } from '../curriculumRepository';
import { validateWordTrain } from '../wordTrainValidator';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

describe('LeitnerScheduler 5-level True Mastery', () => {
  it('blocks same-day double promotion and blocks promotion on assisted or retry answers', () => {
    const t0 = 10_000_000;
    const initial = createInitialMastery('apple');

    const box1 = recordAnswer(initial, {
      isCorrect: true,
      firstTry: true,
      assisted: false,
      gameKind: 'feed-monster',
      tier: 1,
      skillTag: 'listening',
      nowMs: t0,
    });
    expect(box1.box).toBe(1);

    // Same-day repeat does not jump to box 2
    const sameDay = recordAnswer(box1, {
      isCorrect: true,
      firstTry: true,
      assisted: false,
      gameKind: 'bubble-pop',
      tier: 1,
      skillTag: 'listening',
      nowMs: t0 + 5 * 60 * 1000,
    });
    expect(sameDay.box).toBe(1);

    // Retry or assisted answer after interval does not promote
    const assistedAfterDue = recordAnswer(box1, {
      isCorrect: true,
      firstTry: false,
      assisted: true,
      gameKind: 'bubble-pop',
      tier: 1,
      skillTag: 'listening',
      nowMs: t0 + 13 * HOUR,
    });
    expect(assistedAfterDue.box).toBe(1);
  });

  it('requires spaced intervals plus cross-skill/game diversity to reach Box 4 Mastered', () => {
    const t0 = 10_000_000;
    let rec = createInitialMastery('cat');

    // Day 0 -> Box 1
    rec = recordAnswer(rec, { isCorrect: true, firstTry: true, assisted: false, gameKind: 'feed-monster', tier: 2, skillTag: 'listening', nowMs: t0 });
    expect(rec.box).toBe(1);

    // +13h -> Box 2
    rec = recordAnswer(rec, { isCorrect: true, firstTry: true, assisted: false, gameKind: 'feed-monster', tier: 2, skillTag: 'listening', nowMs: t0 + 13 * HOUR });
    expect(rec.box).toBe(2);

    // +3d -> Box 3
    rec = recordAnswer(rec, { isCorrect: true, firstTry: true, assisted: false, gameKind: 'feed-monster', tier: 2, skillTag: 'listening', nowMs: t0 + 13 * HOUR + 3 * DAY + 1000 });
    expect(rec.box).toBe(3);

    // +7d in same game without phonics/grammar -> stays Box 3 for Tier 2
    const stillBox3 = recordAnswer(rec, { isCorrect: true, firstTry: true, assisted: false, gameKind: 'feed-monster', tier: 2, skillTag: 'listening', nowMs: t0 + 13 * HOUR + 11 * DAY });
    expect(stillBox3.box).toBe(3);
    expect(isWordFullyMastered(stillBox3)).toBe(false);

    // Passing phonics/grammar promotes to Box 4 Mastered
    const box4 = recordAnswer(stillBox3, { isCorrect: true, firstTry: true, assisted: false, gameKind: 'bubble-pop', tier: 2, skillTag: 'phonics', nowMs: t0 + 13 * HOUR + 11 * DAY + 500 });
    expect(box4.box).toBe(4);
    expect(isWordFullyMastered(box4)).toBe(true);
  });

  it('keeps Box 4 golden status and flags needsPolish when overdue or missed', () => {
    const t0 = 1_000_000;
    const mastered = {
      ...createInitialMastery('apple'),
      box: 4 as const,
      seenGames: ['feed-monster' as const, 'bubble-pop' as const],
      nextReviewAt: t0 + 14 * DAY,
    };
    const missed = recordAnswer(mastered, {
      isCorrect: false,
      firstTry: true,
      assisted: false,
      gameKind: 'feed-monster',
      tier: 1,
      nowMs: t0 + 15 * DAY,
    });
    expect(missed.box).toBe(4);
    expect(needsPolish(missed, t0 + 15 * DAY)).toBe(true);
  });

  it('composes interleaved round with warm-up, new/learning, and due words', () => {
    const words = getWordsForIsland('fruit-meadow').slice(0, 8);
    const now = 50_000_000;
    const masteryMap = {
      [words[0].id]: { ...createInitialMastery(words[0].id), box: 2 as const, nextReviewAt: now + 5 * DAY },
      [words[1].id]: { ...createInitialMastery(words[1].id), box: 1 as const, nextReviewAt: now - 1000 },
    };
    const round = composeRoundWords(words, masteryMap, 5, now, () => 0.1);
    expect(round).toHaveLength(5);
    expect(round[0].id).toBe(words[0].id);
    expect(round.map((w) => w.id)).toContain(words[1].id);
  });

  it('prioritizes due and new words ahead of future-scheduled words', () => {
    const words = getWordsForIsland('fruit-meadow').slice(0, 4);
    const now = 10_000_000;
    const masteryMap = {
      [words[0].id]: { ...createInitialMastery(words[0].id), box: 4 as const, nextReviewAt: now + 999_999 },
      [words[1].id]: { ...createInitialMastery(words[1].id), box: 1 as const, nextReviewAt: now - 1000 },
    };
    const picked = selectWeightedWords(words, masteryMap, 2, now, () => 0);
    expect(picked.map((w) => w.id)).toContain(words[1].id);
    expect(picked.map((w) => w.id)).not.toContain(words[0].id);
  });

  it('computes accurate total and per-island mastery counts', () => {
    const allWords = getAllWords();
    const now = 10_000_000;
    const masteryMap = {
      apple: { ...createInitialMastery('apple'), box: 4 as const, nextReviewAt: now + 5 * DAY },
      cat: { ...createInitialMastery('cat'), box: 4 as const, nextReviewAt: now - 100 },
      dog: { ...createInitialMastery('dog'), box: 1 as const, nextReviewAt: now + DAY },
    };
    const stats = getMasteryStats(allWords, masteryMap, now);
    expect(stats.totalWords).toBe(60);
    expect(stats.masteredCount).toBe(2);
    expect(stats.learningCount).toBe(1);
    expect(stats.dueCount).toBe(1);
    expect(stats.byIsland['fruit-meadow'].mastered).toBe(1);
    expect(stats.byIsland['cozy-home'].mastered).toBe(1);
  });

  it('requires both spelling and grammar for Tier 3 Box 4 and resets Box 2/3 to Box 1 on wrong answer', () => {
    const t0 = 10_000_000;
    let rec = createInitialMastery('banana');
    rec = recordAnswer(rec, { isCorrect: true, firstTry: true, assisted: false, gameKind: 'feed-monster', tier: 3, skillTag: 'spelling', nowMs: t0 });
    rec = recordAnswer(rec, { isCorrect: true, firstTry: true, assisted: false, gameKind: 'bubble-pop', tier: 3, skillTag: 'spelling', nowMs: t0 + 13 * HOUR });
    rec = recordAnswer(rec, { isCorrect: true, firstTry: true, assisted: false, gameKind: 'feed-monster', tier: 3, skillTag: 'spelling', nowMs: t0 + 13 * HOUR + 3 * DAY + 100 });
    expect(rec.box).toBe(3);

    // Spelling alone is insufficient for Tier 3 Box 4
    const missingGrammar = recordAnswer(rec, { isCorrect: true, firstTry: true, assisted: false, gameKind: 'bubble-pop', tier: 3, skillTag: 'spelling', nowMs: t0 + 13 * HOUR + 11 * DAY });
    expect(missingGrammar.box).toBe(3);

    // Passing grammar completes Tier 3 Box 4
    const box4 = recordAnswer(missingGrammar, { isCorrect: true, firstTry: true, assisted: false, gameKind: 'word-train', tier: 3, skillTag: 'grammar', nowMs: t0 + 13 * HOUR + 11 * DAY + 500 });
    expect(box4.box).toBe(4);

    // Wrong answer on Box 3 drops to Box 1 immediately due
    const wrong = recordAnswer(rec, { isCorrect: false, firstTry: true, assisted: false, gameKind: 'feed-monster', tier: 3, nowMs: t0 + 4 * DAY });
    expect(wrong.box).toBe(1);
    expect(wrong.nextReviewAt).toBe(t0 + 4 * DAY);
  });
});

describe('WordTrainValidator', () => {
  const blocks = getTrainBlocks(undefined, true);
  const byId = (id: string) => blocks.find((b) => b.id === id)!;

  it('rejects plural subject with singular verb', () => {
    const result = validateWordTrain(
      {
        subject: byId('sub-cats'),
        verb: byId('verb-is-sleeping'),
        complement: byId('comp-on-bed'),
      },
      false
    );
    expect(result.valid).toBe(false);
    expect(result.reason).toBe('subject-verb-agreement');
    expect(result.suggestedHintRole).toBe('verb');
  });

  it('blocks silly combinations when sillyMode is off and allows them when on', () => {
    const sillyCombo = {
      subject: byId('sub-elephant'),
      verb: byId('verb-is-sleeping'),
      complement: byId('comp-in-cup'),
    };
    expect(validateWordTrain(sillyCombo, false).valid).toBe(false);
    expect(validateWordTrain(sillyCombo, true).valid).toBe(true);
    expect(validateWordTrain(sillyCombo, true).sentence).toBe('The elephant is sleeping in the cup!');
  });

  it('reports missing-part and meaning-mismatch unless sillyMode is enabled', () => {
    const missing = validateWordTrain({ subject: byId('sub-monkey') }, false);
    expect(missing.valid).toBe(false);
    expect(missing.reason).toBe('missing-part');
    expect(missing.suggestedHintRole).toBe('verb');

    const eatPlace = {
      subject: byId('sub-monkey'),
      verb: byId('verb-eats'),
      complement: byId('comp-on-bed'),
    };
    expect(validateWordTrain(eatPlace, false)).toEqual({
      valid: false,
      reason: 'meaning-mismatch',
      suggestedHintRole: 'complement',
      sentence: '',
    });
    expect(validateWordTrain(eatPlace, true).valid).toBe(true);

    const fruitEating = {
      subject: byId('sub-apple'),
      verb: byId('verb-eats'),
      complement: byId('comp-red-apple'),
    };
    expect(validateWordTrain(fruitEating, false).reason).toBe('meaning-mismatch');
    expect(validateWordTrain(fruitEating, false).suggestedHintRole).toBe('subject');
  });
});
