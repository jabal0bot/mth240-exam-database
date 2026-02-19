# Claude AI Project Guide - Arkived (Exam Prep Platform)

> **Last Updated**: 2026-02-18
> **Status**: Production-Ready (v1.0)

---

## Quick Reference

| Aspect | Value |
|--------|-------|
| **Project Name** | Arkived (Exam Prep Platform) |
| **Tech Stack** | React 19, TypeScript, Tailwind CSS 4, Cloudflare Workers, Hono, D1 |
| **Design Aesthetic** | Engineering Library (paper-cream, blueprint-navy, stamp-red) |
| **Main Course** | MTH240 - Calculus 2 |
| **Test Account** | test@example.com / test123 |
| **Production URL** | https://arkived.org |
| **Worker URL** | https://arkived.clawdbotinstaller.workers.dev |

---

## Project Structure

### Frontend Architecture

```
frontend/src/
├── components/
│   ├── ui/                  # 54 shadcn/ui primitives
│   ├── archive/             # Question browser (13 files)
│   ├── technique-mastery/   # 4-phase learning (28 files)
│   ├── pattern-workbench/   # Pattern exploration (6 files)
│   ├── MidtermReview/       # Review mode (17 files)
│   ├── codex/               # Blueprint-themed UI (9 files)
│   ├── TopicBriefing/       # Topic analysis (10 files)
│   ├── IBP/                 # Integration by Parts (9 files)
│   ├── profile/             # Profile page (18 files)
│   ├── analysis/            # Course analysis (6 files)
│   ├── patterns/            # Pattern display (4 files)
│   ├── midterm/             # Midterm session (2 files)
│   ├── animations/          # Reusable animations (5 files)
│   ├── auth/                # Auth layout (1 file)
│   ├── access/              # Feature gating (1 file)
│   └── technique/           # Technique drills (2 files)
├── sections/                # Landing page sections (8 files)
├── layouts/
│   └── CourseLayout.tsx     # Course page shell with nav
├── contexts/
│   └── AuthContext.tsx      # Global auth state
├── lib/
│   ├── api.ts               # API client with ApiError
│   ├── animations.ts        # Animation constants
│   ├── midterm*.ts          # Midterm logic modules
│   └── studyProgress.ts     # Progress tracking
├── pages/
│   ├── course/              # Course feature pages
│   │   ├── CourseHome.tsx          # Course landing
│   │   ├── CourseArchive.tsx       # Unified archive (3 modes)
│   │   ├── CourseMidterm.tsx       # Active midterm session
│   │   ├── CourseAnalysis.tsx      # Course overview
│   │   ├── CourseAnalysisChapter.tsx
│   │   ├── TopicAnalysisDetail.tsx # CODEX 14-element briefing
│   │   ├── PatternWorkbench.tsx    # 4-phase pattern learning
│   │   ├── TechniqueMastery.tsx    # 4-phase technique mastery
│   │   ├── QuestionPage.tsx
│   │   ├── CourseMidtermReview.tsx
│   │   └── PastExams.tsx           # Real exam practice
│   ├── LoginPage.tsx
│   ├── SignupPage.tsx
│   ├── DashboardPage.tsx
│   ├── ProfilePage.tsx
│   ├── UpgradePage.tsx
│   └── LandingPage.tsx
└── data/
    ├── techniqueMetadata.ts       # 30+ technique definitions
    ├── patterns.json              # Pattern definitions
    ├── midtermPresets.ts          # Midterm configurations
    └── techniques/                # 29 technique JSON files
```

### Backend Architecture

```
worker/src/
├── index.ts              # Main API (Hono + D1) - 63 endpoints
└── data/
    ├── ibp-content.json
    └── patternWorkbenchSeed.ts
```

---

## Route Architecture

### Public Routes (7)
| Route | Component | Purpose |
|-------|-----------|---------|
| `/` | LandingPage | Marketing landing |
| `/signup` | SignupPage | Registration |
| `/login` | LoginPage | Authentication |
| `/forgot-password` | ForgotPasswordPage | Password reset request |
| `/reset-password` | ResetPasswordPage | Password reset completion |
| `/terms` | TermsPage | Terms of service |
| `/privacy` | PrivacyPage | Privacy policy |

