import type { Locator, Page } from '@playwright/test';
import type { VisualAction } from './types';

export async function waitForVisualStability(page: Page, timeoutMs = 700): Promise<void> {
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(timeoutMs);
}

async function firstVisibleLocator(page: Page, selectors: string[]): Promise<Locator | null> {
  for (const selector of selectors) {
    const candidate = page.locator(selector).first();
    if (await candidate.isVisible().catch(() => false)) {
      return candidate;
    }
  }
  return null;
}

async function clickFirstVisible(page: Page, selectors: string[]): Promise<boolean> {
  const target = await firstVisibleLocator(page, selectors);
  if (!target) return false;
  await target.click();
  return true;
}

export const fillLoginFormAction: VisualAction = async ({ page }) => {
  await page.locator('#login-email, input[type="email"]').first().fill('seeded.user@arkived.test');
  await page.locator('#login-password, input[type="password"]').first().fill('ExamplePass!123');
  await waitForVisualStability(page, 300);
};

export const submitInvalidLoginAction: VisualAction = async ({ page }) => {
  await page.locator('#login-email, input[type="email"]').first().fill('seeded.user@arkived.test');
  await page.locator('#login-password, input[type="password"]').first().fill('incorrect-password');
  await page.locator('button[type="submit"]').first().click();
  await waitForVisualStability(page, 1200);
};

export const signupDetailsFilledAction: VisualAction = async ({ page }) => {
  await page.locator('#signup-name').first().fill('Visual Seed User');
  await page.locator('#signup-email').first().fill('visual-seed@arkived.test');
  await page.locator('#signup-password').first().fill('ExamplePass!123');
  await waitForVisualStability(page, 250);
};

export const signupVerifyStepAction: VisualAction = async ({ page }) => {
  await page.locator('#signup-name').first().fill('Visual Seed User');
  await page.locator('#signup-email').first().fill('visual-seed@arkived.test');
  await page.locator('#signup-password').first().fill('ExamplePass!123');
  await page.getByRole('button', { name: /Send Verification Code/i }).click();
  await waitForVisualStability(page, 900);
};

export const signupInvalidWeakPasswordAction: VisualAction = async ({ page }) => {
  await page.locator('#signup-name').first().fill('Visual Seed User');
  await page.locator('#signup-email').first().fill('visual-seed@arkived.test');
  await page.locator('#signup-password').first().fill('1234');
  await page.getByRole('button', { name: /Send Verification Code/i }).click();
  await waitForVisualStability(page, 700);
};

export const dashboardPopulatedStateAction: VisualAction = async ({ page }) => {
  await page.evaluate(() => {
    localStorage.setItem('arkived-dashboard-todos', JSON.stringify([
      { id: '1', label: 'Review worked examples', time: '20m', checked: false },
      { id: '2', label: 'Run question library set', time: '30m', checked: false },
      { id: '3', label: 'Complete pattern phase', time: 'DONE', checked: true },
    ]));
    localStorage.setItem('arkived:study-streak', JSON.stringify({
      currentStreak: 4,
      longestStreak: 6,
      lastActiveDate: new Date().toISOString().split('T')[0],
      streakGoal: 7,
      reward: '+5 bonus credits',
    }));
  });
  await page.reload();
  await waitForVisualStability(page, 1000);
};

export const openMobileMenuAction: VisualAction = async ({ page, isMobile }) => {
  if (!isMobile) return;
  const clicked = await clickFirstVisible(page, [
    'button[aria-label="Open menu"]',
    '[data-testid="mobile-menu-button"]',
    'button[aria-label="Open navigation"]',
  ]);
  if (!clicked) {
    throw new Error('Mobile navigation trigger not found.');
  }
  await waitForVisualStability(page, 500);
};

export const scrollProfileSettingsAction: VisualAction = async ({ page }) => {
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await waitForVisualStability(page, 500);
};

export const chapterExpandFirstTopicAction: VisualAction = async ({ page }) => {
  const clicked = await clickFirstVisible(page, [
    '[data-testid="chapter-topic-toggle"]',
    'button:has-text("Topic")',
    'button[aria-expanded="false"]',
  ]);
  if (!clicked) {
    throw new Error('No expandable topic control found on chapter page.');
  }
  await waitForVisualStability(page, 700);
};

export const openFirstTopicDetailAction: VisualAction = async ({ page }) => {
  const topicLink = page
    .locator('a[href*="/analysis/"]:not([href*="/analysis/chapter/"])')
    .first();

  if (!(await topicLink.isVisible().catch(() => false))) {
    const expanded = await clickFirstVisible(page, [
      '[data-testid="chapter-topic-toggle"]',
      'button[aria-expanded="false"]',
    ]);
    if (expanded) {
      await waitForVisualStability(page, 500);
    }
  }

  if (!(await topicLink.isVisible().catch(() => false))) {
    throw new Error('No topic analysis detail link found.');
  }

  await topicLink.click();
  await waitForVisualStability(page, 900);
};

export const archiveOpenFirstQuestionAction: VisualAction = async ({ page }) => {
  const clicked = await clickFirstVisible(page, [
    '[data-testid="question-item"]',
    '[data-testid="question-card"]',
    '.question-card',
    'a[href*="/question/"]',
  ]);
  if (!clicked) {
    throw new Error('No question item found in library mode.');
  }
  await waitForVisualStability(page, 900);
};

