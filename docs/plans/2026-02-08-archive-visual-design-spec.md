---
title: "archive visual design spec"
description: "Implementation plan for archive visual design spec"
category: plan
status: current
created: 2026-02-08
updated: 2026-02-08
version: "1.0"
---

# Archive Page Visual Design Specification

**Date:** 2026-02-08
**Project:** Arkived Exam Archive Redesign
**Aesthetic:** Engineering Library + Technical Drawing + Premium Craft

---

## Design Concept: "The Engineer's Study Desk"

Imagine walking into a master engineer's private study. Heavy oak desk. Brass desk lamp. Technical drawings spread across worn leather. Blueprints rolled in leather straps. Index cards pinned to corkboard. Each tool has its place. Everything is precise, intentional, crafted to last generations.

This is the aesthetic we're creating: **premium utility, timeless craft, technical precision.**

---

## Color Palette

### Primary Colors
| Token | Hex | Usage |
|-------|-----|-------|
| `paper-cream` | #F5F1E8 | Main backgrounds, cards |
| `paper-aged` | #EDE8DC | Secondary backgrounds, hover states |
| `blueprint-navy` | #1E3A5F | Primary actions, headers, technical labels |
| `ink-black` | #1A1A1A | Primary text |
| `pencil-gray` | #6B7280 | Secondary text, borders |

### Accent Colors (Mode-Specific)
| Mode | Primary Accent | Usage |
|------|---------------|-------|
| **Technique Mastery** | `blueprint-navy` #1E3A5F | Learning, growth, knowledge |
| **Exam Simulation** | `stamp-red` #B85450 | Serious assessment, urgency |
| **Question Library** | `ink-black` #1A1A1A | Neutral browsing, discovery |

### Supporting Colors
| Token | Hex | Usage |
|-------|-----|-------|
| `stamp-red` | #B85450 | Errors, warnings, exam mode accent |
| `highlighter-yellow` | #FCD34D | Highlights, selected states |
| `success-green` | #10B981 | Completed states, checkmarks |
| `difficulty-easy` | #22C55E | Easy questions |
| `difficulty-medium` | #EAB308 | Medium questions |
| `difficulty-hard` | #DC2626 | Hard questions |

---

## Typography

### Font Stack
```css
/* Display/Headers */
font-family: 'Playfair Display', Georgia, serif;

/* Body Text */
font-family: 'Source Sans Pro', system-ui, sans-serif;

/* Labels/Technical */
font-family: 'JetBrains Mono', 'Fira Code', monospace;
```

### Type Scale
| Element | Font | Size | Weight | Letter Spacing |
|---------|------|------|--------|----------------|
| Page Title | Playfair Display | 48px | 700 | -0.02em |
| Mode Title | Playfair Display | 32px | 600 | -0.01em |
| Card Title | Playfair Display | 20px | 600 | 0 |
| Section Label | JetBrains Mono | 12px | 500 | 0.1em |
| Body Text | Source Sans Pro | 16px | 400 | 0 |
| Button Text | JetBrains Mono | 14px | 500 | 0.05em |
| Caption | Source Sans Pro | 14px | 400 | 0 |

### Typography Patterns
- **Section labels:** ALL CAPS, JetBrains Mono, letter-spacing 0.1em
- **Card titles:** Title case, Playfair Display, slightly tight tracking
- **Technical data:** JetBrains Mono (credits, question counts, durations)

---

## Spatial Composition

### Layout Grid
- **Container:** max-width 1200px, centered
- **Gutter:** 24px
- **Section spacing:** 48px between major sections
- **Card spacing:** 16px gap

### Mode Selector Layout
```
┌─────────────────────────────────────────────────────────┐
│  [Icon] EXAM ARCHIVE                                    │
│  "Master techniques, simulate exams, browse library"   │
├─────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │
│  │  Technique  │  │    Exam     │  │   Library   │     │
│  │   Mastery   │  │ Simulation  │  │             │     │
│  └─────────────┘  └─────────────┘  └─────────────┘     │
├─────────────────────────────────────────────────────────┤
│  [ACTIVE MODE CONTENT]                                  │
└─────────────────────────────────────────────────────────┘
```

### Mode Selector Design
- Three equal-width buttons
- Active mode: filled background with accent color, white text
- Inactive modes: transparent, border only, dark text
- Transition: 300ms ease-out for background and color

---

## Component Specifications

### 1. Mode Selector Button

**Default State:**
```
Border: 2px solid pencil-gray/30
Background: transparent
Text: ink-black
Padding: 16px 24px
Border-radius: 4px
```

