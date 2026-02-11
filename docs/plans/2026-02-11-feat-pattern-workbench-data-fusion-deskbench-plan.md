---
title: feat: Pattern Workbench Data Fusion + Engineering Deskbench Redesign
type: feat
date: 2026-02-11
---

# feat: Pattern Workbench Data Fusion + Engineering Deskbench Redesign

## Enhancement Summary
**Deepened on:** 2026-02-11  
**Base plan:** `docs/plans/2026-02-11-feat-pattern-workbench-data-fusion-deskbench-plan.md`  
**Sections enhanced:** 11  
**Relevant skills synthesized:** `frontend-design`, `brainstorming`, `vercel-react-best-practices`, `karpathy-guidelines`, `workflows-plan`

### Key Improvements Added
1. Defined a canonical fusion schema and deterministic precedence matrix for all pattern sources.
2. Added strict pattern-relevance scoring contract and fallback generation gates.
3. Added explicit deskbench design-token contract (ink/pencil/brass) and CTA visibility standards.
4. Added implementation test matrix, rollout strategy, and observability metrics.
5. Added concrete edge-case handling for schema drift, sparse data, and mapping gaps.

### New Considerations Discovered
- `Exam database/batch 2 patterns.json` uses `new_patterns_detected[]` and requires adapter normalization before merge.
- Current `/api/questions/public` path is non-credit and broad; relevance must be enforced client-side unless backend expands a pattern-filtered endpoint.
- `/api/questions/practice` exists but is credit-consuming and technique-filtered, not pattern-filtered.

## Overview
Build a premium Pattern Workbench that is exam-grounded and visually coherent.

Product goals:
- Help students recognize high-value exam patterns quickly.
- Guide students through correct decision order to solve complex questions.
- Enforce pattern-relevant question flow (no off-pattern drift).
- Redesign UI into a strict Engineering Deskbench visual system.

Business goals:
- Increase premium value perception through functional guidance quality.
- Improve completion and mastery rates per pattern session.

## Found Brainstorm Context
Using brainstorm from:
- `docs/brainstorms/2026-02-11-pattern-workbench-engineering-deskbench-brainstorm.md`

Locked decisions from brainstorm:
- Data source is a union of DB pattern datasets + Duah structured notes + Duah PDFs.
- DB patterns are ground truth for pattern inventory and exam recurrence framing.
- Duah is instructional guidance (how to solve), mapped manually.
- Mastery condition: complete all decision checkpoints + practice threshold.
- Visual direction: engineering deskbench with ink/pencil/brass accents; remove navy-primary dominance.

## Section Manifest (Deepen Targets)
1. Source fusion model and precedence rules.
2. Manual Duah mapping quality bar and coverage operations.
3. Pattern relevance engine and fallback MC generation.
4. Deskbench visual system and component-by-component redesign.
5. Mastery gate semantics and configurable thresholds.
6. Verification strategy (unit/integration/UI).
7. Rollout and instrumentation.

## Research Findings (Local)
Primary relevant files:
- Pattern workbench shell: `frontend/src/pages/course/PatternWorkbench.tsx`
- Phase components:
  - `frontend/src/components/pattern-workbench/RecognitionPhase.tsx`
  - `frontend/src/components/pattern-workbench/StrategyPhase.tsx`
  - `frontend/src/components/pattern-workbench/PracticePhase.tsx`
  - `frontend/src/components/pattern-workbench/MasteryPhase.tsx`
  - `frontend/src/components/pattern-workbench/BlueprintHero.tsx`
  - `frontend/src/components/pattern-workbench/ContinueButton.tsx`
- Tutor datasets and providers:
  - `frontend/src/features/pattern-tutor/content/duah/patternTutor.duah.json`
  - `frontend/src/features/pattern-tutor/content/supplemental/patternTutor.supplemental.json`
  - `frontend/src/features/pattern-tutor/content/coursePacks.ts`
  - `frontend/src/features/pattern-tutor/content/providers/duahProvider.ts`
- Practice fetch/filter:
  - `frontend/src/features/pattern-tutor/services/questionService.ts`
  - `worker/src/index.ts` (`GET /api/questions/public`, `POST /api/questions/practice`)
