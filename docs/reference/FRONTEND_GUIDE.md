---
title: "Frontend Guide"
description: "> **Last Updated:** February 24, 2026"
category: reference
status: current
created: 2026-02-10
updated: 2026-02-24
version: "1.3"
---

# Frontend Guide

> **Last Updated:** February 24, 2026
> **Last Verified:** February 24, 2026
> **Version:** 1.3
> **Status:** Current Implementation

This document describes the frontend architecture, structure, and development practices for Arkived.

## Tech Stack

- **Framework**: React 19.2.0
- **Build Tool**: Vite 7.2.4
- **Routing**: React Router v7.9.1
- **Styling**: Tailwind CSS 4.0.0
- **TypeScript**: 5.9.3
- **Math Rendering**: KaTeX 0.16.28 + React KaTeX 3.1.0
- **Icons**: Lucide React 0.562.0
- **Charts**: Recharts 2.15.4
- **Forms**: React Hook Form 7.70.0 + Zod 4.3.5
- **Validation**: Zod 4.3.5
- **UI Components**: 54 shadcn/ui primitives (Radix-based)
- **Animations**: GSAP 3.14.2 + Framer Motion (for IBP Premium and Pattern Workbench)
- **Dependencies**: 40+ packages total

## Agent Context

**For AI Agents Working in This Codebase:**

This document describes the frontend architecture for Arkived. Key locations:

- **Entry Point:** `frontend/src/main.tsx`
- **Routes:** `frontend/src/App.tsx` - All route definitions
- **Components:** `frontend/src/components/` - 17 subdirectories
- **Pages:** `frontend/src/pages/` - Page components
- **Data:** `frontend/src/data/` - Static JSON (techniques, patterns)
- **Types:** `frontend/src/types/` - TypeScript definitions
- **Lib:** `frontend/src/lib/` - Utility functions

**Key Patterns:**
- React 19 with hooks
- React Router v7 for routing
- Context API for state (AuthContext)
- localStorage for session persistence
- Tailwind CSS 4 with custom design tokens

## Project Structure

```
frontend/
├── src/
│   ├── components/       # Reusable UI components
│   │   ├── ui/              # 54 shadcn/ui primitives
│   │   ├── analysis/        # Analysis components
│   │   ├── animations/      # Reusable animations (5 files)
│   │   ├── auth/            # Auth layout
│   │   ├── access/          # Feature gating
│   │   ├── archive/         # Question browser (13 files)
│   │   ├── codex/           # Pattern Workbench (9 files)
│   │   │   ├── BlueprintSheet.tsx      # 3D unfold animation
│   │   │   ├── HeatRevealText.tsx      # Click-to-reveal recognition
│   │   │   ├── FoldingPanel.tsx        # Animated accordion panels
│   │   │   ├── ToolCard.tsx            # Leather-styled tool cards
│   │   │   ├── WaxSeal.tsx             # Mastery seal animation
│   │   │   ├── PhaseRecognition.tsx    # Phase 1 container
│   │   │   ├── PhaseStrategy.tsx       # Phase 2 container
│   │   │   ├── PhasePractice.tsx       # Phase 3 container
│   │   │   └── PhaseMastery.tsx        # Phase 4 container
│   │   ├── IBP/             # Integration by Parts (9 files)
│   │   │   ├── IBPBriefingPage.tsx
│   │   │   ├── IBPOverview.tsx
│   │   │   ├── IBPType1.tsx
│   │   │   ├── IBPType2.tsx
│   │   │   ├── IBPType3.tsx
│   │   │   └── IBPFinder.tsx
│   │   ├── midterm/         # Midterm session (2 files)
│   │   ├── MidtermReview/   # Midterm review (17 files)
│   │   ├── pattern-workbench/ # Pattern exploration (6 files)
│   │   ├── profile/         # Profile management (18 files)
│   │   ├── technique-mastery/ # 4-phase learning (28 files)
│   │   └── TopicBriefing/   # Topic analysis (10 files)
│   │   ├── DecisionTree.tsx      # Decision tree visualization
│   │   ├── LatexRenderer.tsx     # Enhanced LaTeX rendering
│   │   ├── LoadingState.tsx      # Loading indicators
│   │   └── ErrorApology.tsx      # Error handling
│   ├── contexts/         # React Context providers
│   │   └── AuthContext.tsx
│   ├── data/             # Static data and presets
│   │   ├── midtermPresets.ts
│   │   ├── techniqueMetadata.ts (894 lines)
│   │   ├── ibpTypes.ts   # IBP 3-Type metadata
│   │   └── techniques/   # Technique Mastery System (29 techniques)
│   │       ├── index.ts  # Central loader with caching
│   │       ├── technique-integration_by_parts.json
│   │       ├── technique-cyclic_integration.json
│   │       ├── technique-tabular_integration.json
│   │       ├── technique-trig_identity.json
│   │       ├── technique-power_reduction.json
│   │       ├── technique-half_angle.json
│   │       ├── technique-product_to_sum.json
│   │       ├── technique-trigonometric_substitution.json
│   │       ├── technique-inverse_trig.json
│   │       ├── technique-partial_fractions_linear.json
│   │       ├── technique-linear_factors.json
│   │       ├── technique-irreducible_quadratics.json
│   │       ├── technique-repeated_roots.json
│   │       ├── technique-polynomial_long_division.json
│   │       ├── technique-improper_integral_limit.json
│   │       ├── technique-comparison_test.json
│   │       ├── technique-limit_comparison.json
│   │       ├── technique-p_integrals.json
│   │       ├── technique-direct_integration.json
│   │       ├── technique-initial_value_problem.json
│   │       ├── technique-separation_of_variables.json
│   │       ├── technique-implicit_solution.json
│   │       ├── technique-explicit_solution.json
│   │       ├── technique-integrating_factor.json
│   │       ├── technique-standard_form.json
│   │       └── technique-variation_of_parameters.json
│   ├── hooks/            # Custom React hooks
│   │   ├── use-mobile.ts
│   │   └── useApi.ts
│   ├── layouts/          # Page layouts
│   │   └── CourseLayout.tsx
│   ├── lib/              # Utility libraries
│   │   ├── api.ts        # API client
│   │   ├── midtermStorage.ts
│   │   └── utils.ts
│   ├── pages/            # Page components
│   │   ├── admin/           # Admin pages (6 files)
│   │   ├── course/          # Course-related pages
│   │   │   ├── CoursePractice.tsx  # Index card UI
│   │   │   ├── TechniqueMastery.tsx  # 1123-line technique learning page
│   │   │   ├── CourseMidtermReview.tsx  # Interactive midterm review with saved sessions
│   │   │   ├── PatternWorkbench.tsx  # Master Craftsman's Codex pattern analysis
│   │   │   └── ...
│   │   ├── DashboardPage.tsx
│   │   ├── LandingPage.tsx
│   │   ├── LoginPage.tsx
│   │   ├── SignupPage.tsx
│   │   ├── ProfilePage.tsx
│   │   └── UpgradePage.tsx
│   ├── sections/         # Landing page sections
│   ├── types/            # TypeScript type definitions
│   │   ├── analysis.ts
│   │   ├── midterm.ts
│   │   └── technique.ts  # Complete TypeScript interfaces for techniques
│   ├── utils/            # Utility functions
│   ├── App.tsx           # Main app component
│   ├── main.tsx          # Entry point
│   └── index.css         # Global styles
├── public/               # Static assets
├── package.json
├── vite.config.ts
└── tailwind.config.js
```

