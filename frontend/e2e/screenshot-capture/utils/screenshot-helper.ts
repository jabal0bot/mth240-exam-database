import { Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

export class ScreenshotHelper {
  private baseDir: string;

  constructor(category: string) {
    // Use timestamped directory to avoid conflicts with parallel agents
    const timestamp = process.env.SCREENSHOT_TIMESTAMP || Date.now().toString();
    // Save to project root test-results/
    this.baseDir = path.join('/Users/muadhsambul/exam-prep-platform', 'test-results', category);
    this.ensureDir();
  }

  private ensureDir() {
    ['desktop', 'mobile'].forEach((device) => {
      const dirPath = path.join(this.baseDir, device);
      fs.mkdirSync(dirPath, { recursive: true });
    });
  }

  async capture(page: Page, name: string, isMobile = false) {
    const device = isMobile ? 'mobile' : 'desktop';
    const filePath = path.join(this.baseDir, device, `${name}.png`);
    // Ensure subdirectory exists for nested names
    const dir = path.dirname(filePath);
    fs.mkdirSync(dir, { recursive: true });
    await page.screenshot({ path: filePath, fullPage: true });
    console.log(`Screenshot saved: ${filePath}`);
    return filePath;
  }

  async captureElement(page: Page, selector: string, name: string, isMobile = false) {
    const device = isMobile ? 'mobile' : 'desktop';
    const filePath = path.join(this.baseDir, device, `${name}.png`);
    const dir = path.dirname(filePath);
    fs.mkdirSync(dir, { recursive: true });
    const element = page.locator(selector);
    await element.screenshot({ path: filePath });
    console.log(`Element screenshot saved: ${filePath}`);
    return filePath;
  }
}

export const waitForAnimations = async (page: Page, timeout = 500) => {
  await page.waitForTimeout(timeout); // Allow Framer Motion to complete
};

export class AuthHelper {
  async login(page: Page, email: string, password: string) {
    await page.goto('/login');
    await page.fill('input[type="email"]', email);
    await page.fill('input[type="password"]', password);
    await page.click('button[type="submit"]');
    await page.waitForURL('/dashboard', { timeout: 10000 });
  }

  async logout(page: Page) {
    await page.goto('/profile');
    await page.click('[data-testid="logout-button"]');
    await page.waitForURL('/login', { timeout: 5000 });
  }
}
