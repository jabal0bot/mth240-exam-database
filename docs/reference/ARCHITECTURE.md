---
title: "System Architecture"
description: "Technical architecture, tech stack, and component relationships for the Arkived platform"
category: reference
status: current
created: 2026-02-10
updated: 2026-02-10
version: "1.2"
---

# System Architecture

> **Last Updated:** February 9, 2026
> **Version:** 1.2
> **Status:** Current Implementation

---

## Overview

Arkived is built on a serverless architecture using Cloudflare's edge platform. The system consists of a React SPA frontend and a Cloudflare Worker backend with D1 SQLite database, all deployed globally at the edge.

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                         User Browser                         │
│  ┌────────────────────────────────────────────────────────┐ │
│  │         React 19 SPA (Vite + Tailwind CSS 4)          │ │
│  │  - Client-side routing (React Router)                 │ │
│  │  - State management (React Context)                   │ │
│  │  - GSAP animations                                     │ │
│  │  - localStorage for session tokens                    │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ HTTPS
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Cloudflare Edge Network                   │
│  ┌────────────────────────────────────────────────────────┐ │
│  │              Cloudflare Pages (Static Assets)          │ │
│  │  - Serves built React app                             │ │
│  │  - Global CDN                                          │ │
│  │  - Automatic HTTPS                                     │ │
│  └────────────────────────────────────────────────────────┘ │
│                              │                               │
│                              │ API Requests                  │
│                              ▼                               │
│  ┌────────────────────────────────────────────────────────┐ │
│  │           Cloudflare Worker (Hono Framework)           │ │
│  │  - API endpoints (REST)                                │ │
│  │  - Authentication middleware                           │ │
│  │  - Credit deduction logic                              │ │
│  │  - Business logic (analysis, midterm generation)       │ │
│  └────────────────────────────────────────────────────────┘ │
│                              │                               │
│                              │ SQL Queries                   │
│                              ▼                               │
│  ┌────────────────────────────────────────────────────────┐ │
│  │              Cloudflare D1 (SQLite)                    │ │
│  │  - testament-db                                        │ │
│  │  - Replicated globally                                 │ │
│  │  - ACID transactions                                   │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ Webhooks (planned)
                              ▼
                    ┌──────────────────┐
                    │   Stripe API     │
                    │  - Checkout      │
                    │  - Subscriptions │
                    └──────────────────┘
