---
name: premium-study-content-upgrade
overview: Upgrade Arkived’s public-facing study content (topic briefings, technique mastery, pattern workbench, midterm/question library) for a premium, high-clarity learning experience while preserving all JSON/data schemas.
todos:
  - id: pre-read-codebase
    content: Pre-read data/ and frontend/src (pages, components, features) to understand content flows before editing.
    status: in_progress
  - id: map-public-content
    content: Map all public-facing text sources and their schemas (topic briefings, techniques, patterns, midterm/question flows, Stripe/upgrade).
    status: pending
  - id: add-validators
    content: Add Zod/JSON schema validators and scripts for topic, technique, pattern, and exam content JSON/seed data.
    status: pending
  - id: phase1-topic-briefings
    content: Deep rewrite of topic briefing JSONs and related UI copy following premium guidelines and validate.
    status: pending
  - id: phase2-techniques
    content: Ensure all four Technique Mastery phases per technique are richly populated, validated, and tested.
    status: pending
  - id: phase3-pattern-workbench
    content: Refine Pattern Workbench and pattern-tutor content (recognition, strategy, practice, mastery) and validate.
    status: pending
  - id: phase4-midterm-analysis
    content: Upgrade MidtermReview content (overview, concept map, warmups, feedback) without changing flow, then test.
    status: pending
  - id: phase5-midterm-generator-library
    content: Polish midterm generator and question library explanatory text, consolidate available exams, and run tests.
    status: pending
  - id: phase6-stripe-verification
    content: Verify Stripe integration end-to-end in test mode without changing UX, and add/extend tests as needed.
    status: pending
  - id: phase7-gating-credits
    content: Harden feature gating and credit/usage logic, including limiting free tier to 3 techniques and 3 patterns per 30 days.
    status: pending
  - id: phase8-backend-frontend-doc
    content: Write backend–frontend connections doc mapping features to APIs, DB tables, and content sources, plus simplification proposals.
    status: pending
  - id: phase9-update-roadmap
    content: Update Phase 9 automation roadmap to include LLM/Perplexity-style ingestion for midterms, slides, and textbooks.
    status: pending
  - id: phase10-reporting
    content: Produce per-phase change reports (like codex-changes.md) summarizing improvements and validation status.
    status: pending
isProject: false
---

## Premium Study Content Upgrade – Step-by-Step Plan

### 0. Pre-read: understand existing data and features

- **Goal:** Before touching any JSON or UI copy, set up a safe workspace for docs and build a mental model of how content flows through the codebase so we don’t break unrelated features.
- **Actions (read-only):**
  - Create (or verify) a top-level `recopy/` folder in the repo; for every new or updated plan/doc produced in this workflow (e.g. `codex-changes.md`, backend–frontend connections doc, Phase 9 roadmap updates, per-phase reports), ensure a copy is also written into `recopy/` under the same filename.
  - Walk the `**data/` and `topic analysis data/` directories** to understand:
    - Topic briefing JSONs.
    - Technique JSONs.
    - Pattern Workbench seed and any pattern-tutor content.
  - Walk the `**frontend/src/` tree**, focusing on:
    - `pages/` (routes and layout).
    - `components/` (TopicBriefing, Technique Mastery, Pattern Workbench, MidtermReview, archive, Stripe/upgrade).
    - `features/` (e.g. `pattern-tutor`, any content services).
  - For each major feature (topic briefings, Technique Mastery, Pattern Workbench, MidtermReview, CourseArchive/PastExams/QuestionPage, Stripe/Upgrade):
    - Identify which content files feed it.
    - Note any shared helpers (e.g. teaching copy helpers, LaTeX renderers, schema validators).

### 1. Map public-facing content surfaces

