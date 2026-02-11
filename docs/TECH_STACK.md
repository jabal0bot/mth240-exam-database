# Tech Stack Document

> **Last Updated:** 2026-02-11
> **Version:** 1.3
> **Status:** Active

---

## Change Log

**v1.3:** Updated dependencies and documented Radix UI primitives
**v1.2:** Upgraded frontend tooling to Tailwind CSS 4 + @tailwindcss/vite
**v1.1:** Updated frontend from Svelte to React + GSAP based on existing codebase

---

## Core Philosophy

**React + GSAP + Cloudflare = Fast, Animated, Cheap**

- Zero server management
- Edge deployment globally
- Pay only for what you use
- Scroll-driven animations that impress

---

## Frontend

### Framework: React 19
```
react: ^19.2.0
react-dom: ^19.2.0
```
- Latest React with improved performance
- Hooks-based state management
- TypeScript-first

### Build Tool: Vite 7
```
vite: ^7.2.4
@vitejs/plugin-react: ^5.1.1
```
- Fast HMR
- Optimized production builds
- Native TypeScript support

### Routing: React Router (planned)
```
react-router-dom: ^7.x
```
- Declarative routing
- Route-level code splitting

### Styling: Tailwind CSS 4
```
tailwindcss: ^4.0.0
@tailwindcss/vite: ^4.0.0
```
- Utility-first
- Design tokens via CSS variables
- Purge unused styles automatically

### Animations: GSAP + ScrollTrigger
```
gsap: ^3.14.2
@gsap/react: ^2.1.2
```
- Pinned scroll sections with snap
- Timeline-based entrance/exit animations
- Smooth scrubbing on scroll
- Global scroll snap for pinned sections
- React integration via @gsap/react

### Icons: Lucide React
```
lucide-react: ^0.562.0
```

### Additional Dependencies
```
framer-motion: ^12.34.0
katex: ^0.16.28
react-katex: ^3.1.0
zod: ^4.3.5
react-hook-form: ^7.70.0
sonner: ^2.0.7
recharts: ^2.15.4
cmdk: ^1.1.1
```
- **framer-motion**: Declarative animations and gestures
- **katex**: Math rendering for LaTeX
- **react-katex**: React wrapper for KaTeX
- **zod**: Schema validation for TypeScript
- **react-hook-form**: Form state management
- **sonner**: Toast notifications
- **recharts**: Data visualization charts
- **cmdk**: Command palette component

### Radix UI Primitives
```
@radix-ui/react-accordion: ^1.2.0
@radix-ui/react-alert-dialog: ^1.1.0
@radix-ui/react-avatar: ^1.1.0
@radix-ui/react-checkbox: ^1.1.0
@radix-ui/react-collapsible: ^1.1.0
@radix-ui/react-dialog: ^1.1.0
@radix-ui/react-dropdown-menu: ^2.1.0
@radix-ui/react-hover-card: ^1.1.0
@radix-ui/react-label: ^2.1.0
@radix-ui/react-menubar: ^1.1.0
@radix-ui/react-navigation-menu: ^1.2.0
@radix-ui/react-popover: ^1.1.0
@radix-ui/react-progress: ^1.1.0
@radix-ui/react-radio-group: ^1.2.0
@radix-ui/react-scroll-area: ^1.1.0
@radix-ui/react-select: ^2.1.0
@radix-ui/react-separator: ^1.1.0
@radix-ui/react-slider: ^1.2.0
@radix-ui/react-switch: ^1.1.0
@radix-ui/react-tabs: ^1.1.0
@radix-ui/react-toast: ^1.2.0
@radix-ui/react-toggle: ^1.1.0
@radix-ui/react-toggle-group: ^1.1.0
@radix-ui/react-tooltip: ^1.1.0
```
- Unstyled, accessible UI primitives
- Used as base for custom components
- Full keyboard navigation support

---

## Backend

### Runtime: Cloudflare Workers
- Edge deployment (200+ locations)
- Zero cold starts
- Free tier: 100k requests/day
- Native TypeScript support

