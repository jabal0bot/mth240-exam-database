---
title: "UI Components"
description: "Component library and design system reference"
category: reference
status: current
created: 2026-02-15
updated: 2026-02-15
version: "1.0"
---

# UI Components Reference

## Component Inventory

### Core Components

| Component | File Path | Purpose | Category |
|-----------|-----------|---------|----------|
| `ErrorApology` | `frontend/src/components/ErrorApology.tsx` | Error display with retry and report actions | Feedback |
| `ErrorBoundary` | `frontend/src/components/ErrorBoundary.tsx` | Catches JS errors and displays fallback UI | Feedback |
| `ErrorReportButton` | `frontend/src/components/ErrorReportButton.tsx` | Button to report content errors | Feedback |
| `LoadingState` | `frontend/src/components/LoadingState.tsx` | Full-page loading spinner | Feedback |
| `LatexRenderer` | `frontend/src/components/LatexRenderer.tsx` | Renders LaTeX math with error handling | Display |
| `Logo` | `frontend/src/components/Logo.tsx` | Brand logo with variants (default, stamp, blueprint, animated) | Display |
| `Navbar` | `frontend/src/components/Navbar.tsx` | Top navigation with credits and user | Navigation |
| `FilterButton` | `frontend/src/components/FilterButton.tsx` | Toggle button for filter states | Form |
| `SectionWrapper` | `frontend/src/components/SectionWrapper.tsx` | Section container with graph paper background | Layout |
| `DecisionTree` | `frontend/src/components/DecisionTree.tsx` | Interactive yes/no decision flow | Display |
| `ManipulationToolbox` | `frontend/src/components/ManipulationToolbox.tsx` | Expandable math technique reference | Display |
| `MidtermCustomizer` | `frontend/src/components/MidtermCustomizer.tsx` | Modal for customizing midterm settings | Form |
| `MidtermSelector` | `frontend/src/components/MidtermSelector.tsx` | Preset selection grid for midterms | Display |

### Archive Components

| Component | File Path | Purpose | Category |
|-----------|-----------|---------|----------|
| `QuestionCard` | `frontend/src/components/archive/QuestionCard.tsx` | Question preview card with LaTeX | Display |
| `TechniqueCard` | `frontend/src/components/archive/TechniqueCard.tsx` | Technique card with progress tracking | Display |
| `TechniqueGrid` | `frontend/src/components/archive/TechniqueGrid.tsx` | Grid layout for technique cards | Layout |
| `QuestionLibrary` | `frontend/src/components/archive/QuestionLibrary.tsx` | Question list with filtering | Display |
| `FilterPills` | `frontend/src/components/archive/FilterPills.tsx` | Horizontal filter pill row | Form |
| `ModeSelector` | `frontend/src/components/archive/ModeSelector.tsx` | Archive/practice mode toggle | Form |
| `ExamOptionCard` | `frontend/src/components/archive/ExamOptionCard.tsx` | Exam year selection card | Display |
| `SavedMidtermsPanel` | `frontend/src/components/archive/SavedMidtermsPanel.tsx` | Saved midterm sessions list | Display |
| `WeightProfileSelector` | `frontend/src/components/archive/WeightProfileSelector.tsx` | Algorithm weight configuration | Form |
| `ArchiveSkeleton` | `frontend/src/components/archive/ArchiveSkeleton.tsx` | Loading skeleton for archive | Feedback |
| `ArchiveErrorBoundary` | `frontend/src/components/archive/ArchiveErrorBoundary.tsx` | Archive-specific error boundary | Feedback |

### Analysis Components

