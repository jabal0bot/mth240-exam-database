# Master Linked TDD Plan: Technique Mastery + Topic Briefing + Global LaTeX Quality

Date: 2026-02-11  
Status: Planning complete, implementation pending

## 1) Summary
This is the parent execution plan that links and governs:

1. Technique Mastery premium upgrade  
2. Topic Briefing redesign + source attribution  
3. Global Topic Briefing content quality + LaTeX hardening

Source precedence is fixed across the full implementation:

1. Midterm questions  
2. Professor notes (Duah first, Kim secondary/manual-confidence)  
3. AI-generated practice fills

## 2) Child Plans
- P1: [2026-02-11-technique-mastery-manipulation-toolbox-tdd-plan.md](./2026-02-11-technique-mastery-manipulation-toolbox-tdd-plan.md)
- P2: [2026-02-11-topic-briefing-source-attribution-ui-latex-plan.md](./2026-02-11-topic-briefing-source-attribution-ui-latex-plan.md)
- P3: [2026-02-11-topic-briefing-content-latex-quality-plan.md](./2026-02-11-topic-briefing-content-latex-quality-plan.md)
- Review report: [2026-02-11-master-linked-planning-review-report.md](./2026-02-11-master-linked-planning-review-report.md)

## 3) Dependency Graph
```mermaid
flowchart TD
  P3["P3 Global Content + LaTeX"]
  P1["P1 Technique Mastery"]
  P2["P2 Topic Briefing"]
  P0["P0 Master Linked Plan"]

  P0 --> P1
  P0 --> P2
  P0 --> P3
  P3 --> P1
  P3 --> P2
```

Interpretation:
- P3 defines shared content and LaTeX quality gates used by P1 and P2.
- P1 and P2 can execute in parallel only after shared interfaces from P3 are frozen.

## 4) Shared Interfaces (Frozen Before Build)
1. Topic Briefing source attribution contract:
   - `source.type`: `midterm | prof | generated`
   - `midterm` requires `source.exam_ref`
   - `prof` requires `source.lecture_ref` + `source.professor_name`
   - `generated` must label as `Practice Question`
2. Manipulation hint contract:
   - Optional `manipulation_hint.reason`
   - Optional `manipulation_hint.toolbox_route`
3. Technique/library route contract:
   - `/course/:slug/practice?...` resolves to archive library mode
   - Topic/technique-focused route defaults sort to `difficulty`
   - General browse defaults to `newest`
4. LaTeX contract:
   - Math-bearing content uses `LatexRenderer`/`LatexDisplay`
   - Fail-soft visible fallback with warnings
   - No semantic-breaking preprocess transforms

## 5) Scope Matrix
| Area | In Scope | Out of Scope |
|---|---|---|
| Technique Mastery | toolbox tab, guided coach flow, routing and sort contracts, white-surface cleanup | unrelated PatternWorkbench visual overhauls |
| Topic Briefing | card redesign, source badges on all question-like blocks, manipulation hint-link | replacing existing TopicBriefing IA/navigation model |
| Global Content + LaTeX | schema/validation pipeline, source completeness checks, render regressions | full OCR pipeline for Kim PDFs |

## 6) Shared Test Gates
No plan task is done unless these gates pass:

1. Contract/schema tests:
   - source attribution by type
   - legacy field normalization (`secondaryTechnique` compatibility)
2. Component behavior tests:
   - TopicPatternTab source badges and hint-link behavior
   - no embedded manipulation toolbox on Topic Briefing
   - library query initialization from routing
3. LaTeX regressions:
   - inline + block rendering for all Topic Briefing math fields
   - malformed expression fail-soft behavior
4. Build/type checks:
   - frontend tests pass
   - frontend build passes
   - worker typecheck passes

## 7) Release Verification Criteria
Implementation can be approved only if:

1. P1, P2, and P3 validation gates all pass.
2. Source badge policy is visible and consistent in Topic Briefing.
3. No primary white-box card surfaces remain in Topic Briefing flow.
4. Manipulation hint-link is present where needed and points to toolbox route.
5. LaTeX rendering failures do not crash UI and show visible fallback.

## 8) Specialized Review Lanes (Pre-merge)
Required review lanes before final merge:

1. Architecture lane
2. Security/data-integrity lane
3. Performance lane
4. Design-system lane
5. LaTeX/content lane (mandatory)

Arkived-focused reviewers to run in execution phase:
- `design-reviewer`
- `performance-guardian`
- `latex-validator`
- `docs-maintainer`
- `arkived-orchestrator`

## 9) Decisions Locked
1. Topic Briefing keeps current engineering theme direction and is refined (not replaced).
2. Source priority is Midterm > Professor > Generated.
3. Manipulation toolbox is removed from Topic Briefing and replaced by hint links.
4. LaTeX policy is fail-soft with visible fallback.
5. All question-like blocks require source attribution badges.

## 10) Open Risks
1. Kim-note extraction confidence varies due to scan quality.
2. Topic/technique ID mismatches can break routing filters.
3. Legacy LaTeX strings may trigger renderer edge cases.

## 11) Dependency References
- Parent plan: this file.
- Child plans: P1, P2, P3 listed above.
- Shared contracts owned by P3 and consumed by P1/P2.
