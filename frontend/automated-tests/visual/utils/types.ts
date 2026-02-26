import type { Page, TestInfo } from '@playwright/test';
import type { VisualSuite } from './manifest';

export type AuthState = 'public' | 'authenticated';
export type VisualTier = 'core' | 'full';

export interface VisualActionContext {
  page: Page;
  testInfo: TestInfo;
  courseSlug: string;
  isMobile: boolean;
}

export type VisualAction = (context: VisualActionContext) => Promise<void>;

export interface VisualCaptureState {
  sequence: number;
  capture_id: string;
  suite: VisualSuite;
  auth_state: AuthState;
  tier: VisualTier;
  route: string;
  route_key: string;
  state_key: string;
  state_label: string;
  action_label: string;
  tags: string[];
  mobile_only?: boolean;
  desktop_only?: boolean;
  full_page?: boolean;
  action?: VisualAction;
}
