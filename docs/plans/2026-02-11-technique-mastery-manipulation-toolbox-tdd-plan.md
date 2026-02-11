# Technique Mastery Premium Upgrade Plan (TDD + Subagent-Style)

Date: 2026-02-11
Scope: Technique Mastery redesign, Manipulation Toolbox technique, topic-filtered practice routing, and LaTeX hardening.

## 0) Plan Linkage
- Parent plan (P0): [2026-02-11-master-linked-tdd-plan.md](./2026-02-11-master-linked-tdd-plan.md)
- Shared global quality plan (P3): [2026-02-11-topic-briefing-content-latex-quality-plan.md](./2026-02-11-topic-briefing-content-latex-quality-plan.md)
- Sibling topic briefing plan (P2): [2026-02-11-topic-briefing-source-attribution-ui-latex-plan.md](./2026-02-11-topic-briefing-source-attribution-ui-latex-plan.md)

Cross-plan requirement:
- No P1 task is complete unless P3 shared LaTeX/content gates pass.

## 1) Context Snapshot (What exists now)

### 1.1 Topic analysis content architecture (current)
- UI stats + dynamic analysis are fetched from Worker API:
  - `GET /api/courses/:courseId/topics/:topicId` in `worker/src/index.ts`.
  - This endpoint computes frequency, difficulty, examples, technique counts, and pattern detection from `exam_questions`.
- Topic “briefing pages” are currently static JSON imports on frontend:
  - `topic analysis data/*.json` imported directly in `frontend/src/pages/course/TopicAnalysisDetail.tsx`.
  - This means curated professor-style narrative is not DB-backed yet.
- Static fallback narrative in Worker is hardcoded map:
  - `getTopicStaticContent()` in `worker/src/index.ts`.

### 1.2 Question/pattern database assets (current)
- Primary exam data sources are JSON files:
  - `Exam database/questions database.json`
  - `Exam database/batch 2 questions.json`
  - `Exam database/patterns.json`
  - `Exam database/batch 2 patterns.json`
- Generated SQL import scripts exist in `worker/scripts/` and seed `exam_questions` + `question_patterns`.

### 1.3 Technique Mastery architecture (current)
- Core page is monolithic: `frontend/src/pages/course/TechniqueMastery.tsx`.
- Technique JSONs loaded via dynamic import from `frontend/src/data/techniques/index.ts`.
- Known data contract inconsistency:
  - Type expects `secondaryTechniques: string[]`.
  - Many files use legacy `secondaryTechnique`.
- LaTeX renderer is centralized in `frontend/src/components/LatexRenderer.tsx`.

### 1.4 Data quality findings relevant to Manipulation Toolbox
- High-yield manipulation-rich midterm examples identified in exam DB include:
  - 2025W Midterm Q1 (pre-sub + IBP with `e^{sqrt(x)} cos(sqrt(x))/sqrt(x)`).
  - 2016W Midterm Q2 (complete-square + trig-sub form).
  - 2015W Midterm Q5 (improper rational -> long division/PFD workflow).
  - 2024/2025 improper log-power cases (limit + IBP + boundary evaluation).
- Duah notes explicitly support:
  - “Algebraic Manipulation Before Applying IBP” and substitution-first strategy.
  - Complete-the-square before trig-sub in quadratic forms.
- Kim notes are available as PDF sources under `kim notes/`, but extraction quality is low (image-heavy). They should be used as secondary exemplar references unless manually curated.

## 2) Product Decisions Locked
- Theme strategy: Tokenized premium theme system (reusable).
- UX: Dedicated `Manipulation Toolbox` tab + inline toolbox callouts in algorithm/drills.
- Guidance mode: Step-coach MCQ (explicit next-step coaching).
- Content priority order:
  1. Midterm exam questions
  2. Professor notes (Duah first; Kim supplemental)
  3. AI-generated questions only to fill gaps

## 3) Gaps To Fix

### 3.1 Functional gaps
- Practice links currently route to archive but do not reliably enforce:
  - mode=`library`
  - topic filter from source context
  - deterministic sort for focused practice.
