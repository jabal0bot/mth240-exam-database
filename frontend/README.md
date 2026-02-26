# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

## Pattern Workbench (Premium JSON Source)

### Source of truth

Pattern Workbench educational content is sourced from:

- `/Users/muadhsambul/exam-prep-platform/Exam database/patterns - workbench premium.json`
- `/Users/muadhsambul/exam-prep-platform/Exam database/batch 2 patterns - workbench premium.json`

Synced frontend data copies:

- `/Users/muadhsambul/exam-prep-platform/frontend/src/features/pattern-tutor/content/db/patterns.primary.json`
- `/Users/muadhsambul/exam-prep-platform/frontend/src/features/pattern-tutor/content/db/patterns.batch2.json`

### Add or update patterns

1. Update premium JSON files in `Exam database/`.
2. Keep `workbench` phase content complete for each pattern.
3. For batch updates, put new patterns in `new_patterns_detected` and structural twins in `duplicates_and_twins`.
4. Sync frontend DB JSON copies and regenerate worker seed (`worker/src/data/patternWorkbenchSeed.ts`).

### Gating and progress model

- Recognition:
  - Spot-It score must reach `spot_it_min_percent_to_unlock_quiz` to unlock quiz.
  - Weighted score uses `spot_it_weight_percent` and `quiz_weight_percent`.
  - Strategy unlock requires weighted score >= `pass_min_percent`.
- Strategy:
  - Steps unlock sequentially.
  - Each step requires checkpoint pass to unlock next.
- Practice:
  - Difficulty can unlock progressively by `difficulty_order`.
  - Mastery unlock requires `pass_rule.correct_required`.
- Mastery:
  - Displays only available configured metrics.

Progress is persisted in localStorage with versioned key:

- `arkived_pattern_progress_v2`

Legacy progress from `arkived_pattern_progress` is migrated automatically.

## Mock Midterm Studio (Winter 2026)

### Source files

- `/Users/muadhsambul/exam-prep-platform/frontend/src/data/mockMidtermReviewLecture.json`
- `/Users/muadhsambul/exam-prep-platform/frontend/src/data/mockMidtermReviewQuizzes.json`

### Route and flow

- Route: `/course/:slug/mock-midterm-studio`
- UI/interaction model mirrors `/course/:slug/midterm-review`.
- Educational content is rendered directly from the mock JSON files above.

### Progress scopes

Midterm review progress uses scoped localStorage keys to avoid cross-module collisions:

- Lecture review scope: `arkived:midterm-progress:v1:<courseSlug>:lecture-midterm`
- Mock studio scope: `arkived:midterm-progress:v1:<courseSlug>:mock-midterm-2026`

`useMidtermProgress(courseSlug, scopeId)` handles persistence per module scope.

## Visual Capture Testing (Swarm-Ready)

Canonical suite root:

- `/Users/muadhsambul/exam-prep-platform/frontend/automated-tests/visual`

Required environment variables:

- `E2E_SEEDED_EMAIL`
- `E2E_SEEDED_PASSWORD`

`E2E_BASE_URL` supports fallback to `VITE_API_URL` loaded from `.env.local` / `.env`.

Optional:

- `E2E_SEEDED_COURSE_SLUG` (default `mth240`)
- `VISUAL_RUN_ID` (default `latest`)
- `VISUAL_SCOPE` (`core` or `full`)

Commands:

```bash
cd frontend
npm run visual:preflight
npm run visual:core
npm run visual:full
npm run visual:report
npm run visual:clean
```

Troubleshooting:

- If `visual:full` fails before tests start, run `npm run visual:preflight` and fix missing envs.
- At minimum, set seeded auth creds:
  - `E2E_SEEDED_EMAIL`
  - `E2E_SEEDED_PASSWORD`

Artifacts (overwritten per run-id) are generated in:

- `/Users/muadhsambul/exam-prep-platform/frontend/test-results/visual/<run-id>/`

Key files for agent analysis:

- `manifest.json`
- `failures.json`
- `SUMMARY.md`

## Local Backend Wiring (Frontend + Worker)

To test real rendering/auth/data flows locally, run frontend against a Worker API.

1. Create env file:
   - `cp /Users/muadhsambul/exam-prep-platform/frontend/.env.example /Users/muadhsambul/exam-prep-platform/frontend/.env.local`
2. For local Worker:
   - keep `VITE_API_URL=http://127.0.0.1:8787`
   - run worker: `cd /Users/muadhsambul/exam-prep-platform/worker && npm run dev`
3. For remote/staging Worker from localhost frontend:
   - set `VITE_API_URL=https://<worker>.workers.dev`
   - run worker only if needed for local debugging.
4. Run frontend:
   - `cd /Users/muadhsambul/exam-prep-platform/frontend && npm run dev`

If auth looks broken, verify `VITE_API_URL` first before debugging UI code.
