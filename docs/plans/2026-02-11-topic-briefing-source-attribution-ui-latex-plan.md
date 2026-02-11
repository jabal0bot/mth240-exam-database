# Topic Briefing Upgrade Plan: Source Attribution + Card Redesign + LaTeX Hardening

Date: 2026-02-11
Scope: Topic Briefing pages only (plus shared rendering contracts used by Topic Briefing content).

## 0) Plan Linkage
- Parent plan (P0): [2026-02-11-master-linked-tdd-plan.md](./2026-02-11-master-linked-tdd-plan.md)
- Shared global quality plan (P3): [2026-02-11-topic-briefing-content-latex-quality-plan.md](./2026-02-11-topic-briefing-content-latex-quality-plan.md)
- Sibling technique plan (P1): [2026-02-11-technique-mastery-manipulation-toolbox-tdd-plan.md](./2026-02-11-technique-mastery-manipulation-toolbox-tdd-plan.md)

Cross-plan requirement:
- No P2 task is complete unless P3 shared schema and LaTeX gates pass.

## Goals
1. Every displayed practice/example question shows a clear source label:
   - Midterm question: show exact midterm reference (term/year/exam).
   - Professor question: show lecture + professor name.
   - AI-generated question: label as `Practice Question`.
2. Improve Topic Briefing card design to match existing engineering binder style, but remove bland white-box surfaces.
3. Remove embedded Manipulation Toolbox blocks from Topic Briefing pattern cards.
4. For questions that need manipulation moves, show a concise hint that links to Technique Mastery `Manipulation Toolbox`.
5. Apply the same LaTeX hardening policy so all math-bearing content on Topic Briefing is reliably rendered.

## Current Architecture Summary
- Topic Briefing page routing/data:
  - `frontend/src/pages/course/TopicAnalysisDetail.tsx`
  - Uses static JSON imports from `topic analysis data/*.json` for curated briefing pages.
- Main Topic Briefing components:
  - `frontend/src/components/TopicBriefing/TopicBriefingPage.tsx`
  - `frontend/src/components/TopicBriefing/TopicPatternTab.tsx`
  - `frontend/src/components/TopicBriefing/TopicOverviewTab.tsx`
  - `frontend/src/components/TopicBriefing/TopicHero.tsx`
- Current issue:
  - `TopicPatternTab` contains inline `manipulation_toolbox` UI and many white cards.
  - Source attribution is inconsistent/non-standard across example content.

## New Data Contract (Topic Briefing)

### Add source object for worked examples and question-like items
Extend `TopicPattern.worked_example` with:
- `source?: {
    type: 'midterm' | 'prof' | 'generated';
    label?: string;            // rendered final string if provided
    exam_ref?: string;         // e.g., "Winter 2025 Midterm 1"
    lecture_ref?: string;      // e.g., "Lecture 2"
    professor_name?: string;   // e.g., "Prof. F. K. Duah"
  }`

### Add optional manipulation hint pointer
- `manipulation_hint?: {
    reason: string;            // why manipulation matters in this question
    toolbox_route: string;     // e.g., "/course/:slug/technique/manipulation_toolbox"
  }`

### Source label resolution rules (deterministic)
1. `type=midterm` -> show `exam_ref` (required by validation).
2. `type=prof` -> show `lecture_ref · professor_name`.
3. `type=generated` -> show fixed text `Practice Question`.
4. If missing fields, fallback to a safe default by type and emit dev warning.

Mandatory badge placement:
- source badges must appear on all question-like blocks in Topic Briefing (not only worked examples).

## Design Direction (Topic Briefing only)
- Keep existing engineering binder look.
- Replace white surfaces with paper-aged/blueprint variants and depth layers.
- Keep strong information hierarchy and readable math regions.
- Do not alter broader site theming.

### UI changes by component
1. `TopicHero.tsx`
- Replace white formula box with premium paper panel variant.
- Keep corner marks + binder rail; increase contrast of metadata chips.

2. `TopicOverviewTab.tsx`
- Upgrade pattern cards with richer edge accents, technical labels, and persistent action affordance.
- Remove plain white inner cards in strategy region.

3. `TopicPatternTab.tsx`
- Remove `manipulation_toolbox` expandable section.
- Add `Manipulation Hint` callout when `manipulation_hint` exists (with deep link to toolbox technique page).
- Add source badge row under worked example title.
- Restyle all white blocks to paper token variants.

