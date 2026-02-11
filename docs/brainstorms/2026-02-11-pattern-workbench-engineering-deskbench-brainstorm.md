# Pattern Workbench Engineering Deskbench Brainstorm

Date: 2026-02-11
Status: Finalized for planning handoff

## What We Are Building
Redesign Pattern Workbench into a premium exam-prep experience that teaches students to recognize and solve recurring exam patterns under time pressure.

The product will keep the 4-phase flow (Recognition, Strategy, Practice, Mastery), but the interaction model is explicitly exam-decision-first:
- Students identify exam cues quickly.
- Students validate each solving decision step-by-step.
- Students finish only after meeting mastery criteria: complete all checkpoints plus practice score threshold.

## Data Model Direction (Source Roles)
Pattern Workbench will use a union of these sources:
- `Exam database/patterns.json`
- `Exam database/batch 2 patterns.json` (plus D1 parity)
- `frontend/src/features/pattern-tutor/content/duah/patternTutor.duah.json`
- `Duah/*.pdf`

Source responsibility split:
- Database patterns are exam-ground-truth pattern inventory (what appears and how often).
- Duah notes/PDFs are instructional guidance (how to reason and solve).

Conflict rule:
- Pattern taxonomy and frequency come from DB pattern datasets.
- Coaching language, solving checkpoints, and exam hints come from Duah mappings.

Coverage rule:
- First premium release must cover all current DB patterns.
- Any unmapped DB pattern gets manual Duah mapping before release (no auto-only mapping).

## Visual Direction: Engineering Deskbench (Theme-Strict)
Chosen style system:
- Graph-paper + aged-paper deskbench texture.
- Ink/pencil/brass accent system.
- Avoid navy-primary UI dominance.

Color strategy:
- Primary controls use ink/pencil/brass, not saturated blue.
- Success/error states remain semantic but toned to match paper context.

Motion strategy:
- Functional motion only (state transitions, progression cues).
- No decorative hover-only discoverability.

Accessibility and clarity rules:
- Continue actions must always be visible when actionable.
- Disabled states must remain readable and clearly intentional.
- High contrast text over paper surfaces.

## Component Redesign Scope
Theme tokens and primitives:
- `frontend/src/index.css`

Workbench shell and navigation:
- `frontend/src/pages/course/PatternWorkbench.tsx`
- `frontend/src/components/pattern-workbench/BlueprintHero.tsx`

Phase components:
- `frontend/src/components/pattern-workbench/RecognitionPhase.tsx`
- `frontend/src/components/pattern-workbench/StrategyPhase.tsx`
- `frontend/src/components/pattern-workbench/PracticePhase.tsx`
- `frontend/src/components/pattern-workbench/MasteryPhase.tsx`

Action controls:
- `frontend/src/components/pattern-workbench/ContinueButton.tsx`

## Candidate Approaches Considered
1. Theme-strict refactor on existing IA (selected)
- Pros: low risk, fast consistency, preserves working learning flow.
- Cons: less dramatic than full layout rewrite.

2. Full layout overhaul + new IA
- Pros: highest visual novelty.
- Cons: high regression risk and slower release.

3. Minimal style patch
- Pros: fastest.
- Cons: does not solve systemic inconsistency.

## Final Decisions
- Use theme-strict redesign approach.
- Use DB patterns as exam-ground-truth source.
- Use manual Duah mapping for all DB patterns.
- Mastery = complete decision checkpoints + practice threshold.
- Accent mode = ink + pencil + brass only.

## Open Questions For Planning
- Final target threshold values per pattern (global vs pattern-specific).
- How many practice stems per pattern per session for mastery validation.
- Whether to expose “confidence/readiness trend” across repeat sessions.