### Database: Cloudflare D1 (SQLite)
```
Built into Cloudflare Workers - no client needed
```
- SQLite at the edge
- Free tier: 5GB storage, 100k queries/day
- Replicates globally within Cloudflare's network

### Auth: Session Tokens (Opaque)
- No Auth0/Clerk (keep it simple)
- Password hashing via PBKDF2 (Web Crypto)
- Opaque session tokens stored in D1

### Payments: Stripe (Planned)
```
stripe: (not yet installed)
```
- Checkout hosted pages (planned)
- Webhook handling in Workers (planned)
- PCI compliance handled by Stripe

## Infrastructure

### Hosting: Cloudflare Pages
- Automatic deployments from git
- Branch previews
- Global CDN
- Free SSL

### DNS: Cloudflare
- Free tier
- DDoS protection
- Analytics included

### Error Tracking: Sentry (Planned)
```
@sentry/react: (not yet installed)
```

### Analytics: Cloudflare Web Analytics
- Free
- Privacy-focused
- No cookie banner needed

---

## Development Tools

### Package Manager: npm
- Standard with Node.js

### Linter: ESLint
```
eslint: ^9.x
```

### Type Checking: TypeScript 5
```
typescript: ~5.9.3
```
- Strict mode enabled

---

## Exact Versions (Lock These)

```json
{
  "dependencies": {
    "react": "^19.2.0",
    "react-dom": "^19.2.0",
    "gsap": "^3.14.2",
    "lucide-react": "^0.562.0",
    "framer-motion": "^12.34.0",
    "katex": "^0.16.28",
    "zod": "^4.3.5",
    "react-hook-form": "^7.70.0"
  },
  "devDependencies": {
    "vite": "^7.2.4",
    "@vitejs/plugin-react": "^5.1.1",
    "tailwindcss": "^4.0.0",
    "@tailwindcss/vite": "^4.0.0",
    "typescript": "~5.9.3",
    "eslint": "^9.x",
    "wrangler": "^3.107.0"
  }
}
```

---

## Design System

### Color Palette (Engineering Library)
| Token | Hex | Usage |
|-------|-----|-------|
| `--paper-cream` | `#F5F1E8` | Page background |
| `--paper-aged` | `#EDE8DC` | Card backgrounds |
| `--ink-black` | `#1A1A2E` | Primary text |
| `--pencil-gray` | `#4A5568` | Secondary text |
| `--blueprint-navy` | `#1A365D` | Headlines, borders, CTAs |
| `--stamp-red` | `#C53030` | Stamps, warnings, badges |
| `--highlighter` | `#F4D03F` | Text highlight (40% opacity) |
| `--grid-line` | `#D4CFC4` | Graph paper grid |

### Typography
| Use | Font | Fallback |
|-----|------|----------|
| Headlines | Source Serif 4 | Georgia, serif |
| Body | Inter | system-ui, sans-serif |
| Data/Labels | JetBrains Mono | monospace |

### Key UI Patterns
1. **Graph paper grid** - Subtle 20px grid on all sections
2. **Index cards** - Sharp corners, pencil borders, layered shadow
3. **Date stamps** - Rotated -2deg, navy border, monospace
4. **Exam stamps** - Rotated -8deg, red border, "ACTUAL EXAM"
5. **Ruler dividers** - Repeating linear gradient ticks
6. **Highlighter** - Yellow bar behind key text at 40% opacity

---

## Frontend-Backend Integration

### API Client Pattern
```typescript
// src/lib/api.ts
const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function apiFetch(endpoint: string, options?: RequestInit) {
  const token = localStorage.getItem('session');
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options?.headers,
    },
  });

  if (response.status === 401) {
    window.location.href = '/login';
  }

  if (response.status === 402) {
    window.location.href = '/upgrade';
  }

  return response.json();
}
```