### Protected Routes (9)
| Route | Component | Purpose |
|-------|-----------|---------|
| `/dashboard` | DashboardPage | User home, course selection |
| `/upgrade` | UpgradePage | Subscription/payment |
| `/success` | SuccessPage | Payment confirmation |
| `/profile` | ProfilePage | Account settings |
| `/course/:slug` | CourseHome | Course landing (nested) |
| `/course/:slug/analysis` | CourseAnalysis | Course overview |
| `/course/:slug/analysis/:topicId` | TopicAnalysisDetail | Topic briefing |
| `/course/:slug/archive` | CourseArchive | Unified archive interface |
| `/course/:slug/archive/midterm/:difficulty` | CourseMidterm | Active midterm |

### Course Nested Routes
```tsx
<Route path="/course/:slug" element={<CourseLayout />}>
  <Route index element={<CourseHome />} />
  <Route path="analysis" element={<CourseAnalysis />} />
  <Route path="analysis/:topicId" element={<TopicAnalysisDetail />} />
  <Route path="archive" element={<CourseArchive />} />
  <Route path="archive/midterm/:difficulty" element={<CourseMidterm />} />
  <Route path="pattern/:patternId" element={<PatternWorkbench />} />
  <Route path="technique/:techniqueId" element={<TechniqueMastery />} />
  <Route path="question/:id" element={<QuestionPage />} />
  <Route path="past-exams" element={<PastExams />} />
</Route>
```

---

## Auth System

### AuthContext API
```tsx
const {
  isAuthenticated,    // boolean
  isLoading,          // boolean
  user,               // User | null
  login,              // (email, password) => Promise<void>
  logout,             // () => void
  refreshUser         // () => Promise<void>
} = useAuth();
```

### ProtectedRoute Pattern
```tsx
function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <LoadingScreen />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}
```

### Session Management
- **Storage**: HTTP-only cookie
- **Validation**: `/api/auth/me` on app load
- **Credit Sync**: CustomEvent `credits-updated` for real-time balance
- **Security**: PBKDF2 password hashing (100k iterations)
- **Rate Limiting**: 5 login attempts per 60 seconds

---

## API Endpoints

### Public Endpoints (14)
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Health check |
| `/api/stats` | GET | Platform statistics |
| `/api/featured-question` | GET | Random featured question |
| `/api/courses` | GET | List active courses |
| `/api/topics` | GET | List topics with counts |
| `/api/topics/:topicId/public` | GET | Public topic details |
| `/api/questions/public` | GET | Public question list |
| `/api/pattern-workbench/patterns` | GET | List patterns |
| `/api/pattern-workbench/patterns/:patternId` | GET | Pattern details |
| `/api/contact` | POST | Contact form |
| `/api/auth/register` | POST | User registration |
| `/api/auth/login` | POST | User login |
| `/api/auth/forgot-password` | POST | Request password reset |
| `/api/auth/reset-password` | POST | Reset password |

### Authenticated Endpoints (42)
| Endpoint | Method | Credits | Description |
|----------|--------|---------|-------------|
| `/api/auth/me` | GET | - | Current user |
| `/api/auth/logout` | POST | - | Logout |
| `/api/credits/balance` | GET | - | Credit balance |
| `/api/credits/transactions` | GET | - | Transaction history |
| `/api/user/stats` | GET | - | User statistics |
| `/api/user/delete-account` | POST | - | Delete account |
| `/api/courses/:id/analysis` | GET | 2 | Course analysis |
| `/api/courses/:id/analysis-detailed` | GET | 2 | Detailed analysis |
| `/api/courses/:id/topics` | GET | - | List topics |
| `/api/questions/bundle` | POST | 1 | Get 3 questions |
| `/api/questions/practice` | POST | 1/q | Practice questions |
| `/api/midterm/generate` | POST | 2-4 | Generate midterm |
| `/api/midterm/saved` | GET | - | List saved midterms |
| `/api/stripe/*` | Various | - | Payment management |

### Credit Costs
| Action | Cost | Notes |
|--------|------|-------|
| Question bundle (3) | 1 credit | - |
| Practice question | 1 credit | Per question |
| Course analysis | 2 credits | - |
| Detailed analysis | 2 credits | - |
| Midterm (Quick) | 2 credits | 5 questions |
| Midterm (Standard) | 3 credits | 7 questions |
| Midterm (Deep) | 4 credits | 10 questions |

