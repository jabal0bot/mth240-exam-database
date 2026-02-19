# AGENTS.md - Arkived Exam Prep Platform

## Build, Lint, and Test Commands

### Frontend (React 19 + TypeScript + Vite + Tailwind 4)

```bash
# Development
cd frontend && npm run dev

# Build for production
cd frontend && npm run build

# Lint (ESLint)
cd frontend && npm run lint

# Type check (included in build)
cd frontend && npx tsc --noEmit

# Run all tests
cd frontend && npm run test

# Run tests in watch mode
cd frontend && npm run test:watch

# Run a single test file
cd frontend && npx vitest run path/to/test-file.test.ts

# Run a single test (by name pattern)
cd frontend && npx vitest run -t "test name pattern"

# Run LaTeX validation tests
cd frontend && npm run validate:latex

# Run E2E tests (Playwright)
cd frontend && npm run test:e2e

# Run E2E tests with visible browser
cd frontend && npm run test:e2e:headed

# Full quality check (coverage + lint + tests + e2e + build)
cd frontend && npm run quality:check
```

### Backend (Cloudflare Worker + Hono + D1)

```bash
# Development with hot reload
cd worker && npm run dev

# Deploy to production
cd worker && npm run deploy

# Database operations
cd worker && npm run db:create     # Create D1 database
cd worker && npm run db:migrate     # Apply migrations
cd worker && npm run db:seed        # Seed database

# Validate solution steps
cd worker && npm run validate:solutions
```

---

## Code Style Guidelines

### General Principles

- **NO unused variables** - TypeScript build will fail
- **NO implicit `any` types** - Always type function parameters
- **NO proactive code** - Only implement what's requested
- **Concise responses** - Answer directly without preamble/postamble

### Import Order (Frontend)

```typescript
// 1. React core
import { useState, useEffect, useMemo, useCallback } from 'react';

// 2. React Router
import { useParams, useNavigate, Link } from 'react-router-dom';

// 3. Animation libraries
import { motion, AnimatePresence } from 'framer-motion';

// 4. Icons (lucide-react)
import { Search, Lock, Check } from 'lucide-react';

// 5. API and utilities
import { apiGet, apiPost, ApiError } from '../../lib/api';

// 6. Custom hooks
import { useFeatureUsage } from '../../hooks/useFeatureUsage';

// 7. Components (grouped by directory)
import ModeSelector from '../../components/archive/ModeSelector';
import { TechniqueGrid } from '../../components/archive/TechniqueGrid';

// 8. Types
import type { PresetConfig, MidtermWeightingConfig } from '../../types/midterm';

// 9. Constants and config
import { PRESETS } from '../../data/midtermPresets';
import { EASING, DURATION } from '../../lib/animations';

// 10. JSON data imports (if needed)
import IBP_CONTENT_JSON from '../../data/ibp.json' with { type: 'json' };
```

### Naming Conventions

| Element | Convention | Example |
|---------|------------|---------|
| Files (components) | PascalCase | `CourseArchive.tsx`, `ModeSelector.tsx` |
| Files (utilities) | camelCase | `api.ts`, `animations.ts` |
| Files (types) | camelCase | `midterm.ts`, `profile.ts` |
| Components | PascalCase | `CourseArchive`, `ModeSelector` |
| Functions | camelCase | `apiGet`, `markTopicBriefingRead` |
| Constants | PascalCase (exported) | `PRESETS`, `EASING`, `DURATION` |
| Interfaces | PascalCase | `UserStats`, `PresetConfig` |
| Types | PascalCase | `UserPlan`, `DifficultyLevel` |
| CSS Variables | kebab-case | `paper-base`, `ink-black` |

### TypeScript Guidelines

- Use `interface` for object shapes
- Use `type` for unions, primitives, and computed types
- Always type function parameters explicitly
- Use `import type` for types only
- Avoid `any` - use `unknown` if type is truly unknown

```typescript
// Good
interface UserStats {
  totalQuestions: number;
  correctAnswers: number;
  accuracy: number;
}

export async function apiGet<T>(path: string): Promise<T> { ... }

// Type-only imports
import type { UserPlan } from '../lib/planAccess';
```

### Error Handling

**Frontend (API errors):**
```typescript
import { ApiError, apiGet, apiPost } from '../../lib/api';

try {
  const data = await apiGet<SomeType>('/api/endpoint');
} catch (err) {
  if (err instanceof ApiError) {
    console.error(`Error ${err.status}: ${err.message}`, err.data);
  }
  throw err;
}
```

**Backend (Hono):**
```typescript
app.get('/api/endpoint', async (c) => {
  try {
    const result = await db.prepare('...').first();
    if (!result) {
      return c.json({ error: 'Not found' }, 404);
    }
    return c.json(result);
  } catch (err) {
    console.error('Database error:', err);
    return c.json({ error: 'Internal server error' }, 500);
  }
});
```