- Progress state:
  - `frontend/src/hooks/usePatternProgress.ts`
- Pattern datasets:
  - `Exam database/patterns.json`
  - `Exam database/batch 2 patterns.json`
  - `frontend/src/data/patterns.json`

Notes discovered:
- `batch 2` schema needs normalization adapter.
- Current practice matching is technique-first, not strict pattern-signature-first.
- Continue CTA visibility/readability is inconsistent.
- `docs/solutions/` does not exist (no institutional fix corpus to merge).

External research decision:
- Skipped in this deepen pass. This plan is primarily data integration and internal UX system unification with strong local evidence.

## Problem Statement
Current Pattern Workbench has two blocking issues:
1. Data integrity issue: pattern sessions can use loosely related practice stems due to technique-only matching.
2. UX integrity issue: visual system is inconsistent and key actions (continue CTA) are not reliably visible/clear.

Result: reduced trust and weaker exam transfer value.

## Proposed Solution
Implement a two-track upgrade:
1. **Data Fusion + Relevance Enforcement**
- Build a unified pattern catalog from DB datasets plus existing frontend/duah maps.
- Add explicit per-pattern matching rules and fallback generation policy.
- Ensure every session question is pattern-consistent.

2. **Engineering Deskbench Theme Refactor**
- Replace mixed visual tokens with a strict deskbench system.
- Standardize component states and CTA visibility across all phases.

### Research Insights
**Best Practices**
- Keep one canonical runtime model and convert all sources into it at load time.
- Separate source authority (identity/frequency vs pedagogy) to avoid merge ambiguity.
- Treat generation as constrained fallback, not primary source of truth.

**Common Pitfalls to Avoid**
- Allowing technique overlap alone to select questions (causes cross-pattern leakage).
- Styling by component-local hardcoded classes instead of token system.
- Hiding critical CTAs behind hover/low-contrast states.

## Data Architecture (Target)
```mermaid
flowchart LR
  A[Exam database patterns.json] --> U[Pattern Fusion Layer]
  B[Exam database batch 2 patterns.json] --> U
  C[Frontend patterns.json] --> U
  D[Duah PDFs] --> M[Manual Duah Mapping]
  E[duah patternTutor.duah.json] --> M
  M --> U
  U --> R[Pattern Workbench Runtime Model]
  Q[Public Questions API] --> F[Pattern-Relevance Filter]
  R --> F
  F --> P[Practice Phase Guided Flow]
```

### Canonical Runtime Contract (New)
```ts
// frontend/src/features/pattern-tutor/types.ts (extension)
type UnifiedPattern = {
  id: string;
  name: string;
  canonical_form_latex: string;
  identification_signal: string;
  frequency: string;
  exam_references: string[];
  related_techniques: string[];
  source_meta: {
    from_db_patterns: boolean;
    from_db_batch2: boolean;
    from_frontend_legacy: boolean;
    duah_mapped: boolean;
    conflicts: string[];
  };
  tutor: {
    exam_cues: string[];
    decision_steps: Array<{
      id: string;
      prompt: string;
      examCue: string;
      options: Array<{ id: string; text: string; isCorrect: boolean; whyCorrect: string; whyWrong: string }>;
      duahAnchor: string;
    }>;
    common_mistakes: string[];
    fast_checks: string[];
  };
};
```

### Precedence Matrix
- `id/name/frequency/exam_references`: DB (`patterns.json` + `batch2`) wins.
- `decision_steps/exam_cues/duahAnchor`: Duah mapping wins.
- `related_techniques`: union + dedupe.
- Conflict behavior: keep authoritative field and log conflict in `source_meta.conflicts`.

## Implementation Phases

### Phase 1: Unified Pattern Source Layer
- [x] Create normalized loader for all pattern sources.
- [x] Normalize `batch 2` schema (`new_patterns_detected`) into common shape.
- [x] Merge by `pattern_id/id` with deterministic precedence.
- [x] Emit diagnostics for unmapped patterns and collisions.

Deliverables:
- New fusion module under `frontend/src/features/pattern-tutor/content/`.
- Mapping status report for all patterns (mapped/unmapped/conflicted).

