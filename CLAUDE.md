# Claude AI Project Guide - Arkived (Exam Prep Platform)

**Last Updated**: 2026-02-09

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
│   │   │   │   ├── TopicAnalysisDetail.tsx  # Topic briefing page
│   │   │   │   ├── CourseAnalysis.tsx       # Course overview
│   │   │   │   └── CourseArchive.tsx        # Question browser
│   │   │   └── LoginPage.tsx   # Auth page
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
- Unlimited plan: $12 one-time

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
| `/api/auth/login` | POST | No | User login |
| `/api/auth/me` | GET | Yes | Get current user |
| `/api/credits/balance` | GET | Yes | Get credit balance |
| `/api/courses` | GET | Yes | List courses |
| `/api/courses/:id` | GET | Yes | Get course details |
| `/api/courses/:id/topics` | GET | Yes | List topics |
| `/api/courses/:id/questions` | GET | Yes | List questions |
| `/api/courses/:id/analysis` | GET | Yes | Course analysis |
| `/api/courses/:id/analysis-detailed` | GET | Yes | Detailed topic analysis |
| `/api/midterm/generate` | POST | Yes | Generate midterm |
| `/api/midterm/presets` | GET | Yes | List midterm presets |
| `/api/topics/:topicId` | GET | Yes | Get topic details |
| `/api/contact` | POST | No | Contact form |
| `/api/featured-question` | GET | No | Public featured question |

---

## Database Schema (D1)

### users
```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  credits INTEGER DEFAULT 5,
  has_unlimited INTEGER DEFAULT 0,
  unlimited_until TEXT,
  credits_reset_at TEXT,
  plan TEXT DEFAULT 'free',
  created_at TEXT
);
```

### topics
```sql
CREATE TABLE topics (
  id TEXT PRIMARY KEY,
  course_id TEXT,
  name TEXT,
  section TEXT,
  description TEXT
);
```

### questions
```sql
CREATE TABLE questions (
  id TEXT PRIMARY KEY,
  course_id TEXT,
  topic_id TEXT,
  exam_id TEXT,
  question_number INTEGER,
  question_text TEXT,
  solution_steps TEXT,  -- JSON string
  difficulty INTEGER,
  techniques TEXT       -- JSON array
);
```

---

## Common Tasks

### Add a New Question
```sql
INSERT INTO questions (id, course_id, topic_id, exam_id, question_number, question_text, solution_steps, difficulty, techniques)
VALUES (
  'q_id',
  'calc2',
  'integration_by_parts',
  'exam_id',
  1,
  '$\int x^2 e^{3x} dx$',
  '[{"step": 1, "content": "Use integration by parts..."}]',
  3,
  '["integration_by_parts", "tabular_method"]'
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
      'stamp-red': '#B85450',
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
[CLAUDE] type: brief description

- Detail 1
- Detail 2
```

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

## Current Work (2026-02-08)

### IBP 3-Type Redesign
**Plan**: `docs/plans/2026-02-08-ibp-3type-redesign.md`

Redesigning the Integration by Parts topic analysis with a 3-Type classification system:

| Type | Name | Recognition Signal | Color |
|------|------|-------------------|-------|
| Type 1 | Power Reduction | Polynomial × Exp/Trig | Red |
| Type 2 | Algebraic Creation | Log/InvTrig | Navy |
| Type 3 | Cyclic | Exp × Sin/Cos | Yellow |

**Components Being Created**:
- `IBPTypeSelector` - Type switcher pills
- `IBPTypeContent` - Type-specific content
- `DecisionTree` - Interactive diagnostic
- `ManipulationToolbox` - Type 2 algebraic tools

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
- `docs/BETA_READINESS_CHECKLIST.md` - Launch readiness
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
