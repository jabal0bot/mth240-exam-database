# Visual E2E Testing Implementation Plan (Revised)

**Generated**: 2026-02-24
**Revised**: 2026-02-24 (based on subagent review)
**Objective**: Run comprehensive visual playwright E2E tests with local worker setup and agent team analysis

## Overview

This plan executes a complete visual testing workflow:
1. Start local Cloudflare Worker with D1 database
2. Apply migrations and seed test data
3. Start frontend Vite dev server
4. Run comprehensive visual test suite (52 capture states)
5. Deploy 7 parallel agents to analyze screenshot suites
6. Consolidate findings and implement fixes

## Prerequisites

- Node.js and npm installed
- Wrangler CLI installed and configured
- Playwright browsers installed (`npx playwright install`)
- Ports 5173 and 8787 available
- Test user credentials available

## Dependency Graph

```
T0 (Environment Validation)
        │
        ▼
T1 (Start Worker) ── T2 (Apply Migrations) ── T3 (Seed Data) ── T4 (Verify Worker)
                                                                  │
T5 (Setup Frontend + Start Dev Server) ────────────────────────────┤
                                                                  │
T6 (Preflight Check) ─────────────────────────────────────────────┘
                                                                  │
T7 (Run visual:full) ─────────────────────────────────────────────┘
                                                                  │
                    ┌─────────────────────────────────────────────┘
                    │
                    ▼
┌───────────────────┴───────────────────┐
│         PARALLEL ANALYSIS             │
├───────────────────────────────────────┤
│ T8.1 (Auth)      │ T8.2 (Dashboard)   │
│ T8.3 (Course)    │ T8.4 (Archive)     │
│ T8.5 (Midterm)   │ T8.6 (Pattern)     │
│ T8.7 (Technique) │                    │
└───────────────────┬───────────────────┘
                    │
                    ▼
T9 (Consolidate Reports) ─── T10 (Create Fix Tasks)
                                                   │
T11 (Spawn Fix Agents) ────────────────────────────┘
                                                   │
T12 (Final Verification) ──────────────────────────┘
```

## Tasks

### T0: Environment Validation
- **depends_on**: []
- **location**: `/Users/muadhsambul/exam-prep-platform/`
- **description**: Validate environment before starting any services
- **commands**:
  ```bash
  # Check Node.js and npm
  node --version  # Should be v18+
  npm --version

  # Check ports are available
  lsof -i :5173 && echo "ERROR: Port 5173 in use" && exit 1 || echo "Port 5173 available"
  lsof -i :8787 && echo "ERROR: Port 8787 in use" && exit 1 || echo "Port 8787 available"

  # Verify Playwright browsers installed
  cd frontend
  npx playwright install chromium

  # Verify wrangler installed
  cd worker
  npx wrangler --version
  ```
- **validation**: All checks pass, ports available, browsers installed
- **status**: Not Completed

### T1: Start Local Worker with D1
- **depends_on**: [T0]
- **location**: `worker/`
- **description**: Start local Cloudflare Worker development server with D1 database binding
- **commands**:
  ```bash
  cd worker
  export ADMIN_API_KEY=test-admin-key-local-dev
  npm run dev &
  WORKER_PID=$!
  echo $WORKER_PID > .worker.pid

  # Wait for worker to be ready
  sleep 5
  for i in {1..30}; do
    if curl -s http://localhost:8787/api/health > /dev/null; then
      echo "Worker is healthy"
      break
    fi
    sleep 1
  done
  ```
- **validation**: Worker responds on http://localhost:8787/api/health with 200
- **timeout**: 60 seconds
- **status**: Not Completed

### T2: Apply Database Migrations
- **depends_on**: [T1]
- **location**: `worker/migrations/`
- **description**: Apply all D1 database migrations to create schema
- **commands**:
  ```bash
  cd worker
  # Use the correct database name from wrangler.toml (testament-db)
  npx wrangler d1 migrations apply testament-db --local
  ```
- **validation**: All 4 migration files applied successfully (001-004)
- **status**: Not Completed

