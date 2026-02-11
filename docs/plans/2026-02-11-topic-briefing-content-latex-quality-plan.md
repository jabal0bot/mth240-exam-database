# Global Topic Briefing Content + LaTeX Quality Plan

Date: 2026-02-11  
Scope: Cross-topic content enrichment, source metadata completeness, and LaTeX safety pipeline.

## 1) Summary
This plan defines the shared quality system for Topic Briefing content across all topics.  
It is the shared dependency plan for:

- [2026-02-11-technique-mastery-manipulation-toolbox-tdd-plan.md](./2026-02-11-technique-mastery-manipulation-toolbox-tdd-plan.md)
- [2026-02-11-topic-briefing-source-attribution-ui-latex-plan.md](./2026-02-11-topic-briefing-source-attribution-ui-latex-plan.md)

## 2) Content Quality Rules

## 2.1 Source precedence
1. Midterm question data
2. Professor notes (Duah first, Kim second)
3. Generated practice content

## 2.2 Source labeling contract
- `midterm`: exact exam reference required (`source.exam_ref`)
- `prof`: lecture + professor required (`source.lecture_ref`, `source.professor_name`)
- `generated`: fixed badge text `Practice Question`

## 2.3 Confidence and provenance
Each curated item should store:
- `source.type`
- `source_ref`
- `confidence` (`high | medium | low`)
- `notes` (optional reviewer notes)

Kim-note sourced content defaults to `medium` confidence unless manually validated.

## 3) LaTeX Quality Rules

## 3.1 Render contract
All math-bearing strings must render via:
- `LatexRenderer` for mixed inline text/math
- `LatexDisplay` for display math blocks

## 3.2 Failure behavior
- Invalid LaTeX must fail-soft with visible fallback token.
- Warnings/logging should be emitted for QA.
- UI must remain interactive (no fatal crash from malformed expression).

## 3.3 Disallowed behavior
- No preprocessing transform that semantically rewrites content in a lossy way.
- No silent fallback that hides invalid expressions from QA.

## 4) Data Coverage Matrix
Fields requiring LaTeX validation:

1. `meta.core_formula`
2. `patterns[].canonical_forms[]`
3. `patterns[].worked_example.problem_latex`
4. `patterns[].worked_example.solution_steps[].latex`
5. Any hint strings containing inline math
6. Technique drill question/answer/hint fields referenced by Topic Briefing links

## 5) Validation Pipeline Design

## Phase A — Schema validation
1. Validate required source fields by `source.type`.
2. Validate `manipulation_hint` shape when present.
3. Validate required text fields are non-empty.

## Phase B — LaTeX validation
1. Parse all math-bearing fields.
2. Classify issues:
   - blocking parse errors
   - warnings (style/notational inconsistency)
3. Output machine-readable report for CI.

## Phase C — Content integrity checks
1. Duplicate canonical-form detection within topic.
2. Source conflict detection (same example with conflicting source metadata).
3. Priority protection (lower-priority source cannot overwrite higher-priority content).

## 6) Test Plan (Shared Gates)
1. Source metadata schema tests for each source type.
2. LaTeX regression tests for inline and block expressions.
3. Renderer fail-soft behavior tests for malformed expressions.
4. Cross-topic smoke test: all Topic Briefing JSON files pass schema + LaTeX checks.

## 7) Decisions Locked
1. Midterm > Professor > Generated ordering is immutable unless explicitly revised.
2. Kim sources are allowed with confidence tagging.
3. Fail-soft visible fallback is mandatory for malformed LaTeX.
4. Shared validation gates are required for P1 and P2 completion.

## 8) Open Risks
1. Kim PDFs are scan-heavy and may require manual extraction for reliable references.
2. Legacy JSON may miss source metadata and require migration passes.
3. Existing math strings may mix prose and LaTeX inconsistently.

## 9) Validation Gates
1. No topic JSON fails source schema checks.
2. No fatal LaTeX parse errors remain in committed content.
3. All malformed samples are covered by fallback rendering tests.
4. P1 and P2 reference this plan and pass shared gates.

## 10) Dependency References
- Parent plan: [2026-02-11-master-linked-tdd-plan.md](./2026-02-11-master-linked-tdd-plan.md)
- Consumed by:
  - [2026-02-11-technique-mastery-manipulation-toolbox-tdd-plan.md](./2026-02-11-technique-mastery-manipulation-toolbox-tdd-plan.md)
  - [2026-02-11-topic-briefing-source-attribution-ui-latex-plan.md](./2026-02-11-topic-briefing-source-attribution-ui-latex-plan.md)
