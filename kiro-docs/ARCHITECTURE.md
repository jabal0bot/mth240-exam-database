# System Architecture

> **Last Updated:** February 8, 2026  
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
- Latest React with improved performance
- Hooks-based architecture
- TypeScript for type safety
- Functional components only

**Build Tool: Vite 7**
- Fast HMR (Hot Module Replacement)
- Optimized production builds
- Native TypeScript support
- Plugin ecosystem

**Routing: React Router v7**
- Client-side routing
- Protected route wrapper
- Nested routes for course pages
- Query parameter support

**Styling: Tailwind CSS 4**
- Utility-first CSS
- Custom design tokens (paper-cream, blueprint-navy, etc.)
- Vite integration via @tailwindcss/vite
- Responsive design utilities

**Animations: GSAP**
- Scroll-triggered animations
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
- localStorage for session persistence
- sessionStorage for temporary data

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
- PCI compliance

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