```

---

## Technology Stack

### Frontend Layer

**Framework: React 19**
- Latest React with improved performance (19.2.0)
- Hooks-based architecture
- TypeScript for type safety
- Functional components only

**Build Tool: Vite 7**
- Fast HMR (Hot Module Replacement) (7.2.4)
- Optimized production builds
- Native TypeScript support
- Plugin ecosystem

**Routing: React Router v7**
- Client-side routing (v7.9.1)
- Protected route wrapper
- Nested routes for course pages
- Query parameter support
- NEW: `/course/:slug/technique/:techniqueId` route

**Styling: Tailwind CSS 4**
- Utility-first CSS (4.0.0)
- Custom design tokens (paper-cream, blueprint-navy, etc.)
- Vite integration via @tailwindcss/vite
- Responsive design utilities

**Math Rendering:**
- KaTeX 0.16.28 - Core LaTeX rendering
- React KaTeX 3.1.0 - React integration
- Auto-correction system for common LaTeX errors

**Forms & Validation:**
- React Hook Form 7.70.0 - Form state management
- Zod 4.3.5 - Schema validation

**Charts & Visualization:**
- Recharts 2.15.4 - Data visualization
- DecisionTree component for technique selection

**Animations: GSAP**
- GSAP 3.14.2 - Scroll-triggered animations
- Timeline-based sequences
- Smooth transitions
- Performance-optimized

**UI Components: Radix UI**
- Accessible primitives
- Unstyled components
- Keyboard navigation
- ARIA attributes

**State Management:**
- React Context for global state (Auth)
- useState/useEffect for local state
- localStorage for session persistence and technique progress
- sessionStorage for temporary data

**Technique Mastery System:**
- 26 technique JSON files in `frontend/src/data/techniques/`
- Central loader with caching (`index.ts`)
- TechniqueMastery page (1123 lines)
- Progress tracking via localStorage
- Mastery level calculation (not-started → learning → practicing → mastered)

**Topic Analysis Data (NEW):**
- 7 JSON files in `topic analysis data/`
- Pattern recognition content
- Curated examples and efficiency tricks

---

### Backend Layer

**Runtime: Cloudflare Workers**
- V8 isolates (not containers)
- Zero cold starts
- Global deployment (200+ locations)
- Request-based pricing
- Native TypeScript support

**Framework: Hono**
- Express-like API
- Lightweight (12KB)
- TypeScript-first
- Middleware support
- Fast routing

**Database: Cloudflare D1**
- SQLite at the edge
- Global replication
- ACID transactions
- SQL interface
- 5GB free tier

**Authentication:**
- Session-based (not JWT)
- PBKDF2 password hashing
- 7-day session expiration
- Opaque tokens (UUIDs)

**Payments: Stripe**
- Checkout hosted pages
- Subscription management
- Webhook handling (planned)

---

## UI/UX Design System

### Design Philosophy: "The Engineering Library"

Arkived's visual identity is inspired by **technical drafting and university engineering libraries**. The aesthetic combines graph paper, blueprints, well-worn textbooks, and mechanical pencils on drafting tables.

**Core Principles:**
- Authentic, not polished corporate
- Technical precision over decorative flourish
- Information-dense but organized
- Built by engineers, for engineers

**NOT:**
- Generic SaaS gradients
- Purple/pink AI startup vibes
- Floating cards with heavy shadows
- Overly polished marketing templates

---

### Color Palette

**Primary Colors:**
```css
--paper-cream: #F5F1E8;      /* Main background */
--paper-aged: #EDE8DC;        /* Card backgrounds */
--ink-black: #1A1A2E;         /* Primary text */
--pencil-gray: #4A5568;       /* Secondary text, borders */
--blueprint-navy: #1A365D;    /* Headlines, CTAs, primary accent */
--stamp-red: #C53030;         /* Stamps, warnings, badges */
--highlighter-yellow: #F4D03F; /* Highlights at 40% opacity */
```

**Usage Guidelines:**
- Blueprint navy is the primary accent color (NOT bright yellow)
- Highlighter yellow used sparingly at 40% opacity for subtle emphasis
- Stamp red reserved for important badges and warnings
- Graph paper grid uses `#D4CFC4` at 30% opacity

---

### Typography

**Font Stack:**

1. **Headlines:** Source Serif 4
   - Weight: 600-700
   - Use: Page titles, section headers
   - Feel: Engineering textbook authority

2. **Body Text:** Inter
   - Weight: 400
   - Line height: 1.6
   - Use: Paragraphs, descriptions
   - Feel: Clean, readable, modern

3. **Technical/Data:** JetBrains Mono
   - Use: Numbers, labels, metadata, code
   - Feel: Monospace precision

**Type Scale:**
```css
/* Headlines */
h1: 2.5rem (40px) - Source Serif 4, 700
h2: 2rem (32px) - Source Serif 4, 600
h3: 1.5rem (24px) - Source Serif 4, 600

/* Body */
body: 1rem (16px) - Inter, 400
small: 0.875rem (14px) - Inter, 400

/* Technical */
code: 0.875rem (14px) - JetBrains Mono, 400
```

---

### Visual Elements

**Graph Paper Grid:**
- 20px squares on desktop, 10px on mobile
- Subtle overlay on main background
- Creates technical drafting feel