## LaTeX Hardening Scope
- All math-bearing fields in Topic Briefing must flow through `LatexRenderer`/`LatexDisplay`.
- Include these fields in coverage:
  - `meta.core_formula`
  - `canonical_forms[]`
  - `worked_example.problem_latex`
  - `worked_example.solution_steps[].latex`
  - any hint strings with inline math.
- Avoid destructive preprocessing that alters semantic math text.

## TDD Plan

## Phase A — Contract and validation tests
1. Add type tests for new source/mapping contract in Topic Briefing types.
2. Add content schema validation for source requirements by type:
   - midterm requires `exam_ref`
   - prof requires `lecture_ref` + `professor_name`
3. Add source label formatter unit tests.

## Phase B — Component tests (before UI edits)
1. `TopicPatternTab` tests:
   - no rendering of manipulation toolbox list.
   - manipulation hint callout renders and links correctly.
   - source badge text resolved correctly for each source type.
2. `TopicOverviewTab` and `TopicHero` render smoke tests for new token classes.

## Phase C — UI implementation
1. Introduce topic-briefing card token classes (non-white paper variants).
2. Update `TopicHero`, `TopicOverviewTab`, `TopicPatternTab` to use these tokens.
3. Remove manipulation toolbox block and replace with hint callout.
4. Add source attribution chips for worked examples/questions.

## Phase D — LaTeX hardening implementation
1. Add Topic Briefing regression tests for inline + block math rendering.
2. Audit all string render paths in Topic Briefing components.
3. Add defensive fallback rendering for malformed expressions (without crashing page).

## Phase E — Content migration
1. Update `topic analysis data/*.json` to include `source` and optional `manipulation_hint`.
2. Apply source priority labels during content enrichment:
   - Midterm (highest)
   - Professor lecture references
   - Generated practice entries
3. Run validation script and block invalid source metadata.

## Acceptance Criteria
1. Every worked example/question card in Topic Briefing displays one of:
   - exact midterm reference
   - lecture + professor
   - `Practice Question`
2. Topic Briefing contains no bland white-box cards in primary surfaces.
3. Manipulation Toolbox list is removed from Topic Briefing pages.
4. Questions needing manipulation show a hint linking to Technique Mastery toolbox route.
5. All math-bearing Topic Briefing content renders correctly via LaTeX components with no runtime crashes.

## Risks and Mitigation
- Risk: legacy JSON entries missing source fields.
  - Mitigation: validator + fallback labels + explicit TODO report.
- Risk: LaTeX regressions from preprocessing changes.
  - Mitigation: targeted renderer tests before and after modifications.
- Risk: UX inconsistency across briefing variants.
  - Mitigation: shared card token classes and visual checklist.

## Delivery Sequence
1. Tests for source labels and manipulation-hint behavior.
2. UI token refactor on Topic Briefing components.
3. JSON source attribution enrichment.
4. LaTeX hardening pass + tests.
5. Technical review focused on rendering and data integrity.

## Decisions Locked
1. Badge text policy:
   - Midterm: exact exam reference (example: `Winter 2025 Midterm 1`)
   - Duah professor content: `Lecture X · Prof. F. K. Duah`
   - Kim professor content: `Lecture X · Prof. Kim`
   - Generated: `Practice Question`
2. Topic Briefing must keep the current engineering binder visual direction; only quality uplift is allowed.
3. Embedded `manipulation_toolbox` UI is removed from Topic Briefing and replaced by hint-link to technique toolbox route.
4. Malformed LaTeX behavior follows fail-soft visible fallback policy.

## Open Risks
1. Existing topic JSON files may lack precise lecture tags for prof examples and need manual enrichment.
2. Some question-like surfaces may be implemented indirectly; missing one would violate mandatory attribution policy.
3. Over-styling cards could reduce readability if typography contrast is not revalidated.

## Validation Gates
1. Source metadata tests enforce required fields by source type.
2. Component tests confirm:
   - no manipulation toolbox block in TopicPatternTab
   - hint-link appears when `manipulation_hint` exists
   - source badges render on all question-like blocks.
3. Visual class checks confirm no primary bland white-box surfaces remain.
4. P3 shared LaTeX/content validation gates pass.

## Dependency References
- Depends on P3 for global source/LaTeX rules.
- Depends on P1 route semantics for toolbox hint deep-link stability.
- Governed by P0 release verification criteria.