| Component | File Path | Purpose | Category |
|-----------|-----------|---------|----------|
| `ChapterCard` | `frontend/src/components/analysis/ChapterCard.tsx` | Chapter overview card with stamp | Display |
| `TechnicalStamp` | `frontend/src/components/analysis/TechnicalStamp.tsx` | Rotated difficulty/importance stamp | Display |
| `ExamTypeFilter` | `frontend/src/components/analysis/ExamTypeFilter.tsx` | Midterm/Final/All filter tabs | Form |
| `SectionTabs` | `frontend/src/components/analysis/SectionTabs.tsx` | Vertical chapter navigation | Navigation |
| `TopicAnalysisDisplay` | `frontend/src/components/analysis/TopicAnalysisDisplay.tsx` | 14-element CODEX display | Display |

### Animation Components

| Component | File Path | Purpose | Category |
|-----------|-----------|---------|----------|
| `PageTransition` | `frontend/src/components/animations/PageTransition.tsx` | Page entry/exit animations | Layout |
| `ScrollReveal` | `frontend/src/components/animations/ScrollReveal.tsx` | Scroll-triggered reveal animations | Layout |
| `StaggerContainer` | `frontend/src/components/animations/StaggerContainer.tsx` | Staggered list animations | Layout |
| `StaggerItem` | `frontend/src/components/animations/StaggerContainer.tsx` | Child item for stagger container | Layout |
| `MagneticButton` | `frontend/src/components/animations/MagneticButton.tsx` | Cursor-following button effect | Form |

### Pattern Components

| Component | File Path | Purpose | Category |
|-----------|-----------|---------|----------|
| `PatternCard` | `frontend/src/components/patterns/PatternCard.tsx` | Pattern preview with canonical form | Display |
| `PatternGrid` | `frontend/src/components/patterns/PatternGrid.tsx` | Grid layout for pattern cards | Layout |
| `PatternWorkbenchTab` | `frontend/src/components/patterns/PatternWorkbenchTab.tsx` | Workbench content container | Layout |

### IBP Components

| Component | File Path | Purpose | Category |
|-----------|-----------|---------|----------|
| `Checklist` | `frontend/src/components/IBP/components/Checklist.tsx` | Interactive confidence checklist | Form |
| `Stamp` | `frontend/src/components/IBP/components/Stamp.tsx` | SVG stamp graphics | Display |
| `TypeIcon` | `frontend/src/components/IBP/components/TypeIcon.tsx` | IBP type visual indicator | Display |
| `IBPBriefingPage` | `frontend/src/components/IBP/IBPBriefingPage.tsx` | Full IBP topic page | Display |
| `IBPFinderTab` | `frontend/src/components/IBP/IBPFinderTab.tsx` | Type identification tool | Display |
| `IBPOverviewTab` | `frontend/src/components/IBP/IBPOverviewTab.tsx` | Overview content tab | Display |
| `IBPTypeTab` | `frontend/src/components/IBP/IBPTypeTab.tsx` | Individual type content tab | Display |
| `IBPTabNavigation` | `frontend/src/components/IBP/IBPTabNavigation.tsx` | Tab switcher for IBP | Navigation |
| `IBPHero` | `frontend/src/components/IBP/IBPHero.tsx` | Hero section for IBP | Display |

### Codex Components

| Component | File Path | Purpose | Category |
|-----------|-----------|---------|----------|
| `BlueprintSheet` | `frontend/src/components/codex/BlueprintSheet.tsx` | 3D blueprint paper effect | Display |
| `FoldingPanel` | `frontend/src/components/codex/FoldingPanel.tsx` | Expandable folding panel | Display |
| `HeatRevealText` | `frontend/src/components/codex/HeatRevealText.tsx` | Hidden text reveal effect | Display |
| `PhaseMastery` | `frontend/src/components/codex/PhaseMastery.tsx` | Mastery phase content | Display |
| `PhasePractice` | `frontend/src/components/codex/PhasePractice.tsx` | Practice phase content | Display |
| `PhaseRecognition` | `frontend/src/components/codex/PhaseRecognition.tsx` | Recognition phase content | Display |
| `PhaseStrategy` | `frontend/src/components/codex/PhaseStrategy.tsx` | Strategy phase content | Display |
| `ToolCard` | `frontend/src/components/codex/ToolCard.tsx` | Leather-bound tool card | Display |
| `WaxSeal` | `frontend/src/components/codex/WaxSeal.tsx` | Achievement wax seal | Display |