- **Identify content families** (read-only scan, no edits):
  - **Topic briefings**: JSON under `[topic analysis data/]` used by `[frontend/src/pages/course/TopicAnalysisDetail.tsx]` and `[frontend/src/components/TopicBriefing/*]`.
  - **Technique mastery**: technique JSONs under `[frontend/src/data/techniques/]` used by `[frontend/src/pages/course/TechniqueMastery.tsx]` and related components.
  - **Pattern workbench**: pattern JSON/seed data (likely `[worker/src/data/patternWorkbenchSeed.ts]` and any frontend pattern config under `[frontend/src/components/pattern-workbench/]`).
  - **Midterm & question library**: text exposed via `exam_questions` content and any frontend copy in `[frontend/src/components/archive/]` and `[frontend/src/pages/course/CourseArchive.tsx]`, `[PastExams.tsx]`, `[QuestionPage.tsx]`.
- **Clarify schemas**:
  - For each family, locate the TypeScript/Zod schemas (e.g. `[frontend/src/components/TopicBriefing/schemas.ts]`, technique types under `[frontend/src/data/techniqueMetadata.ts]`, pattern types, midterm question types) to understand required keys and types.

### 2. Design a JSON schema / Zod validator for diff-safety

- **Goal**: Before and after edits, verify that **structure is unchanged** (same keys, same nesting, same types) while string content may differ.
- **Approach**:
  - For each content family, define a **Zod schema** or JSON Schema that mirrors the existing runtime schema but focuses on:
    - Object keys and their types
    - Array vs object structure
    - Optional vs required fields
  - Implement a small **validator script** per family under `frontend/scripts/` or similar (e.g. `validate-topic-json.ts`, `validate-technique-json.ts`) that:
    - Reads each JSON file in the relevant directory
    - Parses JSON
    - Validates against the schema
    - Asserts that the **set of keys** (including nested keys) did not change between before/after (e.g. by snapshotting key paths or by validating against a type-only schema and diffing keys).
  - Wire these validators into `package.json` as **npm scripts** (e.g. `npm run validate:topic-json`, `npm run validate:techniques-json`) so they can be run after edits.

### 3. Content guidelines & rewrite framework

- **Codify premium guidelines** (to be consistently applied across all JSONs):
  - **Tone**: high-end tutor; concrete, exam-focused; no fluff or vague language.
  - **Per-step pattern**: each step should state **what to do**, **why it works**, and **most likely mistake**.
  - **Common mistakes**: realistic failure modes (mis-signs, wrong substitution, missing domain conditions) plus a **direct fix**.
  - **Fast checks**: for techniques that have fastChecks/quick tests, define them as **micro-contracts**: 
    - "Differentiate X; you should get Y" or "Try substituting u = …; integrand should simplify to …".
  - **Difficulty progression**: where the schema supports difficulty levels or ordered examples, enforce **Easy → Medium → Hard** narrative (clearly signposted in titles or descriptions).
  - **LaTeX**: 
    - Use consistent delimiters (`$...$` inline, `$$...$$` display) as expected by `LatexRenderer`.
    - Fix known math errors as we edit; keep JSON escaping correct.
- **Template library**:
  - Derive 2–3 **content templates** per family (e.g. for “meta descriptions”, “study strategy”, “common mistakes”) and keep them in a markdown note or comments near schemas to ensure consistency while editing.

### 4. Phase 1 – Topic briefings (already partially enhanced)

- **4.1 Inventory & schema cross-check**
  - Confirm full list of topic JSONs imported in `[frontend/src/pages/course/TopicAnalysisDetail.tsx]` and validate them with existing `topicContentSchema` in `[frontend/src/components/TopicBriefing/schemas.ts]`.
  - Ensure LaTeX-bearing fields (meta descriptions, recognition_signal, logic, study_strategy, confidence_checklist) are all ultimately rendered via `[LatexRenderer]` paths (we’ve already updated `TopicHero` and `TopicOverviewTab`, but double-check other consumers).