### Key Endpoints
| Endpoint | Usage | Credit Cost |
|----------|-------|-------------|
| `GET /api/health` | Health check | Free |
| `POST /api/auth/login` | User login | Free |
| `GET /api/auth/me` | Get current user | Free |
| `GET /api/courses` | List courses | Free |
| `GET /api/courses/:id` | Get course details | Free |
| `GET /api/courses/:id/topics` | List course topics | Free |
| `GET /api/courses/:id/questions` | List course questions | Auth |
| `GET /api/courses/:id/analysis` | Exam analysis | 2 credits |
| `GET /api/courses/:id/analysis-detailed` | Detailed topic analysis | Auth |
| `GET /api/topics/:topicId` | Get topic details | Auth |
| `GET /api/questions` | List questions (browse) | Auth |
| `GET /api/questions/:id` | Single question | Auth |
| `GET /api/credits/balance` | Check credits | Free |
| `POST /api/credits/purchase` | Initiate Stripe checkout | Free |
| `POST /api/midterm/generate` | Generate midterm | 2-4 credits |
| `GET /api/midterm/presets` | List midterm presets | Free |
| `GET /api/midterm/:id` | Get saved midterm | Auth |
| `POST /api/midterm/:id/progress` | Update midterm progress | Auth |
| `GET /api/user/midterms` | List user's saved midterms | Auth |
| `GET /api/user/stats` | Get user statistics | Auth |
| `GET /api/featured-question` | Public featured question | Free |
| `POST /api/contact` | Contact form submission | Free |
| `POST /api/webhooks/stripe` | Stripe webhook handler | Free |

---

## Project Structure

```
frontend/
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── ui/             # Base UI components (Button, Card, Dialog, etc.)
│   │   ├── LatexRenderer.tsx
│   │   ├── ErrorApology.tsx
│   │   └── ...
│   ├── pages/              # Route pages
│   │   ├── course/         # Course-specific pages
│   │   │   ├── CourseAnalysis.tsx
│   │   │   ├── CourseArchive.tsx
│   │   │   ├── TopicAnalysisDetail.tsx
│   │   │   └── QuestionDetail.tsx
│   │   ├── LoginPage.tsx
│   │   ├── MidtermGenerator.tsx
│   │   └── ...
│   ├── sections/           # Landing page sections
│   │   ├── Navigation.tsx
│   │   ├── HeroSection.tsx
│   │   ├── ProblemSection.tsx
│   │   ├── HowItWorks.tsx
│   │   ├── TopicFrequency.tsx
│   │   ├── WhatsInside.tsx
│   │   ├── SocialProof.tsx
│   │   ├── Pricing.tsx
│   │   └── Footer.tsx
│   ├── contexts/           # React contexts
│   │   └── AuthContext.tsx # Global auth state
│   ├── data/               # Static data & metadata
│   │   └── techniqueMetadata.ts
│   ├── lib/
│   │   └── api.ts          # API client
│   ├── hooks/
│   │   └── useAuth.ts      # Auth context hook
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css           # Tailwind + custom styles
├── public/
│   └── hero-exam.jpg
├── index.html
├── tailwind.config.js      # Tailwind CSS configuration
├── vite.config.ts
└── package.json

worker/
├── src/
│   ├── index.ts            # Main API (Hono + D1)
│   └── data/               # Static content JSONs
├── wrangler.toml
└── package.json
```

---

## Cost Estimates (Monthly)

| Service | Free Tier | Expected Usage | Cost |
|---------|-----------|----------------|------|
| Cloudflare Workers | 100k/day | 50k/day | $0 |
| D1 | 5GB, 100k queries/day | 1GB, 50k queries/day | $0 |
| Cloudflare Pages | Unlimited | 1 site | $0 |
| OpenAI API | - | Not currently used | $0 |
| Stripe | - | Placeholder only | $0 |
| **Total** | | | **~$0/month** |

---

## Why Not [Alternative]?

| Alternative | Why We Rejected |
|-------------|-----------------|
| Next.js | Server costs, vendor lock-in |
| Supabase Auth | Extra dependency, can build simpler |
| PlanetScale | MySQL overkill, costs scale faster |
| Vercel | Costs at scale, vendor lock-in |
| Firebase | Google dependency, complex pricing |

---

## Migration Path

If we need to scale beyond Cloudflare:
1. Move D1 to dedicated PostgreSQL if needed
2. Add Redis cache layer
3. Workers → Docker containers
4. Keep React (frontend doesn't change)

But this handles 100k+ users easily.