**Index Card Containers:**
```css
background: var(--paper-aged);
border: 1px solid var(--pencil-gray);
border-radius: 2px; /* Sharp, technical corners */
box-shadow: 1px 1px 0 rgba(0,0,0,0.1); /* Stacked paper effect */
```

**Library Date Stamps:**
- Navy border with slight rotation (-2deg)
- Monospace font (JetBrains Mono)
- Used for metadata and timestamps

**Exam Stamps (Red):**
- Bold uppercase text
- Red border with rotation (-8deg)
- Used for "Actual Exam" badges

**Technical Ruler Dividers:**
- Horizontal lines with tick marks
- Repeating linear gradient pattern
- Separates major sections

**Highlighter Accents:**
- Yellow background at 40% opacity
- Slight skew (-2deg)
- Behind important text for emphasis

---

### Component Patterns

**Buttons:**

Primary (Blueprint):
```css
background: var(--blueprint-navy);
color: var(--paper-cream);
border-radius: 2px;
font-family: JetBrains Mono;
text-transform: uppercase;
letter-spacing: 0.04em;
padding: 12px 24px;

/* Hover */
background: var(--ink-black);
```

Secondary:
```css
background: transparent;
border: 1.5px solid var(--pencil-gray);
color: var(--ink-black);

/* Hover */
background: var(--paper-aged);
```

**Cards:**
- Sharp corners (2px border-radius)
- Pencil gray borders
- Minimal shadow (stacked paper effect)
- Cream or aged paper backgrounds

**Navigation:**
- Horizontal top bar (NO sideways text)
- Sticky on scroll with subtle shadow
- Logo left, links center, CTA right
- Technical "Drawing No." label on scroll
- Mobile: hamburger menu

---

### Animation System

**GSAP ScrollTrigger:**
- Scroll-triggered animations for sections
- Timeline-based sequences
- Smooth transitions between states
- Performance-optimized

**Animation Principles:**
- Subtle, not flashy
- Purposeful, not decorative
- Enhances understanding, not distracts
- Respects reduced motion preferences

**Common Patterns:**
- Fade in + slide up on scroll
- Stagger animations for lists
- Pin sections during scroll
- Parallax for depth (minimal)

---

### Layout Patterns

**"Engineer's Study Desk" Aesthetic:**
- Scattered card layouts with rotation
- Vertical offsets for depth
- Overlapping elements (controlled chaos)
- Massive scale contrast (huge numbers, small text)
- Technical drawing elements (corner marks, stamps)

**Course Analysis Pages:**
- Chapter cards with dramatic rotation
- Massive chapter numbers overlapping titles
- Section tabs with active indicators
- Stats grids with icon headers
- Technical corner brackets on panels

**Question Archive:**
- Index card style question cards
- Metadata stamps (year, points, difficulty)
- Pencil-drawn borders
- Stacked paper shadows

---

### Content Voice

**Write Like a Human, Not AI:**

❌ **Bad (AI-speak):**
- "Ace your exam with our AI-powered platform"
- "Revolutionary study tool leveraging cutting-edge technology"
- "Transform your academic performance today"

✅ **Good (human, authentic):**
- "Questions from actual midterms. Not AI-generated practice."
- "I recognized three problems on my exam from this archive."
- "Built by someone who failed Calc 2 the first time."

