# Technique Mastery Subpages - Complete Redesign

## Context

The current TechniqueMastery component is a 1,230-line monolithic file with 6 chaotic tabs that provide poor user value. This redesign creates a focused, interactive 3-phase learning flow with distinct visual identity within the Engineering Library aesthetic.

## Design Philosophy

**Metaphor: The Engineer's Workbench**
- A clean, organized workspace where each technique is a "project" to complete
- Tools are laid out in sequence (recognition tools → understanding tools → practice tools)
- Progress is tangible (stamps, checkmarks, completed cards)
- Celebration feels like earning a certification

## Visual Identity System

### Color Palette (Extended from Engineering Library)

| Token | Hex | Usage |
|-------|-----|-------|
| `paper-cream` | #F5F1E8 | Background |
| `paper-aged` | #EDE8D8 | Cards, elevated surfaces |
| `blueprint-navy` | #1E3A5F | Primary actions, headers |
| `blueprint-light` | #E8EEF4 | Phase 1 (Recognize) accent |
| `amber-ink` | #B7791F | Phase 2 (Understand) accent |
| `forest-green` | #22543D | Phase 3 (Master) accent |
| `stamp-red` | #C53030 | Errors, warnings |
| `highlighter-yellow` | #F6E05E | Insights, highlights |
| `gold-stamp` | #D69E2E | Mastery celebration |

### Typography

```css
/* Headers */
font-serif: 'Playfair Display', Georgia, serif;
font-weight: 600-700;

/* Math/Technical */
font-mono: 'JetBrains Mono', 'Fira Code', monospace;

/* UI/Body */
font-sans: 'Inter', system-ui, sans-serif;

/* Labels/Tags */
font-condensed: 'Inter Condensed', sans-serif;
text-transform: uppercase;
letter-spacing: 0.05em;
```

### Spacing System

- `xs`: 4px
- `sm`: 8px
- `md`: 16px
- `lg`: 24px
- `xl`: 32px
- `2xl`: 48px

### Component Primitives

**Phase Card**
```
bg: paper-aged
border: 1px solid pencil-gray/20
border-radius: 4px (slight rounding)
padding: 24px
shadow: subtle elevation on hover
```

**Stamp Badge**
```
border: 2px solid color
border-radius: 50%
inner: icon or text
animation: press-in on unlock
```

**Progress Stepper**
```
horizontal line connecting 3 dots
dot: 12px circle, filled when complete
current: ring + pulse animation
locked: gray with lock icon
```

---

## Phase 1: RECOGNIZE

### Purpose
Learn to identify when to use this technique through interactive pattern recognition.

### Layout
```
┌─────────────────────────────────────────────┐
│  [Stepper: Recognize ● Understand ○ Master] │
├─────────────────────────────────────────────┤
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │  TECHNIQUE NAME                     │   │
│  │  Recognition Training               │   │
│  └─────────────────────────────────────┘   │
│                                             │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐   │
│  │ Flashcard│ │ Flashcard│ │ Flashcard│   │
│  │  [flip]  │ │  [flip]  │ │  [flip]  │   │
│  └──────────┘ └──────────┘ └──────────┘   │
│                                             │
│  ───── SPOT IT ─────                        │
│  ┌────┐ ┌────┐ ┌────┐                     │
│  │∫x²│ │∫eˣ│ │∫sin│  ← Select matching   │
│  └────┘ └────┘ └────┘                     │
│                                             │
│  [CONTINUE TO QUIZ]                         │
│                                             │
└─────────────────────────────────────────────┘
```

### Components

#### 1. FlashcardCarousel
- 3-5 flashcards showing visual signals
- Tap/click to flip and reveal explanation
- LaTeX front, text explanation back
- Swipeable on mobile

```typescript
interface FlashcardProps {
  front: string; // LaTeX
  back: string;  // Explanation
  isFlipped: boolean;
  onFlip: () => void;
}
```

#### 2. SpotItGrid
- 6-card grid (3x2 or 2x3)
- Each card shows an integral
- User selects which use THIS technique
- Immediate feedback (green check / red X)
- Must get 3/4 correct to proceed

```typescript
interface SpotItGridProps {
  items: {
    id: string;
    latex: string;
    isMatch: boolean;
  }[];
  onComplete: (score: number) => void;
}
```

#### 3. RecognitionQuiz
- 3 multiple-choice questions
- 10-second timer per question
- Immediate feedback
- Score determines unlock

### Interactions