## Routing Structure

### Route Configuration

```typescript
// App.tsx
<BrowserRouter>
  <Routes>
    {/* Public routes */}
    <Route path="/" element={<LandingPage />} />
    <Route path="/signup" element={<SignupPage />} />
    <Route path="/login" element={<LoginPage />} />

    {/* Protected routes */}
    <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
    <Route path="/upgrade" element={<ProtectedRoute><UpgradePage /></ProtectedRoute>} />
    <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

    {/* Course routes (nested) */}
    <Route path="/course/:slug" element={<ProtectedRoute><CourseLayout /></ProtectedRoute>}>
      <Route index element={<CourseHome />} />
      <Route path="analysis" element={<CourseAnalysis />} />
      <Route path="analysis/chapter/:chapterId" element={<CourseAnalysisChapter />} />
      <Route path="analysis/:topicId" element={<TopicAnalysisDetail />} />
      <Route path="practice" element={<CoursePractice />} />
      <Route path="archive" element={<CourseArchive />} />
      <Route path="archive/midterm/:difficulty" element={<CourseMidterm />} />
      <Route path="question/:id" element={<QuestionPage />} />
      <Route path="technique/:techniqueId" element={<TechniqueMastery />} />  {/* NEW */}
    </Route>

    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
</BrowserRouter>
```

### New Routes

**Password Reset:**
- `/forgot-password` → ForgotPasswordPage
- `/reset-password` → ResetPasswordPage

**Legal:**
- `/terms` → TermsPage
- `/privacy` → PrivacyPage

**Course Features:**
- `/course/:slug/mock-midterm-studio` → CourseMockMidtermStudio
- `/course/:slug/midterm-review` → CourseMidtermReview
- `/course/:slug/review-workspace` → CourseReviewWorkspace
- `/course/:slug/past-exams` → PastExams

**Admin:**
- `/admin` → AdminDashboard
- `/admin/users` → UserManagement
- `/admin/contact-forms` → ContactFormManagement
- `/admin/analytics` → PlatformAnalytics
- `/admin/content` → ContentManagement
- `/admin/system` → SystemHealth

### Route Protection

```typescript
function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const [searchParams] = useSearchParams();
  const isDemo = searchParams.get('demo') === 'true';

  if (isLoading) {
    return <div className="min-h-screen bg-paper-cream flex items-center justify-center">Loading...</div>;
  }

  if (!isAuthenticated && !isDemo) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
```

## State Management

### AuthContext

Global authentication state using React Context with localStorage:

```typescript
interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  isAdmin: boolean;
  user: User | null;
  login: (token: string) => void;  // Takes token, not credentials
  logout: () => void;
}
```

**Key Points:**
- Uses localStorage for session token (not cookies directly)
- Token validation via `/api/auth/me` on mount
- Includes `isAdmin` flag for admin routes
- `login()` accepts token string (credentials verified separately)

### Local State

Component-level state using `useState` and `useEffect`:

```typescript
export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);

  useEffect(() => {
    const load = async () => {
      const me = await apiGet<{ user: User }>('/api/auth/me');
      setUser(me.user);
      
      const courseResp = await apiGet<{ courses: Course[] }>('/api/courses');
      setCourses(courseResp.courses);
    };
    load();
  }, []);

  return (/* ... */);
}
```

## API Client

### Configuration

```typescript
// lib/api.ts
export const API_URL = import.meta.env.VITE_API_URL || '';

const authHeaders = (): Record<string, string> => {
  const token = localStorage.getItem('session');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    credentials: 'include',
  });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json() as Promise<T>;
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(body),
    credentials: 'include',
  });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json() as Promise<T>;
}
```

### Usage

```typescript
// In components
const courses = await apiGet<{ courses: Course[] }>('/api/courses');

const result = await apiPost<{ success: boolean }>('/api/auth/login', {
  email: 'user@example.com',
  password: 'password123'
});
```

## Styling with Tailwind CSS

### Custom Theme

```css
/* index.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --paper-cream: #F9F7F4;
    --paper-aged: #F5F1E8;
    --ink-black: #1A1A1A;
    --pencil-gray: #6B7280;
    --blueprint-navy: #1E3A5F;
    --stamp-red: #C1272D;
  }
}
```

### Component Styling

```typescript
// Using Tailwind classes
<div className="min-h-screen bg-paper-cream">
  <h1 className="font-serif text-5xl text-ink-black">
    Topic Analysis
  </h1>
  <p className="font-sans text-pencil-gray">
    Frequency analysis of exam topics
  </p>
</div>

// Conditional classes
<button className={`
  px-4 py-2 
  ${isActive ? 'bg-blueprint-navy text-white' : 'bg-gray-200 text-gray-700'}
  hover:opacity-80 transition-opacity