### Profile Components

| Component | File Path | Purpose | Category |
|-----------|-----------|---------|----------|
| `AccountSettings` | `frontend/src/components/profile/AccountSettings.tsx` | Account management form | Form |
| `ActivityHistory` | `frontend/src/components/profile/ActivityHistory.tsx` | User activity timeline | Display |
| `ChangePasswordModal` | `frontend/src/components/profile/ChangePasswordModal.tsx` | Password change dialog | Form |
| `CreditDashboard` | `frontend/src/components/profile/CreditDashboard.tsx` | Credits and subscription info | Display |
| `DeleteAccountModal` | `frontend/src/components/profile/DeleteAccountModal.tsx` | Account deletion confirmation | Form |
| `EmptyState` | `frontend/src/components/profile/EmptyState.tsx` | Empty state illustration | Display |
| `ProfileHeader` | `frontend/src/components/profile/ProfileHeader.tsx` | User profile header | Display |
| `ProfileSkeleton` | `frontend/src/components/profile/ProfileSkeleton.tsx` | Profile loading state | Feedback |
| `UpgradeCard` | `frontend/src/components/profile/UpgradeCard.tsx` | Subscription upgrade CTA | Display |
| `UsageStatistics` | `frontend/src/components/profile/UsageStatistics.tsx` | Study stats display | Display |

### Auth Components

| Component | File Path | Purpose | Category |
|-----------|-----------|---------|----------|
| `AuthLayout` | `frontend/src/components/auth/AuthLayout.tsx` | Auth page layout wrapper | Layout |

### Midterm Review Components

| Component | File Path | Purpose | Category |
|-----------|-----------|---------|----------|
| `AlgebraicTab` | `frontend/src/components/MidtermReview/AlgebraicTab.tsx` | Algebraic manipulation review | Display |
| `Calc1Quiz` | `frontend/src/components/MidtermReview/Calc1Quiz.tsx` | Calc 1 prerequisite quiz | Form |
| `Calc1ReviewSection` | `frontend/src/components/MidtermReview/Calc1ReviewSection.tsx` | Calc 1 review content | Display |
| `DerivativesReference` | `frontend/src/components/MidtermReview/DerivativesReference.tsx` | Derivatives quick reference | Display |
| `InlineTopicStamp` | `frontend/src/components/MidtermReview/InlineTopicStamp.tsx` | Small topic badge | Display |
| `ManilaFolderCard` | `frontend/src/components/MidtermReview/ManilaFolderCard.tsx` | Folder-style card container | Display |
| `MistakeAlert` | `frontend/src/components/MidtermReview/MistakeAlert.tsx` | Common mistake warning | Feedback |
| `OverviewTab` | `frontend/src/components/MidtermReview/OverviewTab.tsx` | Review overview content | Display |
| `QuestionDetail` | `frontend/src/components/MidtermReview/QuestionDetail.tsx` | Detailed question view | Display |
| `QuestionSidebar` | `frontend/src/components/MidtermReview/QuestionSidebar.tsx` | Question navigation sidebar | Navigation |
| `QuizQuestion` | `frontend/src/components/MidtermReview/QuizQuestion.tsx` | Individual quiz question | Form |
| `QuizResults` | `frontend/src/components/MidtermReview/QuizResults.tsx` | Quiz score display | Display |
| `QuizTab` | `frontend/src/components/MidtermReview/QuizTab.tsx` | Quiz interface container | Display |
| `TechniqueCard` | `frontend/src/components/MidtermReview/TechniqueCard.tsx` | Review technique card | Display |
| `WorkedExamplesTab` | `frontend/src/components/MidtermReview/WorkedExamplesTab.tsx` | Example problems display | Display |

### Pattern Workbench Components