**Flashcard Flip**
- Duration: 300ms
- Easing: ease-in-out
- 3D rotation transform
- Backface visibility hidden

**Spot It Selection**
- Tap to select (highlight in blueprint)
- Second tap to deselect
- "Check Answers" button
- Correct: green pulse + checkmark
- Incorrect: red shake + X

**Progress to Phase 2**
- Requires 2/3 on quiz OR 3/4 on Spot It
- Smooth scroll to phase 2
- Phase 1 card collapses to summary

---

## Phase 2: UNDERSTAND

### Purpose
Master the algorithm through interactive step-by-step learning with embedded errors.

### Layout
```
┌─────────────────────────────────────────────┐
│  [Stepper: ● Recognize ● Understand ○ Master│
├─────────────────────────────────────────────┤
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │  THE ALGORITHM                      │   │
│  │  5 steps to mastery                 │   │
│  └─────────────────────────────────────┘   │
│                                             │
│  Step 1/5                                   │
│  ┌─────────────────────────────────────┐   │
│  │ 1. Identify the pattern             │   │
│  │    Look for u·v' structure          │   │
│  │                                     │   │
│  │    ⚠️ Common Error:                 │   │
│  │    Forgetting to choose dv wisely   │   │
│  │                                     │   │
│  │    ✓ Check: Is dv easily integrable?│   │
│  │                                     │   │
│  │    [Next Step]                      │   │
│  └─────────────────────────────────────┘   │
│                                             │
│  Step 2/5...                                │
│                                             │
│  ───── COMPREHENSION CHECK ─────            │
│  Why do we prioritize certain functions     │
│  when choosing u?                           │
│  ○ They're easier to differentiate          │
│  ● They're harder to integrate ← correct    │
│  ○ They're more common in exams             │   │
│                                             │
│  [CONTINUE TO PRACTICE]                     │
│                                             │
└─────────────────────────────────────────────┘
```

### Components

#### 1. AlgorithmStep
- Large step number (1, 2, 3...)
- Instruction with LaTeX
- Proactive error box (always visible)
- Verification checklist item
- "Next Step" / "Previous Step" navigation

```typescript
interface AlgorithmStepProps {
  stepNumber: number;
  totalSteps: number;
  instruction: string; // LaTeX
  commonError: {
    title: string;
    description: string;
    example?: string; // LaTeX
  };
  verification: string;
  onNext: () => void;
  onPrevious: () => void;
}
```

#### 2. StepProgressIndicator
- Vertical or horizontal step dots
- Completed: filled + checkmark
- Current: ring + pulse
- Upcoming: outline

#### 3. ComprehensionQuiz
- 3-4 MCQs testing "why" not "what"
- Mixed into step flow (not all at end)
- Must answer correctly to proceed

### Interactions

**Step Navigation**
- Smooth fade transition between steps
- Progress bar fills as steps complete
- Can go back to review previous steps

**Error Highlighting**
- Error box has subtle red left border
- Icon: ⚠️ AlertTriangle
- Hover: slight elevation

**Quiz Answer**
- Select option → immediate feedback
- Correct: green highlight, checkmark
- Incorrect: red highlight, brief shake, explanation

---

## Phase 3: MASTER

### Purpose
Apply knowledge to 5 progressive problems with step-by-step solutions.

### Layout
```
┌─────────────────────────────────────────────┐
│  [Stepper: ● Recognize ● Understand ● Master│
├─────────────────────────────────────────────┤
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │  PRACTICE PROBLEMS                  │   │
│  │  Complete 3 to unlock exam-style    │   │
│  └─────────────────────────────────────┘   │
│                                             │
│  Easy    Medium    Hard    [Locked] [Lock] │
│   ✅        ✅       ⏳       🔒       🔒   │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │ Problem 3 of 5: Hard                │   │
│  │                                     │   │
│  │  ∫ x² · e^(3x) dx                   │   │
│  │                                     │   │
│  │ [SHOW SOLUTION] ← must attempt first│   │
│  │                                     │   │
│  │ ───── SOLUTION ─────                │   │
│  │                                     │   │
│  │ Step 1: Choose u = x², dv = e^(3x)dx│   │
│  │         [Next Step →]               │   │
│  │                                     │   │
│  │ Did you solve it correctly?         │   │
│  │ [Got it Wrong] [Got it Right]       │   │
│  └─────────────────────────────────────┘   │
│                                             │
└─────────────────────────────────────────────┘
```

### Components

