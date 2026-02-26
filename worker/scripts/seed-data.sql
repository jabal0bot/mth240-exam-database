-- Seed test user with unlimited credits and plan
-- Run this after database initialization to create a test user with full access

-- Test user with unlimited plan
INSERT OR REPLACE INTO users
(id, name, email, password_hash, credits, plan, monthly_credits, has_unlimited, created_at)
VALUES (
  'test-user-id',
  'Test User',
  'test@example.com',
  '42424242424242424242424242424242:8dc888f6ee110b0c805d1f8b39a18c2e80974f5df0cfdc61a8091ef592055ada',
  100,
  'unlimited',
  5,
  1,
  datetime('now')
);

-- Seed technique mastery records to unlock all phases for test user
-- mastery_status: 0=not_started, 1=in_progress, 2=completed
INSERT OR REPLACE INTO user_technique_mastery
(user_id, technique_id, technique_name, mastery_status, recognition_score, algorithm_score, practice_accuracy, overall_score, time_spent_minutes, completed_at, updated_at)
VALUES
  ('test-user-id', 'integration-by-parts', 'Integration by Parts', 2, 100, 100, 100, 100, 60, datetime('now'), datetime('now')),
  ('test-user-id', 'partial-fractions', 'Partial Fractions', 2, 100, 100, 100, 100, 60, datetime('now'), datetime('now')),
  ('test-user-id', 'cyclic_integration', 'Cyclic Integration', 2, 100, 100, 100, 100, 60, datetime('now'), datetime('now')),
  ('test-user-id', 'u-substitution', 'U-Substitution', 2, 100, 100, 100, 100, 60, datetime('now'), datetime('now')),
  ('test-user-id', 'integration-by-parts-tabular', 'Tabular Integration', 2, 100, 100, 100, 100, 60, datetime('now'), datetime('now')),
  ('test-user-id', 'trig-substitution', 'Trig Substitution', 2, 100, 100, 100, 100, 60, datetime('now'), datetime('now')),
  ('test-user-id', 'tan-substitution', 'Tangent Substitution', 2, 100, 100, 100, 100, 60, datetime('now'), datetime('now')),
  ('test-user-id', 'sin-substitution', 'Sine Substitution', 2, 100, 100, 100, 100, 60, datetime('now'), datetime('now')),
  ('test-user-id', 'sec-substitution', 'Secant Substitution', 2, 100, 100, 100, 100, 60, datetime('now'), datetime('now')),
  ('test-user-id', 'weierstrass-substitution', 'Weierstrass Substitution', 2, 100, 100, 100, 100, 60, datetime('now'), datetime('now'));