| Component | File Path | Purpose | Category |
|-----------|-----------|---------|----------|
| `BlueprintHero` | `frontend/src/components/pattern-workbench/BlueprintHero.tsx` | Workbench hero section | Display |
| `ContinueButton` | `frontend/src/components/pattern-workbench/ContinueButton.tsx` | Phase navigation button | Form |
| `MasteryPhase` | `frontend/src/components/pattern-workbench/MasteryPhase.tsx` | Mastery testing phase | Display |
| `PracticePhase` | `frontend/src/components/pattern-workbench/PracticePhase.tsx` | Practice problem phase | Display |
| `RecognitionPhase` | `frontend/src/components/pattern-workbench/RecognitionPhase.tsx` | Pattern recognition phase | Display |
| `StrategyPhase` | `frontend/src/components/pattern-workbench/StrategyPhase.tsx` | Strategy learning phase | Display |

### Topic Briefing Components

| Component | File Path | Purpose | Category |
|-----------|-----------|---------|----------|
| `TopicBriefingPage` | `frontend/src/components/TopicBriefing/TopicBriefingPage.tsx` | Full topic briefing page | Display |
| `TopicDecisionTreeTab` | `frontend/src/components/TopicBriefing/TopicDecisionTreeTab.tsx` | Decision tree content | Display |
| `TopicHero` | `frontend/src/components/TopicBriefing/TopicHero.tsx` | Topic hero section | Display |
| `TopicOverviewTab` | `frontend/src/components/TopicBriefing/TopicOverviewTab.tsx` | Overview content | Display |
| `TopicPatternTab` | `frontend/src/components/TopicBriefing/TopicPatternTab.tsx` | Pattern analysis content | Display |
| `TopicTOC` | `frontend/src/components/TopicBriefing/TopicTOC.tsx` | Table of contents | Navigation |
| `TopicTabNavigation` | `frontend/src/components/TopicBriefing/TopicTabNavigation.tsx` | Tab navigation | Navigation |

### Midterm Components

| Component | File Path | Purpose | Category |
|-----------|-----------|---------|----------|
| `PremiumCoachingPanel` | `frontend/src/components/midterm/PremiumCoachingPanel.tsx` | Premium feature panel | Display |
| `PremiumDecisionCheck` | `frontend/src/components/midterm/PremiumDecisionCheck.tsx` | Premium decision flow | Display |

### Technique Mastery Components

| Component | File Path | Purpose | Category |
|-----------|-----------|---------|----------|
| `Flashcard` | `frontend/src/components/technique-mastery/Phase1-Recognize/Flashcard.tsx` | Recognition flashcard | Display |
| `FlashcardCarousel` | `frontend/src/components/technique-mastery/Phase1-Recognize/FlashcardCarousel.tsx` | Flashcard slider | Display |

---

## Design Tokens

### Colors

```css
/* Engineering Library Palette */
--paper-cream: #F5F1E8;           /* Main page background */
--paper-aged: #EDE8DC;            /* Cards, index cards */
--ink-black: #1A1A2E;             /* Headlines, body text */
--pencil-gray: #3D3D3D;           /* Secondary text */
--blueprint-navy: #1E3A5F;        /* Technical labels, primary actions */
--blueprint-light: #E8EEF4;       /* Light blueprint backgrounds */
--highlighter-yellow: #F4D03F;    /* Highlights, Type 3 accents */
--red-pen: #C0392B;               /* Corrections, strikethrough */
--stamp-red: #C53030;             /* Call-to-actions, alerts, Type 1 borders */
--forest-green: #22543D;          /* Success states */
--gold-stamp: #D69E2E;            /* Premium features */
--brass: #8B6F3A;                 /* Antique accents */

/* Codex Palette */
--codex-wood-dark: #2d1f12;
--codex-wood-mid: #3d2817;
--codex-wood-light: #4a3728;
--codex-blueprint-base: #e8e4d9;
--codex-blueprint-ink: #1a2332;
--codex-brass-base: #c9a961;
--codex-brass-highlight: #e8d5a3;
--codex-brass-shadow: #8b7355;
--codex-copper: #b87333;
--codex-wax: #8B0000;
```