### T3: Seed Test Data
- **depends_on**: [T2]
- **location**: `worker/`
- **description**: Execute seed.sql to populate test user, courses, questions, and patterns. Creates seed.sql if it doesn't exist.
- **commands**:
  ```bash
  cd worker

  # Create seed.sql if it doesn't exist
  if [ ! -f seed.sql ]; then
    cat > seed.sql << 'EOF'
-- Test user (test@example.com / test123)
INSERT OR REPLACE INTO users (id, name, email, password_hash, credits, plan, monthly_credits, has_unlimited, created_at)
VALUES ('test-user-id', 'Test User', 'test@example.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 100, 'free', 5, 0, datetime('now'));

-- Course: MTH240 Calculus 2
INSERT OR REPLACE INTO courses (id, name, description, exam_count, is_active)
VALUES ('mth240', 'MTH240 - Calculus 2', 'Integration techniques, applications, series', 5, 1);

-- Topics for MTH240
INSERT OR REPLACE INTO topics (id, course_id, name, slug, category, difficulty, frequency_score, avg_points, total_appearances)
VALUES
  ('integration-by-parts', 'mth240', 'Integration by Parts', 'integration-by-parts', 'technique', 3, 0.85, 10.5, 45),
  ('partial-fractions', 'mth240', 'Partial Fractions', 'partial-fractions', 'technique', 3, 0.75, 8.5, 38),
  ('improper-integrals', 'mth240', 'Improper Integrals', 'improper-integrals', 'application', 4, 0.65, 12.0, 28),
  ('series-convergence', 'mth240', 'Series Convergence', 'series-convergence', 'series', 4, 0.80, 15.0, 42);

-- Pattern workbench patterns
INSERT OR REPLACE INTO pattern_workbench_patterns (id, course_id, name, description, canonical_form_latex, identification_signal, strategy_json)
VALUES
  ('pattern-parts', 'mth240', 'Integration by Parts', 'Recognize and apply integration by parts', '\\int u \\cdot dv = uv - \\int v \\cdot du', 'Product of functions, one easily integrable', '{"steps": ["Identify u and dv", "Compute du and v", "Apply formula"]}'),
  ('pattern-substitution', 'mth240', 'U-Substitution', 'Recognize substitution patterns', '\\int f(g(x))g''(x)dx = \\int f(u)du', 'Composite function with inner function derivative', '{"steps": ["Identify u = g(x)", "Compute du", "Substitute and integrate"]}'),
  ('pattern-partial', 'mth240', 'Partial Fractions', 'Decompose rational functions', '\\frac{P(x)}{Q(x)} = \\sum \\frac{A_i}{(x-a_i)}', 'Rational function with factorable denominator', '{"steps": ["Factor denominator", "Set up partial fractions", "Solve for coefficients"]}');

-- Sample exam questions
INSERT OR REPLACE INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, has_subparts, source_exam_year)
VALUES
  ('q001', 'exam-f2024', 'mth240', '1', '\\int x e^x dx', '[{"step": 1, "content": "Use integration by parts with u = x, dv = e^x dx"}, {"step": 2, "content": "Then du = dx, v = e^x"}, {"step": 3, "content": "Apply formula: xe^x - \\int e^x dx = xe^x - e^x + C"}]', 'e^x(x-1) + C', 'integration-by-parts', '5.1', '["integration_by_parts"]', 10, 3, 0, 0, 2024),
  ('q002', 'exam-f2024', 'mth240', '2', '\\int \\frac{1}{x^2 - 1} dx', '[{"step": 1, "content": "Factor denominator: x^2 - 1 = (x-1)(x+1)"}, {"step": 2, "content": "Set up partial fractions: \\frac{1}{(x-1)(x+1)} = \\frac{A}{x-1} + \\frac{B}{x+1}"}, {"step": 3, "content": "Solve: A = 1/2, B = -1/2"}, {"step": 4, "content": "Integrate: \\frac{1}{2}\\ln|x-1| - \\frac{1}{2}\\ln|x+1| + C"}]', '\\frac{1}{2}\\ln|\\frac{x-1}{x+1}| + C', 'partial-fractions', '5.3', '["partial_fractions"]', 12, 3, 0, 0, 2024);
EOF
  fi

  # Execute seed file
  npx wrangler d1 execute testament-db --file=./seed.sql --local
  ```
- **validation**: Test user exists, course mth240 exists with topics and questions
- **status**: Not Completed

