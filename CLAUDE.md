# Claude AI Project Guide - Arkived (Exam Prep Platform)

**Last Updated**: 2026-02-11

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

```
exam-prep-platform/
├── frontend/                    # React 19 + Vite frontend
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   ├── pages/               # Route pages
│   │   │   ├── course/          # Course-specific pages
│   │   │   │   ├── CourseHome.tsx              # Course landing page
│   │   │   │   ├── CourseArchive.tsx           # Question browser
│   │   │   │   ├── CourseMidterm.tsx           # Midterm generator
│   │   │   │   ├── CourseAnalysis.tsx          # Course overview
│   │   │   │   ├── CourseAnalysisChapter.tsx   # Chapter detail view
│   │   │   │   ├── TopicAnalysisDetail.tsx     # Topic briefing page
│   │   │   │   ├── PatternWorkbench.tsx        # Pattern practice tool
│   │   │   │   ├── TechniqueMastery.tsx        # Technique drill-down
│   │   │   │   └── QuestionPage.tsx            # Individual question view
│   │   │   ├── LoginPage.tsx    # Auth page
│   │   │   ├── SignupPage.tsx   # Registration page
│   │   │   ├── DashboardPage.tsx # User dashboard
│   │   │   ├── ProfilePage.tsx  # User profile settings
│   │   │   ├── UpgradePage.tsx  # Subscription/payment page
│   │   │   ├── SuccessPage.tsx  # Payment success
│   │   │   ├── PrivacyPage.tsx  # Privacy policy
│   │   │   ├── TermsPage.tsx    # Terms of service
│   │   │   └── LandingPage.tsx  # Marketing landing
│   │   ├── sections/            # Landing page sections
│   │   ├── data/                # Static data & metadata
│   │   │   └── techniqueMetadata.ts  # Topic analysis data
│   │   ├── lib/                 # API client
│   │   │   └── api.ts           # Centralized API calls
│   │   └── contexts/            # React contexts
│   │       └── AuthContext.tsx  # Global auth state
│   └── package.json
├── worker/                      # Cloudflare Workers backend
│   ├── src/
│   │   ├── index.ts             # Main API (Hono + D1)
│   │   └── data/                # Static content JSONs
│   └── wrangler.toml            # Workers config
├── topic analysis data/         # Curated content
│   └── ibp.json                 # IBP 3-Type curated content
├── docs/                        # Design docs & plans
│   ├── plans/                   # Implementation plans
│   └── designs/                 # Design specifications
├── .ai-coordination.md          # AI instance communication (READ THIS FIRST)
└── CLAUDE.md                    # THIS FILE
```

---

## Design System - Engineering Library Aesthetic

### Color Palette

| Category | Token | Usage |
|----------|-------|-------|
| **Backgrounds** | `bg-paper-cream` | Main page background |
| | `bg-paper-aged` | Cards, index cards |
| | `bg-white` | Clean sections |
| **Text** | `text-ink-black` | Headlines, body text |
| | `text-pencil-gray` | Secondary text |
| | `text-blueprint-navy` | Technical labels |
| **Accents** | `bg-stamp-red` | Call-to-actions, alerts |
| | `border-stamp-red` | Type 1 borders |
| | `border-blueprint-navy` | Type 2 borders |
| | `bg-highlighter-yellow` | Highlights, Type 3 |

### Typography

```tsx
// Font Classes
font-condensed   // Uppercase labels, navigation
font-serif       // Body text, headlines
font-mono        // Code, math formulas
```

### Component Patterns

**Index Card** (standard container):
```tsx
<div className="index-card p-6">
  {/* Content */}
</div>
```

**Technical Stamp** (callouts):
```tsx
<div className="technical-stamp border-2 border-stamp-red rounded">
  {/* Content */}
</div>
```

---

## Key Features

### 1. Credit System
- 5 free credits/month (rolling 30-day reset)
- 1 credit = 1 question view OR 1 topic bundle (3 questions)
- Midterm presets cost 2-4 credits based on question count
- Unlimited plan: $20/month

