import { test } from '@playwright/test';
import { ensureAuthenticated } from '../utils/auth';
import { selectVisualStates } from '../state-registry';
import { getCourseSlug, getVisualScope } from '../utils/env';
import { executeVisualCapture } from '../utils/runner';
import type { VisualCaptureState } from '../utils/types';

const scope = getVisualScope();
const courseSlug = getCourseSlug();

function uniqueByCaptureId(states: VisualCaptureState[]): VisualCaptureState[] {
  const map = new Map<string, VisualCaptureState>();
  for (const state of states) {
    if (!map.has(state.capture_id)) {
      map.set(state.capture_id, state);
    }
  }
  return [...map.values()].sort((a, b) => a.sequence - b.sequence);
}

const states = uniqueByCaptureId([
  ...selectVisualStates('authenticated', false, scope),
  ...selectVisualStates('authenticated', true, scope),
]);

test.describe('Visual Capture - Authenticated Student Screens', () => {
  test.beforeEach(async ({ page }) => {
    await ensureAuthenticated(page);
  });

  for (const state of states) {
    test(`${state.sequence.toString().padStart(3, '0')} ${state.capture_id}`, async ({ page }, testInfo) => {
      const isMobile = testInfo.project.name.includes('mobile');

      if (state.mobile_only && !isMobile) {
        test.skip();
      }
      if (state.desktop_only && isMobile) {
        test.skip();
      }

      await executeVisualCapture({
        page,
        testInfo,
        state,
        courseSlug,
      });
    });
  }
});