`}>
  Click me
</button>
```

### Custom Components

```typescript
// components/ui/button.tsx (Radix UI + Tailwind)
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "bg-blueprint-navy text-white hover:bg-ink-black",
        outline: "border border-ink-black bg-transparent hover:bg-paper-aged",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 px-3",
        lg: "h-11 px-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
```

## Key Pages

### Landing Page (`/`)

- Public-facing homepage
- Hero section with value proposition
- Topic breakdown preview
- Study flow explanation
- Contact form

### Dashboard (`/dashboard`)

- Protected route
- Course list with stats
- Quick actions (upgrade, profile)
- Credit balance display

### Course Home (`/course/:slug`)

- Course overview
- Navigation to analysis, practice, archive
- Exam stats

### Course Analysis (`/course/:slug/analysis`)

- Chapter-level frequency analysis
- Costs 2 credits
- Interactive chapter cards
- Scatter layout design

### Practice (`/course/:slug/practice`)
### Practice (`/course/:slug/practice`)

- **Note:** This route redirects to `/course/:slug/archive`
- Index card UI with topic selection cards
- Engineering Library aesthetic
- Credit deduction per question (1 credit each)
- Technique-based practice
- Question bundles (1 credit per question)
- Customizable filters
### IBP Premium (`/course/:slug/ibp/:topicId`) - NEW

- Premium briefing system with 3-Type classification
- Engineering Binder aesthetic with tab navigation
- Tabs: Overview, Type 1, Type 2, Type 3, Finder
- Curated content from `worker/src/data/ibp-content.json`
- Type metadata from `frontend/src/data/ibpTypes.ts`
- Animated transitions with Framer Motion
- 6 components in `frontend/src/components/ibp/`

### Midterm Generator (`/course/:slug/archive/midterm/:difficulty`)

- Custom midterm generation
- Preset configurations
- Costs 2-4 credits based on difficulty


### Midterm Review (`/course/:slug/midterm-review`)

Interactive review system for completed and saved midterms.

**Features:**
- Review saved midterm sessions with progress tracking
- Interactive question navigation with status indicators
- Show/hide solutions with step-by-step explanations
- Completion tracking per question
- Score calculation and performance summary
- Resume incomplete midterms

**Components:**
- `MidtermReview/` - Container components for review flow
  - `MidtermReviewCard.tsx` - Individual question review card
  - `MidtermReviewSession.tsx` - Session management and navigation
  - `MidtermScoreSummary.tsx` - Score breakdown and statistics

---

## Major Features

### 1. Technique Mastery System (29 Techniques)
**Route:** `/course/:slug/technique/:techniqueId`

**4-Phase Learning:**
1. **Recognize** - Flashcards and pattern matching (Spot-It game)
2. **Understand** - Algorithm stepper with explanations
3. **Master** - Progressive problem unlocking
4. **Certified** - Animated mastery seal

**Components:** 28 files in `components/technique-mastery/`

### 2. Pattern Workbench (Master Craftsman's Codex)
**Route:** `/course/:slug/pattern/:patternId`

**4-Phase Journey:**
1. **Recognition** - Heat-reveal interactions
2. **Strategy** - Folding blueprint panels
3. **Practice** - Leather-styled tool cards
4. **Mastery** - Wax seal ceremony

**Components:** 9 codex + 6 workbench components

### 3. Midterm Review System
**Route:** `/course/:slug/midterm-review`

**Features:**
- Interactive question navigation
- Show/hide solutions with step-by-step
- Progress tracking per question
- Score calculation and performance summary
- Resume incomplete midterms

**Components:** 17 files in `components/MidtermReview/`

### 4. Mock Midterm Studio
**Route:** `/course/:slug/mock-midterm-studio`

**Features:**
- Custom midterm creation
- Question selection interface
- Difficulty presets
- Topic filtering

### 5. Admin Dashboard
**Route:** `/admin/*`

**Pages:**
- Dashboard overview with stats
- User management
- Contact form management
- Platform analytics
- Content management
- System health

## Technique Mastery System

### Overview

The Technique Mastery System is a comprehensive learning platform for mastering 29 calculus techniques across 5 sections. Each technique includes recognition training, algorithms, worked examples, common errors, drills, cheat sheets, and mastery criteria.

**Route:** `/course/:slug/technique/:techniqueId`

**29 Techniques Organized by Section:**

**Section 3.1 - Integration by Parts (3 techniques):**
- `integration_by_parts` - Basic Integration by Parts
- `cyclic_integration` - Cyclic Integration by Parts
- `tabular_integration` - Tabular Method

**Section 3.2 - Trigonometric Integrals (4 techniques):**
- `trig_identity` - Trigonometric Identities
- `power_reduction` - Power Reduction Formulas
- `half_angle` - Half-Angle Formulas
- `product_to_sum` - Product-to-Sum Formulas

**Section 3.3 - Trigonometric Substitution (2 techniques):**
- `trigonometric_substitution` - Trig Substitution
- `inverse_trig` - Inverse Trig Integration

**Section 3.4 - Partial Fractions (5 techniques):**
- `partial_fractions_linear` - Partial Fractions (Linear)
- `linear_factors` - Linear Factors
- `irreducible_quadratics` - Irreducible Quadratics
- `repeated_roots` - Repeated Roots
- `polynomial_long_division` - Polynomial Long Division

**Section 3.7 - Improper Integrals (4 techniques):**
- `improper_integral_limit` - Improper Integral Limits
- `comparison_test` - Comparison Test
- `limit_comparison` - Limit Comparison Test
- `p_integrals` - P-Integrals

**Section 4.1 - Directly Integrable DEs (2 techniques):**
- `direct_integration` - Direct Integration
- `initial_value_problem` - Initial Value Problems

**Section 4.2 - Separable DEs (3 techniques):**
- `separation_of_variables` - Separation of Variables
- `implicit_solution` - Implicit Solutions
- `explicit_solution` - Explicit Solutions