**Voice Characteristics:**
- Direct, no fluff
- Specific, not vague
- Slightly irreverent (students hate corporate speak)
- Evidence-based (show, don't tell)
- Acknowledges skepticism

---

### Responsive Design

**Breakpoints:**
```css
mobile: < 640px
tablet: 640px - 1024px
desktop: > 1024px
```

**Mobile Adaptations:**
- Graph paper grid scales to 10px
- Cards become full-width with 16px padding
- Touch targets minimum 44px
- Typography scales down one step
- Bottom sticky CTA for important actions
- Simplified animations

---

### Accessibility

**Standards:**
- WCAG 2.1 AA compliance
- Semantic HTML structure
- ARIA labels on interactive elements
- Keyboard navigation support
- Focus indicators visible
- Color contrast ratios meet standards

**Radix UI Benefits:**
- Built-in accessibility
- Keyboard navigation
- Screen reader support
- Focus management
- ARIA attributes

---

### Design Tokens

**Spacing Scale:**
```css
xs: 4px
sm: 8px
md: 16px
lg: 24px
xl: 32px
2xl: 48px
3xl: 64px
```

**Border Radius:**
```css
sharp: 2px (default for technical feel)
rounded: 4px (rare, for softer elements)
```

**Shadows:**
```css
paper: 1px 1px 0 rgba(0,0,0,0.1)
card: 2px 2px 0 rgba(0,0,0,0.1)
elevated: 4px 4px 0 rgba(0,0,0,0.15)
```

---

### Implementation Notes

**Tailwind Configuration:**
- Custom colors defined in `tailwind.config.js`
- Custom fonts loaded via `@font-face`
- Graph paper background as CSS pattern
- Utility classes for common patterns

**Component Library:**
- Radix UI for accessible primitives
- Custom styled wrappers
- Consistent prop interfaces
- TypeScript for type safety

**Performance:**
- Font subsetting for faster loads
- Lazy loading for images
- Code splitting by route
- Optimized animations (GPU-accelerated)

---

### Design Priorities

1. **Authentic feel over pixel perfection** - Built like a meticulous engineering student designed it
2. **Information density** - Students want data, not decoration
3. **Technical precision** - Every element serves a purpose
4. **Trustworthy aesthetic** - Real exam questions deserve a serious presentation
5. **Mobile-first** - Students study on their phones
- PCI compliance

---

### Master Craftsman's Codex Design System (Pattern Workbench)

A specialized design system for the Pattern Workbench feature that creates an immersive workshop experience where mathematical patterns are treated as blueprints for mastery.

**Design Philosophy:**
Mathematical patterns are treated as blueprints for mastery. The interface transforms learning into a craftsperson's journey through recognition, strategy, practice, and mastery.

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

**4-Phase Learning Journey:**

| Phase | Name | Interaction | Visual Metaphor |
|-------|------|-------------|-----------------|
| 1 | Recognition | Heat-reveal click | Warming the metal |
| 2 | Strategy | Folding blueprint panels | Unfolding plans |
| 3 | Practice | Leather tool roll | Craftsman's tools |
| 4 | Mastery | Wax seal ceremony | Master certification |

**Key Components:**

1. **BlueprintSheet** - 3D unfold animation for strategy panels
2. **HeatRevealText** - Click-to-reveal recognition training
3. **FoldingPanel** - Animated accordion panels with perspective transforms
4. **ToolCard** - Leather-styled cards for practice tools
5. **WaxSeal** - Animated seal stamp for mastery achievement
6. **PhaseRecognition, PhaseStrategy, PhasePractice, PhaseMastery** - Phase containers

**Animation Principles:**
- 3D perspective transforms for blueprint unfolding
- Heat shimmer effects for recognition reveal
- Leather texture overlays for tool roll
- Wax drip and stamp animations for mastery
- Wood grain backgrounds with subtle texture

---

### Infrastructure Layer

**Hosting: Cloudflare Pages**
- Automatic deployments from Git
- Branch previews
- Global CDN
- Free SSL certificates
- Custom domains

**DNS: Cloudflare**
- DDoS protection
- Analytics
- Free tier

**Monitoring:**
- Cloudflare Analytics (built-in)
- Sentry (planned)

---

## Component Architecture

### Frontend Components

```
frontend/src/
├── pages/                    # Route-level components
│   ├── LandingPage.tsx      # Public homepage
│   ├── LoginPage.tsx        # Authentication
│   ├── SignupPage.tsx       # Registration
│   ├── DashboardPage.tsx    # User dashboard
│   ├── UpgradePage.tsx      # Pricing/paywall
│   ├── ProfilePage.tsx      # User settings
│   └── course/              # Course-specific pages
│       ├── CourseHome.tsx
│       ├── CourseAnalysis.tsx
│       ├── CoursePractice.tsx
│       ├── CourseArchive.tsx
│       ├── CourseMidterm.tsx
│       └── QuestionPage.tsx
│
├── components/              # Reusable components
│   ├── Navbar.tsx          # Global navigation
│   ├── LatexRenderer.tsx   # Math rendering
│   ├── MidtermCustomizer.tsx
│   ├── auth/
│   │   └── AuthLayout.tsx  # Auth page wrapper
│   ├── analysis/           # Analysis components
│   │   ├── ChapterCard.tsx
│   │   ├── SectionTabs.tsx
│   │   └── TopicAnalysisDisplay.tsx
│   ├── codex/              # Pattern Workbench - Master Craftsman's Codex
│   │   ├── BlueprintSheet.tsx      # 3D unfold animation
│   │   ├── HeatRevealText.tsx      # Click-to-reveal recognition
│   │   ├── FoldingPanel.tsx        # Animated accordion panels
│   │   ├── ToolCard.tsx            # Leather-styled tool cards
│   │   ├── WaxSeal.tsx             # Mastery seal animation
│   │   ├── PhaseRecognition.tsx    # Phase 1 container
│   │   ├── PhaseStrategy.tsx       # Phase 2 container
│   │   ├── PhasePractice.tsx       # Phase 3 container
│   │   └── PhaseMastery.tsx        # Phase 4 container
│   ├── ibp/                # IBP Premium components
│   │   ├── IBPBriefingPage.tsx
│   │   ├── IBPOverview.tsx
│   │   ├── IBPType1.tsx
│   │   ├── IBPType2.tsx
│   │   ├── IBPType3.tsx
│   │   └── IBPFinder.tsx
│   └── ui/                 # Radix UI wrappers
│       ├── button.tsx
│       ├── card.tsx
│       ├── dialog.tsx
│       └── ... (50+ components)
│
├── contexts/               # Global state
│   └── AuthContext.tsx    # Authentication state
│
├── lib/                   # Utilities
│   ├── api.ts            # API client
│   ├── utils.ts          # Helper functions
│   └── midtermStorage.ts # Session storage
│
├── types/                # TypeScript types
│   ├── analysis.ts
│   └── midterm.ts
│
└── data/                 # Static data
    ├── midtermPresets.ts
    └── techniqueMetadata.ts
```

---

### Backend Architecture

**Single-File Monolith** (`worker/src/index.ts` - 819 lines)

```typescript
// Middleware
app.use('*', logger());
app.use('*', cors());

// Public routes
app.get('/api/health', ...);
app.get('/api/stats', ...);
app.get('/api/topics', ...);

// Auth routes
app.post('/api/auth/register', ...);
app.post('/api/auth/login', ...);
app.get('/api/auth/me', requireAuth, ...);

// Protected routes
app.get('/api/courses/:id/analysis', requireAuth, ...);
app.post('/api/questions/practice', requireAuth, ...);
app.post('/api/midterm/generate', requireAuth, ...);

// Static file serving (SPA fallback)
app.get('*', async (c) => {
  return c.env.ASSETS.fetch(c.req.raw);
});
```

**Middleware Stack:**
1. Logger - Request logging
2. CORS - Cross-origin headers
3. PoweredBy - X-Powered-By header
4. requireAuth - Session validation
5. ensureMonthlyCredits - Credit reset check

---

## Data Flow

### Request Flow Example: Practice Question

```
1. User clicks "Practice" on frontend
   └─> React component state update

2. Frontend calls apiPost('/api/questions/practice', { topic_ids: [...] })
   └─> Includes Authorization: Bearer <token> header

3. Worker receives request
   └─> CORS middleware allows origin
   └─> Logger logs request
   └─> requireAuth middleware validates token
       └─> Queries sessions table
       └─> Checks expiration
       └─> Attaches user to context

4. ensureMonthlyCredits checks if reset needed
   └─> If credits_reset_at < now(), reset to monthly_credits

5. Route handler executes
   └─> Checks if user has unlimited plan
   └─> If not, checks credits >= 1
   └─> If insufficient, returns 402 error
   └─> Deducts 1 credit
   └─> Logs transaction
   └─> Queries questions table with filters
   └─> Returns random question

6. Frontend receives response
   └─> Updates state with question data
   └─> Navigates to /course/:slug/question/:id
   └─> Renders question with solution
```

---

## Authentication Flow

### Registration

```
1. User submits signup form
   ├─> Name, email, password

2. Frontend validates input
   ├─> Email format
   ├─> Password length (8+ chars)
   └─> Password confirmation match

3. POST /api/auth/register
   ├─> Check email uniqueness
   ├─> Hash password (PBKDF2, 100k iterations)
   ├─> Create user record
   │   ├─> credits = 5
   │   ├─> plan = 'free'
   │   ├─> monthly_credits = 5
   │   └─> credits_reset_at = now() + 30 days
   ├─> Create session (7-day expiration)
   └─> Return { token, user }

4. Frontend stores token in localStorage
5. Redirect to /dashboard
```

### Login

```
1. User submits login form
   ├─> Email, password

2. POST /api/auth/login
   ├─> Query user by email
   ├─> Verify password hash
   ├─> Create new session
   └─> Return { token, user }

3. Frontend stores token
4. Redirect to /dashboard
```

### Session Validation

```
1. Protected route accessed
2. ProtectedRoute component checks isAuthenticated
3. If not authenticated:
   ├─> GET /api/auth/me with token
   ├─> Worker validates session
   │   ├─> Query sessions table
   │   ├─> Check expiration
   │   └─> Return user data
   └─> Update AuthContext state
4. If valid, render page
5. If invalid, redirect to /login
```

---

## Credit System Architecture

### Credit Deduction Flow

```
1. User requests paid feature
2. requireAuth middleware validates session
3. ensureMonthlyCredits checks reset
4. Route handler checks plan:
   ├─> If has_unlimited = 1: Skip deduction
   ├─> If unlimited_until > now(): Skip deduction
   └─> Else: Check credits >= cost
5. If insufficient:
   └─> Return 402 { error, credits_needed, current_credits }
6. If sufficient:
   ├─> Deduct credits
   ├─> Log transaction
   └─> Execute feature logic
```

### Monthly Reset Logic

```typescript
async function ensureMonthlyCredits(user) {
  const now = new Date();
  const resetAt = new Date(user.credits_reset_at);
  
  if (now >= resetAt) {
    // Reset credits
    await db.prepare(`
      UPDATE users 
      SET credits = ?, 
          credits_reset_at = datetime('now', '+30 days')
      WHERE id = ?
    `).bind(user.monthly_credits, user.id).run();
  }
}
```

---

## Database Architecture

### Connection Pattern

```typescript
// D1 binding injected by Cloudflare
const db = c.env.DB;

// Prepared statements (prevents SQL injection)
const result = await db.prepare(
  'SELECT * FROM users WHERE email = ?'
).bind(email).first();

// Transactions
await db.batch([
  db.prepare('UPDATE users SET credits = credits - 1 WHERE id = ?').bind(userId),
  db.prepare('INSERT INTO credit_transactions ...').bind(...),
]);
```

### Schema Organization

**Core Tables:**
- users, sessions - Authentication
- courses, exams, topics, questions - Content
- credit_transactions - Audit trail
- contact_submissions - Support

**Indexes:**
- `idx_sessions_user` - Fast session lookup
- `idx_questions_topic` - Topic filtering
- `idx_questions_course` - Course filtering
- `idx_topics_course` - Course topics

See [DATABASE.md](./DATABASE.md) for complete schema.

---

## Security Architecture

### Password Security
- **Algorithm:** PBKDF2-SHA256
- **Iterations:** 100,000
- **Salt:** Random per user (stored in hash)
- **Storage:** Base64-encoded hash in database

### Session Security
- **Token Format:** UUID v4 (random)
- **Storage:** Database (sessions table)
- **Expiration:** 7 days
- **Transmission:** Authorization header
- **Validation:** Every protected request

### CORS Policy
```typescript
cors({
  origin: [
    'http://localhost:5173',
    'https://arkived.org',
    'https://www.arkived.org'
  ],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
})
```

### SQL Injection Prevention
- Prepared statements with parameter binding
- No string concatenation in queries
- D1 automatically escapes parameters

---

## Scalability Considerations

### Current Limits
- **D1 Database:** 5GB storage, 100k queries/day (free tier)
- **Workers:** 100k requests/day (free tier)
- **Pages:** Unlimited bandwidth (free tier)

### Scaling Strategy
1. **Phase 1 (Current):** Free tier, single region
2. **Phase 2 (100+ users):** Paid tier, global replication
3. **Phase 3 (1000+ users):** 
   - Add Redis cache layer
   - Implement rate limiting
   - Optimize database queries
4. **Phase 4 (10k+ users):**
   - Migrate to dedicated PostgreSQL
   - Microservices architecture
   - Load balancing

### Performance Optimizations
- **Edge Caching:** Static assets cached globally
- **Database Indexes:** Fast lookups on common queries
- **Lazy Loading:** Frontend code splitting
- **Image Optimization:** WebP format, responsive sizes

---

## Deployment Architecture

### Development Environment
```
Frontend: http://localhost:5173 (Vite dev server)
Backend: http://localhost:8787 (Wrangler dev)
Database: Local D1 instance
```

### Production Environment
```
Frontend: https://arkived.org (Cloudflare Pages)
Backend: https://arkived.clawdbotinstaller.workers.dev (Worker)
Database: testament-db (D1, global replication)
```

### CI/CD Pipeline
1. Push to Git repository
2. Cloudflare Pages detects change
3. Build frontend (`npm run build`)
4. Deploy to edge network
5. Worker auto-deploys on push (if configured)

---

## Error Handling Architecture

### Frontend Error Handling
```typescript
try {
  const data = await apiGet('/api/endpoint');
  // Handle success
} catch (error) {
  // Log error
  console.error(error);
  // Show user-friendly message
  toast.error('Something went wrong');
}
```

### Backend Error Handling
```typescript
try {
  // Business logic
} catch (error) {
  console.error(error);
  return c.json({ error: 'Internal server error' }, 500);
}
```

### HTTP Status Codes
- **200:** Success
- **400:** Bad request (validation error)
- **401:** Unauthorized (invalid/missing token)
- **402:** Payment required (insufficient credits)
- **404:** Not found
- **500:** Internal server error

---

## Monitoring & Observability

### Current Monitoring
- Cloudflare Analytics (requests, bandwidth, errors)
- Console logging (development)
- Browser DevTools (frontend debugging)

### Planned Monitoring
- Sentry for error tracking
- Custom metrics (credit usage, feature adoption)
- Performance monitoring (Core Web Vitals)
- Database query performance

---

## Future Architecture Improvements

### Short-Term
1. Organize backend into separate route files
2. Add request validation middleware
3. Implement rate limiting
4. Add caching layer (KV store)

### Long-Term
1. Microservices architecture
2. Event-driven architecture (queues)
3. Real-time features (WebSockets)
4. Multi-region database replication
5. CDN optimization for dynamic content

---

## Related Documentation

- [DATABASE.md](./DATABASE.md) - Database schema and queries
- [API_REFERENCE.md](./API_REFERENCE.md) - API endpoints
- [AUTHENTICATION.md](./AUTHENTICATION.md) - Auth implementation
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Deployment guide