### Typography

```css
/* Font Families */
font-serif: 'Source Serif 4', serif;           /* Headlines, body text */
font-sans: 'Inter', sans-serif;                /* UI elements, labels */
font-mono: 'JetBrains Mono', monospace;        /* Code, math, data */
font-condensed: 'IBM Plex Sans Condensed', sans-serif;  /* Labels, uppercase text */

/* Usage Patterns */
font-condensed: uppercase, tracking-widest, text-xs;  /* Labels, navigation */
font-serif: font-semibold, tracking-tight;            /* Headlines */
font-mono: text-sm, tracking-wider;                   /* Data display */
```

### Spacing

```css
/* Standard Spacing Scale (Tailwind) */
space-y-1: 0.25rem (4px)
space-y-2: 0.5rem (8px)
space-y-3: 0.75rem (12px)
space-y-4: 1rem (16px)
space-y-6: 1.5rem (24px)
space-y-8: 2rem (32px)

/* Page Layout */
px-8 lg:px-[8vw];        /* Horizontal page padding */
py-4;                     /* Vertical section padding */
max-w-7xl mx-auto;        /* Content container */
```

### Borders

```css
/* Standard Border Patterns */
border border-pencil-gray/20;     /* Subtle card borders */
border-2 border-stamp-red;        /* Type 1 / Critical borders */
border-2 border-blueprint-navy;   /* Type 2 / Technical borders */
border border-pencil-gray/10;     /* Divider lines */

/* Border Radius */
rounded-card: 2px;        /* Standard card radius */
rounded: 0.25rem;         /* Small elements */
rounded-full;             /* Pills, badges */
```

---

## Usage Patterns

### Index Card Pattern

```tsx
// Standard index card container
<div className="index-card p-6">
  {/* Content */}
</div>

// Hover effects included via CSS:
// - Subtle lift on hover
// - Shadow expansion
// - Border color transition
```

### Technical Stamp Pattern

```tsx
// Rotated stamp for emphasis
<span className="exam-stamp-red">Error</span>

// Technical stamp variants
<TechnicalStamp variant="CORE" />
<TechnicalStamp variant="ADVANCED" />
<TechnicalStamp variant="HIGH-YIELD" />

// CSS classes available:
// .technical-stamp - Base stamp style
// .stamp-core - Navy, -12deg rotation
// .stamp-advanced - Brown, 8deg rotation
// .stamp-high-yield - Red, -6deg rotation
```

### Button Variants

```tsx
// Primary blueprint button
<button className="btn-blueprint">
  Action
</button>

// Secondary outline button
<button className="px-5 py-3 border border-blueprint-navy text-blueprint-navy
  hover:bg-blueprint-navy hover:text-paper-cream transition-colors">
  Secondary
</button>

// Filter toggle button
<FilterButton
  label="Filter"
  isActive={isActive}
  onClick={toggle}
/>
```

### Form Input Patterns

```tsx
// Standard input
<input
  type="text"
  className="w-full bg-paper-cream border border-pencil-gray/30
    rounded px-3 py-2 font-sans text-sm
    focus:outline-none focus:ring-2 focus:ring-blueprint-navy/20"
/>

// Range slider
<input
  type="range"
  className="w-full h-2 bg-pencil-gray/20 rounded-lg appearance-none
    cursor-pointer accent-blueprint-navy"
/>

// Select dropdown
<select
  className="w-full bg-paper-cream border border-pencil-gray/30
    rounded px-3 py-2 font-sans text-sm"
>
  {/* Options */}
</select>
```

### Navigation Patterns

