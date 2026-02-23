-- Migration: Runtime schema tables that were previously created lazily in worker/src/index.ts
-- Created: 2026-02-23
-- Purpose: move table creation into migrations so API runtime can focus on request handling.

CREATE TABLE IF NOT EXISTS pattern_workbench_patterns (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  canonical_form_latex TEXT NOT NULL,
  identification_signal TEXT NOT NULL,
  frequency TEXT NOT NULL,
  strategy_json TEXT NOT NULL,
  exam_references_json TEXT NOT NULL,
  related_techniques_json TEXT NOT NULL,
  workbench_json TEXT,
  variant_drills_json TEXT,
  source_meta_json TEXT NOT NULL,
  tutor_json TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_pattern_workbench_course ON pattern_workbench_patterns(course_id);

CREATE TABLE IF NOT EXISTS user_technique_mastery (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  technique_id TEXT NOT NULL,
  technique_name TEXT NOT NULL,
  mastery_status INTEGER DEFAULT 0,
  recognition_score INTEGER DEFAULT 0,
  algorithm_score INTEGER DEFAULT 0,
  practice_accuracy INTEGER DEFAULT 0,
  overall_score INTEGER DEFAULT 0,
  time_spent_minutes INTEGER DEFAULT 0,
  completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, technique_id)
);
CREATE INDEX IF NOT EXISTS idx_user_technique_mastery_user ON user_technique_mastery(user_id, completed_at DESC);

CREATE TABLE IF NOT EXISTS user_midterms (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  course_id TEXT NOT NULL,
  name TEXT,
  template_type TEXT,
  config_json TEXT,
  question_ids TEXT NOT NULL DEFAULT '[]',
  current_question_index INTEGER DEFAULT 0,
  time_spent_seconds INTEGER DEFAULT 0,
  status TEXT DEFAULT 'in_progress',
  completed_at INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_user_midterms_user_course_status ON user_midterms(user_id, course_id, status);
CREATE INDEX IF NOT EXISTS idx_user_midterms_updated_at ON user_midterms(updated_at DESC);

CREATE TABLE IF NOT EXISTS feature_usage (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  feature_type TEXT NOT NULL CHECK(feature_type IN ('technique', 'pattern')),
  feature_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_feature_usage_user_type_created ON feature_usage(user_id, feature_type, created_at);
CREATE INDEX IF NOT EXISTS idx_feature_usage_user_type_feature ON feature_usage(user_id, feature_type, feature_id);

CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  token_hash TEXT UNIQUE NOT NULL,
  expires_at INTEGER NOT NULL,
  used INTEGER DEFAULT 0,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_password_reset_token_hash ON password_reset_tokens(token_hash);
CREATE INDEX IF NOT EXISTS idx_password_reset_user ON password_reset_tokens(user_id, created_at);

CREATE TABLE IF NOT EXISTS password_change_codes (
  user_id TEXT PRIMARY KEY,
  code TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  used INTEGER DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_password_change_codes_created_at ON password_change_codes(created_at);

CREATE TABLE IF NOT EXISTS signup_verification_codes (
  email TEXT PRIMARY KEY,
  code TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  used INTEGER DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_signup_verification_created_at ON signup_verification_codes(created_at);

CREATE TABLE IF NOT EXISTS login_rate_limits (
  key TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 0,
  window_start INTEGER NOT NULL,
  blocked_until INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_login_rate_limits_blocked_until ON login_rate_limits(blocked_until);

CREATE TABLE IF NOT EXISTS referrals (
  id TEXT PRIMARY KEY,
  referrer_id TEXT NOT NULL,
  referred_user_id TEXT NOT NULL,
  credits_awarded INTEGER DEFAULT 0,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (referrer_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (referred_user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_referrals_referrer ON referrals(referrer_id);