---

## Design System

### Color Palette (Exact Values)

| Token | Hex | Usage |
|-------|-----|-------|
| `paper-base` | `#F3EEE3` | Main background with grid |
| `paper-cream` | `#F5F1E8` | Standard paper |
| `paper-aged` | `#EDE8DC` | Aged/cards |
| `paper-surface` | `#F8F3E8` | Card surfaces |
| `ink-black` | `#1A1A2E` | Primary text |
| `ink-muted` | `#5A657A` | Secondary text |
| `blueprint-navy` | `#1E3A5F` | Technical labels |
| `gold` | `#D9B45A` | Focus states, accents |
| `stamp-red` | `#C53030` | Errors, alerts |
| `forest-green` | `#22543D` | Success |

### Typography

| Font | Usage |
|------|-------|
| `font-serif` (Source Serif 4) | Headlines, body text |
| `font-sans` (Inter) | UI elements |
| `font-mono` (JetBrains Mono) | Code, labels, data |
| `font-condensed` (IBM Plex Sans Condensed) | Uppercase labels |

**Label Pattern:**
```tsx
className="text-[10px] font-mono font-bold text-ink-muted uppercase tracking-[0.2em]"
```

### Component Patterns

**Paper Form Input:**
```tsx
<input
  className="w-full bg-transparent border-b border-ink-black/20 py-2.5
             text-ink-black font-mono text-sm
             placeholder:text-ink-muted/50
             focus:outline-none focus:border-b-gold transition-all duration-200"
/>
```

**Lever-Style 3D Button:**
```tsx
<motion.button whileHover={{ y: -1 }} whileTap={{ y: 2 }}>
  <div className="absolute inset-0 bg-ink-black/80 rounded-sm translate-y-1.5" />
  <div className="relative bg-ink-black text-paper-surface
                  shadow-[0_4px_0_#0f1623,0_5px_10px_rgba(0,0,0,0.3)]
                  active:shadow-[0_0_0_#0f1623,inset_0_2px_5px_rgba(0,0,0,0.2)]
                  active:translate-y-[2px]">
    Button Text
  </div>
</motion.button>
```

**Error Seal:**
```tsx
<div className="bg-stamp-red/10 border-2 border-stamp-red/40 px-4 py-3">
  {/* Stamp texture overlay with SVG noise mask */}
</div>
```

**Blueprint Grid Background:**
```css
background-color: #F3EEE3;
background-image:
  linear-gradient(rgba(27, 34, 51, 0.06) 1px, transparent 1px),
  linear-gradient(90deg, rgba(27, 34, 51, 0.06) 1px, transparent 1px);
background-size: 40px 40px;
```

---

## Animation System

### Constants
```ts
// lib/animations.ts
export const EASING = {
  entrance: [0.0, 0, 0.2, 1],      // Decelerate
  smooth: [0.4, 0, 0.2, 1],        // Standard
  bounce: [0.68, -0.55, 0.265, 1.55], // Playful
  dramatic: [0.22, 1, 0.36, 1]     // Impact
};

export const DURATION = {
  micro: 0.15,   // Hover
  fast: 0.25,    // Clicks
  normal: 0.4,   // Transitions
  slow: 0.6      // Sections
};
```

### Form Stagger Pattern
```tsx
const formItemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: {
      duration: 0.3,
      ease: EASING.entrance,
      delay: 0.5 + i * 0.1
    }
  }),
};
```

### Error Seal Drop
```tsx
const errorVariants = {
  hidden: { opacity: 0, y: -20, scale: 0.9, rotate: -5 },
  visible: {
    opacity: 1, y: 0, scale: 1, rotate: 0,
    transition: { duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }
  },
};
```

---

## Key Features

### 1. Credit System
- 5 free credits/month (rolling 30-day reset)
- 1 credit = 1 question view OR 3-question bundle
- Midterm presets: 2-4 credits based on question count
- Plans: free, starter ($5), unlimited ($20/month)

### 2. Course Archive (3 Modes)
- **Technique Mastery**: Practice by problem type with progress tracking
- **Exam Simulation**: Full midterm practice with 3 presets
- **Question Library**: Browse and search all questions (starter+)

