/**
 * TypeScript interfaces for user profile data
 * Matches backend API response shapes for profile, stats, and transactions
 */

/** User activity statistics */
export interface UserStats {
  /** Number of individual questions viewed */
  questions_viewed: number;
  /** Number of topic analyses run */
  analyses_run: number;
  /** Number of midterms generated */
  midterms_generated: number;
  /** Total study time in minutes */
  total_study_minutes: number;
}

/** Basic user information */
export interface UserInfo {
  /** Unique user identifier */
  id: string;
  /** User's email address */
  email: string;
  /** User's display name (may be null if not set) */
  name: string | null;
  /** User's plan: 'free', 'starter', 'unlimited' */
  plan: 'free' | 'starter' | 'unlimited';
  /** ISO timestamp when account was created */
  created_at: string;
}

/** Complete profile data response from API */
export interface ProfileData {
  /** Basic user information */
  user: UserInfo;
  /** Activity statistics */
  stats: UserStats;
}

/** Response from GET /api/profile/stats */
export interface StatsResponse {
  /** Number of individual questions viewed */
  questions_viewed: number;
  /** Number of topic analyses run */
  analyses_run: number;
  /** Number of midterms generated */
  midterms_generated: number;
  /** Total study time in minutes */
  total_study_minutes: number;
}