#### 1. ProblemDifficultyTabs
- 5 tabs: Easy, Medium, Hard, Tricky, Exam-Style
- Lock icon on Tricky and Exam-Style initially
- Unlock after completing 3 previous
- Checkmark on completed problems

```typescript
interface DifficultyTabsProps {
  difficulties: Array<{
    level: 'Easy' | 'Medium' | 'Hard' | 'Tricky' | 'Exam-Style';
    status: 'locked' | 'available' | 'completed';
  }>;
  activeDifficulty: string;
  onSelect: (difficulty: string) => void;
}
```

#### 2. ProblemCard
- Problem statement (LaTeX)
- "Show Solution" button (encourages attempt first)
- Progressive solution disclosure (reuses TopicPatternTab component)
- Self-assessment buttons

#### 3. SelfAssessment
- "Got it Wrong" / "Got it Right" buttons
- Color-coded (red/green)
- Updates progress tracking
- Enables next problem

### Interactions

**Solution Reveal**
- Button click shows first step
- "Next Step" reveals subsequent steps
- Progress indicator shows step X/Y
- Final step shows complete answer

**Self-Assessment**
- Honest self-reporting (no validation)
- Immediate feedback animation
- Updates accuracy percentage
- Unlocks next difficulty if threshold met

**Unlock Animation**
- Lock icon breaks/rotates
- Tab slides into enabled state
- Subtle celebration confetti

---

## Phase 4: CERTIFIED (Celebration)

### Purpose
Celebrate mastery with animated badge and stats summary.

### Layout
```
┌─────────────────────────────────────────────┐
│                                             │
│           ┌─────────────┐                   │
│           │   [STAMP]   │                   │
│           │   MASTERED  │  ← press animation│
│           │   ✓         │                   │
│           └─────────────┘                   │
│                                             │
│      TECHNIQUE NAME                         │
│      Integration by Parts                   │
│                                             │
│      ───── YOUR STATS ─────                 │
│                                             │
│      Recognition    100%  ━━━━━━━━━━        │
│      Algorithm       75%  ━━━━━━━░░░        │
│      Practice        80%  ━━━━━━━━░░        │
│      ─────────────────────────────          │
│      Overall         85%  ━━━━━━━━░         │
│                                             │
│      [View in Dashboard]  [Pattern Workbench│
│                                             │
│      Related Techniques Unlocked:           │
│      [Tabular Integration] [Cyclic Int.]    │
│                                             │
└─────────────────────────────────────────────┘
```

### Components

#### 1. MasteryStamp
- Large circular stamp design
- Gold/red color scheme
- "MASTERED" text + checkmark
- Press animation (scale down, bounce back)
- Optional: sound effect on complete

```typescript
interface MasteryStampProps {
  techniqueName: string;
  isAnimating: boolean;
  onAnimationComplete: () => void;
}
```

#### 2. StatsSummary
- Horizontal bar charts for each phase
- Overall percentage (must be ≥75% for mastery)
- Time spent learning
- Comparison to average (if available)

#### 3. NextStepsPanel
- Link to dashboard
- Link to Pattern Workbench
- Related techniques (if any)
- Share button (screenshot/cert)

### Interactions

**Stamp Animation**
- Duration: 800ms
- Sequence:
  1. Stamp appears from top
  2. Press down (scale 0.9)
  3. Bounce back (scale 1.1 → 1.0)
  4. Ink spreads effect
  5. "MASTERED" text fades in

**Stats Reveal**
- Bars animate from 0 to value
- Staggered 200ms apart
- Numbers count up
- Progress rings spin

---

## Mobile Responsive Behavior

### < 768px (Mobile)
- Vertical layout, full-width cards
- Stepper collapses to dots only (no text)
- Flashcards stack vertically
- Spot It grid: 2x3 instead of 3x2
- Algorithm steps: swipeable carousel
- Problem tabs: horizontal scroll

### 768px - 1024px (Tablet)
- 2-column layouts where appropriate
- Stepper shows abbreviated labels
- Flashcards: 2 visible, 1 peek
- Full experience maintained

### > 1024px (Desktop)
- Optimal 3-column layouts
- Full stepper with labels
- All flashcards visible
- Side-by-side comparisons

---

## API Integration

### Save Mastery Status
```typescript
POST /api/user/technique-mastered
{
  techniqueId: string;
  techniqueName: string;
  masteryStatus: true;
  stats: {
    recognitionScore: number;
    algorithmScore: number;
    practiceAccuracy: number;
    overallScore: number;
    timeSpentMinutes: number;
  };
  completedAt: ISO timestamp;
}
```

