---
title: IBP Briefing Page Design
description: Design document for the Integration by Parts briefing page with Engineering Binder aesthetic and 3-Type classification system
category: plan
status: Ready for Implementation
created: 2026-02-08
updated: 2026-02-08
version: 1.0
---

# IBP Briefing Page Design Document
## The Engineering Binder Aesthetic

**Document Version**: 1.0
**Date**: 2026-02-08
**Designer**: Claude + Skills
**Status**: Ready for Implementation

---

## 1. Design Philosophy

### The Core Concept

The IBP (Integration by Parts) briefing page should feel like opening a **well-worn engineering binder** that a top student has maintained through 4 years of calculus. It's not a website—it's a physical object brought to life digitally.

**Key Metaphors:**
- **Three-ring binder**: The navigation tabs are literal binder tabs sticking out
- **Index cards**: Each type is a card that could be pulled out and studied
- **Graph paper**: The background is subtle engineering paper
- **Technical stamps**: Red "CRITICAL" stamps, blue "REVIEWED" stamps
- **Pencil marks**: Hand-drawn highlights, marginalia, corrections

**What Makes It Unique:**
Unlike the Chapter Analysis page (which is like a library card catalog), the IBP briefing is like **opening the binder to the most important section**. It's intimate, detailed, and designed for deep study.

---

## 2. Visual Design System

### 2.1 Color Palette

**Base Colors (from existing design system):**
```css
--paper-cream: #F5F1E8;        /* Main background */
--paper-aged: #EDE8DC;         /* Card backgrounds */
--ink-black: #1A1A2E;          /* Primary text */
--pencil-gray: #3D3D3D;        /* Secondary text, borders */
--blueprint-navy: #1E3A5F;     /* Accent, links */
```

**Type-Specific Accents:**
```css
/* Type 1: Power Reduction */
--type-1-primary: #C53030;     /* Stamp red */
--type-1-bg: rgba(197, 48, 48, 0.08);
--type-1-border: rgba(197, 48, 48, 0.3);

/* Type 2: Algebraic Creation */
--type-2-primary: #1E3A5F;     /* Blueprint navy */
--type-2-bg: rgba(30, 58, 95, 0.08);
--type-2-border: rgba(30, 58, 95, 0.3);

/* Type 3: Cyclic/Phoenix */
--type-3-primary: #B7791F;     /* Dark gold/amber (NOT yellow) */
--type-3-bg: rgba(183, 121, 31, 0.08);
--type-3-border: rgba(183, 121, 31, 0.3);
```

**Binder Chrome:**
```css
--binder-ring: #4A5568;        /* Metal ring color */
--binder-shadow: rgba(0, 0, 0, 0.15);
--tab-inactive: #D4C4A8;       /* Unselected tab */
--tab-active: #F5F1E8;         /* Selected tab (matches bg) */
```

### 2.2 Typography

**Font Stack (existing):**
- **Headlines**: Source Serif 4
- **Body**: Inter
- **Data/Numbers**: JetBrains Mono
- **Labels**: IBM Plex Sans Condensed

**Typography Scale:**
```css
/* Document Header */
.doc-title: 2.5rem / 600 / Source Serif 4 / letter-spacing: -0.02em
.doc-subtitle: 0.875rem / 400 / Inter / color: pencil-gray

/* Section Headers */
.section-title: 1.5rem / 600 / Source Serif 4
.section-label: 0.75rem / 600 / IBM Plex Sans Condensed / uppercase / tracking: 0.08em

/* Card Content */
.card-title: 1.25rem / 600 / Source Serif 4
.card-body: 0.9375rem / 400 / Inter / line-height: 1.6
.card-meta: 0.8125rem / 500 / JetBrains Mono

/* Math Formulas */
.formula-display: 1.125rem / 400 / KaTeX_Main (via KaTeX)
```

**Key Typography Rules:**
- NO `tracking-widest` - use `tracking-wide` or `tracking-normal`
- Labels are uppercase but NOT letter-spaced to death
- Math formulas get 10% larger font size than body text
- Card titles use sentence case (not ALL CAPS)

### 2.3 Spacing System

**Base Unit**: 4px

