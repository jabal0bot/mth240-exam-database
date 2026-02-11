---
title: "Admin Endpoints & Auth Session Plan"
description: "Secure admin endpoints and ensure login/auth persists across session, browser cache, and tab refresh"
category: plan
status: current
created: 2026-02-08
updated: 2026-02-08
version: "1.0"
---

# Admin Endpoints & Auth Session Plan

> **Created:** 2026-02-08
> **Status:** Plan
> **Scope:** Secure admin endpoints; ensure login/auth persists across session, browser cache, and tab refresh

---

## 1. Current State

### 1.1 Admin Endpoints (Worker)

| Endpoint | Current Protection | Issue |
|----------|-------------------|-------|
| `POST /init` | None | Anyone can recreate tables |
| `POST /api/admin/seed-mth240` | `requireAdmin()` | In production: `x-admin-key === JWT_SECRET` |
| `POST /api/admin/create-test-users` | `requireAdmin()` | Same |

**`requireAdmin()` logic:**
```typescript
const requireAdmin = (c) => {
  if (c.env.ENVIRONMENT && c.env.ENVIRONMENT !== 'production') return true;  // Dev: open
  const header = c.req.header('x-admin-key');
  if (!header) return false;
  return header === c.env.JWT_SECRET;  // Prod: key must match JWT_SECRET
};
```

**Risks:**
- JWT_SECRET reused as admin key (should be separate)
- Dev: admin endpoints wide open
- No admin role in users table; no "logged-in admin" concept
- `/init` has no protection

### 1.2 Auth & Session (Frontend + Worker)

**Backend:**
- Sessions in `sessions` table: `id`, `user_id`, `expires_at`
- Token = opaque session ID (UUID)
- 7-day expiry
- `requireAuth` middleware: `Authorization: Bearer <token>`

**Frontend:**
- Token stored in `localStorage` under key `session`
- `AuthContext` validates on mount via `GET /api/auth/me`
- `api.ts` adds `Authorization: Bearer ${token}` to all requests
- Some pages (CourseAnalysis, CourseAnalysisChapter) use raw `fetch` with `localStorage.getItem('session')` instead of api.ts

**Issues:**
1. AuthContext calls `/api/auth/me` with relative URL; in dev with `VITE_API_URL=http://localhost:8787`, fetch may go to wrong origin
2. AuthContext `validateToken` expects `response.json()` to be user object; `/api/auth/me` returns `{ user: {...} }` — possible shape mismatch
3. No `credentials: 'include'` or API_URL prefix in AuthContext fetch
4. sessionStorage vs localStorage: question sets use sessionStorage (tab-only); auth uses localStorage (persists across tabs) — correct
5. No "remember me" vs "session only" — all logins persist until expiry or logout

---

## 2. Goals

1. **Admin endpoints:** Secured in all environments; no accidental production exposure
2. **Auth:** Persists across tab refresh, browser restart (localStorage), and new tabs
3. **Session:** Consistently validated and recognized by frontend and backend

---

## 3. Plan: Admin Endpoints

### 3.1 Separate Admin Secret

**Add to wrangler.toml / secrets:**
```toml
[vars]
ENVIRONMENT = "production"
# JWT_SECRET remains for future JWT use

# New: Admin API key (never use JWT_SECRET for admin)
# Set via: wrangler secret put ADMIN_API_KEY
```

**Why:** JWT_SECRET should not be used as admin key; use a dedicated secret.

### 3.2 New `requireAdmin` Middleware

**Option A: Header-based (recommended for scripts/CI)**
```typescript
const requireAdmin = async (c, next) => {
  if (c.env.ENVIRONMENT !== 'production') {
    // Dev: require x-admin-key OR allow if ADMIN_API_KEY not set
    const key = c.req.header('x-admin-key');
    const secret = c.env.ADMIN_API_KEY ?? c.env.JWT_SECRET; // fallback for dev
    if (!secret || key === secret) {
      await next();
      return;
    }
    return c.json({ error: 'Unauthorized' }, 401);
  }
  // Production: always require x-admin-key === ADMIN_API_KEY
  const key = c.req.header('x-admin-key');
  if (!key || key !== c.env.ADMIN_API_KEY) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  await next();
};
```

**Option B: Disable admin routes in production**
```typescript
// Only mount admin routes when ENVIRONMENT !== 'production'
if (c.env.ENVIRONMENT !== 'production') {
  app.post('/api/admin/seed-mth240', requireAdmin, ...);
  app.post('/api/admin/create-test-users', requireAdmin, ...);
} else {
  app.post('/api/admin/*', (c) => c.json({ error: 'Not found' }, 404));
}
```

**Recommendation:** Option A in dev (with optional key); Option A in prod (key required). Option B as extra safety: return 404 in prod for admin routes if desired.

### 3.3 Protect `/init`

- Add `requireAdmin` to `POST /init`
- Or: restrict by IP / Cloudflare Access (advanced)
- Or: remove `/init` from production and run migrations via wrangler d1 execute

### 3.4 Environment Guard

- **Development:** `ENVIRONMENT=development` — admin endpoints allowed with x-admin-key or no key (configurable)
- **Production:** `ENVIRONMENT=production` — admin endpoints require `x-admin-key` === `ADMIN_API_KEY`

### 3.5 Implementation Tasks

