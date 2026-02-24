import { getBaseUrl, getSeededEmail, getSeededPassword, getVisualScope } from '../automated-tests/visual/utils/env';

function runPreflight(): void {
  const missing: string[] = [];

  let baseUrl = '';
  let seededEmail = '';

  try {
    baseUrl = getBaseUrl();
  } catch (error) {
    missing.push(error instanceof Error ? error.message : 'Missing E2E_BASE_URL');
  }

  try {
    seededEmail = getSeededEmail();
  } catch (error) {
    missing.push(error instanceof Error ? error.message : 'Missing E2E_SEEDED_EMAIL');
  }

  try {
    getSeededPassword();
  } catch (error) {
    missing.push(error instanceof Error ? error.message : 'Missing E2E_SEEDED_PASSWORD');
  }

  if (missing.length > 0) {
    console.error('Visual preflight failed.\n');
    for (const problem of missing) {
      console.error(`- ${problem}`);
    }
    console.error('\nSet required env vars before running visual scripts.');
    console.error('Example:');
    console.error('E2E_BASE_URL=https://staging.arkived.org E2E_SEEDED_EMAIL=student@example.com E2E_SEEDED_PASSWORD=... npm run visual:full');
    process.exit(1);
  }

  const maskedEmail = seededEmail.replace(/(.{2}).+(@.+)/, '$1***$2');
  console.log(`Visual preflight passed: scope=${getVisualScope()} baseURL=${baseUrl} seeded=${maskedEmail}`);
}

runPreflight();
