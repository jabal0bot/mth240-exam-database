# Arkived Platform Documentation

> **Last Updated:** February 8, 2026  
> **Version:** 1.0  
> **Status:** Current Implementation

---

## Overview

Arkived is a Calculus 2 exam preparation platform that helps students study efficiently by analyzing real past exam questions. The platform provides topic frequency analysis, targeted practice questions, and customizable practice midterms with a credit-based monetization system.

**Live URL:** https://arkived.org  
**API:** https://arkived.clawdbotinstaller.workers.dev

---

## Documentation Index

### Core Architecture
- [**ARCHITECTURE.md**](./ARCHITECTURE.md) - System architecture, tech stack, and component relationships
- [**DATABASE.md**](./DATABASE.md) - Complete database schema, relationships, and data models
- [**API_REFERENCE.md**](./API_REFERENCE.md) - All API endpoints with request/response examples

### Features & Implementation
- [**AUTHENTICATION.md**](./AUTHENTICATION.md) - Auth flow, session management, and security
- [**CREDIT_SYSTEM.md**](./CREDIT_SYSTEM.md) - Credit mechanics, pricing, and payment integration
- [**ANALYSIS_ENGINE.md**](./ANALYSIS_ENGINE.md) - Exam analysis algorithms and topic scoring
- [**MIDTERM_GENERATOR.md**](./MIDTERM_GENERATOR.md) - Practice midterm generation with configurable weights

### Frontend
- [**FRONTEND_GUIDE.md**](./FRONTEND_GUIDE.md) - React app structure, routing, and components
- [**UI_COMPONENTS.md**](./UI_COMPONENTS.md) - Design system, components, and styling patterns

### Development
- [**DEPLOYMENT.md**](./DEPLOYMENT.md) - Build, deploy, and environment configuration
- [**TESTING_GUIDE.md**](./TESTING_GUIDE.md) - Testing strategy and test data
- [**TROUBLESHOOTING.md**](./TROUBLESHOOTING.md) - Common issues and solutions

---

## Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- Cloudflare account (for deployment)
- Wrangler CLI

### Local Development

```bash
# Frontend
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173

# Backend (Worker)
cd worker
npm install
npx wrangler dev
# Runs on http://localhost:8787
```

### Environment Variables

**Frontend** (`.env`):
```
VITE_API_URL=http://localhost:8787
```

**Worker** (`wrangler.toml`):
```toml
[vars]
ENVIRONMENT = "development"
JWT_SECRET = "your-secret-key"
STRIPE_SECRET_KEY = "sk_test_..."
STRIPE_WEBHOOK_SECRET = "whsec_..."
```

---

## Tech Stack Summary

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 + Vite + Tailwind CSS 4 + GSAP |
| Backend | Cloudflare Workers (Hono framework) |
| Database | Cloudflare D1 (SQLite) |
| Auth | Session-based with PBKDF2 password hashing |
| Payments | Stripe (configured, not fully implemented) |
| Hosting | Cloudflare Pages + Workers |

---

## Key Features

### 1. Exam Analysis (2 credits)
- Topic frequency distribution
- Difficulty breakdown
- High-value topic identification
- Chapter/section/technique organization
- Study strategy recommendations

### 2. Practice Questions (1 credit each)
- Topic-based filtering
- Technique-specific drilling
- Step-by-step solutions
- Source exam citations

### 3. Practice Midterms (2-4 credits)
- Configurable difficulty distribution
- Weighted question selection
- Realistic exam simulation
- Preset configurations (Easy, Sample, Hard)

### 4. Credit System
- Free tier: 5 credits/month
- Starter plan: $10/month, 15 credits
- Unlimited plan: $20/month, unlimited access
- Monthly credit reset

---

## Project Structure

