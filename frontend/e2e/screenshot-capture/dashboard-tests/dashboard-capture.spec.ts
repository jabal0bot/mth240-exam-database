import { test, Page } from '@playwright/test';
import { ScreenshotHelper, waitForAnimations } from '../utils/screenshot-helper';

/**
 * Dashboard & Profile Screenshot Capture Tests
 * Captures: dashboard empty, dashboard with courses, profile, upgrade, success, transaction history
 */

const BASE_URL = 'http://localhost:5173';

// Helper to clear localStorage for empty state
const clearStudyData = async (page: Page) => {
  await page.evaluate(() => {
    localStorage.removeItem('arkived-dashboard-todos');
    localStorage.removeItem('arkived:study-streak');
    localStorage.removeItem('arkived:last-topic:calc2');
    localStorage.removeItem('arkived:viewed-questions:calc2');
    localStorage.removeItem('arkived:topic-briefings:v1:calc2');
    localStorage.removeItem('arkived:midterm-progress:calc2');
  });
};

// Helper to set up study data for populated state
const setupStudyData = async (page: Page) => {
  await page.evaluate(() => {
    localStorage.setItem('arkived-dashboard-todos', JSON.stringify([
      { id: '1', label: 'Review Integration by Parts briefing', time: '15m', checked: false },
      { id: '2', label: 'Practice 3 questions from archive', time: '30m', checked: false },
      { id: '3', label: 'Complete Pattern Workbench exercise', time: 'DONE', checked: true, highlight: true },
      { id: '4', label: 'Generate practice midterm', time: 'URGENT', checked: false, urgent: true },
    ]));
    localStorage.setItem('arkived:study-streak', JSON.stringify({
      currentStreak: 3,
      longestStreak: 5,
      lastActiveDate: new Date().toISOString().split('T')[0],
      streakGoal: 7,
      reward: '+5 bonus credits'
    }));
    localStorage.setItem('arkived:last-topic:calc2', JSON.stringify({
      id: 'integration_by_parts',
      name: 'Integration by Parts',
      sectionNum: '3.1'
    }));
    localStorage.setItem('arkived:viewed-questions:calc2', JSON.stringify([
      { id: 'q1', timestamp: Date.now() },
      { id: 'q2', timestamp: Date.now() - 86400000 }
    ]));
  });
};

// Auth helper
const login = async (page: Page) => {
  await page.goto(`${BASE_URL}/login`);
  await page.fill('input[type="email"]', 'test@example.com');
  await page.fill('input[type="password"]', 'test123');
  await page.click('button[type="submit"]');
  await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 15000 });
};

test.describe('Dashboard Screenshots', () => {
  const helper = new ScreenshotHelper('02-dashboard-profile');

  test('01-dashboard-empty state', async ({ page, isMobile }) => {
    await login(page);
    await clearStudyData(page);
    await page.goto(`${BASE_URL}/dashboard`);
    await waitForAnimations(page, 1500);
    await helper.capture(page, '01-dashboard-empty', isMobile);
  });

  test('02-dashboard-with-courses', async ({ page, isMobile }) => {
    await login(page);
    await setupStudyData(page);
    await page.goto(`${BASE_URL}/dashboard`);
    await waitForAnimations(page, 1500);
    await helper.capture(page, '02-dashboard-with-courses', isMobile);
  });
});

test.describe('Profile Screenshots', () => {
  const helper = new ScreenshotHelper('02-dashboard-profile');

  test('03-profile-overview', async ({ page, isMobile }) => {
    await login(page);
    await page.goto(`${BASE_URL}/profile`);
    await waitForAnimations(page, 1500);
    await helper.capture(page, '03-profile-overview', isMobile);
  });

  test('04-profile-settings', async ({ page, isMobile }) => {
    await login(page);
    await page.goto(`${BASE_URL}/profile`);
    await waitForAnimations(page, 1000);

    // Scroll to bottom for settings
    if (!isMobile) {
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await waitForAnimations(page, 500);
    }

    await helper.capture(page, '04-profile-settings', isMobile);
  });
});

test.describe('Upgrade & Payment Screenshots', () => {
  const helper = new ScreenshotHelper('02-dashboard-profile');

  test('05-upgrade-page', async ({ page, isMobile }) => {
    await login(page);
    await page.goto(`${BASE_URL}/upgrade`);
    await waitForAnimations(page, 1500);
    await helper.capture(page, '05-upgrade-page', isMobile);
  });

  test('06-success-page', async ({ page, isMobile }) => {
    await page.goto(`${BASE_URL}/success?session_id=mock_session_123`);
    await waitForAnimations(page, 1500);
    await helper.capture(page, '06-success-page', isMobile);
  });

  test('07-transaction-history', async ({ page, isMobile }) => {
    await login(page);
    await page.goto(`${BASE_URL}/profile`);
    await waitForAnimations(page, 1000);

    // Scroll to middle for transaction history
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
    await waitForAnimations(page, 500);

    await helper.capture(page, '07-transaction-history', isMobile);
  });
});

test.describe('Additional Dashboard States', () => {
  const helper = new ScreenshotHelper('02-dashboard-profile');

  test('08-dashboard-credit-low', async ({ page, isMobile }) => {
    await login(page);
    await page.evaluate(() => {
      localStorage.setItem('arkived:low-credit-warning', 'true');
    });
    await page.goto(`${BASE_URL}/dashboard`);
    await waitForAnimations(page, 1500);
    await helper.capture(page, '08-dashboard-credit-low', isMobile);
  });

  test('09-dashboard-locked-course', async ({ page, isMobile }) => {
    await login(page);
    await page.goto(`${BASE_URL}/dashboard`);
    await waitForAnimations(page, 1000);

    // Click on a locked course tab
    const lockedTab = page.locator('button:has-text("PCS125"), button:has-text("ECN801")').first();
    if (await lockedTab.isVisible().catch(() => false)) {
      await lockedTab.click();
      await waitForAnimations(page, 500);
    }

    await helper.capture(page, '09-dashboard-locked-course', isMobile);
  });
});