```tsx
// Navbar with credits
<Navbar
  credits={5}
  plan="free"
  userName="Student"
  showCredits={true}
/>

// Section tabs (vertical)
<SectionTabs
  sections={sections}
  activeSection={active}
  onSelect={handleSelect}
/>

// Back navigation
<Link
  to="/dashboard"
  className="flex items-center gap-2 text-pencil-gray
    hover:text-ink-black transition-colors"
>
  <span>← Back to Dashboard</span>
</Link>
```

### Topic Tag Pattern

```tsx
<span className="topic-tag">Integration by Parts</span>

// CSS output:
// - IBM Plex Sans Condensed, 11px, uppercase
// - Blueprint navy border and text
// - 4px 10px padding, 2px border-radius
```

### Date Stamp Pattern

```tsx
<span className="date-stamp">v1.0</span>

// CSS output:
// - IBM Plex Sans Condensed, 10px, uppercase
// - Blueprint navy border
// - -2deg rotation
// - 2px 8px padding
```

---

## Props Interfaces

### ErrorApology

```tsx
interface ErrorApologyProps {
  title?: string;           // Default: "We're sorry, something went wrong"
  message?: string;         // Default: "We couldn't load this content..."
  errorDetails?: string;    // Technical error for bug report
  onRetry?: () => void;     // Retry callback
  className?: string;       // Additional classes
}
```

### LoadingState

```tsx
interface LoadingStateProps {
  message?: string;         // Default: "Loading..."
}
```

### LatexRenderer

```tsx
interface LatexRendererProps {
  tex?: string;             // LaTeX content (legacy prop)
  latex?: string;           // LaTeX content (preferred)
  mode?: 'inline' | 'display';  // Default: 'inline'
  className?: string;
}

// Usage:
<LatexRenderer latex="\int x^2 dx" />
<LatexRenderer latex="$$\frac{1}{2}$$" mode="display" />
```

### Logo

```tsx
interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'hero';
  variant?: 'default' | 'stamp' | 'blueprint';
  showTagline?: boolean;
}

// Animated variant
interface AnimatedLogoProps {
  className?: string;
  variant?: 'default' | 'stamp' | 'blueprint';
  showTagline?: boolean;
  delay?: number;           // Animation delay in ms
}
```

### Navbar

```tsx
interface NavbarProps {
  credits?: number;
  plan?: 'free' | 'starter' | 'unlimited';
  userName?: string;
  showCredits?: boolean;    // Default: true
}
```

### FilterButton

```tsx
interface FilterButtonProps {
  label: string;
  isActive: boolean;
  onClick: () => void;
  className?: string;
}
```

### SectionWrapper

```tsx
interface SectionWrapperProps {
  id: string;               // Section ID for scrolling
  children: ReactNode;
  className?: string;
  withGraphPaper?: boolean; // Default: true
  withGridOverlay?: boolean;// Default: false
  gridLines?: number;       // Default: 12
}
```

### QuestionCard

```tsx
interface QuestionCardProps {
  question: {
    id: string;
    text: string;           // LaTeX content
    topicName: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    year: number;
  };
  onClick: () => void;
}
```

### ChapterCard

```tsx
interface Chapter {
  id: string;
  number: string;
  title: string;
  questionCount: number;
  topics: Topic[];
  stamp?: 'CORE' | 'ADVANCED' | 'HIGH-YIELD';
}

interface ChapterCardProps {
  chapter: Chapter;
  onClick: () => void;
}
```

### TechnicalStamp

```tsx
interface TechnicalStampProps {
  variant: 'CORE' | 'ADVANCED' | 'HIGH-YIELD';
  className?: string;
}
```

### TechniqueCard

```tsx
interface TechniqueCardProps {
  technique: TechniqueMetadata;
  progress: number;         // 0-100
  onClick: () => void;
}
```

### PatternCard

```tsx
interface PatternCardProps {
  pattern: Pattern;
  onClick: () => void;
}
```

### PageTransition