**Active State:**
```
Border: 2px solid [mode-accent]
Background: [mode-accent]
Text: paper-cream
Box-shadow: 0 4px 12px [mode-accent]/20
```

**Hover (Inactive):**
```
Border-color: blueprint-navy/50
Background: blueprint-navy/5
Transform: translateY(-2px)
```

### 2. Technique Mastery Cards

**Card Structure:**
```
┌─────────────────────────────┐
│  ┌─────┐                    │
│  │Icon │  Technique Name    │
│  └─────┘  ──────────────     │
│           12 questions       │
│           ████████░░ 80%     │
│                              │
│  [Start Mastery Session]     │
└─────────────────────────────┘
```

**Visual Style:**
- Background: paper-cream
- Border: 1px solid pencil-gray/20
- Border-left: 4px solid blueprint-navy (accent)
- Border-radius: 4px
- Box-shadow: subtle layered shadow
- Rotation: random -0.5deg to 0.5deg for organic feel

**Hover State:**
- Transform: translateY(-6px) rotate(0deg)
- Box-shadow: expanded with multiple layers
- Border-color: blueprint-navy/40

**Progress Bar:**
- Height: 4px
- Background: pencil-gray/20
- Fill: blueprint-navy
- Border-radius: 2px

### 3. Exam Simulation Cards

**Card Structure:**
```
┌─────────────────────────────┐
│  ┌─────┐              3 CR  │
│  │ ⚡  │  Quick Review      │
│  └─────┘  ──────────────     │
│                              │
│  5 questions    45 minutes   │
│                              │
│  Difficulty:                 │
│  ████░░░░░░ Easy             │
│  ████░░░░░░ Medium           │
│  ██░░░░░░░░ Hard             │
│                              │
│  [   Start   ] [Customize]   │
└─────────────────────────────┘
```

**Visual Style:**
- Background: paper-cream
- Border: 2px solid stamp-red/30 (exam mode accent)
- Corner marks: small technical drawing corners
- Box-shadow: layered depth effect

