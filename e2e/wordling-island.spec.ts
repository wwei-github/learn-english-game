import { expect, test, type Page } from '@playwright/test';

function trackRuntimeErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      errors.push(`console.error: ${msg.text()}`);
    }
  });
  return errors;
}

test.describe('Wordling Island E2E', () => {
  test('renders HomeMap cleanly in landscape, has zero Chinese, and shows portrait hint when rotated', async ({
    page,
  }) => {
    const errors = trackRuntimeErrors(page);
    await page.goto('/');

    await expect(page.getByText('Fruit Meadow')).toBeVisible();
    await expect(page.getByText('Cozy Home')).toBeVisible();
    await expect(page.getByTestId('island-lock-cozy-home')).toBeVisible();
    await expect(page.getByTestId('hud-mastered-count')).toHaveText('👑 0 / 60');
    await expect(page.getByText('⭐ 0')).toBeVisible();
    await expect(page.getByText('Level 1')).toBeVisible();
    await expect(page.getByRole('button', { name: '🏡 Treehouse' })).toBeVisible();
    await expect(page.getByRole('button', { name: '📘 Stickers' })).toBeVisible();
    await expect(page.getByTestId('portrait-rotate-hint')).toHaveCount(0);

    const layoutCheck = await page.evaluate(() => ({
      hasChinese: /[\u4e00-\u9fff]/.test(document.body.innerText),
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(layoutCheck.hasChinese).toBe(false);
    expect(layoutCheck.scrollWidth).toBeLessThanOrEqual(layoutCheck.innerWidth);

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.getByTestId('portrait-rotate-hint')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('Feed the Monster shows Warm Intro, humorous error re-queue, and 2-miss scaffolding', async ({
    page,
  }) => {
    const errors = trackRuntimeErrors(page);
    await page.goto('/');

    await page.getByRole('button', { name: '👾 Feed' }).click();
    await expect(page.getByTestId('warm-intro-card')).toBeVisible();
    await page.getByTestId('warm-intro-go').click();
    await expect(page.getByTestId('warm-intro-card')).toHaveCount(0);

    const bubble = page.getByTestId('monster-speech-bubble');
    await expect(bubble).toHaveText(/I want|Give me/);
    const orderText = await bubble.innerText();
    const options = page.locator('[data-testid^="food-option-"]');
    expect(await options.count()).toBe(4);

    // Find a distractor whose id is not in the singular order ("I want a/an <word>!")
    const orderWords = orderText.toLowerCase().replace(/[^a-z\s]/g, '').split(/\s+/);
    let wrongTestId = '';
    for (let i = 0; i < (await options.count()); i += 1) {
      const testId = await options.nth(i).getAttribute('data-testid');
      const wordId = testId?.replace('food-option-', '') ?? '';
      if (!orderWords.includes(wordId)) {
        wrongTestId = testId!;
        break;
      }
    }
    expect(wrongTestId).not.toBe('');

    // First miss triggers burp message and re-queues into 6-question round
    await page.getByTestId(wrongTestId).click();
    await expect(page.getByText(/Oops! That's/)).toBeVisible();
    await expect(page.getByText('1 / 6')).toBeVisible();

    // Second miss triggers 2-choice scaffolding
    await page.getByTestId(wrongTestId).click();
    expect(await page.locator('[data-testid^="food-option-"]').count()).toBe(2);

    await page.getByRole('button', { name: '← Map' }).click();
    await expect(page.getByText('Fruit Meadow')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('Word Train catches agreement mismatch, acts out valid trains, and awards 4 stars', async ({
    page,
  }) => {
    const errors = trackRuntimeErrors(page);
    await page.goto('/');

    // Unlock all islands via Parent Gate
    await page.getByTestId('parent-gate-button').click();
    await expect(page.getByTestId('parent-math-challenge')).toBeVisible();
    await page.getByTestId('math-option-7').click();
    await page.getByTestId('unlock-all-toggle').click();
    await page.getByTestId('close-parent-gate').click();

    await expect(page.getByTestId('island-lock-cozy-home')).toHaveCount(0);
    await page.getByRole('button', { name: '🚂 Train' }).nth(1).click();

    // Mismatched subject/verb bounces
    await page.getByTestId('train-block-sub-cats').click();
    await page.getByTestId('train-block-verb-is-sleeping').click();
    await page.getByTestId('train-block-comp-on-bed').click();
    await page.getByTestId('train-go-btn').click();
    await expect(page.getByTestId('train-bounce-hint')).toBeVisible();

    // Fix verb and run 3 valid trains
    await page.getByTestId('train-block-verb-are-sleeping').click();
    await page.getByTestId('train-go-btn').click();
    await expect(page.getByTestId('live-sentence-stage')).toContainText(
      'The cats are sleeping on the bed!'
    );

    await page.getByTestId('train-block-sub-cat').click();
    await page.getByTestId('train-block-verb-is-sleeping').click();
    await page.getByTestId('train-go-btn').click();

    await page.getByTestId('train-go-btn').click();
    await expect(page.getByTestId('round-summary')).toBeVisible();
    await page.getByRole('button', { name: 'Back to Map' }).click();

    await expect(page.getByText('⭐ 4')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('Bubble Pop adapts across Level 1, Level 2, and Level 3', async ({ page }) => {
    const errors = trackRuntimeErrors(page);
    await page.goto('/');

    // Level 1: Picture bubbles
    await page.getByRole('button', { name: '🫧 Pop' }).click();
    await page.getByTestId('warm-intro-go').click();
    expect(await page.locator('[data-testid^="bubble-item-"]').count()).toBeGreaterThanOrEqual(3);
    await page.getByRole('button', { name: '← Map' }).click();

    // Switch to Level 2 (phonics gap)
    await page.getByTestId('parent-gate-button').click();
    await page.getByTestId('math-option-7').click();
    await page.getByRole('button', { name: 'Level 2' }).click();
    await page.getByTestId('close-parent-gate').click();

    await page.getByRole('button', { name: '🫧 Pop' }).click();
    await page.getByTestId('warm-intro-go').click();
    expect(await page.locator('[data-testid^="bubble-letter-"]').count()).toBeGreaterThanOrEqual(3);
    await expect(page.locator('.tracking-widest')).toContainText('_');
    await page.getByRole('button', { name: '← Map' }).click();

    // Switch to Level 3 (full spelling)
    await page.getByTestId('parent-gate-button').click();
    await page.getByTestId('math-option-7').click();
    await page.getByRole('button', { name: 'Level 3' }).click();
    await page.getByTestId('close-parent-gate').click();

    await page.getByRole('button', { name: '🫧 Pop' }).click();
    await page.getByTestId('warm-intro-go').click();
    expect(await page.locator('[data-testid^="bubble-letter-"]').count()).toBeGreaterThanOrEqual(3);
    expect(errors).toEqual([]);
  });

  test('displays accurate Mastered Count across HomeMap, Sticker Book filters, and Parent Gate', async ({
    page,
  }) => {
    const errors = trackRuntimeErrors(page);
    await page.goto('/');

    await page.evaluate(() => {
      const state = {
        schemaVersion: 1,
        selectedTier: 1,
        totalStars: 5,
        parentUnlockAll: false,
        sillyModeEnabled: false,
        soundEnabled: true,
        voiceEnabled: true,
        wordMastery: {
          apple: {
            wordId: 'apple',
            box: 4,
            correctCount: 5,
            attemptCount: 5,
            seenGames: ['feed-monster', 'bubble-pop'],
            passedPhonics: false,
            passedSpelling: false,
            passedGrammar: false,
            lastPromotedAt: 1000,
            nextReviewAt: 1,
          },
          cat: {
            wordId: 'cat',
            box: 2,
            correctCount: 2,
            attemptCount: 2,
            seenGames: ['feed-monster'],
            passedPhonics: false,
            passedSpelling: false,
            passedGrammar: false,
            lastPromotedAt: 1000,
            nextReviewAt: Date.now() + 86_400_000,
          },
        },
        unlockedStickers: ['apple', 'cat'],
        unlockedPets: ['pet-fox'],
        unlockedFurniture: ['furn-bed'],
        completedTrainIslands: [],
        treehouseLayout: [
          { itemId: 'furn-bed', kind: 'furniture', x: 0.68, y: 0.72 },
          { itemId: 'pet-fox', kind: 'pet', x: 0.34, y: 0.74 },
        ],
      };
      window.localStorage.setItem('wordling_island_progress_v1', JSON.stringify(state));
    });

    await page.reload();
    await expect(page.getByTestId('hud-mastered-count')).toHaveText('👑 1 / 60');

    await page.getByTestId('hud-mastered-count').click();
    await expect(page.getByTestId('sticker-mastered-count')).toHaveText('👑 1 / 60');

    await page.getByRole('button', { name: '👑 Mastered' }).click();
    await expect(page.getByTestId('art-apple')).toBeVisible();
    await expect(page.getByTestId('art-cat')).toHaveCount(0);

    await page.getByRole('button', { name: '💧 Review' }).click();
    await expect(page.getByTestId('art-apple')).toBeVisible();

    await page.getByRole('button', { name: '← Map' }).click();
    await page.getByTestId('parent-gate-button').click();
    await page.getByTestId('math-option-7').click();
    await expect(page.getByTestId('parent-mastery-summary')).toContainText('Mastered: 1 / 60');
    await expect(page.getByTestId('parent-mastery-summary')).toContainText('Learning: 1');
    expect(errors).toEqual([]);
  });

  test('Treehouse unlocks gift milestone and persists unlocked items across reload', async ({
    page,
  }) => {
    const errors = trackRuntimeErrors(page);
    await page.goto('/');

    await page.evaluate(() => {
      const raw = window.localStorage.getItem('wordling_island_progress_v1');
      const state = raw ? JSON.parse(raw) : { schemaVersion: 1 };
      state.totalStars = 10;
      window.localStorage.setItem('wordling_island_progress_v1', JSON.stringify(state));
    });

    await page.reload();
    await page.getByRole('button', { name: '🏡 Treehouse' }).click();
    await expect(page.getByTestId('treehouse-stage')).toBeVisible();

    await page.getByTestId('treehouse-gift-btn').click();
    await expect(page.getByTestId('treehouse-banner')).toHaveText('Yay! Cozy Chair!');
    await expect(page.getByTestId('art-chair')).toBeVisible();

    await page.reload();
    await page.getByRole('button', { name: '🏡 Treehouse' }).click();
    await expect(page.getByTestId('art-chair')).toBeVisible();
    expect(errors).toEqual([]);
  });
});