### Response
```typescript
{
  success: true;
  badgeUrl?: string; // Generated badge image
  relatedTechniques: string[]; // Unlocked techniques
}
```

---

## Component Architecture

### New Components to Create

```
frontend/src/components/technique-mastery/
├── TechniqueMasteryContainer.tsx    # Main container, phase routing
├── PhaseStepper.tsx                 # Navigation stepper
├──
├── Phase1-Recognize/
│   ├── RecognizePhase.tsx
│   ├── FlashcardCarousel.tsx
│   ├── Flashcard.tsx
│   ├── SpotItGrid.tsx
│   └── RecognitionQuiz.tsx
│
├── Phase2-Understand/
│   ├── UnderstandPhase.tsx
│   ├── AlgorithmStepper.tsx
│   ├── AlgorithmStep.tsx
│   └── ComprehensionQuiz.tsx
│
├── Phase3-Master/
│   ├── MasterPhase.tsx
│   ├── DifficultyTabs.tsx
│   ├── ProblemCard.tsx
│   ├── ProgressiveSolution.tsx     # Reuses TopicPatternTab logic
│   └── SelfAssessment.tsx
│
├── Phase4-Certified/
│   ├── CertifiedPhase.tsx
│   ├── MasteryStamp.tsx
│   ├── StatsSummary.tsx
│   └── NextStepsPanel.tsx
│
└── shared/
    ├── PhaseCard.tsx
    ├── ProgressBar.tsx
    ├── LatexDisplay.tsx
    └── AnimatedCheckmark.tsx
```

### Files to Modify

```
frontend/src/pages/course/TechniqueMastery.tsx
  └─ Refactor to use new component structure

frontend/src/data/techniques/
  └─ Ensure JSON structure supports new flow

worker/src/index.ts
  └─ Add API endpoint for mastery save
```

---

## Animation Specifications

### Easing Functions
```css
--ease-out: cubic-bezier(0.0, 0.0, 0.2, 1);
--ease-in-out: cubic-bezier(0.4, 0.0, 0.2, 1);
--ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
--ease-stamp: cubic-bezier(0.22, 0.61, 0.36, 1);
```

### Duration Standards
- Micro (button feedback): 150ms
- Small (transitions): 300ms
- Medium (card animations): 500ms
- Large (celebrations): 800ms

### Key Animations

**Flashcard Flip**
```css
transform: rotateY(180deg);
transition: transform 300ms ease-in-out;
```

**Spot It Selection**
```css
/* Selected */
box-shadow: 0 0 0 3px var(--blueprint-navy);
transform: scale(1.02);

/* Correct feedback */
animation: pulse-green 400ms ease-out;

/* Incorrect feedback */
animation: shake 400ms ease-in-out;
```

**Stamp Press**
```css
@keyframes stampPress {
  0% { transform: translateY(-100px) scale(1.5); opacity: 0; }
  40% { transform: translateY(0) scale(0.9); opacity: 1; }
  60% { transform: scale(1.05); }
  100% { transform: scale(1); }
}
```

---

## Testing Strategy

### Unit Tests
- Flashcard flip state management
- Spot It scoring logic
- Algorithm step progression
- Mastery calculation (75% threshold)

### Integration Tests
- Full flow: Recognize → Understand → Master
- API integration for mastery save
- LocalStorage progress persistence

### Visual Tests
- Mobile responsive layouts
- Animation smoothness
- LaTeX rendering in all phases

---

## Implementation Phases

| Phase | Components | Est. Time |
|-------|------------|-----------|
| 1 | Shared components (PhaseCard, ProgressBar, etc.) | 4 hrs |
| 2 | Phase 1: Recognize (Flashcards, Spot It, Quiz) | 6 hrs |
| 3 | Phase 2: Understand (Algorithm steps, Quiz) | 6 hrs |
| 4 | Phase 3: Master (Problems, Progressive solutions) | 6 hrs |
| 5 | Phase 4: Certified (Stamp, Stats, API) | 4 hrs |
| 6 | Container, routing, polish | 4 hrs |
| **Total** | | **30 hrs** |

---

## Success Criteria

- [ ] User can complete full flow in under 15 minutes
- [ ] Mobile experience is smooth and intuitive
- [ ] Animations run at 60fps
- [ ] Mastery badge feels rewarding
- [ ] API successfully saves mastery status
- [ ] All existing technique JSONs work with new design
- [ ] LaTeX renders correctly in all phases
- [ ] 75% mastery threshold enforced
