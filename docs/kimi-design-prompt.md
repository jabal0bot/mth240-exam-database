# Kimi Design Prompt: Arkived Exam Prep Platform

## Project Overview

**Arkived** is an exam preparation platform for university students, specifically targeting Calculus 2 (MTH240). The platform analyzes past exams (2015-2025) to identify patterns, question types, and techniques to help students prepare more effectively.

### Core Value Proposition
"Your professor recycles the same problem structures. We collected them—all the integration by parts setups, the ratio tests, the volume problems. See what's actually coming before you sit down."

### Target Audience
- University students aged 19-24
- Studying for calculus exams under time pressure
- Want efficient, pattern-based study strategies
- Appreciate clean, serious design (not gamified or childish)

---

## Design System: Engineering Library Aesthetic

The platform uses a distinctive **Engineering Library** aesthetic that evokes:
- Technical documentation and blueprints
- University archive collections
- Engineering notebook annotations
- Physical index cards and filing systems

### Color Palette

| Token | Hex | Usage |
|-------|-----|-------|
| `--paper-cream` | #F5F1E8 | Main background (aged paper) |
| `--paper-aged` | #EDE8DC | Card backgrounds |
| `--ink-black` | #1A1A2E | Primary text, headlines |
| `--pencil-gray` | #3D3D3D | Secondary text, borders |
| `--blueprint-navy` | #1E3A5F | Accent, links, technical labels |
| `--stamp-red` | #C53030 | Type 1 accent, alerts |
| `--highlighter-yellow` | #F4D03F | Highlights, Type 3 accent |

### Typography

- **Headlines**: Source Serif 4 (engineering textbook feel)
- **Body**: Inter (clean, readable)
- **Data/Numbers**: JetBrains Mono (technical, code-like)
- **Labels**: IBM Plex Sans Condensed (uppercase, tracking)

### Key Visual Motifs

1. **Index Cards**: Rounded corners, subtle shadows, paper texture
2. **Graph Paper**: Faint grid pattern overlay (5% opacity)
3. **Stamps**: Red/blue technical stamps with rotation
4. **Ruler Dividers**: Dotted line separators
5. **Document Numbers**: Each page has a document ID

---

## User Flow & Page Structure

### 1. Landing Page (`/`)
- Hero with value proposition
- Stats display (36 questions, 7 exams analyzed)
- How it works steps
- Testimonials
- CTA to sign up

### 2. Dashboard (`/dashboard`)
- Credit display (5 free credits/month)
- Course cards showing progress
- Quick actions (upgrade, view progress)

### 3. Course Layout (`/course/:slug`)
**Sidebar Navigation:**
- Back to Dashboard
- Course title with "CALC II" stamp
- Navigation: Course Home, Analysis, Practice, Archive
- Credits display
- Profile/Sign out

**Main Content Area:**
- Dynamic based on route
- Document-style header with metadata

### 4. Topic Analysis Detail (`/course/:slug/analysis/:topicId`)
**THE FOCUS OF THIS REDESIGN**

This is the premium feature - a comprehensive briefing on a specific exam topic.

**Current Structure:**
```
Hero Section
├── Back button
├── Title (e.g., "Integration by Parts (The 3 Types)")
├── Description
├── Core Formula card (LaTeX rendered)
└── Context metadata (Professor's Methodology, Course Context)

Tab Navigation (sticky)
├── Overview
├── Type 1
├── Type 2
├── Type 3
└── Finder

Tab Content (changes based on active tab)
```

### 5. IBP Topic Analysis Content Structure

**Overview Tab:**
- Study Strategy (numbered checklist)
- 3 Type Cards (grid layout)
  - Type 1: Power Reduction (Polynomial × Exp/Trig)
  - Type 2: Algebraic Creation (Log/InvTrig)
  - Type 3: Cyclic (Exp × Sin/Cos)
- Quick Reference: Recognition Signals
- Confidence Checklist (interactive checkboxes)

**Type Tabs (1, 2, 3):**
- Type header with icon and color coding
- Recognition Signal card
- Canonical Forms (LaTeX math formulas)
- The Logic (explanation text)
- Efficiency Trick (highlighted section)
- Common Pitfalls (warning section)
- Worked Example (collapsible, step-by-step with timeline)

