---
title: "pattern workbench implementation plan"
description: "Implementation plan for pattern workbench implementation plan"
category: plan
status: current
created: 2026-02-09
updated: 2026-02-09
version: "1.0"
---

# Pattern Workbench Implementation Plan

**Generated**: 2026-02-09
**Design Doc**: `docs/plans/2026-02-09-pattern-workbench-redesign.md`

## Overview

Transform the Pattern Workbench from beige boxes to "The Master Craftsman's Codex" - an immersive workshop experience with 3D blueprint animations, heat-reveal mechanics, and a mastery ceremony.

## Prerequisites

- React 19.2.0, TypeScript, Tailwind CSS 4.0.0
- GSAP available (@gsap/react v2.1.2)
- Existing LatexRenderer component
- Pattern data in `frontend/src/data/patternsData.ts`

## Dependency Graph

```
T1 ──┬── T3 ──┬── T5 ──┬── T7 ── T9
     │        │        │
T2 ──┴── T4 ──┴── T6 ──┴── T8
```

## Tasks

### T1: Create Design Tokens & Tailwind Extensions
- **depends_on**: []
- **location**: `frontend/tailwind.config.js`, `frontend/src/index.css`
- **description**: Add Codex color palette and animations to Tailwind config. Create CSS custom properties for wood, blueprint, brass, and wax colors. Add keyframe animations (unfold, seal-drop, panel-slide).
- **validation**: Colors render correctly in test component, animations run at 60fps
- **status**: Not Completed
- **log**:
- **files edited/created**:

### T2: Create Blueprint Sheet Component
- **depends_on**: []
- **location**: `frontend/src/components/codex/BlueprintSheet.tsx`
- **description**: Build reusable blueprint wrapper with 3D unfold animation. Props: `children`, `isActive`, `onEnter`, `className`. Uses CSS transform `rotateX` with perspective. Includes brass corner clasps as decorative elements.
- **validation**: Blueprint unfolds smoothly when activated, recedes when inactive
- **status**: Not Completed
- **log**:
- **files edited/created**:

### T3: Build Phase Recognition Component
- **depends_on**: [T1, T2]
- **location**: `frontend/src/components/codex/PhaseRecognition.tsx`
- **description**: Implement Phase 1 with heat-reveal mechanic. Includes: Identification Signal header, canonical form display with LaTeX, Recognition Challenge section with heat-reveal text effect, brass Continue button. Heat reveal uses CSS mask with hover flashlight effect.
- **validation**: Heat reveal works on hover and click, Continue appears after reveal, LaTeX renders correctly
- **status**: Not Completed
- **log**:
- **files edited/created**:

### T4: Build Heat Reveal Text Component
- **depends_on**: [T1]
- **location**: `frontend/src/components/codex/HeatRevealText.tsx`
- **description**: Create reusable heat-reveal component. Props: `hiddenText`, `revealedText`, `onReveal`. Uses CSS background-clip text with gradient animation. Hidden state: dark brown on brown. Revealed: ink color. Optional cursor-following flashlight effect.
- **validation**: Text is invisible initially, reveals on click, accessible to screen readers
- **status**: Not Completed
- **log**:
- **files edited/created**:

### T5: Build Folding Panel Component
- **depends_on**: [T1, T2]
- **location**: `frontend/src/components/codex/FoldingPanel.tsx`
- **description**: Create individual strategy step panel. Props: `stepNumber`, `content`, `isLocked`, `isOpen`, `onOpen`, `canOpen`. Visual states: Locked (wood texture, lock icon), Unlockable (brass hinge glow), Open (blueprint content). Includes brass hinge on left edge.
- **validation**: Panels unlock sequentially, content reveals with animation, LaTeX renders
- **status**: Not Completed
- **log**:
- **files edited/created**:

### T6: Build Phase Strategy Component
- **depends_on**: [T3, T5]
- **location**: `frontend/src/components/codex/PhaseStrategy.tsx`
- **description**: Implement Phase 2 with 4 folding panels. Layout: 4 panels in horizontal row (desktop), 2x2 grid (tablet), stacked (mobile). State tracks unlockedPanels array. Continue button unlocks when all panels opened. Recognition phase recedes to background.
- **validation**: All 4 steps unlock sequentially, Continue activates after all opened, Back button works
- **status**: Not Completed
- **log**:
- **files edited/created**:

### T7: Build Tool Card Component
- **depends_on**: [T1]
- **location**: `frontend/src/components/codex/ToolCard.tsx`
- **description**: Create practice method cards. Props: `icon`, `title`, `description`, `features`, `buttonText`, `onSelect`, `isSelected`. Visual: Leather strap with brass buckle at top. Hover lifts card, loosens strap. Selected state fastens buckle.
- **validation**: Card lifts on hover, selects on click, buckle animates when selected
- **status**: Not Completed
- **log**:
- **files edited/created**:

### T8: Build Phase Practice Component
- **depends_on**: [T6, T7]
- **location**: `frontend/src/components/codex/PhasePractice.tsx`
- **description**: Implement Phase 3 with tool roll layout. Background: leather texture. Two ToolCards: Pattern Spectroscope (exam references) and Practice Forge (guided problems). Exam references styled as aged paper scrolls. Continue button labeled "SEAL MASTERY".
- **validation**: Both tools selectable, exam references display correctly, mastery button activates on selection
- **status**: Not Completed
- **log**:
- **files edited/created**:

### T9: Build Wax Seal & Phase Mastery Components
- **depends_on**: [T1, T8]
- **location**: `frontend/src/components/codex/WaxSeal.tsx`, `frontend/src/components/codex/PhaseMastery.tsx`
- **description**: Implement Phase 4 completion ceremony. WaxSeal: SVG seal with pattern symbol, drop animation with bounce. PhaseMastery: Brass plaque with engraved text, mastery tracker showing 8 patterns, golden particles animation (CSS only), Practice Again and Next Pattern buttons.
- **validation**: Seal drops with bounce animation, particles float upward, tracker shows correct progress
- **status**: Not Completed
- **log**:
- **files edited/created**:

### T10: Integrate All Phases into PatternWorkbench
- **depends_on**: [T3, T6, T8, T9]
- **location**: `frontend/src/pages/course/PatternWorkbench.tsx`
- **description**: Rewrite main Pattern Workbench to use new phase components. Implement phase state machine. Handle transitions between phases with proper animations. Maintain localStorage progress tracking. Add reduced motion support.
- **validation**: All 4 phases flow correctly, progress persists, animations smooth, accessible
- **status**: Not Completed
- **log**:
- **files edited/created**:

## Parallel Execution Groups

| Wave | Tasks | Can Start When |
|------|-------|----------------|
| 1 | T1, T2, T4, T5, T7 | Immediately |
| 2 | T3, T6 | T1, T2, T4, T5 complete |
| 3 | T8 | T6, T7 complete |
| 4 | T9 | T1, T8 complete |
| 5 | T10 | T3, T6, T8, T9 complete |

## Testing Strategy

### Visual Testing
- [ ] All animations run at 60fps (Chrome DevTools Performance)
- [ ] No layout shift during transitions
- [ ] Typography crisp at all sizes
- [ ] Mathematical symbols render correctly

### Contrast Verification
- [ ] Body text ≥ 7:1 ratio (WCAG AAA)
- [ ] UI components ≥ 3:1 ratio (WCAG AA)
- [ ] Test with WebAIM contrast checker

### Functional Testing
- [ ] Complete all 4 phases end-to-end
- [ ] Back navigation works at each phase
- [ ] Progress persists after refresh
- [ ] Mobile: touch targets ≥ 44×44px

### Accessibility Testing
- [ ] `prefers-reduced-motion`: animations disabled
- [ ] Keyboard navigation: Tab through all interactives
- [ ] Screen reader: phase changes announced
- [ ] Focus indicators visible

## Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| 3D transforms performance issues | Use `will-change`, test on mobile, fallback to opacity fades |
| LaTeX rendering delays | Lazy load, show skeleton while rendering |
| Heat reveal not accessible | Provide click-to-reveal alternative, screen reader text |
| Mobile layout breaks | Simplify to single column, reduce animation complexity |

## File Structure

```
frontend/src/
├── components/codex/
│   ├── BlueprintSheet.tsx
│   ├── PhaseRecognition.tsx
│   ├── PhaseStrategy.tsx
│   ├── PhasePractice.tsx
│   ├── PhaseMastery.tsx
│   ├── HeatRevealText.tsx
│   ├── FoldingPanel.tsx
│   ├── ToolCard.tsx
│   └── WaxSeal.tsx
├── pages/course/
│   └── PatternWorkbench.tsx [REWRITE]
└── styles/
    └── codex-animations.css [NEW]
```

## Success Criteria

- [ ] Students feel "this is worth $50+" within 5 seconds
- [ ] WCAG AAA contrast ratios verified
- [ ] All 4 phases function smoothly
- [ ] Mobile responsive
- [ ] Zero new dependencies
- [ ] "Click to Reveal" bug fixed