### 3. Pattern Workbench
- 4-phase learning: Recognition → Strategy → Practice → Mastery
- 8 canonical integration patterns
- Persistent progress tracking

### 4. Technique Mastery
- 4-phase flow: Recognize → Understand → Master → Certified
- 30+ techniques with JSON content
- Gated progression (must complete phase to unlock next)

### 5. Topic Analysis (CODEX 14-Element)
1. Topic overview
2. Exam frequency
3. Recency weighting
4. Question pattern clusters
5. Typical question types
6. Difficulty distribution
7. Time expectations
8. Common tricks/pitfalls
9. Technique breakdown
10. Representative examples
11. Study strategy
12. Practice recommendations
13. Confidence checklist
14. Cross-topic links

### 6. Midterm Generator
- 3 preset configurations (Quick Review, Standard Exam, Deep Dive)
- Weighted selection: recency, repetition, coverage, difficulty
- Session persistence to `user_midterms` table
- Auto-save progress every 20s

---

## Current Work (2026-02-18)

### Recently Shipped

**Login/Signup Redesign - Engineering Archive Aesthetic**
- Blended paper-cream aesthetic with 40px grid background (#F3EEE3)
- H. Arkwright signature with Mrs Saint Delafield cursive font
- CONFIDENTIAL stamp overlay with SVG noise texture
- Section A-14 badge with REF: 99-Z reference
- Folder tab design ("Auth_01") with corner fold effect
- Layered card stack effect (3 cards deep)
- Underline-style inputs with gold focus border (#D9B45A)
- Lever-style 3D buttons with press animations

**Course Archive Unified Interface**
- Three-mode tabbed interface (technique | patterns | exam | library)
- Saved midterms panel with resume/delete
- Past Exams integration
- Plan-gated features with LockedFeatureGate

**Technique Mastery 4-Phase Flow**
- Recognition phase with flashcards and spot-it game
- Understand phase with algorithm stepper
- Master phase with progressive problem unlocking
- Certified phase with animated stamp

---

## Database Schema (D1)

### Core Tables
```sql
-- Users
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  name TEXT,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  credits INTEGER DEFAULT 5,
  plan TEXT DEFAULT 'free',
  monthly_credits INTEGER DEFAULT 5,
  has_unlimited INTEGER DEFAULT 0,
  unlimited_until INTEGER,
  credits_reset_at INTEGER,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sessions
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Courses
CREATE TABLE courses (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  exam_count INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE
);

-- Topics
CREATE TABLE topics (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  category TEXT NOT NULL,
  difficulty INTEGER CHECK (difficulty BETWEEN 1 AND 5),
  frequency_score DECIMAL(3,2),
  avg_points DECIMAL(4,1),
  total_appearances INTEGER DEFAULT 0
);

-- Exam Questions
CREATE TABLE exam_questions (
  id TEXT PRIMARY KEY,
  exam_id TEXT NOT NULL,
  course_id TEXT NOT NULL,
  question_number TEXT NOT NULL,
  question_text TEXT NOT NULL,
  solution_steps TEXT NOT NULL,
  answer TEXT NOT NULL,
  topic_id TEXT NOT NULL,
  section TEXT NOT NULL,
  techniques TEXT NOT NULL,
  points INTEGER NOT NULL,
  difficulty INTEGER CHECK (difficulty BETWEEN 1 AND 5),
  is_tricky INTEGER DEFAULT 0,
  estimated_time INTEGER,
  canonical_form TEXT,
  source_exam_year INTEGER NOT NULL
);

-- User Midterms
CREATE TABLE user_midterms (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  course_id TEXT NOT NULL,
  name TEXT,
  question_ids TEXT NOT NULL,
  answers TEXT,
  current_index INTEGER DEFAULT 0,
  completed INTEGER DEFAULT 0,
  score INTEGER,
  time_spent INTEGER DEFAULT 0
);

-- Credit Transactions
CREATE TABLE credit_transactions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  amount INTEGER NOT NULL,
  type TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Pattern Workbench Patterns
CREATE TABLE pattern_workbench_patterns (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  canonical_form_latex TEXT NOT NULL,
  identification_signal TEXT NOT NULL,
  strategy_json TEXT NOT NULL
);
```

---

## Common Tasks

### Adding a Technique
1. Add entry to `frontend/src/data/techniqueMetadata.ts`
2. Create `frontend/src/data/techniques/technique-{name}.json`
3. Update topic content to reference technique

### Adding a Question
```sql
INSERT INTO exam_questions (
  id, exam_id, course_id, question_number, question_text,
  solution_steps, answer, topic_id, section, techniques,
  points, difficulty, source_exam_year
) VALUES (
  'q_id', 'exam_id', 'calc2', '1',
  '$\int x^2 e^{3x} dx$',
  '[{"step": 1, "content": "Use integration by parts..."}]',
  '$\\frac{e^{3x}}{27}(9x^2 - 6x + 2) + C$',
  'integration_by_parts', '3.1',
  '["integration_by_parts", "tabular_method"]',
  10, 3, 2024
);
```

### Running Validation
```bash
# LaTeX validation
npm run validate:latex

# Schema validation
npm run content:schema

# Full quality check
npm run quality:check
```

---

## Important Gotchas

### TypeScript Strict Mode
- NO unused variables (build will fail)
- NO implicit `any` types
- Always type function parameters

### Auth Flow
```tsx
// Always use AuthContext, never direct localStorage
import { useAuth } from '../contexts/AuthContext';
const { login, logout, isAuthenticated, user } = useAuth();
```

### LaTeX Rendering
```tsx
import { LatexRenderer } from '../components/LatexRenderer';
<LatexRenderer tex={`\int x^2 e^{3x} dx`} />
```

### Credit System
- Credits check: `isUnlimitedPlan()` first, then `chargeCredits()`
- All credit transactions are logged
- Credits reset on 30-day rolling window

### Multi-Course Limitations
- 50+ hardcoded `calc2` references in backend
- Section constraint: only MTH240 sections allowed
- Frontend hardcoded for "Calculus 2"
- See Phase 8 roadmap for multi-course strategy

---

## Git Workflow

### Commit Message Format
```
type: brief description

- Detail 1
- Detail 2
```

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`

### Before Committing
```bash
# Type check
cd frontend && npx tsc --noEmit
cd worker && npx tsc --noEmit

# Build frontend
cd frontend && npm run build
```

### Deployment
```bash
# Deploy worker
cd worker && wrangler deploy

# Deploy frontend via GitHub Actions
git push origin main
```

---

## Claude Code Workflow System

### Arkived Workflow Commands

| Command | Purpose | When to Use |
|---------|---------|-------------|
| `/arkived:brainstorm` | Design exploration with Arkived context | Starting new features |
| `/arkived:plan` | Implementation planning with conventions | Have clear requirements |
| `/arkived:work` | Execute with parallel agents | Plan exists, ready to build |
| `/arkived:review` | Code review with Arkived standards | PR ready |
| `/arkived:compound` | Capture knowledge to memory | After completing work |
| `/arkived:full` | Complete pipeline with checkpoints | Full workflow |

### Available Subagents

| Agent | Purpose | Location |
|-------|---------|----------|
| `design-reviewer` | UI/UX consistency | `.claude/agents/design-reviewer.md` |
| `performance-guardian` | Performance optimization | `.claude/agents/performance-guardian.md` |
| `latex-validator` | Math content validation | `.claude/agents/latex-validator.md` |
| `mass-change` | Batch code modifications | `.claude/agents/mass-change.md` |
| `docs-maintainer` | Documentation updates | `.claude/agents/docs-maintainer.md` |

### MCP Servers

| Server | Purpose |
|--------|---------|
| `context7` | Live docs for React, GSAP, Radix |
| `playwright` | Browser automation and testing |
| `memory` | Persistent memory storage |
| `stitch` | UI design generation |

---

## Resources

### Documentation
- `CLAUDE.md` - This file
- `.ai-coordination.md` - AI instance communication
- `docs/plans/` - Implementation plans
- `docs/PRD.md` - Product requirements

### Plans
- `docs/plans/2026-02-18-phase8-rapid-course-adding-roadmap.md` - Multi-course strategy

---

## Contact

**For Questions**: Check `.ai-coordination.md` first, then ask the user.
**When Blocked**: Document the issue in `.ai-coordination.md` with status: "blocked"
**When Complete**: Update `.ai-coordination.md` with status: "completed"