### T4: Verify Worker Health with Seeded Data
- **depends_on**: [T3]
- **location**: `worker/`
- **description**: Verify worker is healthy and all seeded data is accessible
- **commands**:
  ```bash
  # Check health endpoint
  curl -s http://localhost:8787/api/health | grep -q "ok" && echo "Health check passed"

  # Check courses return data
  COURSES_COUNT=$(curl -s http://localhost:8787/api/courses | grep -o '"id"' | wc -l)
  echo "Courses found: $COURSES_COUNT"
  [ "$COURSES_COUNT" -gt 0 ] || exit 1

  # Check topics return data
  TOPICS_COUNT=$(curl -s http://localhost:8787/api/topics | grep -o '"id"' | wc -l)
  echo "Topics found: $TOPICS_COUNT"
  [ "$TOPICS_COUNT" -gt 0 ] || exit 1

  # Check test user exists via login attempt (should fail with 401 not 500)
  LOGIN_STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X POST http://localhost:8787/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"test@example.com","password":"wrongpassword"}')
  echo "Login endpoint status: $LOGIN_STATUS"
  [ "$LOGIN_STATUS" = "401" ] || [ "$LOGIN_STATUS" = "200" ] || exit 1
  ```
- **validation**: All checks pass, data is accessible
- **status**: Not Completed

### T5: Setup Frontend Environment and Start Dev Server
- **depends_on**: [T0]
- **location**: `frontend/`
- **description**: Create .env.local and start Vite dev server
- **commands**:
  ```bash
  cd frontend

  # Create .env.local with API URL pointing to local worker
  cat > .env.local << 'EOF'
  VITE_API_URL=http://localhost:8787
  EOF

  # Start Vite dev server in background
  npm run dev &
  VITE_PID=$!
  echo $VITE_PID > .vite.pid

  # Wait for Vite to be ready
  sleep 5
  for i in {1..30}; do
    if curl -s http://localhost:5173 > /dev/null; then
      echo "Vite dev server is ready"
      break
    fi
    sleep 1
  done
  ```
- **validation**: Frontend responds on http://localhost:5173
- **timeout**: 60 seconds
- **status**: Not Completed

### T6: Run Visual Preflight
- **depends_on**: [T4, T5]
- **location**: `frontend/`
- **description**: Validate all environment variables required for visual tests
- **commands**:
  ```bash
  cd frontend

  # Set environment variables
  export E2E_BASE_URL=http://localhost:5173
  export E2E_SEEDED_EMAIL=test@example.com
  export E2E_SEEDED_PASSWORD=test123
  export E2E_SEEDED_COURSE_SLUG=mth240
  export VISUAL_SCOPE=full

  # Run preflight
  npm run visual:preflight
  ```
- **validation**: Preflight passes with all required env vars confirmed
- **status**: Not Completed

### T7: Execute Visual Full Test Suite
- **depends_on**: [T6]
- **location**: `frontend/automated-tests/visual/`
- **description**: Run comprehensive visual test suite capturing all 52 states
- **commands**:
  ```bash
  cd frontend

  # Set environment variables
  export E2E_BASE_URL=http://localhost:5173
  export E2E_SEEDED_EMAIL=test@example.com
  export E2E_SEEDED_PASSWORD=test123
  export E2E_SEEDED_COURSE_SLUG=mth240
  export VISUAL_SCOPE=full

  # Clean previous artifacts
  npm run visual:clean

  # Validate registry
  npm run visual:registry

  # Run full visual test suite
  npm run visual:full
  ```
- **validation**:
  - All 52 capture states executed
  - Screenshots saved to `test-results/visual/latest/`
  - manifest.json generated
  - SUMMARY.md generated
  - No failures in failures.json
  - All screenshots > 10KB (not blank)
- **timeout**: 900 seconds (15 minutes including retries)
- **status**: Not Completed

### T8.1: Analyze Auth Suite Screenshots
- **depends_on**: [T7]
- **location**: `frontend/test-results/visual/latest/`
- **description**: Analyze 11 auth-related screenshots for visual regressions and issues
- **captures_to_analyze**:
  - public-landing-initial
  - public-login-empty, public-login-filled, public-login-error
  - public-signup-details, public-signup-verify-step, public-signup-invalid
  - public-forgot-password, public-reset-password-token
  - public-terms, public-privacy
- **output**: `test-results/visual/analysis-reports/auth-analysis.md`
- **validation**: Report generated with any visual issues, layout problems, or errors found
- **status**: Not Completed

### T8.2: Analyze Dashboard Suite Screenshots
- **depends_on**: [T7]
- **location**: `frontend/test-results/visual/latest/`
- **description**: Analyze 7 dashboard/profile/billing screenshots
- **captures_to_analyze**:
  - dashboard-default, dashboard-populated, dashboard-mobile-menu
  - upgrade-default, success-checkout
  - profile-overview, profile-settings-scroll
- **output**: `test-results/visual/analysis-reports/dashboard-analysis.md`
- **validation**: Report generated with any visual issues found
- **status**: Not Completed