| Task | File | Description |
|------|------|-------------|
| 1 | wrangler.toml | Document ADMIN_API_KEY (secret) |
| 2 | worker/src/index.ts | Add ADMIN_API_KEY to Bindings type |
| 3 | worker/src/index.ts | Rewrite requireAdmin as async middleware |
| 4 | worker/src/index.ts | Apply requireAdmin to /init |
| 5 | worker/src/index.ts | Ensure admin routes use requireAdmin |
| 6 | docs | Add ADMIN_API_KEY to deployment runbook |

---

## 4. Plan: Auth & Session Persistence

### 4.1 Ensure API Base URL in AuthContext

**Problem:** AuthContext fetches `/api/auth/me` with relative URL. When frontend is on `localhost:5173` and API on `localhost:8787`, relative fetch goes to 5173.

**Fix:** Use `API_URL` from lib/api or `import.meta.env.VITE_API_URL`:
```typescript
const API_BASE = import.meta.env.VITE_API_URL || '';
const response = await fetch(`${API_BASE}/api/auth/me`, {
  headers: { Authorization: `Bearer ${token}` },
  credentials: 'include',
});
```

### 4.2 Fix AuthContext User Shape

**Problem:** `/api/auth/me` returns `{ user: { id, email, credits, ... } }`. AuthContext does `setUser(userData)` where userData is the full response.

**Fix:** Extract `user` from response:
```typescript
const data = await response.json();
if (data.user) {
  setUser({ id: data.user.id, email: data.user.email, name: data.user.name });
  return true;
}
return false;
```

### 4.3 Ensure Login Stores Token Correctly

**Current:** LoginPage calls `login(response.token)`, AuthContext does `localStorage.setItem('session', token)`. This persists across:
- Tab refresh ✓
- New tab ✓
- Browser restart ✓ (localStorage persists)

**Verify:** SignupPage and LoginPage both use AuthContext.login() and that token is stored in `session` key.

### 4.4 Unified API Client Usage

**Problem:** CourseAnalysis and CourseAnalysisChapter use raw fetch with `localStorage.getItem('session')` instead of apiGet. If API_URL is wrong, these fail too.

**Fix:** Use apiGet/apiPost everywhere, or create an authenticated fetch helper used by both AuthContext and api.ts.

### 4.5 Session Expiry Handling

**Current:** Backend returns 401 when session expired. Frontend AuthContext validateToken gets 401, clears localStorage, sets isAuthenticated false.

**Enhancement:** Optionally show "Session expired, please log in again" toast/message before redirect to login.

### 4.6 Implementation Tasks

| Task | File | Description |
|------|------|-------------|
| 1 | frontend/src/contexts/AuthContext.tsx | Use VITE_API_URL for /api/auth/me base |
| 2 | frontend/src/contexts/AuthContext.tsx | Parse { user } from response, setUser(data.user) |
| 3 | frontend/src/contexts/AuthContext.tsx | Add credentials: 'include' to fetch |
| 4 | frontend/src/pages/course/CourseAnalysis.tsx | Use apiGet or shared fetch with API_URL |
| 5 | frontend/src/pages/course/CourseAnalysisChapter.tsx | Same |
| 6 | frontend/.env.example | Document VITE_API_URL for local dev |
| 7 | docs | Document auth flow and session persistence |

---

## 5. Implementation Order

### Phase 1: Auth Session Fixes (User-Facing)
1. AuthContext: API base URL, response shape, credentials
2. Audit LoginPage, SignupPage for AuthContext usage
3. Replace raw fetch in CourseAnalysis, CourseAnalysisChapter with api client
4. Verify: login → refresh → still logged in; new tab → still logged in

### Phase 2: Admin Endpoint Security
1. Add ADMIN_API_KEY to wrangler secrets
2. Update requireAdmin middleware
3. Protect /init
4. Test: dev with/without key; prod with key
5. Document in .ai-coordination.md and runbook

---

## 6. Verification Checklist

### Auth & Session
- [ ] Login on localhost:5173 with worker on :8787 → stays logged in after refresh
- [ ] Open new tab → same session, no re-login
- [ ] Close browser, reopen → still logged in (localStorage)
- [ ] Logout → token cleared, redirect to login
- [ ] Invalid/expired token → 401, token cleared, isAuthenticated false
- [ ] Protected route without token → redirect to /login

### Admin Endpoints
- [ ] Production: POST /api/admin/seed-mth240 without x-admin-key → 401
- [ ] Production: POST /api/admin/seed-mth240 with correct x-admin-key → 200
- [ ] Development: admin endpoints work (with or without key per config)
- [ ] POST /init: protected in production

---

## 7. Files to Modify

| File | Changes |
|------|---------|
| worker/src/index.ts | requireAdmin, ADMIN_API_KEY, protect /init |
| worker/wrangler.toml | Document ADMIN_API_KEY secret |
| frontend/src/contexts/AuthContext.tsx | API URL, response parsing, credentials |
| frontend/src/pages/course/CourseAnalysis.tsx | Use api client or API_URL |
| frontend/src/pages/course/CourseAnalysisChapter.tsx | Use api client or API_URL |
| .ai-coordination.md | Update with plan link, status |
| docs/plans/admin-and-auth-session-plan.md | This file |

---

## 8. Optional Enhancements

### Session Refresh
- Implement sliding expiry: extend session on activity
- Or: short-lived token + refresh token

### Admin Role in Users Table
- Add `is_admin` column to users
- requireAdmin: check `x-admin-key` OR (requireAuth + user.is_admin)
- Allows "logged-in admin" without separate key for some flows

### Remember Me
- Option: "Session only" stores in sessionStorage (cleared on tab close)
- "Remember me" stores in localStorage (current behavior)

---

**End of Plan**