### Research Insights
**Implementation details**
- Add adapters:
  - `fromDbPatterns()` for `patterns[]` schema.
  - `fromDbBatch2()` for `new_patterns_detected[]` schema.
  - `fromLegacyFrontendPatterns()` for compatibility.
- Add a single export `getUnifiedPatternCatalog(courseId)` and consume only that downstream.

**Edge cases**
- Missing `related_techniques`: infer from strategy keywords only as fallback and flag low confidence.
- Duplicate names with different ids: never auto-merge; surface as conflict.

### Phase 2: Manual Duah Mapping Completion for Full DB Coverage
- [x] Enumerate full DB pattern inventory from both DB files + existing frontend set.
- [x] Create manual mapping entries for every missing pattern:
  - `pattern_improper_comparison`
  - `pattern_trig_sub_complete_square`
  - `pattern_de_separable_grouping`
  - `pattern_ibp_half_angle`
  - plus any D1-only additions discovered.
- [x] For each mapping, add:
  - exam cues
  - decision checkpoints (single correct option per step)
  - common mistakes
  - fast checks
  - Duah lecture anchors.

Deliverables:
- Updated `patternTutor.duah.json` with full coverage.
- Updated `docs/reference/DUAH_PATTERN_MAPPING.md`.

### Research Insights
**Quality bar for manual mapping**
- Minimum 3 decision steps/pattern.
- Exactly 1 correct option per step.
- At least 1 explicit “exam-time pitfall” per pattern.
- Lecture anchor references exact PDF lecture identifier.

**Operational pattern**
- Maintain a checklist doc for mappings completed and reviewer initials (single source of editorial truth).

### Phase 3: Strict Pattern-Relevant Practice Pipeline
- [x] Add pattern-level relevance matcher for practice stems (not only technique overlap).
- [x] Define pattern signature matcher (canonical cues + strategy markers + techniques).
- [x] Enforce tiered selection policy:
  - Tier 1: real stems strongly matching active pattern.
  - Tier 2: generated MC decision items from DB strategy + Duah mapping.
  - Tier 3: synthesized items only if needed, validated against pattern signature.
- [x] Prevent cross-pattern question leakage in a session.

Deliverables:
- `questionService` + guided question builder update.
- Deterministic fallback generation utility.

### Research Insights
**Scoring contract (recommended)**
- `relevanceScore = 0.5*technique_match + 0.3*cue_match + 0.2*form_match`
- Require `relevanceScore >= 0.7` for Tier 1 inclusion.
- If fewer than `N` questions pass threshold, backfill with Tier 2.

**Generation constraints**
- Generated MC prompts must be derived from active pattern steps only.
- Distractors should reflect common mistakes for same pattern, not other patterns.

**Data safety**
- Keep using `/api/questions/public` for non-credit flow; enforce relevance in client.
- Future option: add server-side pattern filter endpoint to reduce client logic drift.

### Phase 4: Engineering Deskbench UI Refactor
- [x] Replace color/token drift with deskbench tokens in `index.css`.
- [x] Standardize all workbench cards/headers/options/badges/progress.
- [x] Remove navy-primary dominance; use ink/pencil/brass for primary UI controls.
- [x] Fix continue CTA behavior:
  - Always visible when actionable.
  - Disabled state readable and intentional.
  - No hover-only discoverability.
- [x] Refactor all phase components to shared visual primitives.

Deliverables:
- Unified UI across Hero + 4 phases + CTA controls.

### Research Insights
**Token contract (recommended)**
- Surfaces: `--paper-cream`, `--paper-aged`
- Text: `--ink-black`, `--pencil-gray`
- Accent: `--brass` (new) for progress/emphasis
- Semantic: success/error kept muted and paper-compatible

**Component refactor order**
1. `ContinueButton.tsx` (critical visibility fix)
2. `BlueprintHero.tsx` (phase nav consistency)
3. `Recognition`/`Strategy`/`Practice`
4. `Mastery`

**Interaction rules**
- CTA always rendered; disabled is stateful not hidden.
- Hover adds affordance, never core readability.
- Motion limited to state transitions and progress feedback.

### Phase 5: Mastery Logic + Reporting Hardening
- [ ] Keep mastery gate as: all checkpoints complete + practice threshold.
- [ ] Make thresholds configurable (global default + optional per-pattern override).
- [ ] Add readiness summary with pattern-specific review recommendations.