**Difficulty Visualization:**
- Horizontal bars instead of percentages
- Easy: green (#22C55E)
- Medium: yellow (#EAB308)
- Hard: red (#DC2626)

### 4. Question Library Cards

**Card Structure:**
```
┌──────────────────────────────────────────┐
│  Integration by Parts    [Easy] [2024]   │
│  ─────────────────────────────────────   │
│                                          │
│  ∫ x² sin(3x) dx                         │
│                                          │
│  [IBP] [Tabular]              [View →]   │
└──────────────────────────────────────────┘
```

**Visual Style:**
- Background: paper-aged
- Border: 1px solid pencil-gray/20
- Border-radius: 2px (technical drawing style)
- LaTeX preview: rendered math, truncated

**Hover State:**
- Background: paper-cream
- Border-color: blueprint-navy/30
- Cursor: pointer
- Transform: translateX(4px)

### 5. Filter Pills

**Default State:**
```
Background: transparent
Border: 1px solid pencil-gray/30
Text: pencil-gray
Padding: 8px 16px
Border-radius: 9999px (full round)
```

**Active State:**
```
Background: blueprint-navy
Border: 1px solid blueprint-navy
Text: paper-cream
Box-shadow: 0 2px 8px blueprint-navy/20
```

**Hover (Default):**
```
Border-color: blueprint-navy/50
Background: blueprint-navy/5
```

### 6. Weight Profile Selector

**Visual Design:**
```
┌─────────────────────────────────────────┐
│  WEIGHT DISTRIBUTION                    │
│                                         │
│  ○ Recent Exams Focus                   │
│    ━━━━━━━━━━━━━━━━━━━━━━━━             │
│    Recency ████████████░░ 50%           │
│    Coverage ██████░░░░░░░ 30%           │
│    Difficulty ████░░░░░░░ 20%           │
│                                         │
│  ○ Balanced Coverage        [selected]  │
│  ○ Challenge Mode                       │
│                                         │
│  [Fine-tune manually →]                 │
└─────────────────────────────────────────┘
```

**Bar Visualization:**
- Stacked horizontal bars showing weight distribution
- Each factor has distinct color
- Animated transitions when switching profiles

---

## Animations & Micro-interactions

### Page Load Sequence
1. **Header:** Fade in + slide down (300ms, ease-out)
2. **Mode selector:** Staggered fade in (100ms delay each)
3. **Content area:** Fade in + slide up (400ms, ease-out)

### Card Hover Effects
```css
.card {
  transition: transform 250ms cubic-bezier(0.25, 0.46, 0.45, 0.94),
              box-shadow 250ms cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.card:hover {
  transform: translateY(-6px) rotate(0deg);
  box-shadow:
    1px 1px 0 rgba(0,0,0,0.1),
    2px 2px 0 rgba(0,0,0,0.08),
    4px 4px 0 rgba(0,0,0,0.06),
    8px 12px 24px rgba(0,0,0,0.15);
}
```

### Mode Switch Transition
```css
.mode-content {
  animation: modeEnter 300ms cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

@keyframes modeEnter {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

### Filter Pill Selection
```css
.pill {
  transition: all 200ms ease-out;
}

.pill.active {
  animation: pillPop 300ms ease-out;
}

@keyframes pillPop {
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
}
```

### Progress Bar Fill
```css
.progress-fill {
  transition: width 600ms cubic-bezier(0.25, 0.46, 0.45, 0.94);
}
```

---

## Background & Texture

### Base Background
```css
background-color: #F5F1E8;
```

### Subtle Grid Pattern (Technical Drawing)
```css
background-image:
  linear-gradient(rgba(30, 58, 95, 0.03) 1px, transparent 1px),
  linear-gradient(90deg, rgba(30, 58, 95, 0.03) 1px, transparent 1px);
background-size: 40px 40px;
```

### Corner Registration Marks
```css
/* Top-left corner */
.corner-tl::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 12px;
  height: 12px;
  border-top: 2px solid rgba(30, 58, 95, 0.2);
  border-left: 2px solid rgba(30, 58, 95, 0.2);
}
```

---

## Responsive Design

### Breakpoints
- **Desktop:** > 1024px (full 3-column layouts)
- **Tablet:** 768px - 1024px (2-column layouts)
- **Mobile:** < 768px (single column, stacked)

### Mobile Adaptations
- Mode selector: horizontal scroll or stacked
- Technique grid: 2 columns → 1 column
- Exam cards: stacked vertically
- Question library: full-width cards
- Filter pills: horizontal scroll container

### Touch Interactions
- Cards: tap to select (no hover state)
- Swipe between modes
- Pull-to-refresh for question library

---

## Premium Details

### What Makes It "Infinite Value"

1. **Every pixel intentional** - No filler, no generic components
2. **Tactile feedback** - Cards feel physical, weighty
3. **Progressive disclosure** - Simple by default, powerful when needed
4. **Consistent language** - Engineering metaphors throughout
5. **Motion with purpose** - Animations guide attention, not distract
6. **Typography hierarchy** - Clear information scent
7. **Color meaning** - Mode colors create mental models

### Engineering Metaphors
- **Technique Mastery** = Tool selection in a workshop
- **Exam Simulation** = Technical drawing review
- **Question Library** = Blueprint archive
- **Mode selector** = Control panel
- **Progress bars** = Completion gauges

---

## Implementation Notes

### Tailwind Classes to Add
```javascript
// tailwind.config.ts
extend: {
  fontFamily: {
    'display': ['Playfair Display', 'Georgia', 'serif'],
    'sans': ['Source Sans Pro', 'system-ui', 'sans-serif'],
    'mono': ['JetBrains Mono', 'Fira Code', 'monospace'],
  },
  colors: {
    'paper-cream': '#F5F1E8',
    'paper-aged': '#EDE8DC',
    'blueprint-navy': '#1E3A5F',
    'ink-black': '#1A1A1A',
    'pencil-gray': '#6B7280',
    'stamp-red': '#B85450',
  },
  animation: {
    'card-enter': 'cardEnter 400ms cubic-bezier(0.25, 0.46, 0.45, 0.94)',
    'mode-enter': 'modeEnter 300ms cubic-bezier(0.25, 0.46, 0.45, 0.94)',
    'pill-pop': 'pillPop 300ms ease-out',
  },
  keyframes: {
    cardEnter: {
      '0%': { opacity: '0', transform: 'translateY(20px)' },
      '100%': { opacity: '1', transform: 'translateY(0)' },
    },
    modeEnter: {
      '0%': { opacity: '0', transform: 'translateY(12px)' },
      '100%': { opacity: '1', transform: 'translateY(0)' },
    },
    pillPop: {
      '0%, 100%': { transform: 'scale(1)' },
      '50%': { transform: 'scale(1.05)' },
    },
  },
}
```

### CSS Custom Properties
```css
:root {
  --card-rotation: -0.5deg;
  --hover-lift: -6px;
  --shadow-layer-1: 1px 1px 0 rgba(0,0,0,0.1);
  --shadow-layer-2: 2px 2px 0 rgba(0,0,0,0.08);
  --shadow-layer-3: 4px 4px 0 rgba(0,0,0,0.06);
  --shadow-depth: 8px 12px 24px rgba(0,0,0,0.15);
}
```
