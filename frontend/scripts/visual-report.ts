import { getAllVisualStates } from '../automated-tests/visual/state-registry';
import { getVisualScope, getVisualRunId } from '../automated-tests/visual/utils/env';
import {
  readManifest,
  writeFailures,
  writeSummary,
  getVisualOutputRoot,
} from '../automated-tests/visual/utils/manifest';

const scope = getVisualScope();
const runId = getVisualRunId();
const entries = readManifest();
const expectedStates = getAllVisualStates(scope);

interface MissingCapture {
  capture_id: string;
  viewport: 'desktop' | 'mobile';
  reason: string;
}

const missing: MissingCapture[] = [];
const failed = entries.filter((entry) => entry.status === 'failed');

for (const state of expectedStates) {
  const expectedViewports: Array<'desktop' | 'mobile'> = state.mobile_only
    ? ['mobile']
    : state.desktop_only
      ? ['desktop']
      : ['desktop', 'mobile'];

  for (const viewport of expectedViewports) {
    const matching = entries.find(
      (entry) => entry.capture_id === state.capture_id && entry.viewport === viewport
    );

    if (!matching) {
      missing.push({
        capture_id: state.capture_id,
        viewport,
        reason: 'No manifest entry generated.',
      });
      continue;
    }

    if (matching.status !== 'passed') {
      missing.push({
        capture_id: state.capture_id,
        viewport,
        reason: matching.error || 'Capture marked as failed.',
      });
    }
  }
}

writeFailures(entries);

const bySuite = entries.reduce<Record<string, { passed: number; failed: number }>>((acc, entry) => {
  const current = acc[entry.suite] || { passed: 0, failed: 0 };
  if (entry.status === 'passed') {
    current.passed += 1;
  } else {
    current.failed += 1;
  }
  acc[entry.suite] = current;
  return acc;
}, {});

const summaryLines: string[] = [];
summaryLines.push('# Visual Capture Summary');
summaryLines.push('');
summaryLines.push(`- Run ID: \`${runId}\``);
summaryLines.push(`- Scope: \`${scope}\``);
summaryLines.push(`- Output root: \`${getVisualOutputRoot()}\``);
summaryLines.push(`- Manifest entries: ${entries.length}`);
summaryLines.push(`- Failed entries: ${failed.length}`);
summaryLines.push(`- Missing/invalid expected captures: ${missing.length}`);
summaryLines.push('');
summaryLines.push('## Suite Breakdown');
summaryLines.push('');
summaryLines.push('| Suite | Passed | Failed |');
summaryLines.push('|---|---:|---:|');

for (const [suite, counts] of Object.entries(bySuite).sort(([a], [b]) => a.localeCompare(b))) {
  summaryLines.push(`| ${suite} | ${counts.passed} | ${counts.failed} |`);
}

if (missing.length > 0) {
  summaryLines.push('');
  summaryLines.push('## Missing or Invalid Captures');
  summaryLines.push('');
  for (const item of missing) {
    summaryLines.push(`- ${item.capture_id} [${item.viewport}]: ${item.reason}`);
  }
}

if (failed.length > 0) {
  summaryLines.push('');
  summaryLines.push('## Failed Captures');
  summaryLines.push('');
  for (const item of failed) {
    summaryLines.push(`- ${item.capture_id} [${item.viewport}]: ${item.error || 'Unknown error'}`);
  }
}

writeSummary(summaryLines.join('\n'));

if (missing.length > 0 || failed.length > 0) {
  console.error('Visual report check failed. See SUMMARY.md and failures.json for details.');
  process.exit(1);
}

console.log('Visual report generated successfully.');
