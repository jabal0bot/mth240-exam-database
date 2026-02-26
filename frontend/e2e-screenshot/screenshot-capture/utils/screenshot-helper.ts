import { Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

export class ScreenshotHelper {
  private baseDir: string;

  constructor(category: string) {
    this.baseDir = path.join('test-results', category);
    this.ensureDir();
  }

  private ensureDir() {
    ['desktop', 'mobile'].forEach((device) => {
      fs.mkdirSync(path.join(this.baseDir, device), { recursive: true });
    });
  }

  async capture(page: Page, name: string, isMobile = false) {
    const device = isMobile ? 'mobile' : 'desktop';
    const filePath = path.join(this.baseDir, device, `${name}.png`);
    await page.screenshot({ path: filePath, fullPage: true });
    return filePath;
  }

  async captureElement(page: Page, selector: string, name: string, isMobile = false) {
    const device = isMobile ? 'mobile' : 'desktop';
    const filePath = path.join(this.baseDir, device, `${name}.png`);
    const element = page.locator(selector);
    await element.screenshot({ path: filePath });
    return filePath;
  }
}

export const waitForAnimations = async (page: Page) => {
  await page.waitForTimeout(500); // Allow Framer Motion to complete
};
