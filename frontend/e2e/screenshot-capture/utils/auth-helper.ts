import { Page } from '@playwright/test';

export class AuthHelper {
  async login(page: Page, email: string, password: string) {
    await page.goto('/login');
    await page.fill('input[type="email"]', email);
    await page.fill('input[type="password"]', password);
    await page.click('button[type="submit"]');
    await page.waitForURL(/dashboard|course/, { timeout: 10000 });
  }

  async logout(page: Page) {
    await page.goto('/profile');
    await page.click('[data-testid="logout-button"]');
    await page.waitForURL('/login', { timeout: 5000 });
  }
}