- **4.2 Content rewrite per topic JSON**
For each of the 6 briefing JSONs in `topic analysis data/` (improper_integrals, trig_integration, trig_sub, partial_fractions, separable_DE, linear_DE):
  - **Meta**: refine `display_name`, `course_context`, `professor_methodology`, `description`, `core_formula` text to:
    - Frame the exam context (where it appears, typical point values).
    - Explain what success looks like and where students usually fail.
  - **Patterns**: for each pattern entry:
    - Rewrite `recognition_signal`, `logic`, and `efficiency_trick` steps to follow the **what / why / pitfall** pattern.
    - Update `common_pitfalls` to specific, fixable mistakes with short “fix” advice.
    - Ensure `worked_example.solution_steps` are fully step-by-step (no gaps) with clear LaTeX.
  - **Study strategy**: 
    - Make `decision_tree` questions actionable (“If you see … then …”) and keep branches short.
    - Align `professor_tips` with actual exam strategy (time management, when to skip, etc.).
  - **Confidence checklist**: rewrite items as **observable skills** (“I can decide in <5 seconds whether to use X vs Y”).
- **4.3 Validation & smoke tests**
  - Run the topic JSON validator script.
  - Run existing tests: `topicContent.schema.test.ts`, `topicBriefingPage.test.tsx`, `topicHero.latex.test.tsx`, plus UI smoke tests.

### 5. Phase 2 – Technique mastery JSONs

- **5.1 Locate and understand technique JSONs**
  - Directory: `[frontend/src/data/techniques/]` (per CLAUDE.md).
  - Examine a small sample (e.g. `technique-integration_by_parts.json`, `technique-trigonometric_substitution.json`) to understand fields:
    - Names/titles
    - Step-by-step algorithms
    - Examples and hints
    - fastCheck / quickTests / commonMistakes fields (exact names as per schema).
  - Identify the schema or types that govern these files (e.g. in `[frontend/src/data/techniqueMetadata.ts]` or a dedicated types file).
- **5.2 Define validator for technique JSONs**
  - Create a Zod schema mirroring the technique JSON shape (IDs, sections, steps, examples, etc.).
  - Implement `scripts/validate-techniques-json.ts` that:
    - Parses every JSON under `frontend/src/data/techniques/`.
    - Validates against the schema and asserts key-path stability.
- **5.3 Content rewrite strategy per technique**
  - For each technique JSON:
    - **Algorithm section**: ensure the algorithm is written as a **repeatable checklist**, with explicit branching where applicable.
    - **Examples**: keep them fully worked; for each step, include why that move is chosen and what to check.
    - **Common mistakes**: 
      - Replace generic entries (“forgetting constants”) with exam-realistic issues: wrong substitution, missing absolute values, mis-handling limits, etc., each with a single-sentence fix.
    - **Fast checks** / quick tests: 
      - Add or refine so each is testable: “Differentiate your candidate antiderivative; you should see …” or “If you plug x = 0 you should get …”.
    - **Difficulty progression**: when multiple examples exist, rephrase titles/descriptions to clearly mark Easy / Medium / Hard and show the extra twist at each step.
- **5.4 Validation & UI checks**
  - Run the new `validate-techniques-json` script.
  - Run technique-related tests: technique mastery schema tests, spot-it tests, scoring/progress tests, and the UI quality gate test.

### 6. Phase 3 – Pattern Workbench content

- **6.1 Locate pattern workbench data**
  - Backend seed: `[worker/src/data/patternWorkbenchSeed.ts]` (patterns, descriptions, strategies).
  - Any frontend pattern config under `[frontend/src/components/pattern-workbench/]`.
- **6.2 Define pattern schema validator**
  - Either reuse existing types (if present) or define a Zod schema for the pattern objects (id, name, canonical form, identification signal, strategy, pitfalls, etc.).
  - Create a validator script that reads and validates the seed data and any JSON equivalents.
- **6.3 Content refinement**
  - For each pattern:
    - Tighten **recognition signals** to be quickly scannable (what you see in under 3 seconds).
    - Align **strategy JSON** steps with the what/why/mistake framing.
    - Ensure any **canonical_form_latex** is correct and consistent.
  - Where pattern workbench shows step labels or phase names in the UI, refine text to clearly convey progression (Recognition → Strategy → Practice → Mastery).
- **6.4 Validation & tests**
  - Run the pattern validator script.
  - Run pattern related tests (pattern schema/provider tests, pattern tutor tests).

### 7. Phase 4 – Midterm generation & question library text