### T8.3: Analyze Course/Analysis Suite Screenshots
- **depends_on**: [T7]
- **location**: `frontend/test-results/visual/latest/`
- **description**: Analyze 6 course and topic analysis screenshots
- **captures_to_analyze**:
  - course-home
  - course-analysis-overview, course-analysis-chapter
  - course-analysis-topic-expanded, course-analysis-topic-detail
  - course-analysis-hidden-example
- **output**: `test-results/visual/analysis-reports/course-analysis.md`
- **validation**: Report generated with any visual issues found
- **status**: Not Completed

### T8.4: Analyze Archive/Midterm/Question Library Screenshots
- **depends_on**: [T7]
- **location**: `frontend/test-results/visual/latest/`
- **description**: Analyze 9 archive mode and midterm screenshots
- **captures_to_analyze**:
  - archive-technique-mode, archive-pattern-mode, archive-exam-mode, archive-library-mode
  - midterm-initial, midterm-guided-solution, midterm-progressed
  - question-library-open-question, question-solution-expanded
- **output**: `test-results/visual/analysis-reports/archive-midterm-analysis.md`
- **validation**: Report generated with any visual issues found
- **status**: Not Completed

### T8.5: Analyze Midterm Review Screenshots
- **depends_on**: [T7]
- **location**: `frontend/test-results/visual/latest/`
- **description**: Analyze 8 lecture midterm review and mock midterm studio screenshots
- **captures_to_analyze**:
  - lecture-midterm-overview, lecture-midterm-worked, lecture-midterm-worked-card-advanced
  - lecture-midterm-algebra, lecture-midterm-quiz
  - mock-midterm-overview, mock-midterm-worked, mock-midterm-quiz
- **output**: `test-results/visual/analysis-reports/midterm-review-analysis.md`
- **validation**: Report generated with any visual issues found
- **status**: Not Completed

### T8.6: Analyze Pattern Workbench Screenshots
- **depends_on**: [T7]
- **location**: `frontend/test-results/visual/latest/`
- **description**: Analyze 4 pattern workbench phase screenshots
- **captures_to_analyze**:
  - pattern-workbench-recognition, pattern-workbench-strategy
  - pattern-workbench-practice, pattern-workbench-mastery
- **output**: `test-results/visual/analysis-reports/pattern-workbench-analysis.md`
- **validation**: Report generated with any visual issues found
- **status**: Not Completed

### T8.7: Analyze Technique Mastery Screenshots
- **depends_on**: [T7]
- **location**: `frontend/test-results/visual/latest/`
- **description**: Analyze 8 technique mastery phase screenshots
- **captures_to_analyze**:
  - technique-mastery-recognition, technique-mastery-understand
  - technique-mastery-master, technique-mastery-certified
  - technique-flashcard-pre-swipe, technique-flashcard-swipe-right, technique-flashcard-swipe-left
- **output**: `test-results/visual/analysis-reports/technique-mastery-analysis.md`
- **validation**: Report generated with any visual issues found
- **status**: Not Completed

### T9: Consolidate Analysis Reports
- **depends_on**: [T8.1, T8.2, T8.3, T8.4, T8.5, T8.6, T8.7]
- **location**: `frontend/test-results/visual/`
- **description**: Read all 7 agent analysis reports and consolidate findings into master report
- **inputs**:
  - `test-results/visual/analysis-reports/auth-analysis.md`
  - `test-results/visual/analysis-reports/dashboard-analysis.md`
  - `test-results/visual/analysis-reports/course-analysis.md`
  - `test-results/visual/analysis-reports/archive-midterm-analysis.md`
  - `test-results/visual/analysis-reports/midterm-review-analysis.md`
  - `test-results/visual/analysis-reports/pattern-workbench-analysis.md`
  - `test-results/visual/analysis-reports/technique-mastery-analysis.md`
- **output**: `test-results/visual/analysis-reports/MASTER_ANALYSIS_REPORT.md`
- **validation**: Master report created with all issues categorized by severity (Critical/High/Medium/Low)
- **status**: Not Completed

### T10: Create Fix Implementation Tasks
- **depends_on**: [T9]
- **location**: `frontend/`
- **description**: Create specific fix tasks for each identified issue from master report
- **output**: Task list with file paths, fix descriptions, and priority
- **validation**: Task list created with file paths and fix descriptions
- **status**: Not Completed

### T11: Spawn Fix Implementation Agents
- **depends_on**: [T10]
- **location**: `frontend/`
- **description**: Spawn parallel agents to implement all fixes
- **strategy**:
  - Group fixes by file/component
  - Spawn one agent per group (max 5 agents)
  - Critical issues first
