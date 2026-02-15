---
title: "Quick Start Guide"
description: "> **Last Updated:** February 8, 2026  "
category: reference
status: current
created: 2026-02-10
updated: 2026-02-10
version: "1.0"
---

# Quick Start Guide

> **Last Updated:** February 8, 2026  
> **For:** Developers joining the Arkived project

---

## Welcome!

This guide will get you up and running with the Arkived platform in under 30 minutes. For detailed documentation, see the [README](./README.md).

---

## Prerequisites

Before you begin, ensure you have:

- **Node.js 18+** installed
- **npm** or **yarn** package manager
- **Git** for version control
- **Cloudflare account** (free tier works)
- **Wrangler CLI** (`npm install -g wrangler`)
- **Code editor** (VS Code recommended)

---

## Project Structure

```
exam-prep-platform/
├── frontend/          # React 19 + Vite app
│   ├── src/
│   │   ├── pages/    # Route pages
│   │   ├── components/
│   │   ├── lib/      # API client
│   │   └── contexts/ # Auth state
│   └── package.json
│
├── worker/           # Cloudflare Worker API
│   ├── src/
│   │   └── index.ts  # Main API (819 lines)
│   ├── scripts/      # Database seeds
│   └── wrangler.toml # Config
│
├── docs/             # Documentation
│   └── reference/    # Current implementation docs
```

---

## Step 1: Clone and Install

```bash
# Clone repository
git clone <repository-url>
cd exam-prep-platform

# Install frontend dependencies
cd frontend
npm install

# Install worker dependencies
cd ../worker
npm install
```

---

## Step 2: Configure Environment

### Frontend (.env)

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:8787
```

### Worker (wrangler.toml)

The `worker/wrangler.toml` is already configured:

```toml
name = "arkived"
main = "src/index.ts"
compatibility_date = "2025-02-05"

[vars]
ENVIRONMENT = "development"

[[d1_databases]]
binding = "DB"
database_name = "testament-db"
database_id = "86dbdef7-520c-49a7-b02e-563b3175a6b4"
```

---

## Step 3: Initialize Database

```bash
cd worker

# Login to Cloudflare (first time only)
npx wrangler login

# Create local D1 database
npx wrangler d1 create testament-db-local

# Start worker in dev mode
npx wrangler dev

# In another terminal, initialize database
curl -X POST http://localhost:8787/init \
  -H "x-admin-key: dev-admin-key"

# Seed with MTH240 exam data (33 questions)
curl -X POST http://localhost:8787/api/admin/seed-mth240 \
  -H "x-admin-key: dev-admin-key"

# Create test users
curl -X POST http://localhost:8787/api/admin/create-test-users \
  -H "x-admin-key: dev-admin-key"
```

**Note:** Admin endpoints require `x-admin-key` header. Use `dev-admin-key` for local development.

---

## Step 4: Start Development Servers

### Terminal 1: Worker (Backend)

```bash
cd worker
npx wrangler dev
# Runs on http://localhost:8787
```

### Terminal 2: Frontend

```bash
cd frontend
npm run dev
# Runs on http://localhost:5173
```

---

## Step 5: Test the Application

### 1. Open Browser

Navigate to `http://localhost:5173`

### 2. Create Account

- Click "Sign Up"
- Enter name, email, password
- You'll get 5 free credits

### 3. Or Use Test Account

**Free Tier:**
- Email: `test@example.com`
- Password: `test123`
- Credits: 5

**Unlimited:**
- Email: `unlimited@example.com`
- Password: `test123`
- Credits: Unlimited

### 4. Try Features

**Dashboard** → View courses

**Course Home** → See study options

**Topic Analysis** (2 credits) → View exam patterns

**IBP Premium** → 3-Type classification briefings (Engineering Binder aesthetic)

**Practice Questions** (1 credit each) → Index card UI with topic selection

**Practice Midterm** (2-4 credits) → Generate exam (6 presets available)

**Note:** Database contains 33 questions across 8 topics with 8 identified patterns.

---

## Common Development Tasks