Deliverables:
- Updated mastery criteria wiring in phase orchestration + summary UI.

### Research Insights
**Threshold config model**
- Global defaults in one config file.
- Optional per-pattern overrides near unified catalog.
- Persist result metadata (`masteryAchievedAt`, `thresholdUsed`) for auditing.

**Readiness output**
- Top 2 weak decision checkpoints.
- Suggested retry sequence tied to pattern step IDs.

### Phase 6: QA and Verification
- [x] Add/expand tests for:
  - source fusion and schema normalization
  - mapping completeness
  - strict pattern relevance filtering
  - CTA visibility states
  - mastery gating logic
- [x] Run frontend test and build verification.
- [ ] Perform manual browser pass on mobile + desktop for all phases.

### Detailed Test Matrix
- Fusion:
  - merges `patterns[]` + `new_patterns_detected[]` correctly
  - detects duplicate-id and duplicate-name conflicts
- Mapping:
  - every unified pattern has Duah mapping in release branch
- Relevance:
  - off-pattern stems rejected at threshold
  - fallback tiers trigger in correct order
- UI:
  - continue CTA visible in enabled/disabled/success states
  - color token usage snapshot for key components
- Mastery:
  - cannot complete without checkpoints + threshold
  - per-pattern threshold override respected

## Acceptance Criteria

### Functional
- [x] Every visible pattern in Pattern Workbench is sourced from merged DB pattern inventory.
- [x] 100% of current DB patterns have Duah mappings (manual, validated).
- [x] Practice items shown in a pattern session are pattern-relevant by signature rules.
- [x] Fallback MC generation stays within active pattern constraints.
- [x] Mastery is granted only when checkpoints + threshold are satisfied.

### UX/UI
- [x] Pattern Workbench uses one coherent engineering deskbench visual system.
- [x] Continue CTA is always visible when enabled and readable when disabled.
- [x] Recognition/Strategy/Practice/Mastery share consistent hierarchy and controls.

### Quality Gates
- [x] `cd frontend && npm run test -- --run` passes.
- [x] `cd frontend && npm run build` passes.
- [x] New tests added for fusion/relevance/UI state logic.

## Risks and Mitigations
- Risk: source schema drift (batch 2, future D1 exports).
  - Mitigation: normalization adapters + schema tests.
- Risk: false-positive relevance matches.
  - Mitigation: conservative matcher thresholds + fallback to generated pattern-locked MC.
- Risk: over-stylized UI harming readability.
  - Mitigation: enforce contrast and deskbench tokens with accessibility checks.
- Risk: manual mapping inconsistency across contributors.
  - Mitigation: mapping checklist + reviewer signoff + schema validation.

## Rollout and Observability
- Rollout strategy:
  - Stage 1: ship behind feature flag for internal testing.
  - Stage 2: enable for a subset of patterns.
  - Stage 3: full rollout after QA pass.

- Metrics to track:
  - Pattern session completion rate.
  - Mastery conversion per pattern.
  - Wrong-decision concentration by step ID.
  - Retry loop frequency (signals clarity problems).

## Task Breakdown (Execution-Ready)
1. Create fusion adapter + schema tests.
2. Complete manual Duah mapping for all DB patterns.
3. Implement strict relevance filtering and fallback generator.
4. Refactor deskbench tokens and component styles.
5. Harden mastery logic and readiness summary.
6. Run full verification suite and visual QA.

## References
- Brainstorm: `docs/brainstorms/2026-02-11-pattern-workbench-engineering-deskbench-brainstorm.md`
- Design direction: `docs/DESIGN_V2_ENGINEERING_LIBRARY.md`
- Pattern map reference: `docs/reference/DUAH_PATTERN_MAPPING.md`
- API reference: `docs/reference/API_REFERENCE.md`
- Existing implementation plans:
  - `docs/plans/2026-02-11-pattern-workbench-duah-first-premium-implementation-plan.md`
  - `docs/plans/2026-02-11-pattern-workbench-premium-redesign.md`
  - `docs/plans/2026-02-11-pattern-workbench-exam-decision-tutor-implementation-plan.md`