- **validation**: All fixes applied and verified
- **status**: Not Completed

### T12: Final Verification
- **depends_on**: [T11]
- **location**: `frontend/`
- **description**: Re-run visual tests to verify all fixes
- **commands**:
  ```bash
  cd frontend
  export E2E_BASE_URL=http://localhost:5173
  export E2E_SEEDED_EMAIL=test@example.com
  export E2E_SEEDED_PASSWORD=test123
  export E2E_SEEDED_COURSE_SLUG=mth240
  export VISUAL_SCOPE=full
  npm run visual:full
  ```
- **validation**: All tests pass with no visual regressions
- **status**: Not Completed

### T13: Cleanup
- **depends_on**: [T12]
- **location**: `/Users/muadhsambul/exam-prep-platform/`
- **description**: Stop background services and cleanup
- **commands**:
  ```bash
  # Stop Vite dev server
  if [ -f frontend/.vite.pid ]; then
    kill $(cat frontend/.vite.pid) 2>/dev/null || true
    rm frontend/.vite.pid
  fi

  # Stop worker
  if [ -f worker/.worker.pid ]; then
    kill $(cat worker/.worker.pid) 2>/dev/null || true
    rm worker/.worker.pid
  fi
  ```
- **validation**: Services stopped, ports released
- **status**: Not Completed

## Parallel Execution Groups

| Wave | Tasks | Can Start When |
|------|-------|----------------|
| 1 | T0 | Immediately |
| 2 | T1, T5 | T0 complete |
| 3 | T2 | T1 complete |
| 4 | T3 | T2 complete |
| 5 | T4 | T3 complete |
| 6 | T6 | T4, T5 complete |
| 7 | T7 | T6 complete |
| 8 | T8.1-T8.7 (all 7 in parallel) | T7 complete |
| 9 | T9 | All T8.x complete |
| 10 | T10 | T9 complete |
| 11 | T11 | T10 complete |
| 12 | T12 | T11 complete |
| 13 | T13 | T12 complete |

## Environment Variables Reference

| Variable | Purpose | Value |
|----------|---------|-------|
| `E2E_BASE_URL` | Frontend URL for Playwright | `http://localhost:5173` |
| `E2E_SEEDED_EMAIL` | Test user email | `test@example.com` |
| `E2E_SEEDED_PASSWORD` | Test user password | `test123` |
| `E2E_SEEDED_COURSE_SLUG` | Test course slug | `mth240` |
| `VISUAL_SCOPE` | Test scope (core/full) | `full` |
| `VITE_API_URL` | Worker API URL | `http://localhost:8787` |
| `ADMIN_API_KEY` | Admin API key for worker | `test-admin-key-local-dev` |

## Testing Strategy

1. **Pre-flight Validation**: T0 ensures all env vars, ports, and dependencies ready
2. **Incremental Seeding**: Database must be migrated before seeding (T2 → T3)
3. **Worker Health Check**: T4 verifies seeded data accessible before tests
4. **Frontend Ready**: T5 starts Vite before tests need it
5. **Parallel Analysis**: 7 agents analyze different screenshot suites simultaneously
6. **Consolidated Reporting**: T9 creates single master report with all findings
7. **Fix Verification**: T12 re-runs tests after fixes to confirm resolution

## Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Worker fails to start | Check wrangler.toml config, verify D1 database binding (testament-db) |
| Database migration fails | Review migration SQL syntax, check for conflicts |
| Seed data conflicts | T3 creates seed.sql dynamically if missing |
| Playwright browser missing | T0 runs `npx playwright install chromium` |
| Visual test timeout | T7 timeout increased to 900s, includes retries |
| Port conflict | T0 checks ports 5173 and 8787 before starting |
| Screenshot blank/error | T7 validation checks screenshot file sizes > 10KB |
| Agent analysis incomplete | Each T8.x has 300s timeout, analyzes specific captures |

## Output Artifacts

- `test-results/visual/latest/manifest.json` - Machine-readable capture index
- `test-results/visual/latest/failures.json` - Failed captures
- `test-results/visual/latest/SUMMARY.md` - Human-readable summary
- `test-results/visual/latest/<suite>/desktop/*.png` - Desktop screenshots
- `test-results/visual/latest/<suite>/mobile/*.png` - Mobile screenshots
- `test-results/visual/analysis-reports/*.md` - Agent analysis outputs
- `test-results/visual/analysis-reports/MASTER_ANALYSIS_REPORT.md` - Consolidated findings
