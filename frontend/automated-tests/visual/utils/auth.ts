import type { Page } from '@playwright/test';
import { getSeededEmail, getSeededPassword } from './env';

async function fillIfVisible(page: Page, selector: string, value: string): Promise<boolean> {
  const field = page.locator(selector).first();
  if (await field.isVisible().catch(() => false)) {
    await field.fill(value);
    return true;
  }
  return false;
}

export async function performUiLogin(page: Page): Promise<void> {
  const email = getSeededEmail();
  const password = getSeededPassword();

  await page.goto('/login', { waitUntil: 'domcontentloaded' });

  const filledEmail =
    (await fillIfVisible(page, '#login-email', email)) ||
    (await fillIfVisible(page, 'input[type="email"]', email));

  const filledPassword =
    (await fillIfVisible(page, '#login-password', password)) ||
    (await fillIfVisible(page, 'input[type="password"]', password));

  if (!filledEmail || !filledPassword) {
    throw new Error('Unable to locate login form fields during seeded UI login.');
  }

  const submitButton = page.locator('button[type="submit"]').first();
  await submitButton.click();

  await page.waitForURL(/\/dashboard|\/course\//, { timeout: 45_000 });
}

export async function verifyAuthMe(page: Page): Promise<void> {
  const check = await page.evaluate(async () => {
    const token = window.localStorage.getItem('session');
    if (!token) return { ok: false, reason: 'missing session token' };

    try {
      const response = await fetch('/api/auth/me', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (!response.ok) {
        return { ok: false, reason: `auth/me status ${response.status}` };
      }

      const data = (await response.json()) as { user?: { id?: string } };
      return { ok: Boolean(data?.user?.id), reason: data?.user?.id ? '' : 'auth/me missing user id' };
    } catch (error) {
      return { ok: false, reason: error instanceof Error ? error.message : 'unknown auth/me failure' };
    }
  });

  if (!check.ok) {
    throw new Error(`Seeded auth validation failed: ${check.reason}`);
  }
}

export async function ensureAuthenticated(page: Page): Promise<void> {
  await page.goto('/dashboard', { waitUntil: 'domcontentloaded' });
  if (page.url().includes('/login')) {
    await performUiLogin(page);
  }
  await verifyAuthMe(page);
}