### 2. Question Database
- 33 questions from 5 MTH240 exams (2015-2025)
- 8 midterm topics covered:
  - **Ch 3 Integration**: 3.1, 3.2, 3.3, 3.4, 3.7
  - **Ch 4 Differential Equations**: 4.1, 4.2, 4.5
- LaTeX-rendered solutions with step-by-step format

### 3. Midterm Generator
- 6 smart presets with weighted selection
- Factors: recency, repetition, coverage, difficulty
- Custom configuration with sliders
- Session persistence to `user_midterms` table

### 4. Topic Analysis (CODEX 14-Element)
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

---

## API Endpoints

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/api/health` | GET | No | Health check |
| `/api/stats` | GET | No | Public platform stats |
| `/api/featured-question` | GET | No | Public featured question |
| `/api/contact` | POST | No | Contact form submission |
| `/api/auth/login` | POST | No | User login |
| `/api/auth/logout` | POST | Yes | Logout user |
| `/api/auth/me` | GET | Yes | Get current user |
| `/api/credits/balance` | GET | Yes | Get credit balance |
| `/api/credits/transactions` | GET | Yes | Get transaction history |
| `/api/credits/purchase` | POST | Yes | Purchase credits |
| `/api/user/stats` | GET | Yes | Get user statistics |
| `/api/user/delete-account` | POST | Yes | Delete user account |
| `/api/user/request-password-change` | POST | Yes | Request password change code |
| `/api/user/change-password` | POST | Yes | Change password |
| `/api/courses` | GET | No | List courses (public) |
| `/api/courses/:id/analysis` | GET | Yes | Course analysis |
| `/api/courses/:id/analysis-detailed` | GET | Yes | Detailed topic analysis |
| `/api/courses/:id/topics` | GET | Yes | List topics (auth) |
| `/api/courses/:id/topics/public` | GET | No | List topics (public) |
| `/api/courses/:id/exams` | GET | Yes | List exams for course |
| `/api/courses/:id/questions` | GET | Yes | List questions for course |
| `/api/courses/:id/stats` | GET | Yes | Course statistics |
| `/api/courses/:id/techniques/:techniqueId/count` | GET | No | Get technique question count |
| `/api/courses/:courseId/topics/:topicId` | GET | Yes | Get topic details |
| `/api/courses/:courseId/topics/:topicId/ibp-types` | GET | No | Get IBP type classifications |
| `/api/topics` | GET | No | List all topics |
| `/api/topics/:topicId/public` | GET | No | Public topic details |
| `/api/questions` | GET | Yes | List questions |
| `/api/questions/:id` | GET | Yes | Get question by ID |
| `/api/questions/public` | GET | No | Public question list |
| `/api/questions/bundle` | POST | Yes | Get question bundle |
| `/api/questions/practice` | POST | Yes | Get practice questions |
| `/api/exams/:examId/questions` | GET | Yes | Get questions for exam |
| `/api/midterm/presets` | GET | No | List midterm presets |
| `/api/midterm/generate` | POST | Yes | Generate midterm |
| `/api/midterm/saved` | GET | Yes | List saved midterms |
| `/api/midterm/:id` | GET | Yes | Get saved midterm |
| `/api/midterm/:id/progress` | POST | Yes | Update midterm progress |
| `/api/pattern-workbench/patterns` | GET | No | List pattern workbench patterns |
| `/api/pattern-workbench/patterns/:patternId` | GET | No | Get pattern details |
| `/api/stripe/create-checkout` | POST | Yes | Create Stripe checkout session |
| `/api/stripe/webhook` | POST | No | Stripe webhook handler |
| `/api/admin/seed-mth240` | POST | Admin | Seed MTH240 data |
| `/api/admin/seed-pattern-workbench` | POST | Admin | Seed pattern workbench |
| `/api/admin/create-test-users` | POST | Admin | Create test users |
| `/init` | POST | Admin | Initialize database |

---

## Database Schema (D1)

### users
```sql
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
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### sessions
```sql
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### courses
```sql
CREATE TABLE courses (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  exam_count INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### exams
```sql
CREATE TABLE exams (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  year INTEGER NOT NULL,
  semester TEXT,
  exam_type TEXT NOT NULL,
  total_points INTEGER,
  exam_date INTEGER,
  upload_date INTEGER,
  processed BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (course_id) REFERENCES courses(id)
);
```

### topics
```sql
CREATE TABLE topics (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  category TEXT NOT NULL,
  difficulty INTEGER CHECK (difficulty BETWEEN 1 AND 5),
  frequency_score DECIMAL(3,2),
  avg_points DECIMAL(4,1),
  total_appearances INTEGER DEFAULT 0,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);
```

### exam_questions
```sql
CREATE TABLE exam_questions (
  id TEXT PRIMARY KEY,
  exam_id TEXT NOT NULL,
  course_id TEXT NOT NULL,
  question_number TEXT NOT NULL,
  question_text TEXT NOT NULL,
  solution_steps TEXT NOT NULL,
  answer TEXT NOT NULL,
  topic_id TEXT NOT NULL,
  section TEXT NOT NULL CHECK(section IN ('3.1', '3.2', '3.3', '3.4', '3.7', '4.1', '4.2', '4.5')),
  techniques TEXT NOT NULL,
  points INTEGER NOT NULL,
  difficulty INTEGER CHECK(difficulty BETWEEN 1 AND 5),
  is_tricky INTEGER DEFAULT 0,
  estimated_time INTEGER,
  has_subparts INTEGER DEFAULT 0,
  subparts_json TEXT,
  canonical_form TEXT,
  similar_to_exams TEXT,
  source_exam_year INTEGER NOT NULL,
  source_exam_type TEXT NOT NULL,
  source_points INTEGER NOT NULL,
  source_type TEXT DEFAULT 'exam_archive',
  is_generated INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(id),
  FOREIGN KEY (topic_id) REFERENCES topics(id)
);
```

### user_midterms
```sql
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
  time_spent INTEGER DEFAULT 0,
  created_at INTEGER DEFAULT (strftime('%s', 'now')),
  updated_at INTEGER DEFAULT (strftime('%s', 'now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### credit_transactions
```sql
CREATE TABLE credit_transactions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  amount INTEGER NOT NULL,
  type TEXT NOT NULL,
  description TEXT,
  stripe_payment_intent_id TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### pattern_workbench_patterns
```sql
CREATE TABLE pattern_workbench_patterns (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  canonical_form_latex TEXT NOT NULL,
  identification_signal TEXT NOT NULL,
  frequency TEXT NOT NULL,
  strategy_json TEXT NOT NULL,
  exam_references_json TEXT NOT NULL,
  related_techniques_json TEXT NOT NULL,
  source_meta_json TEXT NOT NULL,
  tutor_json TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## Common Tasks

### Add a New Question
```sql
INSERT INTO exam_questions (
  id, exam_id, course_id, question_number, question_text, solution_steps, answer,
  topic_id, section, techniques, points, difficulty, is_tricky, estimated_time,
  has_subparts, subparts_json, canonical_form, similar_to_exams,
  source_exam_year, source_exam_type, source_points, source_type, is_generated
) VALUES (
  'q_id',
  'exam_id',
  'calc2',
  '1',
  '$\int x^2 e^{3x} dx$',
  '[{"step": 1, "content": "Use integration by parts..."}]',
  '$\\frac{e^{3x}}{27}(9x^2 - 6x + 2) + C$',
  'integration_by_parts',
  '3.1',
  '["integration_by_parts", "tabular_method"]',
  10,
  3,
  0,
  300,
  0,
  NULL,
  'x^n * e^(ax)',
  NULL,
  2024,
  'Midterm 1',
  10,
  'exam_archive',
  0
);
```

### Add a New Topic Analysis
1. Add entry to `worker/src/index.ts` static content map
2. Update `frontend/src/data/techniqueMetadata.ts`
3. Add pitfalls, study_strategy, confidence_checklist to backend

### Update Color Scheme
Edit `tailwind.config.ts`:
```ts
theme: {
  extend: {
    colors: {
      'paper-cream': '#F5F1E8',
      'blueprint-navy': '#1E3A5F',
      'stamp-red': '#C53030',
      // ...
    }
  }
}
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

<LatexRenderer tex={`\\int x^2 e^{3x} dx`} />
```

### Error Handling
```tsx
import ErrorApology from '../components/ErrorApology';

{error && (
  <ErrorApology
    title="Couldn't load content"
    message="Please try again"
    errorDetails={error}
    onRetry={retry}
  />
)}
```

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
# Check for changes
git status

# Build frontend
cd frontend && npm run build

# Type check
cd frontend && npx tsc --noEmit
cd worker && npx tsc --noEmit
```

### Deployment
```bash
# Deploy worker
cd worker && wrangler deploy

# Deploy frontend (via GitHub Actions)
git push origin main
```

---

## Current Work (2026-02-11)

### Premium Pattern Workbench + Redeployable Worker Bundle
**Status**: Recently shipped

**Features**:
- Premium pattern workbench with 8 canonical integration patterns
- Interactive pattern cards with identification signals and step-by-step strategies
- Redeployable worker bundle for easy Cloudflare deployment
- Enhanced midterm generator with saved session support
- Improved LaTeX renderer stability and fallback behavior

**Key Components**:
- `PatternWorkbench` - Interactive pattern exploration tool
- `PatternCard` - Visual pattern display with difficulty badges
- `PatternTutor` - AI-guided pattern learning
- `PatternMini` - Compact pattern preview for topic pages

---

## Claude Code Workflow System

### Compound-Engineering Workflows (Primary)

| Command | Purpose | When to Use |
|---------|---------|-------------|
| `/workflows:brainstorm` | Design exploration | Starting new features, ambiguous requirements |
| `/workflows:plan` | Implementation planning | Have clear requirements, need execution plan |
| `/workflows:work` | Execute with parallel agents | Plan exists, ready to build |
| `/workflows:review` | Code review | PR ready, need thorough review |
| `/workflows:compound` | Capture knowledge | After completing significant work |
| `/workflows:git-worktree` | Isolated feature work | Need clean workspace for complex feature |

### Memory System (Permanent Knowledge)

**Location**: `.claude/memory/`

| Layer | Content | Access Pattern |
|-------|---------|----------------|
| `entities/` | Project components, libraries | Read at session start |
| `patterns/` | Successful code templates | Reference before implementation |
| `decisions/` | Architecture Decision Records | Check before new decisions |
| `learnings/` | Successes, failures, insights | Review before similar tasks |
| `consolidated/` | Knowledge graph | Query for relationships |

**Self-Learning Loop**:
1. **Before**: Check memory for similar past work
2. **During**: Capture decisions and patterns
3. **After**: Document learnings, update knowledge graph

### Available Subagents

| Agent | Purpose | Location |
|-------|---------|----------|
| `design-reviewer` | UI/UX consistency | `.claude/agents/design-reviewer.md` |
| `performance-guardian` | Performance optimization | `.claude/agents/performance-guardian.md` |
| `latex-validator` | Math content validation | `.claude/agents/latex-validator.md` |

### MCP Servers

| Server | Purpose |
|--------|---------|
| `context7` | Live docs for React, GSAP, Radix, etc. |
| `playwright` | Browser automation and testing |
| `memory` | Persistent memory storage |

---

## Resources

### Documentation
- `.ai-coordination.md` - AI instance communication (READ FIRST)
- `.claude/memory/README.md` - Memory system guide
- `docs/archive/root/BETA_READINESS_CHECKLIST.md` - Launch readiness
- `docs/PRD.md` - Product requirements
- `docs/TECH_STACK.md` - Technical decisions

### Skills Available
- `/superpowers:brainstorming` - Design exploration
- `/superpowers:writing-plans` - Implementation planning
- `/superpowers:subagent-driven-development` - Delegate to subagents
- `/frontend-design` - Generate UI components
- `/code-simplifier:code-simplifier` - Refactor code
- `/memory-systems` - Memory architecture design

---

## Contact

**For Questions**: Check `.ai-coordination.md` first, then ask the user.
**When Blocked**: Document the issue in `.ai-coordination.md` with status: "blocked"
**When Complete**: Update `.ai-coordination.md` with status: "completed"