### Run Tests

```bash
# Frontend
cd frontend
npm test

# Worker (no tests yet)
cd worker
# TODO: Add tests
```

### Build for Production

```bash
# Frontend
cd frontend
npm run build
# Output: dist/

# Worker
cd worker
npx wrangler deploy
```

### Check Diagnostics

```bash
# TypeScript errors
cd frontend
npx tsc --noEmit

# Linting
npm run lint
```

### Database Operations

```bash
# Query database
npx wrangler d1 execute testament-db --command "SELECT * FROM users LIMIT 5"

# Export database
npx wrangler d1 export testament-db --output backup.sql

# Import data
npx wrangler d1 execute testament-db --file seed-data.sql
```

---

## Key Files to Know

### Frontend

| File | Purpose |
|------|---------|
| `src/App.tsx` | Main app component, routing |
| `src/contexts/AuthContext.tsx` | Global auth state |
| `src/lib/api.ts` | API client with auth headers |
| `src/pages/DashboardPage.tsx` | User dashboard |
| `src/pages/course/CourseAnalysis.tsx` | Topic analysis |
| `src/pages/course/CoursePractice.tsx` | Practice questions (index card UI) |
| `src/components/ibp/IBPBriefingPage.tsx` | IBP Premium (3-Type system) |
| `src/data/techniqueMetadata.ts` | 894 lines of technique data |
| `src/data/ibpTypes.ts` | IBP type metadata |

### Worker

| File | Purpose |
|------|---------|
| `src/index.ts` | Main API (all endpoints) |
| `src/data/ibp-content.json` | IBP Premium curated content |
| `wrangler.toml` | Cloudflare configuration |
| `scripts/seed-mth240.sql` | Sample exam data (33 questions) |

---

## API Endpoints Quick Reference

### Public
- `GET /api/health` - Health check
- `GET /api/stats` - Course statistics
- `GET /api/topics` - Public topics list
- `POST /api/contact` - Contact form

### Auth
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Current user

### Protected
- `GET /api/courses/:id/analysis-detailed` - Topic analysis (2 credits)
- `GET /api/courses/:courseId/topics/:topicId/ibp-types` - IBP Premium briefing
- `GET /api/courses/:id/techniques/:techniqueId/count` - Technique question count
- `POST /api/questions/practice` - Practice questions (1 credit each)
- `POST /api/questions/bundle` - Question bundle
- `POST /api/midterm/generate` - Generate midterm (2-4 credits, 6 presets)

### Admin
- `POST /init` - Initialize database (requires x-admin-key)
- `POST /api/admin/seed-mth240` - Seed 33 questions (requires x-admin-key)
- `POST /api/admin/create-test-users` - Create test users (requires x-admin-key)

See [API_REFERENCE.md](./API_REFERENCE.md) for complete documentation.

---

## Debugging Tips

### Frontend Not Loading?

```bash
# Check if Vite is running
curl http://localhost:5173

# Check console for errors
# Open browser DevTools (F12)

# Clear cache and reload
# Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)
```

### API Errors?

```bash
# Check if worker is running
curl http://localhost:8787/api/health

# Check worker logs
# Look at terminal running wrangler dev

# Test endpoint directly
curl -X POST http://localhost:8787/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'
```

### Database Issues?

```bash
# Check if database exists
npx wrangler d1 list

# Check tables
npx wrangler d1 execute testament-db --command "SELECT name FROM sqlite_master WHERE type='table'"

# Reinitialize if needed
curl -X POST http://localhost:8787/init
```

### CORS Errors?

Check `worker/src/index.ts` CORS configuration:

```typescript
cors({
  origin: ['http://localhost:5173', ...],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
})
```

---

## Development Workflow

### 1. Create Feature Branch

```bash
git checkout -b feature/my-feature
```

### 2. Make Changes

Edit files in `frontend/src/` or `worker/src/`

### 3. Test Locally

```bash
# Frontend: Check browser
# Worker: Check terminal logs
```

### 4. Commit Changes