- **7.1 Map text sources**
  - Question content: likely from D1 `exam_questions` seed SQL (e.g. `[worker/scripts/seed-exam-questions-clean.sql]`) and/or JSON in `Exam database/` used in a generation pipeline.
  - UI copy for midterm and archive flows: `[frontend/src/pages/course/CourseArchive.tsx]`, `[CourseMidterm.tsx]`, `[PastExams.tsx]`, `[ArchiveBrowse.tsx]`, `[QuestionPage.tsx]`, and supporting components under `[frontend/src/components/archive/]`.
- **7.2 Define constraints**
  - **Do not change** question IDs, points, difficulty, topics, or year/section metadata.
  - Only improve **explanatory text**: hints, how-to panels, empty-state copy, tooltips, labels (e.g. midterm presets descriptions, archive filter descriptions).
- **7.3 Rewrite UI-level guidance**
  - CourseArchive & CourseMidterm: make preset descriptions and helper text clearly explain trade-offs (questions vs credits vs time).
  - PastExams: improve guidance for question selection, exam switching, and what is persisted.
  - QuestionPage: refine solution presentation and any hints, following the premium guidelines.
- **7.4 Available exam toggle & past-exam midterms**
  - Consolidate the **available exams toggle/list** to match the agreed representation:
    - Combine separate “Midterm 1” / “Midterm 2” entries for a given year into a single exam entry keyed by **season + year + `Midterm**` (e.g. “Winter 2025 Midterm”).
    - Ensure both the **backend exam metadata** (D1 `exams` table / seed SQL) and the **PastExams UI** reflect this consolidated model.
  - Change the behaviour of “available exam” midterm starts so that:
    - Instead of opening into a generic Question Library view, selecting an available exam **starts a midterm session** (using the same `CourseMidterm` flow as generated midterms) with a **fixed set of questions for that exam**.
    - The session behaves like a normal midterm:
      - Same progress UI and navigation between questions.
      - Same persistence model for in-progress sessions.
      - No question library-style free browsing; students work through that exam as a coherent midterm.
  - Constraints:
    - Keep navigation entry points the same (e.g. the toggle/list is still where users choose an exam), but adjust what happens **after** selection in this one place as an intentional exception to the general “no flow change” rule.
    - Preserve credit and entitlement rules for past-exam midterms (if any), and make sure they are covered in the gating/credit phase.
- **7.4 Optional: seed content refinement**
  - If the exam question seed text (solution_steps) uses terse language, selectively improve step descriptions while preserving the math and JSON structure.
- **7.5 Validation & tests**
  - Ensure seed SQL/JSON still parses and matches schema; re-run midterm coverage and archive-related tests plus full e2e (midterm review, technique mastery, past exams).

### 8. Midterm analysis (MidtermReview) content

- **8.1 Scope and constraint**
  - Do **not change** the MidtermReview user flow (how students enter/leave, progress through sections, or interact with quizzes).
  - Only improve:
    - Overview copy.
    - Concept map node labels and section descriptions.
    - Pre-req warmup / quiz prompts and feedback.
    - Progress messaging and CTAs.
- **8.2 Surfaces**
  - Components under `[frontend/src/components/MidtermReview/*]` and `[frontend/src/pages/course/CourseMidtermReview.tsx]`:
    - Overview header and “How to use this review”.
    - Concept map nodes and captions.
    - Warmup quiz instructions and explanations.
    - Progress indicators and next-step CTAs.
- **8.3 Content upgrades**
  - Overview:
    - Explain what the midterm covers, how it was built from real exams, and a concrete 2–3 step suggestion for how to use it before a test.
  - Concept map:
    - For each major node, include a short description plus 1–2 “exam facts” (frequency, typical difficulty, common pairing).
  - Warmup and quizzes:
    - For each question, ensure feedback links to specific techniques/patterns rather than generic “incorrect”.
  - Progress and CTAs:
    - Make progress labels meaningful (“You’ve reviewed 3 of 6 core sections”) and CTAs clear (“Start a 7-question midterm focused on these topics”).