- Technique data normalization and manipulation-tool availability are incomplete.

### 3.2 UX gaps
- Technique Mastery has visual inconsistency and multiple white-box surfaces that break the chosen engineering deskbench style.

### 3.3 LaTeX gaps
- We need strict “all content rendered through LatexRenderer” coverage for:
  - hardcoded explanatory strings that include math,
  - questions, options, hints, answers, solution steps.
- Preprocessing should avoid destructive transformations that reduce semantic text fidelity.

## 4) Unified Data Model Plan (DB-first target)

### 4.1 New/extended entities
- `technique_content` (DB table, per technique):
  - canonical structured fields currently in JSON (recognition/algorithm/errors/examples/drills/cheatsheet).
- `technique_toolbox_items` (DB table):
  - `id`, `technique_id`, `label`, `trigger`, `move`, `before_latex`, `after_latex`, `why_it_works`, `source_priority`, `source_ref`.
- `technique_exam_drills` (DB table):
  - exam-grounded coach steps, with provenance columns (`source_type`, `exam_ref`, `confidence`).
- `topic_briefing_content` (DB table):
  - stores what is now in `topic analysis data/*.json` + versioning metadata.

### 4.2 Quality pipeline (ingestion)
- Source merge order:
  1. Midterm question-derived structures
  2. Duah mappings
  3. Kim mappings
  4. Generated synthetic additions
- Validation gates:
  - JSON schema validation
  - LaTeX parse validation (render smoke)
  - duplicate canonical-form detection
  - source-priority conflict resolver (never overwrite stronger source with weaker).

## 5) TDD-First Execution Plan (Subagent-style workstreams)

## Workstream A — Routing + Question Library filter correctness
Owner: `Routing/Archive` lane

### Tests first
1. Add tests for practice redirect query propagation:
   - `/course/:slug/practice?technique=integration_by_parts` redirects to `/course/:slug/archive?mode=library&topic=integration_by_parts&sort=difficulty` (or mapped topic).
2. Add tests for `QuestionLibrary` query initialization:
   - when URL has `topic=...`, selected topics initialize and list is filtered.
   - when URL has `sort=...`, sort state initializes accordingly.
3. Add tests for topic mapping behavior (technique -> topic_id).

### Implementation
- Normalize query parsing in `CourseArchive` and `QuestionLibrary`.
- Add deterministic mapping helper:
  - technique IDs to DB topic IDs used by library filtering.
- Ensure practice links from analysis/technique pages send canonical topic filter query.

### Acceptance
- Clicking “Practice” from a technique/topic always opens Question Library with only that topic selected and sorted for focused drilling.

## Workstream B — Technique Mastery theme polish (no white boxes)
Owner: `Frontend Design` lane

### Tests first
1. Add visual regression assertions (class-level) for key surfaces:
   - no `bg-white` in Technique Mastery primary cards/sessions.
2. Add smoke render tests for all tabs (including new toolbox tab).

### Implementation
- Introduce tokenized card variants (`desk-card`, `panel-card`, `warning-card`) and replace plain white surfaces.
- Keep existing engineering aesthetic; increase contrast hierarchy and motion polish.
- Ensure button visibility is explicit (no hover-only critical actions).

### Acceptance
- Theme is cohesive with archive style and contains no stray white boxes in Technique Mastery flow.

## Workstream C — Manipulation Toolbox premium feature
Owner: `Technique Content` lane

### Tests first
1. Schema tests for `manipulationToolbox` presence in loaded technique content.
2. Backward-compat test for legacy `secondaryTechnique` -> normalized `secondaryTechniques[]`.
3. Coach-step flow tests for exam-style problems.

### Implementation
- Add dedicated `Manipulation Toolbox` tab to Technique Mastery.
- Add inline toolbox callouts in algorithm and exam-style drill where relevant.
- Build question bank per source priority:
  - Midterm-derived first,
  - Duah-mapped second,
  - Kim examples third,
  - generated fill-ins last.
- Persist source provenance per question/tool for QA.

### Acceptance
- Toolbox gives concrete “recognize -> manipulate -> solve” sequences tied to exam patterns.

