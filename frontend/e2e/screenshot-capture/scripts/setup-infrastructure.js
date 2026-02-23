#!/usr/bin/env node

/**
 * Setup Infrastructure Script
 * Prepares the environment for screenshot capture tests
 */

const fs = require('fs');
const path = require('path');

const TEST_RESULTS_DIR = 'test-results';

const DIRECTORIES = [
  '01-auth/desktop',
  '01-auth/mobile',
  '02-dashboard-profile/desktop',
  '02-dashboard-profile/mobile',
  '03-course-home/desktop',
  '03-course-home/mobile',
  '04-midterm-review/desktop',
  '04-midterm-review/mobile',
  '05-technique-mastery/desktop',
  '05-technique-mastery/mobile',
  'handoffs',
];

function createDirectories() {
  console.log('[Setup] Creating test results directories...');

  for (const dir of DIRECTORIES) {
    const fullPath = path.join(TEST_RESULTS_DIR, dir);
    fs.mkdirSync(fullPath, { recursive: true });
    console.log(`  ✓ ${fullPath}`);
  }
}

function createGitignore() {
  const gitignorePath = path.join(TEST_RESULTS_DIR, '.gitignore');
  const content = `# Test results - ignored by git
*.png
*.jpg
*.jpeg
*.json
*.html
!README.md
!INFRASTRUCTURE_COMPLETE.md
`;

  fs.writeFileSync(gitignorePath, content);
  console.log(`[Setup] Created ${gitignorePath}`);
}

function createReadme() {
  const readmePath = path.join(TEST_RESULTS_DIR, 'README.md');
  const content = `# Screenshot Test Results

This directory contains screenshot capture results organized by feature area.

## Directory Structure

\`\`\`
test-results/
├── 01-auth/              # Auth flow screenshots
├── 02-dashboard-profile/ # Dashboard and profile screenshots
├── 03-course-home/       # Course home screenshots
├── 04-midterm-review/    # Midterm review screenshots
├── 05-technique-mastery/ # Technique mastery screenshots
└── handoffs/             # Handoff files between agents
\`\`\`

## Viewports

Each feature directory contains:
- \`desktop/\` - 1440x900 viewport
- \`mobile/\` - iPhone 14 Pro viewport

## File Naming

Screenshots follow the pattern:
\`\`\`
{step-number}-{description}.png
\`\`\`

Example: \`01-landing-page.png\`
`;

  fs.writeFileSync(readmePath, content);
  console.log(`[Setup] Created ${readmePath}`);
}

function verifyPackageJson() {
  const packagePath = 'package.json';

  if (!fs.existsSync(packagePath)) {
    console.warn('[Setup] No package.json found in current directory');
    return;
  }

  const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
  const scripts = packageJson.scripts || {};

  const requiredScripts = {
    'screenshot:auth': 'playwright test --config=e2e/screenshot-capture/playwright.auth.config.ts',
    'screenshot:dashboard': 'playwright test --config=e2e/screenshot-capture/playwright.dashboard.config.ts',
    'screenshot:course': 'playwright test --config=e2e/screenshot-capture/playwright.course.config.ts',
    'screenshot:midterm': 'playwright test --config=e2e/screenshot-capture/playwright.midterm.config.ts',
    'screenshot:technique': 'playwright test --config=e2e/screenshot-capture/playwright.technique.config.ts',
    'screenshot:all': 'npm run screenshot:auth && npm run screenshot:dashboard && npm run screenshot:course && npm run screenshot:midterm && npm run screenshot:technique',
    'screenshot:setup': 'node e2e/screenshot-capture/scripts/setup-infrastructure.js',
  };

  let needsUpdate = false;
  for (const [name, command] of Object.entries(requiredScripts)) {
    if (!scripts[name]) {
      scripts[name] = command;
      needsUpdate = true;
      console.log(`[Setup] Adding script: ${name}`);
    }
  }

  if (needsUpdate) {
    packageJson.scripts = scripts;
    fs.writeFileSync(packagePath, JSON.stringify(packageJson, null, 2));
    console.log('[Setup] Updated package.json with screenshot scripts');
  } else {
    console.log('[Setup] package.json already has all screenshot scripts');
  }
}

function main() {
  console.log('=== Screenshot Capture Infrastructure Setup ===\n');

  createDirectories();
  createGitignore();
  createReadme();
  verifyPackageJson();

  console.log('\n=== Setup Complete ===');
  console.log('\nNext steps:');
  console.log('1. Ensure the dev server is running: npm run dev');
  console.log('2. Run auth setup: npm run screenshot:auth');
  console.log('3. Check results in test-results/ directory');
}

main();