```bash
git add .
git commit -m "Add my feature"
```

### 5. Push and Deploy

```bash
git push origin feature/my-feature

# Deploy to production (when ready)
cd worker
npx wrangler deploy

cd ../frontend
npm run build
# Upload dist/ to Cloudflare Pages
```

---

## Useful Commands

### Frontend

```bash
npm run dev          # Start dev server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

### Worker

```bash
npx wrangler dev              # Start local worker
npx wrangler deploy           # Deploy to production
npx wrangler tail             # View production logs
npx wrangler d1 list          # List databases
npx wrangler d1 execute DB    # Run SQL command
```

### Git

```bash
git status                    # Check changes
git log --oneline            # View commit history
git diff                     # View changes
git checkout -b branch-name  # Create branch
```

---

## Next Steps

### Learn the Codebase

1. Read [ARCHITECTURE.md](./ARCHITECTURE.md) - System overview
2. Read [DATABASE.md](./DATABASE.md) - Database schema
3. Read [API_REFERENCE.md](./API_REFERENCE.md) - API endpoints
4. Read [FRONTEND_GUIDE.md](./FRONTEND_GUIDE.md) - React app structure

### Explore Features

1. **Authentication** - See [AUTHENTICATION.md](./AUTHENTICATION.md)
2. **Credit System** - See [CREDIT_SYSTEM.md](./CREDIT_SYSTEM.md)
3. **Analysis Engine** - See [ANALYSIS_ENGINE.md](./ANALYSIS_ENGINE.md)
4. **Midterm Generator** - See [MIDTERM_GENERATOR.md](./MIDTERM_GENERATOR.md)

### Common Tasks

1. **Add New API Endpoint** - Edit `worker/src/index.ts`
2. **Add New Page** - Create in `frontend/src/pages/`
3. **Add New Component** - Create in `frontend/src/components/`
4. **Update Database** - Edit `worker/scripts/` and run migration

---

## Getting Help

### Documentation

- **README.md** - Project overview
- **ARCHITECTURE.md** - System design
- **TROUBLESHOOTING.md** - Common issues
- **API_REFERENCE.md** - API documentation

### Resources

- **Cloudflare Workers Docs** - https://developers.cloudflare.com/workers/
- **React Docs** - https://react.dev/
- **Vite Docs** - https://vitejs.dev/
- **Tailwind CSS Docs** - https://tailwindcss.com/

### Support

- Check existing documentation first
- Search codebase for examples
- Review git history for context
- Ask team members

---

## Production Checklist

Before deploying to production:

- [ ] All tests passing
- [ ] No console errors
- [ ] Environment variables set
- [ ] Database migrated
- [ ] API endpoints tested
- [ ] Frontend builds successfully
- [ ] CORS configured correctly
- [ ] Error handling in place
- [ ] Monitoring enabled
- [ ] Backup strategy confirmed

---

## Tips for Success

### 1. Use TypeScript

The codebase is TypeScript-first. Use types for safety:

```typescript
interface User {
  id: string;
  email: string;
  credits: number;
}

const user: User = await apiGet('/api/auth/me');
```

### 2. Follow Conventions

- **Components:** PascalCase (`UserProfile.tsx`)
- **Functions:** camelCase (`getUserData()`)
- **Constants:** UPPER_SNAKE_CASE (`API_URL`)
- **Files:** kebab-case (`user-profile.tsx`)

### 3. Keep It Simple

- Prefer functional components over class components
- Use hooks for state management
- Keep components small and focused
- Extract reusable logic into hooks

### 4. Test Locally First

Always test changes locally before deploying:

```bash
# Frontend
npm run dev

# Worker
npx wrangler dev

# Test in browser
open http://localhost:5173
```

### 5. Read the Logs

Logs are your friend:

```bash
# Frontend: Browser console (F12)
# Worker: Terminal running wrangler dev
# Production: npx wrangler tail
```

---

## Welcome to the Team!

You're now ready to start developing on Arkived. If you have questions, check the documentation or ask the team.

Happy coding! 🚀