**Section 4.5 - Linear First-Order DEs (3 techniques):**
- `integrating_factor` - Integrating Factor Method
- `standard_form` - Standard Form
- `variation_of_parameters` - Variation of Parameters

### Data Structure

Each technique is stored as a JSON file in `frontend/src/data/techniques/` with the following structure:

```typescript
interface Technique {
  id: string;
  name: string;
  section: string;
  description: string;
  recognitionTraining: {
    title: string;
    signals: string[];
    examples: Array<{
      problem: string;
      explanation: string;
      applies: boolean;
    }>;
  };
  algorithm: {
    title: string;
    steps: Array<{
      step: number;
      description: string;
      formula?: string;
      note?: string;
    }>;
  };
  workedExamples: Array<{
    problem: string;
    solution: Array<{
      step: number;
      explanation: string;
      work: string;
    }>;
    answer: string;
    keyInsights: string[];
  }>;
  commonErrors: Array<{
    error: string;
    why: string;
    correct: string;
  }>;
  drills: Array<{
    problem: string;
    hint: string;
    answer: string;
  }>;
  cheatSheet: {
    keyFormulas: string[];
    quickChecks: string[];
    rememberThis: string[];
  };
  masteryCriteria: {
    recognition: string[];
    execution: string[];
    speed: string;
  };
}
```

### Central Loader with Caching

**File:** `frontend/src/data/techniques/index.ts`

```typescript
// Technique loader with caching
const techniqueCache = new Map<string, Technique>();

export async function loadTechnique(techniqueId: string): Promise<Technique> {
  // Check cache first
  if (techniqueCache.has(techniqueId)) {
    return techniqueCache.get(techniqueId)!;
  }

  // Dynamic import
  const module = await import(`./technique-${techniqueId}.json`);
  const technique = module.default;
  
  // Cache for future use
  techniqueCache.set(techniqueId, technique);
  
  return technique;
}

export async function loadAllTechniques(): Promise<Technique[]> {
  const techniqueIds = [
    'integration_by_parts', 'cyclic_integration', 'tabular_integration',
    'trig_identity', 'power_reduction', 'half_angle', 'product_to_sum',
    'trigonometric_substitution', 'inverse_trig',
    'partial_fractions_linear', 'linear_factors', 'irreducible_quadratics',
    'repeated_roots', 'polynomial_long_division',
    'improper_integral_limit', 'comparison_test', 'limit_comparison', 'p_integrals',
    'direct_integration', 'initial_value_problem',
    'separation_of_variables', 'implicit_solution', 'explicit_solution',
    'integrating_factor', 'standard_form', 'variation_of_parameters'
  ];

  return Promise.all(techniqueIds.map(loadTechnique));
}
```

### TechniqueMastery Page (1123 lines)

**File:** `frontend/src/pages/course/TechniqueMastery.tsx`

The TechniqueMastery page is a comprehensive learning interface with 6 tabs:

**1. Overview Tab**
- Technique description
- Section information
- Recognition signals
- When to use this technique

**2. Algorithm Tab**
- Step-by-step algorithm
- Formulas with LaTeX rendering
- Notes and warnings
- Visual aids

**3. Examples Tab**
- Worked examples with detailed solutions
- Step-by-step explanations
- Key insights highlighted
- Multiple difficulty levels

**4. Practice Tab**
- Drill problems
- Hints available on demand
- Answers with explanations
- Progress tracking

**5. Common Errors Tab**
- Typical mistakes students make
- Why the error occurs
- Correct approach
- Prevention strategies

**6. Cheat Sheet Tab**
- Key formulas
- Quick checks
- Memory aids
- Mastery criteria

**Component Structure:**

```typescript
export default function TechniqueMastery() {
  const { techniqueId } = useParams();
  const [technique, setTechnique] = useState<Technique | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'algorithm' | 'examples' | 'practice' | 'errors' | 'cheat'>('overview');
  const [progress, setProgress] = useState<TechniqueProgress>({
    masteryLevel: 'not-started',
    completedDrills: [],
    lastPracticed: null,
    timeSpent: 0
  });

  useEffect(() => {
    loadTechnique(techniqueId).then(setTechnique);
    loadProgress(techniqueId).then(setProgress);
  }, [techniqueId]);

  return (
    <div className="technique-mastery">
      <TechniqueHeader technique={technique} progress={progress} />
      
      <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />
      
      <TabContent>
        {activeTab === 'overview' && <OverviewTab technique={technique} />}
        {activeTab === 'algorithm' && <AlgorithmTab technique={technique} />}
        {activeTab === 'examples' && <ExamplesTab technique={technique} />}
        {activeTab === 'practice' && <PracticeTab technique={technique} progress={progress} />}
        {activeTab === 'errors' && <ErrorsTab technique={technique} />}
        {activeTab === 'cheat' && <CheatSheetTab technique={technique} />}
      </TabContent>
    </div>
  );
}
```

### Technique Mastery Components

Supporting components for the Technique Mastery System:

- `TechniqueCard.tsx` - Technique preview card with mastery status
- `TechniqueNavigator.tsx` - Section-based technique navigation
- `TechniqueProgress.tsx` - Progress indicator component
- `TechniqueFilter.tsx` - Filter techniques by section/mastery


### Progress Tracking

Progress is tracked in localStorage with the following structure:

```typescript
interface TechniqueProgress {
  masteryLevel: 'not-started' | 'learning' | 'practicing' | 'mastered';
  completedDrills: string[];  // IDs of completed drill problems
  lastPracticed: number | null;  // Timestamp
  timeSpent: number;  // Total seconds spent
  recognitionScore: number;  // 0-100
  executionScore: number;  // 0-100
}

// Stored in localStorage
const progressKey = `technique-progress-${techniqueId}`;
localStorage.setItem(progressKey, JSON.stringify(progress));
```

### Mastery Level Calculation

