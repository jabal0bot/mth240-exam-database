/**
 * TypeScript interfaces for user profile data
 * Matches backend API response shapes for profile, stats, and transactions
 */

/** Single credit transaction record */
export interface CreditTransaction {
  /** Unique transaction identifier */
  id: string;
  /** Amount of credits (positive for purchases, negative for usage) */
  amount: number;
  /** Transaction type: 'purchase', 'usage', 'refund', 'bonus', 'monthly_reset' */
  type: string;
  /** Human-readable description of the transaction */
  description: string;
  /** ISO timestamp when transaction occurred */
  created_at: string;
}

/** User activity statistics */
export interface UserStats {
  /** Number of individual questions viewed */
  questions_viewed: number;
  /** Number of topic analyses run */
  analyses_run: number;
  /** Number of midterms generated */
  midterms_generated: number;
  /** Total credits consumed (not including current balance) */
  total_credits_used: number;
}

/** Credit balance and plan information */
export interface CreditBalance {
  /** Current available credits */
  credits: number;
  /** Whether user has unlimited access (0 = false, 1 = true) */
  has_unlimited: number;
  /** ISO timestamp when unlimited access expires, or null */
  unlimited_until: string | null;
  /** ISO timestamp when monthly credits will reset, or null */
  credits_reset_at: string | null;
  /** User's plan: 'free', 'basic', 'unlimited' */
  plan: string;
  /** Number of credits allocated per month */
  monthly_credits: number;
}

/** Basic user information */
export interface UserInfo {
  /** Unique user identifier */
  id: string;
  /** User's email address */
  email: string;
  /** User's display name (may be null if not set) */
  name: string | null;
  /** ISO timestamp when account was created */
  created_at: string;
}

/** Complete profile data response from API */
export interface ProfileData {
  /** Basic user information */
  user: UserInfo;
  /** Credit balance and plan details */
  credits: CreditBalance;
  /** Activity statistics */
  stats: UserStats;
  /** Recent credit transactions (typically last 20) */
  transactions: CreditTransaction[];
}

/** Response from GET /api/profile/transactions */
export interface TransactionsResponse {
  /** List of credit transactions */
  transactions: CreditTransaction[];
}

/** Response from GET /api/profile/stats */
export interface StatsResponse {
  /** Number of individual questions viewed */
  questions_viewed: number;
  /** Number of topic analyses run */
  analyses_run: number;
  /** Number of midterms generated */
  midterms_generated: number;
  /** Total credits consumed (not including current balance) */
  total_credits_used: number;
}

/** Response from GET /api/credits/balance (legacy format) */
export interface CreditsBalanceResponse {
  /** Current available credits */
  credits: number;
  /** Whether user has unlimited access (0 = false, 1 = true) */
  has_unlimited: number;
  /** ISO timestamp when unlimited access expires, or null */
  unlimited_until: string | null;
  /** ISO timestamp when monthly credits will reset, or null */
  credits_reset_at: string | null;
  /** User's plan: 'free', 'basic', 'unlimited' */
  plan: string;
}
