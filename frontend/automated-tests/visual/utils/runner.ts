import type { Page, TestInfo } from '@playwright/test';
import { resolveRoute } from '../state-registry';
import {
  appendManifestEntry,
  screenshotPathFor,
  viewportFromTestInfo,
} from './manifest';
import { waitForVisualStability } from './actions';
import type { VisualCaptureState } from './types';

function padSequence(sequence: number): string {
  return String(sequence).padStart(3, '0');
}

function normalizeError(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}

export async function executeVisualCapture(params: {
  page: Page;
  testInfo: TestInfo;
  state: VisualCaptureState;
  courseSlug: string;
}): Promise<void> {
  const { page, testInfo, state, courseSlug } = params;
  const viewport = viewportFromTestInfo(testInfo);
  const device = testInfo.project.name;
  const route = resolveRoute(state.route, courseSlug);
  const fileName = `${padSequence(state.sequence)}__${state.route_key}__${state.state_key}.png`;
  const file = screenshotPathFor(state.suite, viewport, fileName);

  try {
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    await waitForVisualStability(page, 900);

    if (state.action) {
      await state.action({
        page,
        testInfo,
        courseSlug,
        isMobile: viewport === 'mobile',
      });
    }

    await page.screenshot({ path: file.absolute, fullPage: true });

    appendManifestEntry({
      capture_id: state.capture_id,
      suite: state.suite,
      route,
      viewport,
      device,
      auth_state: state.auth_state,
      state_label: state.state_label,
      action_label: state.action_label,
      file_path: file.relative,
      timestamp: new Date().toISOString(),
      status: 'passed',
      tags: state.tags,
    });
  } catch (error) {
    try {
      await page.screenshot({ path: file.absolute, fullPage: true });
    } catch {
      // Ignore screenshot errors during failure path.
    }

    appendManifestEntry({
      capture_id: state.capture_id,
      suite: state.suite,
      route,
      viewport,
      device,
      auth_state: state.auth_state,
      state_label: state.state_label,
      action_label: state.action_label,
      file_path: file.relative,
      timestamp: new Date().toISOString(),
      status: 'failed',
      error: normalizeError(error),
      tags: state.tags,
    });

    throw error;
  }
}