```
exam-prep-platform/
├── frontend/                 # React application
│   ├── src/
│   │   ├── pages/           # Route pages
│   │   ├── components/      # Reusable components
│   │   ├── contexts/        # React contexts (Auth)
│   │   ├── lib/             # API client, utilities
│   │   ├── types/           # TypeScript types
│   │   └── data/            # Static data (presets, metadata)
│   └── public/              # Static assets
│
├── worker/                   # Cloudflare Worker
│   ├── src/
│   │   └── index.ts         # Main API (819 lines)
│   ├── scripts/             # Database seed scripts
│   └── public/              # Built frontend assets
│
├── docs/                     # Original planning docs
└── kiro-docs/               # Current implementation docs
```

---

## Data Model Overview

**Core Entities:**
- **Users** - Authentication, credits, plan
- **Courses** - Calculus 2 (extensible to other courses)
- **Exams** - Real past exams (2015-2025, 5 midterms)
- **Topics** - 8 midterm topics (Ch 3: 3.1-3.4, 3.7 + Ch 4: 4.1, 4.2, 4.5)
- **Questions** - 33 individual exam questions with solutions
- **Sessions** - User authentication tokens
- **Contact Submissions** - Contact form messages

**Key Relationships:**
- Courses → Exams → Questions
- Topics → Questions
- Users → Sessions, Credit Transactions

**Note:** Series topics (Ch 5-7) are excluded from current midterm scope but can be added later.

---

## API Overview

**Public Endpoints:**
- `GET /api/health` - Health check
- `GET /api/stats` - Course statistics
- `GET /api/topics` - Public topics list
- `POST /api/contact` - Contact form

**Auth Endpoints:**
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Current user

**Protected Endpoints:**
- `GET /api/courses/:id/analysis-detailed` - Topic analysis (2 credits, midterm topics only)
- `POST /api/questions/practice` - Practice questions (1 credit each)
- `POST /api/midterm/generate` - Generate midterm (2-4 credits, supports section filtering)
- `GET /api/courses/:id/topics/:topicId` - 14-element CODEX study briefing
- `GET /api/stats` - Dynamic course statistics

See [API_REFERENCE.md](./API_REFERENCE.md) for complete documentation.

---

## Current Status

### ✅ Implemented
- User authentication and session management
- Credit system with monthly reset
- Exam analysis with chapter/section/technique breakdown (midterm topics only)
- 14-element CODEX study briefings for each topic
- Practice question selection with filtering
- Midterm generation with configurable weights and section filtering
- Topic frequency and difficulty analysis (real DB-derived data)
- Responsive UI with Tailwind CSS and "Engineer's Study Desk" aesthetic
- Landing page with dynamic stats and featured questions
- Contact form with backend submission
- 8 midterm topics (Ch 3: 3.1-3.4, 3.7 + Ch 4: 4.1, 4.2, 4.5)

### 🚧 In Progress
- Stripe payment integration (configured but incomplete)
- Admin authentication
- Comprehensive error handling
- Solution regeneration with structured JSON format (user-led with Kimi)

### 📋 Planned
- Section 4.1 (directly_integrable_de) questions (currently 0 questions)
- Rate limiting
- Caching strategy
- Test suite
- API documentation (OpenAPI)
- Monitoring and analytics
- Multiple courses (Calc 1, Calc 3, Physics)
- Series topics (Ch 5-7) - currently excluded from midterm scope

---

## Contributing

### Code Style
- TypeScript strict mode
- ESLint for linting
- Prettier for formatting (recommended)
- Functional React components with hooks

### Database Changes
1. Update schema in `worker/scripts/`
2. Test with local D1 database
3. Run migration on production

### Adding Features
1. Update API in `worker/src/index.ts`
2. Add frontend components/pages
3. Update routing in `frontend/src/App.tsx`
4. Document in relevant kiro-docs file

---

## Support & Contact

- **Issues:** GitHub Issues (if applicable)
- **Email:** Contact form on arkived.org
- **Documentation:** This folder (kiro-docs/)

---

## License

Proprietary - All rights reserved
