import * as fs from 'fs';
import * as path from 'path';
import type { TestInfo } from '@playwright/test';
import { getVisualRunId } from './env';

export type CaptureStatus = 'passed' | 'failed';

export type VisualSuite =
  | 'auth'
  | 'dashboard'
  | 'course'
  | 'archive'
  | 'midterm-review'
  | 'mock-midterm-analysis'
  | 'pattern-workbench'
  | 'technique-mastery'
  | 'question-library'
  | 'past-exams';

export interface ManifestEntry {
  capture_id: string;
  suite: VisualSuite;
  route: string;
  viewport: 'desktop' | 'mobile';
  device: string;
  auth_state: 'public' | 'authenticated';
  state_label: string;
  action_label: string;
  file_path: string;
  timestamp: string;
  status: CaptureStatus;
  error?: string;
  tags: string[];
}

function frontendRoot(): string {
  return process.cwd();
}

export function getVisualOutputRoot(): string {
  return path.join(frontendRoot(), 'test-results', 'visual', getVisualRunId());
}

export function getManifestPath(): string {
  return path.join(getVisualOutputRoot(), 'manifest.json');
}

export function getFailuresPath(): string {
  return path.join(getVisualOutputRoot(), 'failures.json');
}

export function getSummaryPath(): string {
  return path.join(getVisualOutputRoot(), 'SUMMARY.md');
}

export function cleanVisualOutputRoot(): void {
  const root = getVisualOutputRoot();
  fs.rmSync(root, { recursive: true, force: true });
  fs.mkdirSync(root, { recursive: true });
}

export function viewportFromTestInfo(testInfo: TestInfo): 'desktop' | 'mobile' {
  return testInfo.project.name.includes('mobile') ? 'mobile' : 'desktop';
}

export function screenshotPathFor(
  suite: VisualSuite,
  viewport: 'desktop' | 'mobile',
  fileName: string
): { absolute: string; relative: string } {
  const relative = path.join(suite, viewport, fileName);
  const absolute = path.join(getVisualOutputRoot(), relative);
  fs.mkdirSync(path.dirname(absolute), { recursive: true });
  return { absolute, relative };
}

export function readManifest(): ManifestEntry[] {
  const manifestPath = getManifestPath();
  if (!fs.existsSync(manifestPath)) return [];
  const raw = fs.readFileSync(manifestPath, 'utf8');
  if (!raw.trim()) return [];
  const parsed = JSON.parse(raw) as ManifestEntry[];
  return Array.isArray(parsed) ? parsed : [];
}

export function appendManifestEntry(entry: ManifestEntry): void {
  const manifestPath = getManifestPath();
  const current = readManifest();
  current.push(entry);
  fs.mkdirSync(path.dirname(manifestPath), { recursive: true });
  fs.writeFileSync(manifestPath, JSON.stringify(current, null, 2));
}

export function writeFailures(entries: ManifestEntry[]): void {
  const failures = entries.filter((entry) => entry.status === 'failed');
  fs.writeFileSync(getFailuresPath(), JSON.stringify(failures, null, 2));
}

export function writeSummary(markdown: string): void {
  fs.writeFileSync(getSummaryPath(), markdown);
}