### Component Patterns

**Functional component with hooks:**
```typescript
interface Props {
  title: string;
  onSubmit: (data: FormData) => void;
}

export default function MyComponent({ title, onSubmit }: Props) {
  const [isLoading, setIsLoading] = useState(false);
  
  const handleSubmit = useCallback(async () => {
    setIsLoading(true);
    try {
      await onSubmit(data);
    } finally {
      setIsLoading(false);
    }
  }, [onSubmit]);
  
  return ( ... );
}
```

**Error boundaries:**
```typescript
class MyErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  
  render() {
    if (this.state.hasError) {
      return <ErrorFallback />;
    }
    return this.props.children;
  }
}
```

### Tailwind CSS 4 Patterns

**Design tokens (from CLAUDE.md):**
```css
/* Colors - use via Tailwind arbitrary values or theme */
bg-paper-base      /* #F3EEE3 */
bg-paper-cream     /* #F5F1E8 */
text-ink-black     /* #1A1A2E */
text-blueprint-navy /* #1E3A5F */
text-gold          /* #D9B45A */
text-stamp-red     /* #C53030 */
text-forest-green  /* #22543D */

/* Fonts */
font-serif    /* Source Serif 4 - headlines, body */
font-sans     /* Inter - UI elements */
font-mono     /* JetBrains Mono - code, labels */
font-condensed /* IBM Plex Sans Condensed - uppercase labels */
```

**Common component patterns:**
```typescript
// Paper-style input
<input className="w-full bg-transparent border-b border-ink-black/20 
                  py-2.5 text-ink-black font-mono text-sm
                  placeholder:text-ink-muted/50
                  focus:outline-none focus:border-b-gold transition-all" />

// Label pattern
className="text-[10px] font-mono font-bold text-ink-muted 
           uppercase tracking-[0.2em]"
```

### Backend Patterns (Worker)

**Environment bindings type:**
```typescript
export type Bindings = {
  DB: D1Database;
  ENVIRONMENT: string;
  JWT_SECRET: string;
  // Secrets set via wrangler secret put
  STRIPE_SECRET_KEY: string;
  STRIPE_WEBHOOK_SECRET: string;
  RESEND_API_KEY: string;
};

const app = new Hono<{ Bindings: Bindings, Variables: { userId: string } }>();
```

**Rate limiting helper:**
```typescript
// Use existing patterns from index.ts
async function checkRateLimit(
  db: D1Database,
  key: string,
  maxAttempts: number,
  windowMs: number,
  blockMs: number
): Promise<boolean> { ... }
```

### Testing Guidelines

- Place tests alongside source files: `Component.tsx` → `Component.test.tsx`
- Use Vitest for unit tests
- Use Playwright for E2E tests
- Mock API calls with MSW or simple fetch mocks
- Test error states and loading states

### LaTeX in Code

When writing LaTeX strings in code, use template literals:
```typescript
const integral = `\\int x^2 e^{3x} dx`;
const answer = `\\frac{e^{3x}}{27}(9x^2 - 6x + 2) + C`;
```

Use the `LatexRenderer` component for display:
```typescript
import LatexRenderer from '../components/LatexRenderer';

<LatexRenderer tex={`\\int x^2 dx = \\frac{x^3}{3} + C`} />
```

### Auth Context Usage

**Always use AuthContext, never direct localStorage:**
```typescript
import { useAuth } from '../contexts/AuthContext';

const { login, logout, isAuthenticated, user, refreshUser } = useAuth();
```

### Credit System Rules

- Check `isUnlimitedPlan()` first, then `chargeCredits()`
- All credit transactions must be logged
- Credits reset on 30-day rolling window
- Dispatch `credits-updated` event after balance changes:
```typescript
import { publishCreditBalance } from '../lib/api';
publishCreditBalance(newBalance);
```

---

## Project Structure Reference

```
frontend/src/
├── components/ui/           # 54 shadcn/ui primitives
├── components/archive/      # Question browser
├── components/technique-mastery/
├── components/pattern-workbench/
├── pages/course/            # Course feature pages
├── lib/                     # API, utilities
├── contexts/                # React contexts (AuthContext)
├── data/                    # JSON content, metadata
└── types/                   # TypeScript types

worker/src/
└── index.ts                 # Hono API (63 endpoints)
```

---

## Key Files

- `frontend/src/lib/api.ts` - API client with ApiError class
- `frontend/src/contexts/AuthContext.tsx` - Authentication state
- `frontend/src/lib/planAccess.ts` - Plan gating logic
- `worker/src/index.ts` - Backend API endpoints
- `frontend/src/data/techniqueMetadata.ts` - Technique definitions
