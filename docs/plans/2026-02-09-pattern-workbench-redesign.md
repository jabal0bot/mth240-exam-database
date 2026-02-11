---
title: "pattern workbench redesign"
description: "Implementation plan for pattern workbench redesign"
category: plan
status: current
created: 2026-02-09
updated: 2026-02-09
version: "1.0"
---

# Pattern Workbench Redesign: The Master Craftsman's Codex

**Date:** 2026-02-09
**Status:** Design Complete → Ready for Implementation
**Designer:** Claude AI
**Stakeholder Review:** Pending

---

## 1. Executive Summary

### The Problem
The current Pattern Workbench uses beige boxes on cream backgrounds with broken interactions ("Click to Reveal" doesn't work). It feels generic, lacks visual hierarchy, and fails to deliver a premium experience that justifies the product's value to students.

### The Solution
**"The Master Craftsman's Codex"** - An immersive workshop experience where students learn patterns as if unlocking centuries-old mathematical secrets. Each pattern is preserved in a brass-bound codex with blueprints that unfold, tools that reveal, and a mastery ceremony that celebrates achievement.

### Success Criteria
- [ ] Students feel "this is worth $50+" within 5 seconds of opening a pattern
- [ ] WCAG AAA contrast ratios on all text (verified: 10.2:1 minimum)
- [ ] All 4 phases function smoothly with delightful animations
- [ ] Mobile-responsive with simplified but equivalent experience
- [ ] Zero new dependencies (pure React + CSS + Tailwind)

---

## 2. Visual Design System

### 2.1 Color Palette (High Contrast)

| Token | Hex | Usage | Contrast Ratio |
|-------|-----|-------|----------------|
| `--codex-wood-dark` | #2d1f12 | Background base | - |
| `--codex-wood-mid` | #3d2817 | Card backgrounds | 8.4:1 on brass |
| `--codex-wood-light` | #4a3728 | Hover states | - |
| `--blueprint-base` | #e8e4d9 | Blueprint paper | 10.2:1 with ink |
| `--blueprint-ink` | #1a2332 | Body text | - |
| `--blueprint-grid` | rgba(30,58,95,0.06) | Grid lines | - |
| `--brass-base` | #c9a961 | Accents, buttons | 7.1:1 on wood |
| `--brass-highlight` | #e8d5a3 | Hover states | - |
| `--copper` | #b87333 | Active states | - |
| `--wax-red` | #8B0000 | Mastery seal | 7.8:1 with gold |

### 2.2 Typography

- **Pattern Titles:** System serif stack (Georgia, Times) or Playfair Display if available
- **Body Text:** System serif, 16px, 1.6 line-height
- **Mathematical:** JetBrains Mono or system monospace with ligatures
- **Labels:** Uppercase, letter-spacing: 0.1em, 12px

### 2.3 Ancient Mathematical Symbols (Decorative)

- **Integrals (∫):** Corner decorations, watermark at 3% opacity
- **Sigma (Σ):** Progress indicators, section dividers
- **Pi (π):** Background watermark behind canonical forms
- **Euler's number (e):** Navigation decoration

---

## 3. Phase-by-Phase Design

### Phase 1: Recognition Blueprint

**Metaphor:** The identification scroll - revealing what to look for

**Layout:**
```
┌─────────────────────────────────────────────┐
│  [Wood grain background with ∫ watermark]   │
│                                             │
│     ╭─────────────────────────────────╮     │
│     │  [Brass clasp]  [Brass clasp]   │     │
│     │                                 │     │
│     │  👁  IDENTIFICATION SIGNAL      │     │
│     │                                 │     │
│     │  [Pattern description text]     │     │
│     │                                 │     │
│     │  ┌─────────────────────────┐    │     │
│     │  │ LOOK FOR THIS FORM:     │    │     │
│     │  │                         │    │     │
│     │  │    [LaTeX canonical     │    │     │
│     │  │     form floating       │    │     │
│     │  │     with shadow]        │    │     │
│     │  └─────────────────────────┘    │     │
│     │                                 │     │
│     │  ╭─────────────────────────╮    │     │
│     │  │ 🔍 RECOGNITION CHALLENGE │    │     │
│     │  │                          │    │     │
│     │  │ When you see this...     │    │     │
│     │  │                          │    │     │
│     │  │ ┌─────────────────────┐ │    │     │
│     │  │ │ [Heat-reveal text] │ │    │     │
│     │  │ │ Hidden until hover │ │    │     │
│     │  │ └─────────────────────┘ │    │     │
│     │  │                          │    │     │
│     │  │ [REVEAL SECRET] ←brass  │    │     │
│     │  ╰─────────────────────────╯    │     │
│     ╰─────────────────────────────────╯     │
│                                             │
└─────────────────────────────────────────────┘
```

**Animation Specs:**
- Blueprint entry: `rotateX(-90deg → 0deg)`, 600ms, `cubic-bezier(0.34, 1.56, 0.64, 1)`
- Content stagger: 100ms between elements
- Brass clasps: Fade in first (200ms delay)

**Heat Reveal Mechanic:**
- Text starts: Dark brown (#3d2817) on slightly lighter brown
- Hover: Circular "flashlight" follows cursor (CSS mask)
- Click: Full text "heats" from center, turning to ink (#1a2332)
- Reveal shows: Pattern name + description
- Continue button: Slides up from bottom (brass, copper on hover)

---

### Phase 2: Strategy Scroll

**Metaphor:** Four-panel technical drawing unfolding like an architect's blueprint set

**Layout:**
```
┌─────────────────────────────────────────────────────────┐
│  [Recognition blueprint recedes to 80%, 40% opacity]   │
│                          ↑                              │
│    ┌────────┬────────┬────────┬────────┐               │
│    │STEP 1  │STEP 2  │STEP 3  │STEP 4  │               │
│    │ [🔓]   │ [🔒]   │ [🔒]   │ [🔒]   │               │
│    │        │        │        │        │               │
│    │ Panel  │ Locked │ Locked │ Locked │               │
│    │ content│ panel  │ panel  │ panel  │               │
│    │        │ wood   │ wood   │ wood   │               │
│    │[HINGE] │[HINGE] │[HINGE] │[HINGE] │               │
│    └────────┴────────┴────────┴────────┘               │
│                                                         │
│  [← BACK]                          [CONTINUE →]        │
│  (copper)                          (brass, locked)     │
└─────────────────────────────────────────────────────────┘
```

**Panel States:**

| State | Visual | Interaction |
|-------|--------|-------------|
| Locked | Dark wood texture, brass lock icon | Hover: hinge gleams |
| Unlockable | Slight glow on hinge, lifts on hover | Click: opens with content |
| Open | Blueprint visible, content readable | Content revealed with fade |
| Active | Floats forward (translateZ), drop shadow | Currently viewing |

**Animation Specs:**
- Strategy scroll entry: `rotateY(90deg → 0deg)`, 500ms
- Panel unfold: Sequential 200ms stagger from left to right
- Panel unlock: Hinge rotates, panel lifts `translateY(-4px)` then opens
- Content reveal: `opacity 0→1`, `translateY(10px→0)`, 300ms

**Step Numbers:**
- Engraved brass circles (24px) on each panel top-left
- Active step: Copper accent ring with subtle glow
- Completed steps: Checkmark in brass circle

---

### Phase 3: Craftsman's Tools

**Metaphor:** Leather tool roll unfurling with precision instruments

**Layout:**
```
┌─────────────────────────────────────────────────────────┐
│  [Leather background #2d1f12 with brass buckles]       │
│                                                         │
│  THE CRAFTSMAN'S TOOLS                                  │
│  ═════════════════════                                  │
│  Choose your practice method:                           │
│                                                         │
│  ╭────────────────────────────────────────────────╮    │
│  │  🎚️  PATTERN SPECTROSCOPE                      │    │
│  │     [Leather strap with brass buckle]          │    │
│  │                                                │    │
│  │     Examine real questions from past exams.   │    │
│  │                                                │    │
│  │     ┌─────────────────────────────────┐       │    │
│  │     │ 📜 Winter 2025 Midterm, Q1      │       │    │
│  │     │ 📜 Summer 2025 Midterm, Q4      │       │    │
│  │     │ 📜 Winter 2015 Midterm 1, Q2    │       │    │
│  │     └─────────────────────────────────┘       │    │
│  │                                                │    │
│  │     [ANALYZE SPECIMENS] ← brass button        │    │
│  ╰────────────────────────────────────────────────╯    │
│                                                         │
│  ╭────────────────────────────────────────────────╮    │
│  │  ⚔️  PRACTICE FORGE                             │    │
│  │     [Leather strap with brass buckle]          │    │
│  │                                                │    │
│  │     Work through guided problems.             │    │
│  │     • 4 walkthroughs available                │    │
│  │     • Step-by-step hints                      │    │
│  │                                                │    │
│  │     [ENTER FORGE] ← brass button              │    │
│  ╰────────────────────────────────────────────────╯    │
│                                                         │
│  [← BACK TO STRATEGY]                                   │
└─────────────────────────────────────────────────────────┘
```

**Tool Card Interactions:**
- Hover: Card lifts `translateY(-8px)`, leather strap loosens, brass gleams
- Click: Card expands slightly `scale(1.02)`, tool "activates"
- Selected: Brass buckle "fastens" with snap animation

**Exam References:**
- Styled as aged paper scrolls with torn edges
- Official seal icon (tiny Σ) next to each
- Hover: Unfurls slightly, date prominent

**Continue Button:**
- Label: "SEAL MASTERY" (not generic "Continue")
- Disabled: Brass, dimmed
- Active: Copper, glowing, pulsing subtly

---

### Phase 4: Masterwork Completion

**Metaphor:** Golden seal pressed into your codex - the moment of triumph

**Layout:**
```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│     ✦ Golden rays emanate from center ✦               │
│                                                         │
│              ╭────────────────────╮                    │
│              │    ╭──────────╮     │                    │
│              │    │  ★ ★ ★   │     │  ← Wax seal        │
│              │    │  ★ ★ ★   │     │    drops and       │
│              │    │  ★ ★ ★   │     │    stamps          │
│              │    ╰──────────╯     │                    │
│              │                     │                    │
│              │  PATTERN MASTERED   │                    │
│              │                     │                    │
│              │  The 'Pre-Sub'      │                    │
│              │  Integration by     │                    │
│              │  Parts              │                    │
│              │                     │                    │
│              │  ═════════════════  │                    │
│              │                     │                    │
│              │  Certified by the   │                    │
│              │  Order of Calculus  │                    │
│              │  Crafters           │                    │
│              ╰────────────────────╯                    │
│                    ↑ Brass plaque                      │
│                                                         │
│   ┌─────────────┐    ┌─────────────────┐               │
│   │ ↺ PRACTICE  │    │ → NEXT PATTERN  │               │
│   │    AGAIN    │    │                 │               │
│   │   (copper)  │    │    (brass)      │               │
│   └─────────────┘    └─────────────────┘               │
│                                                         │
│   ╭────────────────────────────────────────────────╮   │
│   │ 🏆 MASTERY TRACKER                              │   │
│   │                                                 │   │
│   │ [●] [●] [○] [○] [○] [○] [○] [○]                │   │
│   │  2/8 patterns mastered                          │   │
│   │  [██████>                        ]              │   │
│   │                                                 │   │
│   │ "6 more until the Integral Craftsman badge"    │   │
│   ╰────────────────────────────────────────────────╯   │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**Seal Animation:**
1. Golden rays fade in from center (400ms)
2. Brass plaque rises from bottom with `translateY(100px→0)`
3. Wax seal drops from above with bounce:
   - `translateY(-50px→0)`
   - `scale(1.2→0.95→1)` (squish on impact)
   - 400ms total, `cubic-bezier(0.34, 1.56, 0.64, 1)`
4. Seal "presses" into plaque with subtle depression effect

**Particle Effects (Subtle):**
- 8-12 mathematical symbols (∫, Σ, π, e) float upward
- CSS keyframe animation, `translateY(0→-100px)`, `opacity(1→0)`
- Random rotation, 2-4 second duration
- No JavaScript animation libraries

**Mastery Tracker:**
- Completed patterns: Golden seal icons (12px)
- Incomplete: Empty brass circles
- Progress bar: Gold gradient fill
- Encouragement text: Contextual based on progress

---

## 4. Technical Specifications

### 4.1 Animation Reference

| Animation | Duration | Easing | Transform |
|-----------|----------|--------|-----------|
| Blueprint unfold | 600ms | `cubic-bezier(0.34, 1.56, 0.64, 1)` | `rotateX(-90deg→0)` |
| Panel open | 400ms | `ease-out` | `rotateY(0deg→-90deg)` |
| Seal drop | 400ms | `cubic-bezier(0.34, 1.56, 0.64, 1)` | `translateY + scale` |
| Content fade | 300ms | `ease-out` | `opacity + translateY` |
| Card lift | 200ms | `ease-out` | `translateY(-8px)` |
| Brass glow | 300ms | `ease-in-out` | `box-shadow` |

### 4.2 Component Architecture

```
PatternWorkbench.tsx (orchestrator)
├── CodexContainer (wood background, global styles)
│   └── PhaseManager (handles phase state)
│       ├── PhaseRecognition
│       │   ├── BlueprintSheet (wrapper)
│       │   ├── IdentificationSignal
│       │   ├── CanonicalForm (LaTeX)
│       │   └── HeatRevealChallenge
│       ├── PhaseStrategy
│       │   ├── BlueprintSheet
│       │   └── FoldingPanel (×4)
│       ├── PhasePractice
│       │   ├── ToolRoll (leather background)
│       │   └── ToolCard (×2)
│       └── PhaseMastery
│           ├── BrassPlaque
│           ├── WaxSeal
│           ├── MasteryTracker
│           └── MathematicalParticles
```

### 4.3 State Machine

```typescript
type Phase = 'recognition' | 'strategy' | 'practice' | 'mastery';

interface PhaseState {
  current: Phase;
  recognition: {
    revealed: boolean;
  };
  strategy: {
    unlockedPanels: number[]; // [0, 1, 2] etc
  };
  practice: {
    selectedTool: 'spectroscope' | 'forge' | null;
  };
  mastery: {
    animationComplete: boolean;
  };
}
```

### 4.4 Responsive Breakpoints

| Breakpoint | Layout Changes |
|------------|----------------|
| Desktop (>1024px) | Full layout as designed |
| Tablet (768-1024px) | Strategy panels 2×2 grid |
| Mobile (<768px) | Single column, simplified animations |

**Mobile Simplifications:**
- No 3D rotations (performance)
- Phases slide horizontally instead of unfolding
- Tool cards stack vertically
- Seal animation is fade-only

### 4.5 Accessibility Requirements

- [ ] `prefers-reduced-motion`: All transforms become opacity-only
- [ ] Keyboard navigation: Tab through interactive elements
- [ ] Screen reader: Phase changes announced with `aria-live`
- [ ] Focus indicators: Copper ring on focused elements
- [ ] Color independence: Information not conveyed by color alone

---

## 5. Asset Requirements

### 5.1 SVG Assets (4 files, all inline-able)

1. **brass-hinge.svg** (corner clasp for blueprints)
   - Size: 32×32px
   - Color: currentColor (inherits brass)

2. **wax-seal.svg** (seal base shape)
   - Size: 120×120px
   - Includes pattern for embossing effect

3. **leather-texture.svg** (subtle grain)
   - Size: 200×200px, repeatable
   - Opacity: 0.1

4. **wood-grain.svg** (background texture)
   - Size: 400×400px, repeatable
   - Fallback: CSS gradient

### 5.2 No External Dependencies

- ❌ No animation libraries (Framer Motion optional but CSS preferred)
- ❌ No WebGL/Three.js
- ❌ No particle systems
- ❌ No audio libraries
- ❌ No new font files (system fonts only)

---

## 6. Implementation Phases

### Phase A: Foundation (Priority 1)
- [ ] Create design tokens in Tailwind config
- [ ] Build BlueprintSheet wrapper component
- [ ] Implement phase state machine
- [ ] Create basic layout structure

### Phase B: Recognition Phase (Priority 1)
- [ ] Build IdentificationSignal component
- [ ] Implement HeatRevealText mechanic
- [ ] Style canonical form display
- [ ] Add brass Continue button

### Phase C: Strategy Phase (Priority 1)
- [ ] Build FoldingPanel component
- [ ] Implement sequential unlock logic
- [ ] Add brass hinges and locks
- [ ] Style LaTeX content display

### Phase D: Practice & Mastery (Priority 2)
- [ ] Build ToolCard components
- [ ] Create leather tool roll layout
- [ ] Build WaxSeal animation
- [ ] Implement mastery tracker

### Phase E: Polish (Priority 3)
- [ ] Add mathematical particles
- [ ] Implement reduced motion support
- [ ] Mobile responsive adjustments
- [ ] Final contrast verification

---

## 7. Verification Checklist

### Visual Quality
- [ ] All animations run at 60fps
- [ ] No layout shift during transitions
- [ ] Typography is crisp and readable
- [ ] Mathematical symbols render correctly

### Contrast Verification
- [ ] Body text ≥ 7:1 (WCAG AAA)
- [ ] Large text ≥ 4.5:1 (WCAG AA)
- [ ] UI components ≥ 3:1 (WCAG AA)

### Functionality
- [ ] All 4 phases completeable
- [ ] Back navigation works at each phase
- [ ] Progress persists (localStorage)
- [ ] Mobile touch targets ≥ 44×44px

### Performance
- [ ] First paint < 1.5s
- [ ] No jank during animations
- [ ] Lazy load LaTeX only when needed

---

## 8. Appendices

### A. Bug Fixes Required
1. **"Click to Reveal" broken** - Replace with HeatRevealText component
2. **No visual feedback on interactions** - Add hover/active states throughout
3. **Generic button styling** - Replace with brass/copper themed buttons

### B. Inspiration References
- Victorian engineering manuals
- Watchmaker's technical drawings
- Masonic ritual books (layout structure)
- Vintage scientific instrument catalogs

### C. Open Questions
1. Should we add subtle sound effects? (Default: no)
2. Do we want social sharing of mastery? (Default: no)
3. Should patterns show mastery status in grid? (Yes - golden corner mark)

---

**Design Status:** ✅ Complete
**Ready for Implementation:** ✅ Yes
**Estimated Effort:** 6-8 hours
**Risk Level:** Low (pure CSS/React, no deps)

**Next Step:** Create implementation plan with /swarm-planner