- **8.4 Validation**
  - Run MidtermReview-related unit tests and the Playwright e2e midterm-review spec to ensure flows still pass.

### 9. Non-goals: flow and behaviour changes

- **User flows are frozen**
  - No new routes, no extra steps, and no re-routing of existing buttons/links.
  - Technique Mastery, Pattern Workbench, MidtermReview, CourseArchive, PastExams, and QuestionPage must retain their current navigation and gating behaviour.
- **Behavioural constraints**
  - Do not change:
    - Credit charging logic.
    - Entitlement checks (`free|starter|unlimited`).
    - Stripe plan/checkout flow (see Stripe section for verification-only work).

### 10. Stripe integration verification (no UX changes)

- **10.1 Read-only audit**
  - Confirm frontend Stripe usage:
    - `UpgradePage.tsx` and any embedded checkout/portal components call:
      - `POST /api/stripe/subscribe`
      - `POST /api/stripe/setup-intent`
      - `GET /api/stripe/subscription`
      - `GET /api/stripe/invoices`
      - `POST /api/stripe/update-payment-method`
      - `POST /api/stripe/cancel-subscription`
      - `GET /api/stripe/session/:sessionId`
      - `GET /api/stripe/session/public/:sessionId`
  - Cross-check backend handlers in `[worker/src/index.ts]` for:
    - Correct Stripe SDK usage (in test mode).
    - Response shapes that match frontend expectations (client secrets, session IDs, subscription status).
- **10.2 Automated checks**
  - Run or add tests that:
    - Mock Stripe but validate parameters and mapping between Stripe responses and Arkived’s `plan`/`has_unlimited`/`credits` fields.
- **10.3 Manual test path (Stripe test mode)**
  - From `/upgrade`:
    - Select plan → complete test checkout → land on `/success`.
    - Verify `AuthContext` and profile reflect new plan and credit/unlimited status.
  - From any customer portal UI:
    - Update card / cancel subscription and confirm UI + entitlements update as expected.
- **10.4 Constraint**
  - Do not change Stripe-related user flows; only fix integration issues discovered during verification.

### 11. Feature gating & credit system hardening

- **11.1 Goal and constraints**
  - Ensure feature gating and credit deduction work reliably across:
    - Topic analysis / briefings.
    - Technique Mastery.
    - Pattern Workbench.
    - Midterm generator and Question Library.
    - Stripe-driven plan upgrades.
  - Do not change visible user flows (where paywalls appear, which buttons open which flows); only:
    - Underlying entitlement checks.
    - Credit and usage accounting.
    - Error/limit messaging.
- **11.2 Map existing gating and credit rules**
  - Identify all frontend checks gating features based on:
    - `plan` (`free`, `starter`, `unlimited`).
    - `credits` / `has_unlimited`.
    - Per-feature flags (e.g. starter-only Question Library, pattern/technique access).
  - Map these to backend:
    - `/api/credits/*` endpoints.
    - Course/feature-specific endpoints that charge credits or use entitlements.
- **11.3 Implement updated free-tier limits**
  - New constraint for **free plan**:
    - Limit to **3 techniques and 3 patterns per rolling 30-day window**:
      - Techniques:
        - Track how many distinct Technique Mastery sessions (or “starts”) a free user has in the last 30 days.
        - After 3, gate additional Technique Mastery entries with a clear message and Upgrade CTA.
      - Patterns:
        - Similarly track distinct Pattern Workbench entries accessed at full depth in the last 30 days.
        - After 3, gate additional pattern sessions with a limit message and Upgrade CTA.
  - Keep existing credit rules for midterms, bundles, and practice questions intact.
  - Ensure:
    - Counting is done server-side (D1 credits/usage tables) and exposed via `/api/credits/...` or equivalent.
    - Frontend reflects limits cleanly and consistently, without altering navigation.
- **11.4 Consistency and error handling**
  - Ensure that all paid/gated actions:
    - Check unlimited plan status first.
    - Then check and decrement credits or usage counters atomically.
  - Standardize error responses:
    - Structured error codes for “insufficient credits”, “free-tier limit reached”, etc.
    - UI messages that follow a common pattern (“You’ve reached the free limit for this feature this month. Upgrade to continue.”).
  - Add/extend tests:
    - Unit tests for credit/usage counters and monthly limit enforcement.
    - Integration tests for key gated endpoints across all plan tiers.
