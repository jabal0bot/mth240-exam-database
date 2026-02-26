import { test as setup } from '@playwright/test';

const authFile = 'playwright/.auth/user.json';

setup('authenticate', async ({ page }) => {
  // Perform authentication steps
  await page.goto('/login');
  await page.fill('input[type="email"]', 'test@example.com');
  await page.fill('input[type="password"]', 'test123');
  await page.click('button[type="submit"]');

  // Wait for navigation to dashboard or course page
  await page.waitForURL(/dashboard|course/, { timeout: 10000 });

  // Save the authentication state
  await page.context().storageState({ path: authFile });
});
