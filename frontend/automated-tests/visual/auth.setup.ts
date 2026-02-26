import * as fs from 'fs';
import * as path from 'path';
import { test as setup } from '@playwright/test';
import { performUiLogin, verifyAuthMe } from './utils/auth';
import { cleanVisualOutputRoot } from './utils/manifest';

const storageStatePath = path.join(process.cwd(), 'playwright', '.auth', 'seeded-user.json');

setup('seeded auth setup and visual output reset', async ({ page }) => {
  // Overwrite previous run artifacts for the same VISUAL_RUN_ID.
  cleanVisualOutputRoot();

  fs.mkdirSync(path.dirname(storageStatePath), { recursive: true });

  await performUiLogin(page);
  await verifyAuthMe(page);

  await page.context().storageState({ path: storageStatePath });
});