```typescript
function calculateMasteryLevel(progress: TechniqueProgress): MasteryLevel {
  const { completedDrills, recognitionScore, executionScore, timeSpent } = progress;
  
  // Not started
  if (completedDrills.length === 0 && timeSpent < 60) {
    return 'not-started';
  }
  
  // Learning (< 50% drills, < 60% scores)
  if (completedDrills.length < totalDrills * 0.5 || 
      recognitionScore < 60 || 
      executionScore < 60) {
    return 'learning';
  }
  
  // Practicing (50-80% drills, 60-80% scores)
  if (completedDrills.length < totalDrills * 0.8 || 
      recognitionScore < 80 || 
      executionScore < 80) {
    return 'practicing';
  }
  
  // Mastered (>80% drills, >80% scores, >30 min practice)
  if (completedDrills.length >= totalDrills * 0.8 && 
      recognitionScore >= 80 && 
      executionScore >= 80 && 
      timeSpent >= 1800) {
    return 'mastered';
  }
  
  return 'practicing';
}
```

### TypeScript Types

**File:** `frontend/src/types/technique.ts`

```typescript
export interface Technique {
  id: string;
  name: string;
  section: string;
  description: string;
  recognitionTraining: RecognitionTraining;
  algorithm: Algorithm;
  workedExamples: WorkedExample[];
  commonErrors: CommonError[];
  drills: Drill[];
  cheatSheet: CheatSheet;
  masteryCriteria: MasteryCriteria;
}

export interface RecognitionTraining {
  title: string;
  signals: string[];
  examples: RecognitionExample[];
}

export interface RecognitionExample {
  problem: string;
  explanation: string;
  applies: boolean;
}

export interface Algorithm {
  title: string;
  steps: AlgorithmStep[];
}

export interface AlgorithmStep {
  step: number;
  description: string;
  formula?: string;
  note?: string;
}

export interface WorkedExample {
  problem: string;
  solution: SolutionStep[];
  answer: string;
  keyInsights: string[];
}

export interface SolutionStep {
  step: number;
  explanation: string;
  work: string;
}

export interface CommonError {
  error: string;
  why: string;
  correct: string;
}

export interface Drill {
  problem: string;
  hint: string;
  answer: string;
}

export interface CheatSheet {
  keyFormulas: string[];
  quickChecks: string[];
  rememberThis: string[];
}

export interface MasteryCriteria {
  recognition: string[];
  execution: string[];
  speed: string;
}

export interface TechniqueProgress {
  masteryLevel: 'not-started' | 'learning' | 'practicing' | 'mastered';
  completedDrills: string[];
  lastPracticed: number | null;
  timeSpent: number;
  recognitionScore: number;
  executionScore: number;
}
```

### Integration with Course Pages

Techniques are accessible from multiple entry points:

**1. Course Analysis Page**
- Each section shows available techniques
- Click technique name to open TechniqueMastery page

**2. Practice Page**
- Filter questions by technique
- "Learn Technique" button opens TechniqueMastery page

**3. Question Page**
- Shows techniques used in question
- Click technique tag to open TechniqueMastery page

**4. Dashboard**
- "Continue Learning" section shows in-progress techniques
- Progress bars show mastery level

### Example: Integration by Parts Technique

```json
{
  "id": "integration_by_parts",
  "name": "Integration by Parts",
  "section": "3.1",
  "description": "A technique for integrating products of functions using the formula ∫u dv = uv - ∫v du",
  "recognitionTraining": {
    "title": "When to Use Integration by Parts",
    "signals": [
      "Product of two different types of functions (polynomial × exponential, polynomial × trig, etc.)",
      "Logarithmic functions (ln x)",
      "Inverse trig functions (arctan x, arcsin x)",
      "Product where one function becomes simpler when differentiated"
    ],
    "examples": [
      {
        "problem": "∫ x e^x dx",
        "explanation": "Product of polynomial (x) and exponential (e^x). Polynomial becomes simpler when differentiated.",
        "applies": true
      },
      {
        "problem": "∫ x^2 dx",
        "explanation": "Single polynomial function. Use power rule instead.",
        "applies": false
      }
    ]
  },
  "algorithm": {
    "title": "Integration by Parts Algorithm",
    "steps": [
      {
        "step": 1,
        "description": "Identify u and dv using LIATE rule",
        "formula": "LIATE: Logarithmic, Inverse trig, Algebraic, Trigonometric, Exponential",
        "note": "Choose u as the function that appears first in LIATE"
      },
      {
        "step": 2,
        "description": "Differentiate u to get du",
        "formula": "du = u' dx"
      },
      {
        "step": 3,
        "description": "Integrate dv to get v",
        "formula": "v = ∫ dv"
      },
      {
        "step": 4,
        "description": "Apply the integration by parts formula",
        "formula": "∫ u dv = uv - ∫ v du"
      },
      {
        "step": 5,
        "description": "Evaluate the remaining integral",
        "note": "May need to apply integration by parts again for cyclic patterns"
      }
    ]
  },
  "workedExamples": [
    {
      "problem": "∫ x e^x dx",
      "solution": [
        {
          "step": 1,
          "explanation": "Choose u and dv using LIATE",
          "work": "u = x (Algebraic), dv = e^x dx (Exponential)"
        },
        {
          "step": 2,
          "explanation": "Find du and v",
          "work": "du = dx, v = e^x"
        },
        {
          "step": 3,
          "explanation": "Apply formula",
          "work": "∫ x e^x dx = x e^x - ∫ e^x dx"
        },
        {
          "step": 4,
          "explanation": "Evaluate remaining integral",
          "work": "= x e^x - e^x + C"
        }
      ],
      "answer": "x e^x - e^x + C = e^x(x - 1) + C",
      "keyInsights": [
        "Polynomial (x) becomes simpler when differentiated (dx)",
        "Exponential (e^x) stays the same when integrated",
        "Factor out e^x at the end for cleaner answer"
      ]
    }
  ],
  "commonErrors": [
    {
      "error": "Choosing u and dv incorrectly (violating LIATE)",
      "why": "Makes the integral more complicated instead of simpler",
      "correct": "Always follow LIATE rule: choose u as the function that appears first"
    },
    {
      "error": "Forgetting the constant of integration C",
      "why": "Indefinite integrals always have an arbitrary constant",
      "correct": "Always add + C at the end"
    }
  ],
  "drills": [
    {
      "problem": "∫ x cos(x) dx",
      "hint": "Use LIATE: u = x, dv = cos(x) dx",
      "answer": "x sin(x) + cos(x) + C"
    },
    {
      "problem": "∫ x^2 e^x dx",
      "hint": "Apply integration by parts twice",
      "answer": "e^x(x^2 - 2x + 2) + C"
    }
  ],
  "cheatSheet": {
    "keyFormulas": [
      "∫ u dv = uv - ∫ v du",
      "LIATE: Logarithmic, Inverse trig, Algebraic, Trigonometric, Exponential"
    ],
    "quickChecks": [
      "Is it a product of two functions?",
      "Does one function become simpler when differentiated?",
      "Did I follow LIATE for choosing u?"
    ],
    "rememberThis": [
      "LIATE rule prevents making integrals harder",
      "Polynomial × exponential: polynomial is always u",
      "ln(x) is always u (it simplifies to 1/x when differentiated)"
    ]
  },
  "masteryCriteria": {
    "recognition": [
      "Can identify when integration by parts is needed",
      "Can correctly apply LIATE rule",
      "Can recognize cyclic patterns"
    ],
    "execution": [
      "Can correctly choose u and dv",
      "Can apply the formula without errors",
      "Can handle repeated integration by parts"
    ],
    "speed": "Complete standard problems in 5-8 minutes"
  }
}
```

