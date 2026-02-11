# Pattern Workbench Implementation Plan

**Date**: 2026-02-10
**Status**: Ready for Implementation
**Aesthetic Direction**: Draftsman's Blueprint Table

---

## Overview

Rebuild the Pattern Workbench from a shell into a fully functional educational tool. Students will learn pattern recognition through an interactive blueprint interface that unfolds as they progress.

---

## Goals

1. **Functional Education**: Every button works, every quiz teaches
2. **Blueprint Metaphor**: Technical drawings that unfold layer by layer
3. **Real Content**: Uses actual exam questions from database (41 questions, 10 patterns)
4. **Engaging UX**: Heat reveals, progressive unlocking, mastery celebration

---

## Technical Architecture

### Component Structure
```
PatternWorkbench/
├── PatternWorkbench.tsx          # Main container
├── components/
│   ├── BlueprintHero.tsx         # Hero with phase navigation
│   ├── BlueprintPhaseTabs.tsx    # 4-phase tab navigation
│   ├── RecognitionPhase.tsx      # Heat reveal + pattern quiz
│   ├── StrategyPhase.tsx         # Unfolding blueprint steps
│   ├── PracticePhase.tsx         # Working MCQ quiz
│   └── MasteryPhase.tsx          # Completion celebration
├── hooks/
│   └── usePatternProgress.ts     # localStorage progress tracking
└── utils/
    ├── questionFilters.ts        # Filter questions by pattern
    └── quizGenerators.ts         # Generate quiz options
```

### Data Flow
1. Load pattern from `patterns.json` by ID
2. Fetch related questions from API (filtered by `related_techniques`)
3. Track progress in localStorage
4. Update phase completion status

---

## Implementation Phases

### Phase 1: Foundation (30 min)
**Files to modify:**
- `PatternWorkbench.tsx` - Strip old code, new structure
- Create `components/BlueprintHero.tsx`
- Create `hooks/usePatternProgress.ts`

**Key features:**
- Blueprint grid background (CSS grid pattern)
- 4-phase tab navigation with progress indicators
- Pattern header with symbol + canonical form

### Phase 2: Recognition Phase (45 min)
**Files to create:**
- `components/RecognitionPhase.tsx`

**Features:**
- "Heat reveal" card: Hidden identification signal, revealed on hover/click
- Pattern matching quiz:
  - Show 4 integral expressions (1 correct, 3 distractors)
  - Distractors from other patterns' canonical forms
  - Immediate feedback with explanation
- "Mark Recognized" button unlocks Strategy phase

**Animation:**
- Heat reveal: opacity 0.3 → 1.0 with warm color overlay
- Quiz selection: scale pulse on correct, shake on wrong

### Phase 3: Strategy Phase (45 min)
**Files to create:**
- `components/StrategyPhase.tsx`

**Features:**
- 4 blueprint "panels" that unfold sequentially
- Each panel contains:
  - Step number (technical drawing style)
  - Step title
  - LaTeX explanation
  - "Complete Step" button
- Progressive unlocking: Step N+1 locked until Step N complete
- Final panel shows complete solution summary

**Animation:**
- Blueprint unfold: rotateX(-90deg) → rotateX(0) with origin at top
- Panel snap: slight bounce when locking into place

### Phase 4: Practice Phase (60 min)
**Files to create:**
- `components/PracticePhase.tsx`
- `utils/quizGenerators.ts`

**Features:**
- Fetch 4 real questions from API filtered by `related_techniques`
- Multiple choice format:
  - Question displayed with LaTeX
  - 4 answer choices
  - Immediate correct/incorrect feedback
  - Show solution on wrong answer
- Track score (need 3/4 correct to pass)
- "Complete Practice" button unlocks Mastery

**API Integration:**
```typescript
// GET /api/questions?techniques=integration_by_parts,u_substitution
const questions = await apiGet(`/questions?techniques=${pattern.related_techniques.join(',')}`);
```

### Phase 5: Mastery Phase (30 min)
**Files to create:**
- `components/MasteryPhase.tsx`

**Features:**
- Trophy animation (scale + rotate entrance)
- Stats display:
  - Recognition accuracy
  - Practice questions completed
  - Time spent on this pattern
- Action buttons:
  - "Review Again" (resets to Recognition)
  - "Next Pattern" (goes to pattern browser)

### Phase 6: Polish (30 min)
- Add blueprint grid background to all phases
- Ensure all LaTeX renders correctly
- Test all button interactions
- Add loading states
- Error handling for missing questions

---

## Animation Specifications

### Blueprint Unfold
```typescript
const blueprintUnfold = {
  hidden: { rotateX: -90, opacity: 0, transformOrigin: 'top center' },
  visible: {
    rotateX: 0,
    opacity: 1,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
  }
};
```

### Heat Reveal
```typescript
const heatReveal = {
  hidden: { opacity: 0.2, filter: 'blur(4px)' },
  visible: {
    opacity: 1,
    filter: 'blur(0px)',
    transition: { duration: 0.8, ease: 'easeOut' }
  }
};
```

### Trophy Celebration
```typescript
const trophyBounce = {
  initial: { scale: 0, rotate: -180 },
  animate: {
    scale: 1,
    rotate: 0,
    transition: { type: 'spring', stiffness: 200, damping: 15 }
  }
};
```

---

## Data Requirements

### Pattern Data (from patterns.json)
```typescript
interface Pattern {
  id: string;
  name: string;
  description: string;
  canonical_form_latex: string;
  identification_signal: string;
  frequency: string;
  strategy: {
    step_1: string;
    step_2: string;
    step_3?: string;
    step_4?: string;
  };
  exam_references: string[];
  related_techniques: string[];
}
```

### Question Data (from API)
```typescript
interface Question {
  id: string;
  question_text: string;
  solution_steps: string;
  answer: string;
  topic_id: string;
  techniques: string[];
  difficulty: number;
  points: number;
}
```

### Progress Tracking (localStorage)
```typescript
interface PatternProgress {
  patternId: string;
  currentPhase: 'recognition' | 'strategy' | 'practice' | 'mastery';
  recognitionComplete: boolean;
  strategyStepsCompleted: number[];
  practiceScore: number;
  practiceQuestionsAnswered: number;
  masteryAchieved: boolean;
  startedAt: string;
  completedAt?: string;
}
```

---

## API Endpoints Needed

### GET /api/questions
Query params:
- `techniques`: comma-separated list of technique IDs
- `limit`: max questions to return (default 4)

Returns: `Question[]`

---

## Testing Checklist

### Functionality
- [ ] All 4 phases accessible via tabs
- [ ] Recognition quiz shows correct pattern + 3 distractors
- [ ] Strategy steps unlock sequentially
- [ ] Practice quiz fetches real questions
- [ ] Practice requires 3/4 correct to pass
- [ ] Mastery shows completion stats
- [ ] Progress persists in localStorage

### Visual
- [ ] Blueprint grid visible in background
- [ ] All LaTeX renders correctly
- [ ] Animations smooth (60fps)
- [ ] Responsive on mobile

### Edge Cases
- [ ] Pattern not found shows error
- [ ] No questions available shows message
- [ ] Partial progress restores correctly

---

## Acceptance Criteria

1. **Educational Value**: A student can learn to recognize and solve a pattern they've never seen before
2. **Functionality**: Every interactive element works as intended
3. **Performance**: Page loads in <2s, animations at 60fps
4. **Accessibility**: Keyboard navigation, screen reader labels

---

## Next Steps

1. `/arkived:deepen-plan` - Add more technical details
2. `/arkived:work` - Begin implementation
3. `/arkived:review` - Code review after completion