**Finder Tab:**
- Interactive decision tree
- 3 questions to identify problem type
- Progress indicator
- Result card with link to type

---

## Current Design Issues to Solve

### 1. Visual Hierarchy Problems
- Hero is too tall, pushes content below fold
- Core formula dominates but is reference material
- Tab navigation gets lost
- Everything uses ALL CAPS condensed labels (shouting effect)

### 2. Inconsistent Color Coding
- Type 3 yellow looks dirty on cream background
- Red used for both Type 1 accent AND errors
- No color distinction in tab navigation

### 3. Typography Issues
- `tracking-widest` on all labels is hard to read
- Mathematical formulas lack visual weight
- Redundant labels ("TYPE 1" appears 3+ times)

### 4. Component Design Flaws
- ASCII icons (↓↓↓ ⟷⟷⟷ ↺↺) look amateur
- Native browser checkboxes break aesthetic
- Cards lack the "index card" personality
- Finder YES/NO buttons are generic and oversized

### 5. Missing Atmosphere
- Graph paper texture too faint
- No document metadata (page numbers, document IDs)
- No "engineering archive" authenticity
- Sidebar feels disconnected from main content

---

## Design Goals for Redesign

### Must Have
1. **Clear Information Hierarchy**: Hero should be compact, content scannable
2. **Distinctive Type Cards**: Each of the 3 types should have unique visual identity
3. **Better Tab Navigation**: More prominent, clear active states
4. **Authentic Engineering Feel**: Document numbers, stamps, paper textures
5. **Readable Typography**: Reduce uppercase usage, better contrast

### Nice to Have
1. **Split-Screen Layout**: Left nav as "file tabs", right as content
2. **Micro-Interactions**: Card hover states, tab transitions
3. **Decision Tree Visualization**: For the Finder tab
4. **Scroll-Triggered Animations**: Content reveals as user scrolls
5. **Custom Checkboxes**: Styled as "inspection marks"

---

## Reference Files for Context

Include these files to understand the current implementation:

### Data Structure
```
frontend/src/data/ibpTypes.ts          # Type definitions and metadata
frontend/src/data/techniqueMetadata.ts # Topic metadata
topic analysis data/ibp.json           # Actual content data
```

### Components to Redesign
```
frontend/src/components/IBP/IBPBriefingPage.tsx      # Main container
frontend/src/components/IBP/IBPHero.tsx              # Hero section
frontend/src/components/IBP/IBPTabNavigation.tsx     # Tab navigation
frontend/src/components/IBP/IBPOverviewTab.tsx       # Overview tab content
frontend/src/components/IBP/IBPTypeTab.tsx           # Type 1/2/3 tabs
frontend/src/components/IBP/IBPFinderTab.tsx         # Finder/decision tree
```

### Design System Reference
```
frontend/src/index.css                # All CSS variables and components
frontend/src/App.tsx                  # Route structure
frontend/src/components/LatexRenderer.tsx  # Math rendering component
```

### For Visual Reference
```
frontend/src/components/ErrorApology.tsx    # Existing component with good styling
frontend/src/pages/course/CourseAnalysis.tsx # Course analysis page (different pattern)
```

---

## Specific Component Requirements

### 1. Hero Section Redesign
**Current Problems:** Too tall, formula dominates, redundant info

**Requirements:**
- Height: Max 40vh
- Title + subtitle only (remove description paragraph)
- Move "Core Formula" to Overview tab
- Context metadata as single horizontal line (not cards)
- Document number badge (e.g., "DOC-IBP-2024-001")

### 2. Tab Navigation Redesign
**Current Problems:** Gets lost, no color coding, subtle hover states

**Requirements:**
- Sticky with subtle shadow when scrolled
- Color-coded tabs matching type colors:
  - Type 1: Red accent
  - Type 2: Navy accent
  - Type 3: Gold/amber accent (not yellow)
- Active tab: Bold, underline, color accent
- Hover: Subtle background shift + lift

### 3. Type Cards (Overview Tab)
**Current Problems:** Generic, ASCII icons, flat

**Requirements:**
- Each card slightly rotated (-1deg, 0.5deg, -0.5deg) for organic feel
- Distinctive icons (not ASCII):
  - Type 1: Downward trend or descending steps
  - Type 2: Swap/arrows icon
  - Type 3: Circular/refresh icon