---

## Master Craftsman's Codex (Pattern Workbench)

### Overview

The Master Craftsman's Codex is a complete redesign of the Pattern Workbench feature, transforming it from beige boxes into an immersive workshop experience. Mathematical patterns are treated as blueprints for mastery, with students progressing through a 4-phase learning journey.

**Route:** `/course/:slug/pattern/:patternId`

**Design Concept:**
Workshop aesthetic where mathematical patterns are treated as blueprints for mastery. The interface transforms learning into a craftsperson's journey through recognition, strategy, practice, and mastery.

**Color Palette:**
```css
--wood-dark: #2d1f12;        /* Workshop bench background */
--wood-medium: #3d2f22;      /* Secondary wood surfaces */
--blueprint-paper: #e8e4d9;  /* Technical drawing background */
--blueprint-ink: #1a3a5c;    /* Blueprint lines and text */
--brass-accent: #c9a961;     /* Metal fittings and highlights */
--brass-dark: #a08040;       /* Darker brass for contrast */
--wax-seal: #8B0000;         /* Mastery certification seals */
--leather-brown: #4a3728;    /* Tool roll and straps */
```

### 4-Phase Learning Journey

| Phase | Name | Component | Interaction | Visual Metaphor |
|-------|------|-----------|-------------|-----------------|
| 1 | Recognition | PhaseRecognition | Heat-reveal click | Warming the metal |
| 2 | Strategy | PhaseStrategy | Folding blueprint panels | Unfolding plans |
| 3 | Practice | PhasePractice | Leather tool roll | Craftsman's tools |
| 4 | Mastery | PhaseMastery | Wax seal ceremony | Master certification |

### Components

**1. BlueprintSheet.tsx**
3D unfold animation for strategy panels using CSS perspective transforms.

```typescript
interface BlueprintSheetProps {
  isOpen: boolean;
  children: React.ReactNode;
  onToggle: () => void;
}
```

**2. HeatRevealText.tsx**
Click-to-reveal recognition training with heat shimmer effects.

```typescript
interface HeatRevealTextProps {
  text: string;
  isRevealed: boolean;
  onReveal: () => void;
  hint?: string;
}
```

**3. FoldingPanel.tsx**
Animated accordion panels with 3D perspective transforms.

```typescript
interface FoldingPanelProps {
  title: string;
  children: React.ReactNode;
  isExpanded: boolean;
  onToggle: () => void;
}
```

**4. ToolCard.tsx**
Leather-styled cards for practice tools with texture overlays.

```typescript
interface ToolCardProps {
  tool: {
    name: string;
    description: string;
    icon: string;
    action: () => void;
  };
}
```

**5. WaxSeal.tsx**
Animated seal stamp for mastery achievement with drip and press animations.

```typescript
interface WaxSealProps {
  isStamped: boolean;
  onStamp: () => void;
  label: string;
}
```

**6. Phase Components**
- PhaseRecognition.tsx - Container for recognition phase
- PhaseStrategy.tsx - Container for strategy phase
- PhasePractice.tsx - Container for practice phase
- PhaseMastery.tsx - Container for mastery phase

### Animation Principles

- **3D Perspective Transforms**: Blueprint panels unfold with realistic depth
- **Heat Shimmer Effects**: CSS animations create warming metal effect
- **Leather Texture Overlays**: Background patterns for tool roll aesthetic
- **Wax Drip and Stamp**: Sequential animations for mastery ceremony
- **Wood Grain Backgrounds**: Subtle textures for workshop atmosphere

### Usage Example

```typescript
import { PatternWorkbench } from '../pages/course/PatternWorkbench';

// In router
<Route path="pattern/:patternId" element={<PatternWorkbench />} />

// PatternWorkbench renders 4 phases
export default function PatternWorkbench() {
  const [currentPhase, setCurrentPhase] = useState(1);
  const [recognitionRevealed, setRecognitionRevealed] = useState(false);
  const [strategyOpen, setStrategyOpen] = useState(false);
  const [masteryStamped, setMasteryStamped] = useState(false);

  return (
    <div className="workshop-container bg-wood-dark">
      <PhaseRecognition
        isActive={currentPhase === 1}
        onComplete={() => setCurrentPhase(2)}
      />
      <PhaseStrategy
        isActive={currentPhase === 2}
        onComplete={() => setCurrentPhase(3)}
      />
      <PhasePractice
        isActive={currentPhase === 3}
        onComplete={() => setCurrentPhase(4)}
      />
      <PhaseMastery
        isActive={currentPhase === 4}
        onComplete={() => handleMasteryComplete()}
      />
    </div>
  );
}
```

