# Phase 9 Roadmap — Rapid Course Adding + Maintenance Automation

Status: Planning document only (no implementation in this file)

## A) Content Ingestion + Schema Strategy

### 1) Course manifest contract
Define a canonical `course.manifest.json` per course:
- `courseId`, `slug`, `title`, `department`, `termSystem`
- `units[]` with `unitId`, `title`, `order`
- `modules[]` with `moduleId`, `unitId`, `title`, `type` (`analysis|technique|pattern|midterm`)
- `assessments[]` with `assessmentId`, `kind`, `creditCost`, `entitlementFeature`
- `contentSources[]` (`db`, `json`, `cms`, `external`)
- `featureFlags` (`enableTechniqueMastery`, `enableMidtermReview`, etc.)
- `renderProfiles` (`copyTone`, `mathStrictMode`, `defaultDisclosureDepth`)

### 2) Drop-in onboarding path
Enable adding a new course by providing only:
1. `course.manifest.json`
2. normalized content bundle (`analysis.json`, `techniques/*.json`, `patterns.json`, `midterm/*.json`)
3. optional overrides (`course.overrides.ts`)

No route/component edits should be required when manifest validates.

### 3) Validation tooling
Add CI validators:
- schema validator (`zod`/JSON Schema) for every manifest and content bundle
- referential validator (module IDs, topic IDs, technique IDs, exam IDs)
- required-field coverage validator (component mapping completeness)
- math renderer contract validator (invalid TeX never yields blank)

## B) Rendering Architecture

### 1) Generic shells
Implement:
- `CourseShell` (layout, nav, entitlements, telemetry)
- `StudyTabShell` (analysis, pattern, technique, midterm) driven by manifest module type
- `AssessmentShell` (credits + gated CTA semantics unified)

### 2) Teaching renderer mapping layer
Add `teachingPresenter` pipeline:
- input: raw payload (`db/json/cms`)
- output: structured pedagogical blocks (`goal`, `method`, `commonPitfall`, `check`)
- guarantees:
  - preserves all original fields
  - preserves raw LaTeX strings
  - exposes compact + expanded versions

### 3) Course customization hooks
Support narrow extension points:
- `courseHooks.beforeRender(module, context)`
- `courseHooks.afterRender(telemetry)`
- `courseHooks.copyOverrides(tokenMap)`

Hooks may not bypass baseline gating or math contracts.

## C) Automation Plan

### 1) Batch generation/review pipeline
Pipeline stages:
1. ingest raw exam/content sources
2. normalize to canonical schema
3. generate teaching copy drafts (LLM-assisted)
4. human/agent review queue
5. publish candidate build to preview

### 1b) LLM-Powered Content Ingestion
Use an LLM/Perplexity-Pro-style API as a **draft generator** only:
- **Input sources**: PDF midterms, LaTeX slides, HTML textbook chapters
- **Extraction pipeline**:
  1. Convert PDF/HTML → structured text (PyMuPDF, Mammoth, or similar)
  2. Segment into questions, definitions, theorems, worked examples
  3. Normalize LaTeX (consistent delimiters, escaping)
- **Draft generation**:
  - Input: normalized segments + `course.manifest.json` context
  - Output: teaching blocks matching premium guidelines:
    - `goal`, `method`, `commonPitfall`, `check` structure
    - LaTeX-safe content with correct escaping
  - LLM prompt template enforces: what/why/pitfall framing, micro-contract checks, difficulty labels
- **Quality gates** (all must pass before merge):
  - Schema validators (Zod/JSON Schema)
  - Math/LaTeX contract tests (no blank renders)
  - Human/agent review queue for accuracy verification
  - Content diff review (no unintended field changes)

### 1c) Rapid Course-Adding Flow
Adding a new course requires only:
1. Author `course.manifest.json` (course metadata, units, modules)
2. Point ingestion pipeline at representative midterms, slides, textbook chapters
3. LLM pipeline proposes initial bundles:
   - `analysis.json` (topic briefings)
   - `techniques/*.json` (technique mastery content)
   - `patterns.json` (pattern workbench data)
   - `midterm/*.json` (review activities)
4. Run validators + automated QA suite
5. Human review, tweak, and publish via admin workflow

### 2) QA automation suite
Automate on each course bundle:
- midterm content coverage report generation
- math contract tests
- entitlement matrix tests (`free|starter|unlimited`)
- Playwright desktop/mobile snapshots for key pages

### 3) Admin publishing workflow
Admin API + UI:
- draft/published states per module
- scheduled publish/unpublish windows
- rollback to prior content version

## D) Maintenance Minimization

### 1) Shared technique library
Centralize reusable technique blocks:
- recognition cues
- algorithm steps
- pitfalls
- canonical worked-step templates

Courses reference technique blocks by ID and only supply deltas.

### 2) Shared quiz mistake-model templates
Define reusable mistake taxonomies:
- algebra slip
- sign error
- substitution mismatch
- bounds misuse

Question options map to taxonomy IDs, reducing bespoke authoring overhead.

### 3) Versioning strategy
Use content version IDs:
- `courseVersion`, `moduleVersion`, `questionVersion`
- immutable snapshots for active user sessions
- migration table for mapping old IDs to new revisions

## E) Execution Plan

### Milestones
1. Manifest + schema foundation
2. CourseShell + StudyTabShell migration
3. Teaching presenter rollout
4. Automation/validation CI integration
5. Admin publish workflow
6. Migrate existing courses to manifest-driven mode

### Risks
- drift between legacy routes and shell routes during migration
- schema churn without strict versioning
- over-aggressive copy rewriting changing pedagogy
- performance regressions from larger manifest-driven payloads

### Required migrations
- normalize course IDs and slugs
- move hardcoded route metadata to manifests
- map existing JSON blocks to presenter schema
- backfill question/technique IDs where missing

## Future Codex Prompts (Safe Autonomous Execution)

### Prompt 1 — Manifest foundation
\"Implement milestone 1 only: add `course.manifest.json` schema validation, CI checks, and migration adapters for existing calc2/mth240 data. Do not change UI routes yet. Include tests and docs.\"

### Prompt 2 — Shell migration
\"Implement milestone 2: create `CourseShell` and `StudyTabShell` and migrate one tab (archive library) behind a feature flag. Preserve existing URL structure and navigation.\"

### Prompt 3 — Teaching presenter
\"Implement milestone 3: add `teachingPresenter` mapping with compact/expanded rendering and full-field preservation checks. Keep LaTeX unchanged.\"

### Prompt 4 — QA automation
\"Implement milestone 4: wire coverage validator, math contracts, and Playwright desktop/mobile visual baselines into CI with actionable failure output.\"

### Prompt 5 — Admin workflow
\"Implement milestone 5: add draft/publish/unpublish endpoints, UI controls, audit log, and rollback support for module versions.\"

### Prompt 6 — Full migration
\"Implement milestone 6: migrate all current courses to manifest-driven configuration, remove legacy hardcoded route metadata, and produce migration report with parity checks.\"