```tsx
interface PageTransitionProps {
  children: ReactNode;
  variant?: 'default' | 'blueprint' | 'slide';
  className?: string;
}
```

### ScrollReveal

```tsx
interface ScrollRevealProps {
  children: ReactNode;
  direction?: 'up' | 'down' | 'left' | 'right';
  distance?: number;        // Default: 40
  delay?: number;           // Default: 0
  duration?: number;        // Default: 0.6
  className?: string;
  once?: boolean;           // Default: true
}
```

### StaggerContainer

```tsx
interface StaggerContainerProps {
  children: ReactNode;
  staggerDelay?: number;    // Default: 0.1
  className?: string;
  delayChildren?: number;   // Default: 0.1
}

interface StaggerItemProps {
  children: ReactNode;
  className?: string;
}
```

### MagneticButton

```tsx
interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
}
```

### Checklist

```tsx
interface ChecklistProps {
  items: string[];
  title?: string;           // Default: "Confidence Checklist"
  subtitle?: string;        // Default: "Before moving on, verify you can:"
  storageKey?: string;      // localStorage key for persistence
}
```

### Stamp (IBP)

```tsx
interface StampProps {
  variant: 'reviewed' | 'critical' | 'custom';
  text?: string;
  color?: string;
  rotation?: number;        // Default: -3
  size?: 'sm' | 'md' | 'lg';// Default: 'md'
  className?: string;
  animated?: boolean;       // Default: true
}
```

---

## React 19 Patterns

### Client Components

All components use standard React 19 patterns. No `'use client'` directive is used as this is a Vite-based SPA (not Next.js).

### Memo Usage

```tsx
// LatexRenderer uses React.memo for performance
const LatexRenderer = React.memo(function LatexRenderer({...}) {
  // Component implementation
});

// PatternCard uses useMemo for random rotation
const rotation = useMemo(() => (Math.random() - 0.5) * 0.8, []);
```

### Suspense Boundaries

Suspense is implemented at the page level in `App.tsx`:

```tsx
<Suspense fallback={<LoadingState />}>
  <Routes>
    {/* Route components */}
  </Routes>
</Suspense>
```

### Dynamic Imports

Route-level code splitting via React.lazy:

```tsx
// In App.tsx
const CourseHome = lazy(() => import('./pages/course/CourseHome'));
const CourseArchive = lazy(() => import('./pages/course/CourseArchive'));
const CourseMidterm = lazy(() => import('./pages/course/CourseMidterm'));
```

### Error Boundaries

Class-based error boundaries for error handling:

```tsx
// LatexErrorBoundary inside LatexRenderer.tsx
class LatexErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }
  // ...
}

// Generic ErrorBoundary component
class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  // ...
}
```

---

## Performance Optimizations

### Animation Constants

```tsx
// From lib/animations.ts - Pre-defined to prevent re-creation
const cardVariants = {
  rest: { x: 0, boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)' },
  hover: { x: 4, boxShadow: '0 4px 12px rgba(0, 0, 0, 0.12)' },
};

const DIFFICULTY_COLORS = {
  Easy: { border: 'border-green-600', text: 'text-green-600', bg: 'bg-green-50' },
  Medium: { border: 'border-yellow-600', text: 'text-yellow-700', bg: 'bg-yellow-50' },
  Hard: { border: 'border-stamp-red', text: 'text-stamp-red', bg: 'bg-red-50' },
} as const;
```

### GSAP Context Pattern

```tsx
// Proper cleanup with GSAP
useLayoutEffect(() => {
  const ctx = gsap.context(() => {
    // Animations
  }, sectionRef);

  return () => ctx.revert();
}, [dependencies]);
```

### Reduced Motion Support

```tsx
// All animation components check for reduced motion
const shouldReduceMotion = prefersReducedMotion();

if (shouldReduceMotion) {
  return <div className={className}>{children}</div>;
}
```

### Parallel Fetching Pattern

