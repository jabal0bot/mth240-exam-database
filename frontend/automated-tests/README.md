# Automated Tests Hub

This folder is the single home for automated testing architecture and operational runbooks.

## Structure

- `visual/`
  - Canonical Playwright visual-capture system.
  - Includes seeded-auth setup, state registry, capture runner, and manifest contract.

## Current Automated Test Systems

1. Unit/integration tests (Vitest)
- Location: `frontend/src/test/`
- Command: `npm run test`

1.5. LaTeX JSON integrity scan (repo content)
- Command: `npm run validate:latex:json-all`
- Output:
  - `frontend/test-results/latex/latest/report.json`
  - `frontend/test-results/latex/latest/SUMMARY.md`
- Behavior: overwrites previous `latest` artifacts on every run.

1.6. Midterm/Mock content contract (strict keys used by UI)
- Command: `npm run validate:midterm-content`
- Fails when required fields used by components are missing:
  - worked examples: `questionText`, `questionLatex`, `steps[*].latex`
  - quiz items: `prompt`, `promptLatex`, `options[*].latex`
- Purpose: prevent silent key drift and broken question rendering in review modules.

2. Behavior E2E tests (Playwright)
- Location: `frontend/e2e/`
- Commands:
  - `npm run test:e2e`
  - `npm run test:e2e:headed`

3. Visual capture E2E tests (Playwright)
- Location: `frontend/automated-tests/visual/`
- Commands:
  - `npm run visual:preflight`
  - `npm run visual:core`
  - `npm run visual:full`
  - `npm run visual:report`
  - `npm run visual:clean`

## Required Visual Env Vars

- `E2E_SEEDED_EMAIL`
- `E2E_SEEDED_PASSWORD`

`E2E_BASE_URL` is required, but it can be satisfied by either:

- `E2E_BASE_URL`
- or `VITE_API_URL` from `.env.local` / `.env`

Optional:

- `E2E_SEEDED_COURSE_SLUG` (default `mth240`)
- `VISUAL_RUN_ID` (default `latest`)
- `VISUAL_SCOPE` (`core` or `full`)

## Usage

```bash
cd /Users/muadhsambul/exam-prep-platform/frontend

export E2E_BASE_URL="https://your-staging-host"
export E2E_SEEDED_EMAIL="seeded-user@example.com"
export E2E_SEEDED_PASSWORD="your-seeded-password"
export E2E_SEEDED_COURSE_SLUG="mth240"
export VISUAL_RUN_ID="latest"

npm run visual:preflight
npm run visual:core
```

If `visual:full` is "not loading", run:

```bash
npm run visual:preflight
```

It will print exactly which env vars are missing before Playwright starts.

## Overwrite Behavior

Visual artifacts are intentionally overwrite-first.

- Default run id: `latest`
- Each run clears `frontend/test-results/visual/<run-id>/` before capturing.
- This prevents endless artifact growth and keeps Claude/Kimi analysis deterministic.

## Claude/Kimi Artifact Contract

Output root:

- `frontend/test-results/visual/<run-id>/`

Important files:

- `manifest.json` (machine-readable full capture index)
- `failures.json` (machine-readable failures)
- `SUMMARY.md` (human summary)

The visual report step fails if expected captures are missing or failed.