```css
--space-1: 4px;
--space-2: 8px;
--space-3: 12px;
--space-4: 16px;
--space-5: 24px;
--space-6: 32px;
--space-7: 48px;
--space-8: 64px;
```

**Component Spacing:**
- Card padding: 24px (space-6)
- Card gap: 16px (space-4)
- Section gap: 48px (space-7)
- Tab height: 48px (space-7)
- Hero height: ~300px (compact, not full-screen)

---

## 3. Layout Structure

### 3.1 Overall Page Structure

```
┌─────────────────────────────────────────────────────────────┐
│  BINDER CHROME (fixed)                                       │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  RINGS │  TAB 1  │  TAB 2  │  TAB 3  │  TAB 4  │  TAB 5 │  │
│  └───────────────────────────────────────────────────────┘  │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  HERO SECTION (compact)                                      │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  [DOC-ID]                    [CLASSIFICATION STAMP]   │  │
│  │                                                         │  │
│  │  Integration by Parts (The 3 Types)                    │  │
│  │  Strategies for integrating products...                │  │
│  │                                                         │  │
│  │  ┌─────────────┐  ┌──────────────────────────────┐    │  │
│  │  │   FORMULA   │  │ Professor's Methodology      │    │  │
│  │  │     ∫u dv   │  │ Course Context               │    │  │
│  │  └─────────────┘  └──────────────────────────────┘    │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  TAB CONTENT AREA                                            │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  [Dynamic content based on active tab]                │  │
│  │                                                       │  │
│  │  OVERVIEW TAB:                                        │  │
│  │  - Study Strategy checklist                           │  │
│  │  - 3 Type Cards (rotated, overlapping slightly)       │  │
│  │  - Quick Reference                                    │  │
│  │  - Confidence Checklist                               │  │
│  │                                                       │  │
│  │  TYPE TABS (1, 2, 3):                                 │  │
│  │  - Type header with icon                              │  │
│  │  - Recognition Signal callout                         │  │
│  │  - Canonical Forms (LaTeX boxes)                      │  │
│  │  - The Logic explanation                              │  │
│  │  - Efficiency Trick (left-border accent)              │  │
│  │  - Pitfalls (warning style)                           │  │
│  │  - Worked Example (timeline)                          │  │
│  │                                                       │  │
│  │  FINDER TAB:                                          │  │
│  │  - Decision tree visualization                        │  │
│  │  - Question cards                                     │  │
│  │  - Result display                                     │  │
│  │                                                       │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 3.2 Binder Tab Navigation

**Visual Design:**
- Tabs look like physical binder tabs sticking out from the top
- Active tab: White/cream background, connects to content area
- Inactive tabs: Slightly darker, pushed back visually
- Tab shape: Rounded top corners, flat bottom

**Tab Order:**
1. **Overview** (no color)
2. **Type 1** (red accent)
3. **Type 2** (navy accent)
4. **Type 3** (gold accent)
5. **Finder** (no color, target icon)

**Dimensions:**
- Tab height: 48px
- Tab padding: 16px 24px
- Gap between tabs: 4px
- Border radius: 8px 8px 0 0

---

## 4. Component Specifications

### 4.1 Hero Section

**Layout:**
- Height: ~280px (compact, not full-viewport)
- Background: Graph paper pattern (6% opacity)
- Left border: 3px solid blueprint-navy (like a binder divider)

**Elements (top to bottom):**

1. **Document Header Bar**
   - Left: DOC-ID: `IBP-MTH240-2024-001`
   - Right: Classification stamps ("REVIEWED", "CRITICAL")
   - Font: JetBrains Mono, 11px, uppercase

2. **Title Area**
   - Main title: "Integration by Parts (The 3 Types)"
   - Subtitle: "Strategies for integrating products..."
   - Margin-top: 24px

3. **Formula + Context Row**
   - Left (40%): Core formula in bordered box
   - Right (60%): Two metadata cards stacked
     - "Professor's Methodology"
     - "Course Context"

**Formula Box:**
```
┌─────────────────────────┐
│  CORE FORMULA           │
│                         │
│      ∫ u dv = uv - ∫ v du  │
│                         │
│  The foundation of...   │
└─────────────────────────┘
```
- Background: white
- Border: 1px solid pencil-gray
- Border-left: 3px solid blueprint-navy
- Padding: 20px
- LaTeX rendered centered

### 4.2 Type Cards (Overview Tab)

**Visual Design:**
Each card is an "index card" that looks physically real:

```
┌────────────────────────────┐
│ ┌──┐ TYPE 1                │
│ │↓↓│ Power Reduction        │
│ └──┘ ───────────────────── │
│ Polynomial (x^n) ×         │
│ Exponential/Trig           │
│                            │
│ 2 canonical forms    [→]   │
└────────────────────────────┘
```

**Card Specifications:**
- Background: paper-aged (#EDE8DC)
- Border: 1px solid pencil-gray
- Border-top: 4px solid type color
- Border-radius: 2px
- Box-shadow:
  - `1px 1px 0 rgba(0,0,0,0.1)`
  - `2px 2px 0 rgba(0,0,0,0.05)`
  - `4px 4px 8px rgba(0,0,0,0.08)`
- Padding: 24px

**Rotation System:**
- Card 1: rotate(-1deg) translateY(0)
- Card 2: rotate(0.5deg) translateY(8px)
- Card 3: rotate(-0.5deg) translateY(-4px)

**Hover Effect:**
- Transform: translateY(-4px) rotate(0deg)
- Box-shadow intensifies
- Transition: 200ms ease-out

**Icon System (replace ASCII arrows):**
- Type 1: Custom SVG - descending steps or `TrendingDown` icon
- Type 2: Custom SVG - swap arrows or `ArrowLeftRight` icon
- Type 3: Custom SVG - circular arrow or `RefreshCw` icon

### 4.3 Type Detail Page

**Header Section:**
```
┌────────────────────────────────────────┐
│ ┌────┐  Type 1: Power Reduction        │
│ │ICON│  ─────────────────────────      │
│ └────┘  TYPE 1 • POWER REDUCTION       │
└────────────────────────────────────────┘
```
- Icon: 56px circle with type color background
- Title: 1.75rem, Source Serif 4
- Subtitle: type color, uppercase, 12px

**Recognition Signal Callout:**
- Background: type-bg color
- Border-left: 4px solid type-primary
- Padding: 16px 20px
- Icon: Exclamation mark in circle

**Canonical Forms:**
- Each formula in its own box
- Background: white
- Border: 1px solid pencil-gray/30
- Padding: 24px
- LaTeX centered
- Subtle shadow

**Efficiency Trick Section:**
- NO yellow background (that looks dirty)
- Instead: Left border accent
- Background: white
- Border: 1px solid pencil-gray/20
- Border-left: 4px solid type-primary
- Icon: Zap (lightning bolt) in type color

**Worked Example Timeline:**
```
┌────────────────────────────────────────┐
│  ① ─── Setup                           │
│  │    u = arctan(ax), dv = 1 dx        │
│  │                                     │
│  ② ─── Formula                         │
│  │    x arctan(ax) - ∫ ...             │
│  │                                     │
│  ③ ─── Manipulation                    │
│       [Final answer]                   │
└────────────────────────────────────────┘
```
- Vertical line connecting steps
- Step numbers in circles
- Each step has action label + LaTeX
- Collapsible (accordion style)

### 4.4 Finder Tab (Decision Tree)

**Visual Design:**
Not just buttons—a visual flowchart:

```
                    ┌─────────────┐
                    │   START     │
                    └──────┬──────┘
                           │
              ┌────────────┼────────────┐
              │                         │
        ┌─────▼─────┐             ┌─────▼─────┐
        │ Question 1 │             │   Path    │
        │ Log/InvTrig?│            │   Taken   │
        └─────┬─────┘             └───────────┘
              │
        ┌─────┴─────┐
        │           │
   ┌────▼───┐   ┌───▼────┐
   │   YES  │   │   NO   │
   └───┬────┘   └───┬────┘
       │            │
       ▼            ▼
  ┌─────────┐  ┌─────────┐
  │ Type 2  │  │Question2│
  │ Result  │  │  ...    │
  └─────────┘  └─────────┘