---

## Topic Analysis Data System

### Overview

The Topic Analysis Data System provides curated pattern analysis for 7 major calculus topics. Each topic has a JSON file with meta information, patterns, recognition signals, efficiency tricks, and worked examples.

**Location:** `topic analysis data/` (root directory)

**7 Topic Files:**

1. **ibp.json** - Integration by Parts (3 types)
2. **trig_integration.json** - Trigonometric Integrals
3. **trig_sub.json** - Trigonometric Substitution
4. **partial_fractions.json** - Partial Fractions
5. **separable_DE.json** - Separable Differential Equations
6. **linear_DE.json** - Linear First-Order DEs
7. **improper_integrals.json** - Improper Integrals

### Data Structure

```typescript
interface TopicAnalysis {
  meta: {
    displayName: string;
    courseContext: string;
    professorMethodology: string;
    coreFormula: string;
  };
  patterns: Pattern[];
}

interface Pattern {
  patternName: string;
  recognitionSignals: string[];
  canonicalForm: string;
  efficiencyTricks: string[];
  commonPitfalls: string[];
  workedExamples: WorkedExample[];
}
```

### Example: Integration by Parts (ibp.json)

```json
{
  "meta": {
    "displayName": "Integration by Parts",
    "courseContext": "MTH240 Section 3.1",
    "professorMethodology": "LIATE rule emphasis, tabular method for repeated applications",
    "coreFormula": "∫ u dv = uv - ∫ v du"
  },
  "patterns": [
    {
      "patternName": "Type 1: Polynomial × Exponential",
      "recognitionSignals": [
        "Product of polynomial and e^x",
        "Polynomial degree decreases with each application",
        "Exponential stays constant"
      ],
      "canonicalForm": "∫ x^n e^x dx",
      "efficiencyTricks": [
        "Use tabular method for n ≥ 2",
        "Always choose polynomial as u",
        "Factor out e^x at the end"
      ],
      "commonPitfalls": [
        "Choosing e^x as u (makes integral harder)",
        "Forgetting to apply formula n times for x^n"
      ],
      "workedExamples": [
        {
          "problem": "∫ x^2 e^x dx",
          "solution": "Apply IBP twice: u=x^2, dv=e^x dx → x^2 e^x - 2∫ x e^x dx → x^2 e^x - 2(x e^x - e^x) + C = e^x(x^2 - 2x + 2) + C",
          "keyInsight": "Each application reduces polynomial degree by 1"
        }
      ]
    },
    {
      "patternName": "Type 2: Polynomial × Trigonometric",
      "recognitionSignals": [
        "Product of polynomial and sin/cos",
        "Alternating signs in repeated applications",
        "Trig function oscillates between sin and cos"
      ],
      "canonicalForm": "∫ x^n sin(x) dx or ∫ x^n cos(x) dx",
      "efficiencyTricks": [
        "Track sign changes carefully",
        "Use tabular method with alternating signs",
        "Remember: d/dx[sin] = cos, d/dx[cos] = -sin"
      ],
      "commonPitfalls": [
        "Sign errors in alternating terms",
        "Forgetting negative sign when differentiating cos"
      ],
      "workedExamples": [
        {
          "problem": "∫ x sin(x) dx",
          "solution": "u=x, dv=sin(x)dx → -x cos(x) + ∫ cos(x) dx = -x cos(x) + sin(x) + C",
          "keyInsight": "Single application needed for linear polynomial"
        }
      ]
    },
    {
      "patternName": "Type 3: Cyclic Integration",
      "recognitionSignals": [
        "Product of e^x and sin/cos",
        "Integral reappears after two applications",
        "Solve algebraically for original integral"
      ],
      "canonicalForm": "∫ e^x sin(x) dx or ∫ e^x cos(x) dx",
      "efficiencyTricks": [
        "Apply IBP twice, always choosing same function as u",
        "Set up equation: I = ... + cI",
        "Solve for I algebraically"
      ],
      "commonPitfalls": [
        "Switching u and dv choices between applications",
        "Forgetting to account for coefficient when solving for I"
      ],
      "workedExamples": [
        {
          "problem": "∫ e^x sin(x) dx",
          "solution": "Let I = ∫ e^x sin(x) dx. Apply IBP twice: I = e^x sin(x) - e^x cos(x) - I → 2I = e^x(sin(x) - cos(x)) → I = (e^x/2)(sin(x) - cos(x)) + C",
          "keyInsight": "Integral appears on both sides, solve algebraically"
        }
      ]
    }
  ]
}
```

### Usage in Frontend

Topic analysis data is loaded dynamically when viewing topic details:

```typescript
// Load topic analysis data
async function loadTopicAnalysis(topicId: string) {
  const response = await fetch(`/topic analysis data/${topicId}.json`);
  const data = await response.json();
  return data;
}

// Display patterns
function TopicAnalysisView({ topicId }: { topicId: string }) {
  const [analysis, setAnalysis] = useState<TopicAnalysis | null>(null);

  useEffect(() => {
    loadTopicAnalysis(topicId).then(setAnalysis);
  }, [topicId]);

  return (
    <div>
      <h2>{analysis?.meta.displayName}</h2>
      <p>{analysis?.meta.professorMethodology}</p>
      
      {analysis?.patterns.map(pattern => (
        <PatternCard key={pattern.patternName} pattern={pattern} />
      ))}
    </div>
  );
}
```

---

## Component Organization

### Reusable Components

```typescript
// components/Navbar.tsx
export default function Navbar({ credits, plan, userName }: NavbarProps) {
  return (
    <nav className="border-b border-ink-black/10">
      <div className="flex items-center justify-between px-8 py-4">
        <Link to="/dashboard">Arkived</Link>
        <div className="flex items-center gap-4">
          <span>{plan === 'unlimited' ? 'UNLIMITED' : `${credits} CREDITS`}</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </div>
    </nav>
  );
}
```

### Layout Components