- Left border accent in type color
- "Index Card No. X" label at top
- Recognition signal as main text (not secondary)

### 4. Type Detail Pages
**Current Problems:** Redundant headers, efficiency trick yellow looks dirty

**Requirements:**
- Single header with type icon + name + shortName
- Remove separate "Recognition Signal" card (merge into header)
- Canonical Forms: Larger LaTeX, centered, with subtle border
- Efficiency Trick: Use left border accent instead of yellow background
  - Type 1: Red left border
  - Type 2: Navy left border
  - Type 3: Gold left border
- Pitfalls: Keep red warning style but cleaner
- Worked Example: Timeline/step visualization with connecting line

### 5. Finder Tab
**Current Problems:** Generic buttons, no visual path

**Requirements:**
- Decision tree visualization (left-to-right or top-down)
- Current question highlighted
- Path taken shown with connecting lines
- Custom buttons styled as "Inspection stamps"
- Result card with document-style border

### 6. Overall Atmosphere
**Add these details:**
- Page corner fold effect on main content area
- Subtle paper grain texture overlay (3-5% opacity)
- Document footer with "PAGE X OF Y" and "DOC-ID"
- Occasional "APPROVED" or "REVIEWED" stamp graphics
- Graph paper grid slightly more visible (8-10% opacity)

---

## Inspiration References

### Visual Style Inspiration
- **Blueprints**: Technical precision, grid patterns, document numbers
- **Mid-century technical manuals**: Clean layouts, serif headers, monospace data
- **Archival collections**: Index cards, stamps, aging paper effects
- **Engineering notebooks**: Margin notes, hand-drawn highlights, ruler lines

### Specific UI Patterns to Reference
- Figma's design system documentation
- Stripe's technical documentation (clean, scannable)
- Notion's database views (card layouts)
- Linear's issue views (clean metadata display)

### Color Palette Alternatives to Consider
If the current palette feels too flat:
- Add subtle gradients to cards (cream to white)
- Use slightly desaturated versions of accent colors
- Consider a darker mode option (sepia-toned dark mode)

---

## Deliverables Needed

1. **High-fidelity mockups** for:
   - Overview tab with 3 type cards
   - Type 1 detail tab
   - Finder tab (decision tree state)

2. **Component specifications**:
   - Card styles (padding, shadows, borders)
   - Tab navigation (active, hover, inactive states)
   - Typography scale (sizes, weights, tracking)
   - Spacing system (margins, gaps)

3. **Animation/motion guidelines**:
   - Tab switching transitions
   - Card hover states
   - Content reveal animations
   - Finder decision tree transitions

4. **Responsive behavior**:
   - Desktop (primary): 1200px+
   - Tablet: 768px-1199px
   - Mobile: <768px (simplified layout)

---

## Technical Constraints

- **Framework**: React 19 + TypeScript + Tailwind CSS v4
- **Math Rendering**: KaTeX (already implemented)
- **Icons**: Lucide React
- **Fonts**: Google Fonts (Source Serif 4, Inter, JetBrains Mono, IBM Plex Sans Condensed)
- **No**: Heavy JavaScript animations (prefer CSS transitions)
- **Yes**: CSS-only hover effects, simple transforms

---

## Success Criteria

The redesign should feel:
1. **Authentic**: Like a real engineering archive, not a generic web app
2. **Scannable**: Students can quickly find the pattern they need
3. **Premium**: Worth paying for (unlike free Khan Academy style)
4. **Focused**: Each element has purpose, no decorative clutter
5. **Memorable**: Distinctive enough that students remember the design

---

## Questions for Designer

1. Should we use a **split-screen layout** (sidebar file tabs + content) or keep the **tab navigation** approach?
2. How can we make the **3 type cards** more distinctive and memorable?
3. What's the best way to visualize the **Finder decision tree**?
4. Should we add **dark mode** with a sepia/aged paper dark theme?
5. How can we better integrate the **LaTeX math** into the design (not just boxes)?

---

## File Attachments for Context

When generating designs, reference these files for content structure and existing patterns:

**Include in your prompt to Kimi:**
- All files listed in "Reference Files for Context" section above
- Any existing design system documentation
- Screenshots of current implementation (if available)

**Content data structure is in:**
- `topic analysis data/ibp.json` (the actual content being displayed)