```

**Question Card:**
- Background: white
- Border: 2px solid blueprint-navy
- Padding: 32px
- Question text: 1.125rem, centered
- YES/NO buttons: Styled as stamps

**Stamp Buttons:**
```
┌─────────┐  ┌─────────┐
│  [YES]  │  │  [NO]   │
│  ─────  │  │  ─────  │
│  ✓      │  │  ✗      │
└─────────┘  └─────────┘
```
- Font: IBM Plex Sans Condensed, uppercase
- Border: 2px solid
- Slight rotation: YES (-1deg), NO (1deg)
- Hover: "stamp" effect (ink bleed)

**Progress Indicator:**
- 3 dots connected by line
- Active dot: filled, type color
- Completed dot: filled, pencil-gray
- Future dot: outline only

### 4.5 Interactive Elements

**Custom Checkboxes (Confidence Checklist):**
- Not native browser checkboxes
- Custom SVG: Empty box → checked with "X" or "✓"
- Animation: Checkmark draws itself (SVG stroke animation)
- Color: blueprint-navy when checked

**Tab Switching Animation:**
- Content fade-out: 100ms
- Content fade-in: 200ms
- Slight slide-up on enter (8px)
- Tab indicator slides horizontally

**Card Hover States:**
- Transform: translateY(-4px)
- Shadow intensifies
- Transition: 200ms ease-out
- Cursor: pointer

---

## 5. Animation Specifications

### 5.1 Page Load Sequence

```
0ms     ┌─────────────────────────────┐
        │  Binder tabs slide down     │
