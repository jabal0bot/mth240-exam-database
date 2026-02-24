# Visual Capture Suite (Staging + Seeded Auth)

Canonical visual testing harness for Arkived.

## Goals

- Capture public + student-facing screens and interaction states.
- Produce deterministic, overwrite-friendly artifacts for Claude/Kimi swarm analysis.
- Emit machine-readable metadata (`manifest.json`, `failures.json`) and human summary (`SUMMARY.md`).

## Environment

Required:

- `E2E_BASE_URL`
- `E2E_SEEDED_EMAIL`
- `E2E_SEEDED_PASSWORD`

`E2E_BASE_URL` can fall back to `VITE_API_URL` if not set explicitly.

Optional:

- `E2E_SEEDED_COURSE_SLUG` (default: `mth240`)
- `VISUAL_RUN_ID` (default: `latest`)
- `VISUAL_SCOPE` (`core` or `full`)

## Commands

```bash
cd frontend
npm run visual:core   # fast PR subset
npm run visual:full   # exhaustive nightly/manual suite
npm run visual:preflight # validate env before browser run
npm run visual:report # validate manifest coverage and write summary
npm run visual:clean  # clear current run output + auth storage
```

## Output Contract

Artifacts are written to:

```text
frontend/test-results/visual/<run-id>/
```

Structure:

- `<suite>/desktop/*.png`
- `<suite>/mobile/*.png`
- `manifest.json`
- `failures.json`
- `SUMMARY.md`

Filename pattern:

```text
<sequence>__<route-key>__<state-key>.png
```

## Registry Source of Truth

All expected captures are declared in:

- `frontend/automated-tests/visual/state-registry.ts`

The report step fails if any expected capture is missing or marked failed.