## Workstream D — LaTeX hardening (full coverage)
Owner: `LaTeX Validator` lane

### Tests first
1. Add renderer tests for:
   - mixed prose + inline math,
   - block equations,
   - escaped dollar/prices,
   - `\\text{}` content preservation.
2. Add content sweep test:
   - scan technique JSON + topic JSON for math-bearing fields and ensure render function does not crash.

### Implementation
- Audit all question/answer/hint/solution render paths and enforce `LatexRenderer` / `LatexDisplay` usage.
- Remove/guard risky preprocess conversions that can corrupt semantics.
- Add structured fallback for invalid expressions with clear logging.

### Acceptance
- All hardcoded math-bearing strings and all Q/A payloads render through LaTeX components without runtime breaks.

## Workstream E — Topic analysis JSON -> DB migration design
Owner: `Data Platform` lane

### Tests first
1. Add schema tests for `topic analysis data/*.json` normalization.
2. Add migration dry-run test against D1 local DB.

### Implementation
- Create migration + seed pipeline for `topic_briefing_content`.
- Add API endpoint to serve DB-backed briefing content with version selection.
- Keep frontend fallback to static JSON until migration is fully validated.

### Acceptance
- Topic briefing content is DB-backed and versioned, with safe fallback path.

## 6) Implementation Order
1. Workstream A (routing/filter correctness)
2. Workstream C (data normalization + toolbox core)
3. Workstream B (theme polish)
4. Workstream D (LaTeX hardening)
5. Workstream E (DB migration scaffolding)
6. Full test/build pass + technical review

## 7) Verification Matrix
- Frontend unit tests: pass
- TypeScript build (frontend + worker): pass
- Route behavior manual checks:
  - technique -> filtered library
  - topic -> filtered library
- Content QA checks:
  - at least 10 manipulation-rich exam questions with provenance
  - each toolbox item has before/after latex + trigger + rationale
- LaTeX QA checks:
  - no broken renders in Technique Mastery tabs, Topic Briefing, Pattern Workbench

## 8) Risks + Mitigations
- Risk: topic/technique ID mismatch across sources.
  - Mitigation: single canonical mapping layer + unit tests.
- Risk: scanned PDFs (Kim) low extractability.
  - Mitigation: mark Kim as supplemental/manual-curation source.
- Risk: over-aggressive LaTeX preprocessing causes regressions.
  - Mitigation: test-first renderer changes + snapshot checks.

## 9) Definition of Done
- Technique Mastery has premium tokenized deskbench UI (no white-box drift).
- Manipulation Toolbox exists as dedicated tab and inline guide.
- Practice links open Question Library with selected topic pre-filtered and sorted.
- LaTeX rendering is robust across all Q/A/content paths.
- Topic analysis data migration path to DB is documented and scaffolded.

## 10) Decisions Locked
1. Routing contract is fixed:
   - topic/technique focused practice entry points default to `mode=library` with focused filter + difficulty sort.
2. Legacy compatibility for `secondaryTechnique` is required until full content migration completes.
3. Manipulation toolbox content will preserve source priority:
   - Midterm > Duah > Kim > generated.
4. P1 LaTeX behavior inherits P3 policy:
   - fail-soft visible fallback, no semantic-destructive transforms.

## 11) Open Risks
1. Technique IDs and topic IDs may drift; mapping helper must be single-source-of-truth.
2. Mixed legacy content shapes can bypass normalization unless coverage tests include all technique JSON files.
3. Prior untracked feature edits in working tree can interfere with isolated verification if not scoped by tests.

## 12) Validation Gates
1. Routing tests prove query propagation + library prefilter behavior.
2. Normalization tests prove `secondaryTechnique` and `secondaryTechniques[]` parity.
3. Exam-style coach flow tests pass for all updated techniques.
4. P3 shared schema/LaTeX gates pass before P1 sign-off.

## 13) Dependency References
- Depends on P3 for shared source and LaTeX contracts.
- Should align with P2 for hint-link route semantics to `manipulation_toolbox`.
- Governed by P0 release verification criteria.