100ms   │  Hero content fades in      │
200ms   │  Cards stagger in           │
        │  (50ms delay each)          │
400ms   │  Complete                   │
        └─────────────────────────────┘
```

**Card Stagger Animation:**
```css
@keyframes cardEnter {
  from {
    opacity: 0;
    transform: translateY(20px) rotate(var(--rotation));
  }
  to {
    opacity: 1;
    transform: translateY(0) rotate(var(--rotation));
  }
}
/* Duration: 400ms, Easing: cubic-bezier(0.25, 0.46, 0.45, 0.94) */
```

### 5.2 Tab Switching

```css
.tab-content {
  animation: tabEnter 200ms ease-out;
}

@keyframes tabEnter {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

### 5.3 Card Hover

```css
.type-card {
  transition: transform 200ms ease-out, box-shadow 200ms ease-out;
}

.type-card:hover {
  transform: translateY(-4px) rotate(0deg);
  box-shadow:
    1px 1px 0 rgba(0,0,0,0.1),
    2px 2px 0 rgba(0,0,0,0.05),
    8px 8px 16px rgba(0,0,0,0.12);
}
```

### 5.4 Checkbox Check Animation

```css
@keyframes checkDraw {
  from { stroke-dashoffset: 20; }
  to { stroke-dashoffset: 0; }
}

.checkmark-path {
  stroke-dasharray: 20;
  stroke-dashoffset: 20;
  animation: checkDraw 200ms ease-out forwards;
}
```

### 5.5 Finder Decision Tree

- Node appears: scale(0.9) → scale(1), opacity 0 → 1
- Connection line draws: width 0 → 100%
- Duration: 300ms per step
- Easing: cubic-bezier(0.4, 0, 0.2, 1)

---

## 6. Image Generation Requirements

### 6.1 Required Images

**1. Hero Background (hero-bg.jpg)**
- Resolution: 1920x400 (wide banner)
- Prompt: "Top-down view of engineering student desk, graph paper notebook with calculus equations, metal binder rings, red and blue pencil marks, coffee stain, warm lighting, aged paper texture, technical drawing aesthetic"

**2. Type 1 Icon (type-1-icon.svg)**
- Custom SVG, not generated
- Design: Descending steps or downward arrow with lines
- Color: #C53030

**3. Type 2 Icon (type-2-icon.svg)**
- Custom SVG
- Design: Two arrows crossing/swap symbol
- Color: #1E3A5F

**4. Type 3 Icon (type-3-icon.svg)**
- Custom SVG
- Design: Circular arrow or phoenix-like cycle
- Color: #B7791F

**5. Graph Paper Texture (graph-paper.png)**
- Resolution: 400x400 (tileable)
- Prompt: "Seamless graph paper pattern, faint blue grid lines on cream background, engineering paper texture, subtle, 5% opacity lines"

**6. Binder Ring Decoration (binder-ring.png)**
- Resolution: 100x200
- Prompt: "Metal three-ring binder ring, silver metal texture, shadow, isolated on transparent background, realistic"

### 6.2 Stamp Graphics (SVG)

**Reviewed Stamp:**
```svg
<svg viewBox="0 0 100 40">
  <rect x="2" y="2" width="96" height="36" fill="none" stroke="#1E3A5F" stroke-width="2"/>
  <text x="50" y="24" text-anchor="middle" font-family="JetBrains Mono" font-size="12" fill="#1E3A5F">REVIEWED</text>
</svg>
```

**Critical Stamp (red):**
```svg
<svg viewBox="0 0 100 40">
  <rect x="2" y="2" width="96" height="36" fill="none" stroke="#C53030" stroke-width="2"/>
  <text x="50" y="24" text-anchor="middle" font-family="JetBrains Mono" font-size="12" fill="#C53030">CRITICAL</text>
</svg>
```

---

## 7. Responsive Behavior

### 7.1 Desktop (1200px+)
- Full layout as designed
- 3-column type cards
- Side-by-side hero layout

### 7.2 Tablet (768px - 1199px)
- 2-column type cards
- Hero stacks vertically
- Tabs scroll horizontally if needed
- Reduced card rotation (less dramatic)

### 7.3 Mobile (< 768px)
- Single column layout
- Type cards: no rotation, full width
- Hero: stacked, compact
- Tabs: horizontal scroll
- Finder: simplified decision tree
- Binder chrome: simplified (no rings visible)

### 7.4 Responsive Breakpoints
```css
/* Mobile first */
@media (min-width: 768px) { /* Tablet */ }
@media (min-width: 1024px) { /* Desktop */ }
@media (min-width: 1280px) { /* Large desktop */ }
```

---

## 8. Accessibility

### 8.1 Keyboard Navigation
- Tab through all interactive elements
- Enter/Space to activate cards and buttons
- Arrow keys for tab navigation
- Focus rings visible (2px outline, offset 2px)

### 8.2 Screen Readers
- Proper heading hierarchy (h1 → h2 → h3)
- ARIA labels for icon buttons
- Live region for Finder results
- Math: KaTeX provides accessibility

### 8.3 Reduced Motion
```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

### 8.4 Color Contrast
- All text meets WCAG AA (4.5:1 minimum)
- Type colors have sufficient contrast
- Interactive elements have visible focus states

---

## 9. File Structure

```
frontend/src/components/IBP/
├── IBPBriefingPage.tsx        # Main container
├── IBPTabNavigation.tsx       # Binder tabs
├── IBPHero.tsx                # Hero section
├── IBPOverviewTab.tsx         # Overview tab content
├── IBPTypeTab.tsx             # Type 1/2/3 tabs
├── IBPFinderTab.tsx           # Finder/decision tree
├── components/
│   ├── TypeCard.tsx           # Individual type card
│   ├── FormulaBox.tsx         # LaTeX formula display
│   ├── Timeline.tsx           # Worked example steps
│   ├── Checklist.tsx          # Interactive checkboxes
│   ├── Stamp.tsx              # Stamp graphics
│   └── DecisionNode.tsx       # Finder tree nodes
├── hooks/
│   └── useChecklist.ts        # Checklist state management
└── styles/
    └── ibp-animations.css     # All animations
```

---

## 10. Implementation Checklist

### Phase 1: Foundation
- [ ] Create design tokens (CSS variables)
- [ ] Set up file structure
- [ ] Generate required images
- [ ] Create SVG icons

### Phase 2: Layout
- [ ] Implement IBPBriefingPage container
- [ ] Implement TabNavigation (binder tabs)
- [ ] Implement Hero section
- [ ] Add graph paper background

### Phase 3: Content Tabs
- [ ] Implement OverviewTab
- [ ] Implement TypeTab (works for all 3 types)
- [ ] Implement FinderTab

### Phase 4: Polish
- [ ] Add all animations
- [ ] Implement hover effects
- [ ] Add checkbox interactions
- [ ] Test responsive behavior

### Phase 5: Testing
- [ ] Test all tab transitions
- [ ] Test Finder logic
- [ ] Test responsive breakpoints
- [ ] Verify LaTeX rendering
- [ ] Accessibility audit

---

## 11. Success Criteria

The redesign is successful when:

1. **Visual Impact**: A user immediately recognizes this as different from generic web apps
2. **Information Hierarchy**: The 3 types are clearly distinguishable
3. **Usability**: A student can find the pattern they need in <10 seconds
4. **Memorability**: The design is distinctive enough to be remembered
5. **Performance**: Animations are smooth (60fps), page loads quickly
6. **Accessibility**: Works with keyboard, screen readers, reduced motion

---

## Appendix: Current vs. New Comparison

| Element | Current | New |
|---------|---------|-----|
| Hero height | ~500px (too tall) | ~280px (compact) |
| Type icons | ASCII (↓↓↓) | Custom SVG icons |
| Card style | Generic border | Index card with shadow |
| Efficiency trick | Yellow background | Left border accent |
| Tab navigation | Plain text | Binder tabs |
| Background | Solid cream | Graph paper texture |
| Checkboxes | Native browser | Custom styled |
| Typography | ALL CAPS labels | Sentence case, proper hierarchy |

---

**End of Design Document**

---

## 12. Reusability Architecture (For All Topics)

To make this design work for ALL topics (not just IBP), we need a generic TopicBriefing system:

### 12.1 Data Structure

```typescript
// Generic topic configuration
interface TopicBriefingConfig {
  topic_id: string;
  meta: {
    display_name: string;
    course_context: string;
    professor_methodology: string;
    core_formula?: string;      // Optional - not all topics have one
    description: string;
  };
  // For "N-Types" topics like IBP
  patterns?: TypePattern[];
  // For standard topics
  sections?: TopicSection[];
  study_strategy: string[];
  confidence_checklist: string[];
}

// Union type for different briefing styles
interface TypePattern {
  id: string;
  name: string;
  recognition_signal: string;
  canonical_forms?: string[];
  logic: string;
  efficiency_trick?: EfficiencyTrick;
  pitfalls: Pitfall[];
  worked_example?: WorkedExample;
  // Visual customization
  accent_color: string;
  icon_name: string;
}
```

### 12.2 Component Reusability

**Generic Components (work for any topic):**
- `TopicBriefingPage` - Container with binder chrome
- `BriefingHero` - Hero with optional formula
- `BriefingTabNavigation` - Tabs (dynamic based on content)
- `StudyStrategy` - Numbered checklist
- `ConfidenceChecklist` - Interactive checkboxes
- `FormulaBox` - LaTeX formula display

**Pattern-Specific Components (for N-Types topics):**
- `TypeOverviewTab` - Grid of type cards
- `TypeDetailTab` - Full type breakdown
- `TypeFinderTab` - Decision tree
- `TypeCard` - Individual type preview

**Section-Based Components (for standard topics):**
- `SectionOverviewTab` - Chapter/section grid
- `SectionDetailTab` - Section breakdown
- `TechniqueCard` - Individual technique

### 12.3 Topic Type Detection

```typescript
// Automatically detect briefing type from data
type BriefingType = 'n-types' | 'standard' | 'technique-collection';

function detectBriefingType(config: TopicBriefingConfig): BriefingType {
  if (config.patterns && config.patterns.length >= 2) {
    return 'n-types';  // IBP, Trig Integrals, etc.
  }
  if (config.sections) {
    return 'standard';  // Most other topics
  }
  return 'technique-collection';
}
```

### 12.4 File Structure for Reusability

```
frontend/src/components/TopicBriefing/
├── core/                          # Generic components
│   ├── TopicBriefingPage.tsx
│   ├── BriefingHero.tsx
│   ├── BriefingTabs.tsx
│   ├── StudyStrategy.tsx
│   ├── ConfidenceChecklist.tsx
│   └── FormulaBox.tsx
├── patterns/                      # N-Types pattern
│   ├── TypeOverviewTab.tsx
│   ├── TypeDetailTab.tsx
│   ├── TypeFinderTab.tsx
│   ├── TypeCard.tsx
│   └── DecisionTree.tsx
├── sections/                      # Standard sections
│   ├── SectionOverviewTab.tsx
│   ├── SectionDetailTab.tsx
│   └── TechniqueCard.tsx
├── shared/                        # Shared UI
│   ├── Stamp.tsx
│   ├── Timeline.tsx
│   ├── ChecklistItem.tsx
│   └── IndexCard.tsx
├── hooks/
│   ├── useBriefingType.ts
│   ├── useChecklist.ts
│   └── useDecisionTree.ts
└── styles/
    ├── briefing-base.css          # Base styles
    ├── briefing-animations.css    # All animations
    └── briefing-responsive.css    # Responsive
```

### 12.5 Usage for Different Topics

**IBP (N-Types):**
```tsx
<TopicBriefingPage
  config={ibpConfig}
  type="n-types"
  tabs={['overview', 'type-1', 'type-2', 'type-3', 'finder']}
/>
```

**Trig Integrals (N-Types):**
```tsx
<TopicBriefingPage
  config={trigConfig}
  type="n-types"
  tabs={['overview', 'type-1', 'type-2', 'type-3', 'finder']}
/>
```

**Improper Integrals (Standard):**
```tsx
<TopicBriefingPage
  config={improperConfig}
  type="standard"
  tabs={['overview', 'techniques', 'examples', 'practice']}
/>
```

---

## 13. Premium Micro-Animations (Physical/Tactile Style)

These animations make the $20/month price feel justified:

### 13.1 Card Interactions

**Card Pick-Up (Hover):**
```css
.index-card {
  transition:
    transform 250ms cubic-bezier(0.34, 1.56, 0.64, 1),
    box-shadow 250ms ease-out;
  transform-origin: center center;
}

.index-card:hover {
  transform:
    translateY(-6px)
    translateZ(20px)
    rotateX(2deg)
    rotateY(0deg)
    rotateZ(0deg);
  box-shadow:
    0 4px 6px -1px rgba(0,0,0,0.1),
    0 10px 15px -3px rgba(0,0,0,0.1),
    0 20px 25px -5px rgba(0,0,0,0.1);
}
```
*Feels like lifting a real card off the table*

**Card Press (Active):**
```css
.index-card:active {
  transform: translateY(-2px) scale(0.995);
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  transition-duration: 100ms;
}
```

### 13.2 Stamp Effects

**Stamp Animation (on buttons):**
```css
@keyframes stamp {
  0% {
    transform: scale(1.2) rotate(-5deg);
    opacity: 0;
  }
  50% {
    transform: scale(0.95) rotate(-2deg);
    opacity: 1;
  }
  70% {
    transform: scale(1.02) rotate(-1deg);
  }
  100% {
    transform: scale(1) rotate(-1deg);
    opacity: 1;
  }
}

.stamp-button {
  animation: stamp 400ms cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}
```
*Like a rubber stamp hitting paper*

**Ink Bleed Effect (on hover):**
```css
.stamp-button::after {
  content: '';
  position: absolute;
  inset: -2px;
  border: 2px solid currentColor;
  opacity: 0;
  filter: blur(2px);
  transition: opacity 200ms ease;
}

.stamp-button:hover::after {
  opacity: 0.3;
}
```

### 13.3 Paper Texture Shimmer

**Subtle Graph Paper Movement:**
```css
@keyframes paperShimmer {
  0%, 100% { opacity: 0.04; }
  50% { opacity: 0.06; }
}

.graph-paper-bg {
  animation: paperShimmer 8s ease-in-out infinite;
}
```
*Like light moving across paper*

### 13.4 Tab Switching

**Binder Tab Slide:**
```css
@keyframes tabSlide {
  from {
    transform: translateY(4px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.tab-indicator {
  transition:
    left 300ms cubic-bezier(0.4, 0, 0.2, 1),
    width 300ms cubic-bezier(0.4, 0, 0.2, 1);
}

.tab-content {
  animation: tabSlide 250ms cubic-bezier(0.4, 0, 0.2, 1);
}
```

### 13.5 Checkbox (Inspection Mark)

**Hand-Drawn Check Animation:**
```css
@keyframes checkDraw {
  0% { stroke-dashoffset: 24; }
  100% { stroke-dashoffset: 0; }
}

@keyframes checkBounce {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

.checkmark {
  stroke-dasharray: 24;
  stroke-dashoffset: 24;
  animation:
    checkDraw 300ms ease-out forwards,
    checkBounce 200ms ease-out 250ms;
}
```
*Like someone checking off with a pen*

### 13.6 LaTeX Formula Reveal

**Formula "Types" In:**
```css
@keyframes formulaReveal {
  from {
    opacity: 0;
    transform: translateY(10px);
    filter: blur(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
    filter: blur(0);
  }
}

.formula-box {
  animation: formulaReveal 400ms ease-out forwards;
  animation-delay: calc(var(--index) * 100ms);
}
```

### 13.7 Finder Decision Tree

**Node Connection Draw:**
```css
@keyframes lineDraw {
  from { stroke-dashoffset: 100; }
  to { stroke-dashoffset: 0; }
}

.connection-line {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  animation: lineDraw 500ms ease-out forwards;
}

.node-appear {
  animation:
    scaleIn 300ms cubic-bezier(0.34, 1.56, 0.64, 1) forwards,
    fadeIn 200ms ease-out forwards;
}
```

### 13.8 Page Load Orchestration

**Staggered Entrance:**
```javascript
const loadSequence = [
  { element: '.binder-rings', delay: 0, animation: 'slideDown' },
  { element: '.tabs', delay: 100, animation: 'fadeIn' },
  { element: '.hero-title', delay: 200, animation: 'fadeSlideUp' },
  { element: '.hero-formula', delay: 300, animation: 'fadeSlideUp' },
  { element: '.type-card-1', delay: 400, animation: 'cardEnter' },
  { element: '.type-card-2', delay: 500, animation: 'cardEnter' },
  { element: '.type-card-3', delay: 600, animation: 'cardEnter' },
];
```

### 13.9 Scroll-Triggered Animations

**Content Reveals on Scroll:**
```css
@keyframes scrollReveal {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.section-content {
  animation: scrollReveal 600ms ease-out forwards;
  animation-timeline: view();
  animation-range: entry 10% cover 30%;
}
```

### 13.10 Error/Warning Shake

**Pitfall Warning Shake:**
```css
@keyframes warningShake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-4px) rotate(-1deg); }
  40% { transform: translateX(4px) rotate(1deg); }
  60% { transform: translateX(-2px) rotate(-0.5deg); }
  80% { transform: translateX(2px) rotate(0.5deg); }
}

.pitfall-card:hover {
  animation: warningShake 400ms ease-in-out;
}
```
*Like a teacher shaking their head "no"*

---

## 14. Animation Performance Guidelines

### 14.1 GPU-Accelerated Properties Only
```css
/* GOOD - GPU accelerated */
transform: translateX(), translateY(), scale(), rotate();
opacity: 0-1;
filter: blur(); /* Use sparingly */

/* AVOID - Causes layout thrashing */
width, height, top, left, margin, padding;
```

### 14.2 will-change Strategy
```css
/* Add before animation */
.animating {
  will-change: transform, opacity;
}

/* Remove after animation completes */
.animation-complete {
  will-change: auto;
}
```

### 14.3 Reduced Motion Support
```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

### 14.4 Animation Timing Reference

| Animation | Duration | Easing | Delay |
|-----------|----------|--------|-------|
| Card hover | 250ms | cubic-bezier(0.34, 1.56, 0.64, 1) | 0 |
| Tab switch | 300ms | cubic-bezier(0.4, 0, 0.2, 1) | 0 |
| Stamp press | 400ms | cubic-bezier(0.34, 1.56, 0.64, 1) | 0 |
| Check draw | 300ms | ease-out | 0 |
| Page load stagger | 400ms | ease-out | 100ms per item |
| Content reveal | 600ms | ease-out | 0 |
| Warning shake | 400ms | ease-in-out | 0 |

---

## 15. Quality Checklist

Before shipping, verify:

- [ ] All animations run at 60fps
- [ ] Reduced motion preference respected
- [ ] Touch devices have appropriate hover alternatives
- [ ] No animation jank on scroll
- [ ] Tab switching feels instant (<300ms)
- [ ] Card hovers feel responsive
- [ ] Checkboxes feel satisfying to click
- [ ] Finder tree flows smoothly
- [ ] Works on 120Hz displays (no skipped frames)
- [ ] Battery-friendly (no constant animations)

---

**Design Document Complete - Ready for Implementation**