```tsx
// From pages - parallel data fetching
const [courses, stats] = await Promise.all([
  fetchCourses(),
  fetchStats(),
]);
```

---

## CSS Component Classes

```css
/* Index Card */
.index-card {
  background: var(--paper-aged);
  border: 1px solid var(--pencil-gray);
  border-radius: 2px;
  box-shadow: 1px 1px 0 rgba(26, 26, 46, 0.1), 2px 2px 0 rgba(26, 26, 46, 0.05);
}

/* Blueprint Button */
.btn-blueprint {
  background: var(--blueprint-navy);
  color: var(--paper-cream);
  font-family: 'IBM Plex Sans Condensed', sans-serif;
  font-weight: 600;
  font-size: 13px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  padding: 12px 24px;
  border: none;
  border-radius: 2px;
}

/* Topic Tag */
.topic-tag {
  font-family: 'IBM Plex Sans Condensed', sans-serif;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--blueprint-navy);
  background: transparent;
  border: 1px solid var(--blueprint-navy);
  padding: 4px 10px;
  border-radius: 2px;
}

/* Date Stamp */
.date-stamp {
  font-family: 'IBM Plex Sans Condensed', sans-serif;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--blueprint-navy);
  border: 1.5px solid var(--blueprint-navy);
  padding: 2px 8px;
  border-radius: 2px;
  display: inline-block;
  transform: rotate(-2deg);
  opacity: 0.85;
}

/* Graph Paper Background */
.graph-paper {
  background-color: var(--paper-cream);
  background-image:
    linear-gradient(var(--pencil-gray) 1px, transparent 1px),
    linear-gradient(90deg, var(--pencil-gray) 1px, transparent 1px);
  background-size: 20px 20px;
  opacity: 0.08;
}

/* Exam Stamp */
.exam-stamp-red {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--stamp-red);
  border: 2px solid var(--stamp-red);
  padding: 4px 12px;
  border-radius: 2px;
  display: inline-block;
  transform: rotate(-8deg);
  opacity: 0.9;
}

/* Chapter Card */
.chapter-card {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 1.25rem;
  background-color: var(--paper-cream);
  border: 1px solid var(--pencil-gray);
  border-radius: 2px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: all 0.2s ease-in-out;
}

.chapter-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
  border-color: var(--blueprint-navy);
}

/* Blueprint Card */
.blueprint-card {
  position: relative;
  background: white;
  border: 1px solid rgba(30, 58, 95, 0.4);
  border-radius: 2px;
  padding: 24px;
  box-shadow:
    0 1px 2px rgba(30, 58, 95, 0.15),
    0 4px 8px rgba(30, 58, 95, 0.1),
    0 12px 24px rgba(30, 58, 95, 0.08),
    0 24px 48px rgba(30, 58, 95, 0.05);
}
```

---

## Animation Constants

```ts
// From lib/animations.ts

// Easing curves
EASING.smooth = [0.4, 0, 0.2, 1];
EASING.entrance = [0.0, 0, 0.2, 1];
EASING.exit = [0.4, 0, 1, 1];
EASING.bounce = [0.68, -0.55, 0.265, 1.55];
EASING.precision = [0.25, 0.46, 0.45, 0.94];
EASING.dramatic = [0.22, 1, 0.36, 1];

// Durations (seconds)
DURATION.micro = 0.15;   // Hover states
DURATION.fast = 0.25;    // Button clicks
DURATION.normal = 0.4;   // Card transitions
DURATION.slow = 0.6;     // Page sections
DURATION.dramatic = 1.0; // Hero reveals

// Stagger delays
STAGGER.tight = 0.05;
STAGGER.normal = 0.1;
STAGGER.loose = 0.15;

// Springs
SPRING.default = { stiffness: 300, damping: 20 };
SPRING.gentle = { stiffness: 200, damping: 25 };
SPRING.snappy = { stiffness: 400, damping: 15 };
SPRING.bouncy = { stiffness: 300, damping: 10 };
```