- **11.5 Validation & regression checks**
  - Re-run:
    - Midterm/archive e2e tests.
    - Technique Mastery and Pattern Workbench tests (including access-related tests).
  - Manually verify:
    - Free plan users can:
      - Access a small taste (3 techniques + 3 patterns per rolling month).
      - Encounter graceful limits with clear upgrades suggested.
    - Starter/Unlimited users do not see new unintended limits.

### 12. Backend–frontend connections doc

- **12.1 Deliverable**
  - Create `docs/architecture/backend-frontend-connections.md` (or similar) that:
    - Maps each major frontend feature (topic briefings, Technique Mastery, Pattern Workbench, MidtermReview, CourseArchive, PastExams, QuestionPage, Upgrade/Stripe) to:
      - Backend endpoints.
      - D1 tables.
      - JSON/seed sources.
    - Highlights “messy” areas where logic/content is duplicated or routing is ad hoc.
- **12.2 Simplification proposals**
  - Based on that map, propose:
    - Where a manifest-driven approach can replace hand-wired routes.
    - How to centralize teaching blocks (shared technique library, shared mistake taxonomies).
    - How to funnel all content through the teaching-presenter-style mapping layer (goal/method/pitfall/check).

### 13. Phase 9 roadmap alignment (LLM/Perplexity-style automation)

- **13.1 Read and extend Phase 9 plan**
  - Use `docs/plans/phase9-course-automation-roadmap.md` as the base.
  - Add concrete details for:
    - Ingesting **midterms, slides, and textbook chapters** as raw sources (PDF/LaTeX/HTML).
    - Extracting structure (questions, sections, definitions) with a PDF/HTML pipeline.
- **13.2 LLM-powered draft generation**
  - Specify the use of an LLM/Perplexity-Pro-style API as a **draft generator** only:
    - Input: normalized segments (questions, slide bullets, textbook paragraphs) + course/manifest context.
    - Output: teaching blocks that match the premium guidelines and schemas:
      - `goal`, `method`, `commonPitfall`, `check`, plus LaTeX-safe content.
  - Emphasize:
    - Generated content must pass:
      - Schema validators.
      - Math/LaTeX contract tests.
      - A human/agent review queue before publication.
- **13.3 Rapid course-adding flow**
  - Update the roadmap so adding a new course involves:
    1. Authoring `course.manifest.json`.
    2. Pointing the ingestion pipeline at representative midterms, slides, and textbook chapters.
    3. Letting the LLM-assisted pipeline propose initial `analysis.json`, `techniques/*.json`, `patterns.json`, and `midterm/*.json` bundles.
    4. Running validators + automated QA.
    5. Reviewing, tweaking, and publishing via the admin workflow described in Phase 9.

### 14. Reporting and iteration

- **Change reports per phase**
  - For each phase (topics, techniques, patterns, midterm analysis, midterm/generator, Stripe, backend–frontend doc, Phase 9 update), generate a short markdown summary (similar to `codex-changes.md`) listing:
    - Files updated
    - Main fields/sections refined
    - Any math or schema issues fixed.
- **Review loop**
  - After each phase, run validators and tests, then do a quick design/UX review (optionally using Arkived design/web-design skills) before moving to the next phase.

### 15. Next steps

- Start with **Phase 1 – Topic briefings** (JSON + UI alignment), then proceed sequentially:
  1. Technique Mastery phases.
  2. Pattern Workbench.
  3. Midterm analysis (MidtermReview).
  4. Midterm generator & question library text.
  5. Stripe integration verification.
  6. Feature gating & credit system hardening (including free-tier 3 techniques + 3 patterns/month limit).
  7. Backend–frontend connections doc.
  8. Phase 9 roadmap update.
- Throughout, preserve existing user flows and only adjust content/presentation and supporting schemas/validators.

