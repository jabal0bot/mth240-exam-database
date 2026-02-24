import * as fs from 'fs';
import * as path from 'path';

export type VisualScope = 'core' | 'full';

let envLoaded = false;

function loadEnvFiles(): void {
  if (envLoaded) return;
  envLoaded = true;

  const candidates = ['.env', '.env.local'];
  for (const filename of candidates) {
    const filePath = path.join(process.cwd(), filename);
    if (!fs.existsSync(filePath)) continue;

    const content = fs.readFileSync(filePath, 'utf8');
    for (const rawLine of content.split('\n')) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const sepIndex = line.indexOf('=');
      if (sepIndex <= 0) continue;
      const key = line.slice(0, sepIndex).trim();
      let value = line.slice(sepIndex + 1).trim();
      if (!key || process.env[key]) continue;
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }
      process.env[key] = value;
    }
  }
}

function get(name: string, fallbacks: string[] = []): string | undefined {
  loadEnvFiles();
  const keys = [name, ...fallbacks];
  for (const key of keys) {
    const value = process.env[key]?.trim();
    if (value) return value;
  }
  return undefined;
}

function required(name: string, fallbacks: string[] = []): string {
  const value = get(name, fallbacks);
  if (!value) {
    const fallbackLabel = fallbacks.length > 0 ? ` (or ${fallbacks.join(', ')})` : '';
    throw new Error(`Missing required env var: ${name}${fallbackLabel}`);
  }
  return value;
}

export function getBaseUrl(): string {
  const value = required('E2E_BASE_URL', ['VITE_API_URL']);
  return value.replace(/\/+$/, '');
}

export function getSeededEmail(): string {
  return required('E2E_SEEDED_EMAIL');
}

export function getSeededPassword(): string {
  return required('E2E_SEEDED_PASSWORD');
}

export function getCourseSlug(): string {
  return (process.env.E2E_SEEDED_COURSE_SLUG?.trim() || 'mth240').toLowerCase();
}

export function getVisualScope(): VisualScope {
  const raw = (process.env.VISUAL_SCOPE?.trim().toLowerCase() || 'core') as VisualScope;
  return raw === 'full' ? 'full' : 'core';
}

export function getVisualRunId(): string {
  const raw = process.env.VISUAL_RUN_ID?.trim() || 'latest';
  return raw.replace(/[^a-zA-Z0-9._-]+/g, '-');
}