```typescript
// layouts/CourseLayout.tsx
export default function CourseLayout() {
  const { slug } = useParams();
  
  return (
    <div className="min-h-screen bg-paper-cream">
      <Navbar />
      <CourseNav slug={slug} />
      <main>
        <Outlet />  {/* Nested routes render here */}
      </main>
    </div>
  );
}
```

## Development Workflow

### Local Development

```bash
# Install dependencies
npm install

# Start dev server (with API proxy)
npm run dev

# Access at http://localhost:5173
```

### Vite Configuration

```typescript
// vite.config.ts
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'https://arkived.clawdbotinstaller.workers.dev',
        changeOrigin: true,
        secure: true,
      },
    },
  },
});
```

### Environment Variables

```bash
# .env.local
VITE_API_URL=http://localhost:8787  # For local worker development
# or leave empty to use proxy
```

### Visual Testing
```bash
npm run visual:core       # Core visual tests
npm run visual:full       # Full visual suite
npm run visual:clean      # Clean artifacts
npm run visual:registry   # Validate registry
npm run visual:report     # Generate report
```

### Validation
```bash
npm run validate:latex    # LaTeX validation
npm run validate:topics   # Topic JSON schema
npm run validate:techniques # Technique JSON
npm run validate:patterns   # Pattern JSON
npm run validate:quizzes    # Quiz integrity
```

### Quality
```bash
npm run quality:check     # Full quality pipeline
npm run coverage:report   # Midterm coverage
```

## Build and Deployment

### Production Build

```bash
# Build for production
npm run build

# Output: dist/
# - index.html
# - assets/
#   - *.js
#   - *.css
```

### Deployment to Cloudflare Pages

```bash
# Build command
npm run build

# Output directory
dist

# Environment variables (Cloudflare Pages dashboard)
# None required (API_URL defaults to same origin)
```

## Best Practices

### 1. Type Safety

```typescript
// Define types for API responses
interface User {
  id: string;
  email: string;
  credits: number;
  plan: 'free' | 'starter' | 'unlimited';
}

// Use types in components
const [user, setUser] = useState<User | null>(null);
```

### 2. Error Handling

```typescript
try {
  const data = await apiGet('/api/courses');
  setCourses(data.courses);
} catch (error) {
  console.error('Failed to load courses:', error);
  setError('Failed to load courses. Please try again.');
}
```

### 3. Loading States

```typescript
const [isLoading, setIsLoading] = useState(true);

useEffect(() => {
  const load = async () => {
    setIsLoading(true);
    try {
      const data = await apiGet('/api/courses');
      setCourses(data.courses);
    } finally {
      setIsLoading(false);
    }
  };
  load();
}, []);

if (isLoading) return <LoadingSpinner />;
```

### 4. Accessibility

```typescript
<button
  onClick={handleClick}
  aria-label="Open analysis"
  tabIndex={0}
  onKeyDown={(e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  }}
>
  Analyze
</button>
```

### 5. Performance

```typescript
// Lazy load routes
const CourseAnalysis = lazy(() => import('./pages/course/CourseAnalysis'));

// Memoize expensive computations
const sortedCourses = useMemo(() => {
  return courses.sort((a, b) => b.examCount - a.examCount);
}, [courses]);

// Debounce search input
const debouncedSearch = useDebouncedCallback((value) => {
  setSearchQuery(value);
}, 300);
```

### Animation Performance
- Use `transform` and `opacity` for animations
- Avoid animating `width`, `height`, `top`, `left`
- Use `will-change` sparingly
- Implement `prefers-reduced-motion` support

## Testing

### Manual Testing Checklist

- [ ] Login/logout flow
- [ ] Protected route redirection
- [ ] Credit deduction
- [ ] API error handling
- [ ] Responsive design (mobile/tablet/desktop)
- [ ] Accessibility (keyboard navigation, screen readers)

### Browser Testing

- Chrome/Edge (Chromium)
- Firefox
- Safari (macOS/iOS)

## Troubleshooting

### Common Issues

**Issue**: API requests fail with CORS error
- **Solution**: Check Vite proxy configuration or CORS settings in worker

**Issue**: Routes return 404 on refresh
- **Solution**: Ensure SPA fallback is configured in Cloudflare Pages

**Issue**: Styles not applying
- **Solution**: Check Tailwind configuration and ensure classes are not purged

**Issue**: Session not persisting
- **Solution**: Check localStorage and token validation logic

## Future Enhancements

1. **Progressive Web App (PWA)**: Add service worker for offline support
2. **Dark Mode**: Implement theme switching
3. **Internationalization**: Add multi-language support
4. **Analytics**: Track user behavior and feature usage
5. **Real-time Updates**: WebSocket for live notifications
6. **Optimistic UI**: Update UI before API confirmation
7. **Code Splitting**: Further optimize bundle size
8. **Spaced Repetition**: Implement SRS algorithm for technique review
9. **Collaborative Learning**: Share progress with study groups
10. **Mobile App**: Native iOS/Android apps

---

**Last Updated:** February 24, 2026
**Last Verified:** February 24, 2026
**Version:** 1.3

**Major Features Added:**
- ✅ Master Craftsman's Codex - Pattern Workbench redesign with 4-phase journey
- ✅ 9 Codex components (BlueprintSheet, HeatRevealText, FoldingPanel, ToolCard, WaxSeal, PhaseRecognition, PhaseStrategy, PhasePractice, PhaseMastery)
- ✅ Technique Mastery System (29 techniques)
- ✅ Topic Analysis Data (7 JSON files)
- ✅ Enhanced dependencies (React 19.2.0, Vite 7.2.4, Tailwind 4.0.0)
- ✅ TechniqueMastery page (1123 lines)
- ✅ Progress tracking with localStorage
- ✅ Mastery level calculation
- ✅ 6-tab learning interface
- ✅ Landing Page scroll smoothness optimizations
- ✅ Account Management (secure deletion, password change with verification)
- ✅ Admin Dashboard (6 pages)
- ✅ Mock Midterm Studio
- ✅ Midterm Review System (17 components)
- ✅ Visual testing suite
- ✅ Validation scripts (LaTeX, topics, techniques, patterns, quizzes)
