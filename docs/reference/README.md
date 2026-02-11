---
title: "Arkived Platform Documentation"
description: "Main documentation index for the Arkived Calculus 2 exam preparation platform"
category: reference
status: current
created: 2026-02-10
updated: 2026-02-10
version: "1.2"
---

# Arkived Platform Documentation

> **Last Updated:** February 9, 2026
> **Version:** 1.2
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
| Email | Resend (integration placeholders) |
| Hosting | Cloudflare Pages + Workers |

---

## Key Features

### 1. Pattern Workbench Redesign - Master Craftsman's Codex
- Complete redesign from beige boxes to immersive workshop experience
- Design Concept: Workshop aesthetic where mathematical patterns are treated as blueprints for mastery
- Colors: Wood background (#2d1f12), Blueprint paper (#e8e4d9), Brass accents (#c9a961), Wax seals (#8B0000)
- 4-Phase Journey: Recognition (heat-reveal), Strategy (folding panels), Practice (leather tool roll), Mastery (wax seal ceremony)
- 9 New Components in `frontend/src/components/codex/`:
  - BlueprintSheet.tsx - 3D unfold animation
  - HeatRevealText.tsx - Click-to-reveal
  - PhaseRecognition.tsx
  - FoldingPanel.tsx
  - PhaseStrategy.tsx
  - ToolCard.tsx
  - PhasePractice.tsx
  - WaxSeal.tsx
  - PhaseMastery.tsx
- Modified: PatternWorkbench.tsx, tailwind.config.js, index.css
- Git Commit: 4938be5

**4-Phase Learning Journey:**
| Phase | Name | Interaction | Visual Metaphor |
|-------|------|-------------|-----------------|
| 1 | Recognition | Heat-reveal click | Warming the metal |
| 2 | Strategy | Folding blueprint panels | Unfolding plans |
| 3 | Practice | Leather tool roll | Craftsman's tools |
| 4 | Mastery | Wax seal ceremony | Master certification |

### 2. Landing Page Scroll Smoothness Fixes
- Grid pattern alignment (background-position: 0 0)
- Hint functionality regex fix (/\r?\n/)
- Card covering stamp (solid background layer)
- ScrollTrigger optimization (scrub: true, anticipatePin: 1, fastScrollEnd: true)
- GPU acceleration (will-change-transform)

### 3. IBP Premium Briefing System
- 3-Type classification system (Type 1, Type 2, Type 3, Finder)
- Engineering Binder aesthetic with tab navigation
- Curated content from `worker/src/data/ibp-content.json`
- 6 components in `frontend/src/components/ibp/`
- Animated transitions with Framer Motion

### 4. Practice System Redesign
- Index card UI with Engineering Library aesthetic
- Topic selection cards
- Credit deduction per question (1 credit each)
- Question bundles
- Technique-specific drilling

### 5. Exam Analysis (2 credits)
- Topic frequency distribution
- Difficulty breakdown
- High-value topic identification
- Chapter/section/technique organization
- Study strategy recommendations
- 36 questions analyzed across 8 topics

### 6. Practice Midterms (2-4 credits)
- 6 configurable presets (Balanced, Cram, Weakness, Technique, Exam, Comprehensive)
- Weighted question selection
- Realistic exam simulation
- Section and technique filtering

### 7. Question Database
- 36 exam questions with solutions
- 8 identified patterns in question_patterns table
- Techniques stored as JSON arrays
- Canonical forms and similar_to_exams tracking
- Section 4.1 has 0 questions (acceptable)

### 8. Technique Mastery System
- 26 technique JSON files (comprehensive coverage)
- TechniqueMastery.tsx page with 6 tabs (Overview, Algorithm, Examples, Practice, Common Errors, Cheat Sheet)
- Progress tracking via localStorage
- Mastery levels: not-started → learning → practicing → mastered
- Recognition training, worked examples, drill problems

### 9. Account Management & Security
- Secure account deletion with 3-step verification
- Password change with email verification (6-digit code)
- Stripe integration placeholders
- Resend email integration placeholders

### 10. Landing Page Optimization (9 Structural Optimizations)
- ScrollTrigger cleanup, RAF throttling, deduplicated API calls
- React.memo for LatexRenderer, useCallback for ArchiveBrowse
- ErrorBoundary component, React.lazy code splitting
- Hero image optimization, GSAP snap performance

### 11. Admin System
- requireAdmin middleware with x-admin-key header
- POST /init - Initialize database
- POST /api/admin/seed-mth240 - Seed sample questions
- POST /api/admin/create-test-users - Create test users

### 12. Featured Question
- GET /api/featured-question endpoint
- Random question display on landing page

### 13. Credit System
- Free tier: 5 credits/month
- Starter plan: $10/month, 15 credits
- Unlimited plan: $20/month, unlimited access
- Monthly credit reset

### 14. Legal Pages
- Terms of Service page (DOC-TOS-2026-001)
- Privacy Policy page (DOC-PRIV-2026-001)

---

## Project Structure

```
exam-prep-platform/
├── frontend/                 # React application
│   ├── src/
│   │   ├── pages/           # Route pages
│   │   ├── components/      # Reusable components
│   │   │   ├── codex/       # Pattern Workbench components (9 files)
│   │   │   ├── ibp/         # IBP Premium components (6 files)
│   │   │   ├── archive/     # Archive components
│   │   │   └── ui/          # Base UI components
│   │   ├── contexts/        # React contexts (Auth)
│   │   ├── lib/             # API client, utilities
│   │   ├── types/           # TypeScript types
│   │   └── data/            # Static data (presets, metadata, techniques)
│   └── public/              # Static assets
│
├── worker/                   # Cloudflare Worker
│   ├── src/
│   │   └── index.ts         # Main API (819 lines)
│   ├── scripts/             # Database seed scripts
│   └── public/              # Built frontend assets
│
├── docs/                     # Original planning docs
│   └── reference/            # Current implementation docs
│
└── topic analysis data/      # Curated topic content (7 JSON files)
```

---

## Data Model Overview

**Core Entities:**
- **Users** - Authentication, credits, plan
- **Courses** - Calculus 2 (extensible to other courses)
- **Exams** - Real past exams (2015-2025, 5 midterms)
- **Topics** - 8 midterm topics (Ch 3: 3.1-3.4, 3.7 + Ch 4: 4.1, 4.2, 4.5)
- **Questions** - 36 individual exam questions with solutions
- **Question Patterns** - 8 identified patterns
- **Sessions** - User authentication tokens
- **Contact Submissions** - Contact form messages

**Key Relationships:**
- Courses → Exams → Questions
- Topics → Questions
- Questions → Question Patterns (via canonical_form)
- Users → Sessions, Credit Transactions

**Note:** Series topics (Ch 5-7) are excluded from current midterm scope but can be added later. Section 4.1 has 0 questions (acceptable).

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
- **Pattern Workbench Redesign** - Master Craftsman's Codex with 4-phase journey (Recognition, Strategy, Practice, Mastery)
- **IBP Premium Briefing System** - 3-Type classification with Engineering Binder aesthetic
- **Practice System Redesign** - Index card UI with Engineering Library aesthetic
- **Technique Mastery System** - 26 techniques with 6-tab learning interface and progress tracking
- Exam analysis with chapter/section/technique breakdown (midterm topics only)
- 14-element CODEX study briefings for each topic
- Practice question selection with filtering
- **Midterm generation** - 6 presets (Balanced, Cram, Weakness, Technique, Exam, Comprehensive)
- Topic frequency and difficulty analysis (real DB-derived data)
- Responsive UI with Tailwind CSS and "Engineer's Study Desk" aesthetic
- Landing page with dynamic stats and featured questions
- Landing page scroll smoothness optimizations (9 structural optimizations)
- Contact form with backend submission
- **Question Database** - 36 questions with 8 identified patterns
- **Admin System** - requireAdmin middleware with x-admin-key header
- **LaTeX Pipeline** - Auto-correction system with error handling
- **Data Files** - ibp-content.json, techniqueMetadata.ts (894 lines), ibpTypes.ts, 26 technique JSONs
- 8 midterm topics (Ch 3: 3.1-3.4, 3.7 + Ch 4: 4.1, 4.2, 4.5)
- **Account Management** - Secure deletion with verification, password change with email verification
- **Legal Pages** - Terms of Service and Privacy Policy

### 🚧 In Progress
- Stripe payment integration (configured but incomplete)
- Resend email integration (placeholders)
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
4. Document in relevant reference file

---

## Support & Contact

- **Issues:** GitHub Issues (if applicable)
- **Email:** Contact form on arkived.org
- **Documentation:** This folder (reference/)

---

## License

Proprietary - All rights reserved