export const questionRevealSolutionAction: VisualAction = async ({ page }) => {
  const clicked = await clickFirstVisible(page, [
    '[data-testid="solution-reveal-button"]',
    'button:has-text("Reveal Solution")',
    'button:has-text("Show Solution")',
    'button:has-text("View Solution")',
  ]);
  if (!clicked) {
    throw new Error('Could not find solution reveal button on question page.');
  }
  await waitForVisualStability(page, 900);
};

export const midtermShowSolutionAction: VisualAction = async ({ page }) => {
  const clicked = await clickFirstVisible(page, ['button:has-text("Show Guided Solution")', 'button:has-text("Show Solution")']);
  if (!clicked) {
    throw new Error('Guided solution button not found on midterm screen.');
  }
  await waitForVisualStability(page, 900);
};

export const midtermMarkCompletedAction: VisualAction = async ({ page }) => {
  const clicked = await clickFirstVisible(page, ['button:has-text("Mark Completed")']);
  if (!clicked) {
    throw new Error('Mark Completed button not found on midterm screen.');
  }
  await waitForVisualStability(page, 700);
};

export function midtermReviewTabAction(tabId: string): VisualAction {
  return async ({ page }) => {
    const tab = page.getByTestId(tabId);
    if (!(await tab.isVisible().catch(() => false))) {
      throw new Error(`Midterm review tab not found: ${tabId}`);
    }
    await tab.click();
    await waitForVisualStability(page, 700);
  };
}

export const workedExampleAdvanceCardAction: VisualAction = async ({ page }) => {
  const clicked = await clickFirstVisible(page, [
    'button[aria-label="Go to card 2"]',
    'button:has-text("Next")',
  ]);
  if (!clicked) {
    throw new Error('Unable to advance worked example card.');
  }
  await waitForVisualStability(page, 600);
};

export const openFirstPatternWorkbenchAction: VisualAction = async ({ page }) => {
  const clicked = await clickFirstVisible(page, [
    '[data-testid="pattern-card"]',
    'a[href*="/pattern/"]',
  ]);
  if (!clicked) {
    throw new Error('Pattern workbench card not found.');
  }
  await waitForVisualStability(page, 1000);
};

export function patternPhaseAction(name: RegExp): VisualAction {
  return async ({ page }) => {
    const phaseButton = page.getByRole('button', { name }).first();
    const isVisible = await phaseButton.isVisible().catch(() => false);
    if (!isVisible) {
      throw new Error(`Pattern phase button not found for ${name.toString()}`);
    }
    const isEnabled = await phaseButton.isEnabled().catch(() => false);
    if (!isEnabled) {
      throw new Error(`Pattern phase button is disabled (locked): ${name.toString()}`);
    }
    await phaseButton.click();
    await waitForVisualStability(page, 700);
  };
}

export const openFirstTechniqueAction: VisualAction = async ({ page }) => {
  const clicked = await clickFirstVisible(page, [
    '[data-testid="technique-card"]',
    'a[href*="/technique/"]',
  ]);
  if (!clicked) {
    throw new Error('Technique card not found.');
  }
  await waitForVisualStability(page, 1000);
};

export function techniquePhaseAction(testId: string): VisualAction {
  return async ({ page }) => {
    const phaseTab = page.getByTestId(testId).first();
    const isVisible = await phaseTab.isVisible().catch(() => false);
    if (!isVisible) {
      throw new Error(`Technique phase tab not found: ${testId}`);
    }
    const isEnabled = await phaseTab.isEnabled().catch(() => false);
    if (!isEnabled) {
      throw new Error(`Technique phase tab is disabled (locked): ${testId}`);
    }
    await phaseTab.click();
    await waitForVisualStability(page, 700);
  };
}

async function swipeOnFlashcard(page: Page, direction: 'left' | 'right'): Promise<boolean> {
  const target = page.locator('.cursor-grab, [data-testid="tm-flashcard"]').first();
  if (!(await target.isVisible().catch(() => false))) {
    return false;
  }

  const box = await target.boundingBox();
  if (!box) {
    return false;
  }

  const centerX = box.x + box.width / 2;
  const centerY = box.y + box.height / 2;
  const delta = direction === 'right' ? 180 : -180;

  await page.mouse.move(centerX, centerY);
  await page.mouse.down();
  await page.mouse.move(centerX + delta, centerY, { steps: 10 });
  await page.mouse.up();
  return true;
}

export function techniqueSwipeAction(direction: 'left' | 'right'): VisualAction {
  return async ({ page }) => {
    const swiped = await swipeOnFlashcard(page, direction);
    if (!swiped) {
      const fallbackSelector = direction === 'right' ? '[data-testid="tm-flashcard-next"]' : '[data-testid="tm-flashcard-prev"]';
      const clicked = await clickFirstVisible(page, [fallbackSelector]);
      if (!clicked) {
        throw new Error(`Unable to perform ${direction} swipe on flashcard.`);
      }
    }
    await waitForVisualStability(page, 700);
  };
}

export const expandHiddenExamplesAction: VisualAction = async ({ page }) => {
  const clicked = await clickFirstVisible(page, [
    'button:has-text("Worked Example")',
    'summary:has-text("Worked")',
    '[data-testid="topic-pattern-worked-example-toggle"]',
  ]);
  if (!clicked) {
    throw new Error('Could not find hidden/expandable worked-example area.');
  }
  await waitForVisualStability(page, 700);
};
