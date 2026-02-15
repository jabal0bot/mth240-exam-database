---
title: "Changelog"
description: "> **Last Updated:** February 10, 2026  "
category: reference
status: current
created: 2026-02-10
updated: 2026-02-10
version: "1.0"
---

# Changelog

> **Last Updated:** February 10, 2026  
> **Purpose:** Track all major changes to the Arkived platform

---

## [2.0.0] - February 9, 2026

### 🎓 Major Feature: Technique Mastery System

**Added comprehensive technique learning system with 27 techniques across 8 sections:**

**Section 3.1: Integration by Parts (3 techniques)**
- `integration_by_parts` - Core IBP technique
- `cyclic_integration` - Cyclic IBP problems
- `tabular_integration` - Tabular (D.I.) method

**Section 3.2: Trigonometric Integrals (4 techniques)**
- `trig_identity` - Trigonometric identities
- `power_reduction` - Power reduction formulas
- `half_angle` - Half-angle formulas
- `product_to_sum` - Product-to-sum identities

**Section 3.3: Trigonometric Substitution (2 techniques)**
- `trigonometric_substitution` - Trig substitution method
- `inverse_trig` - Inverse trig integration

**Section 3.4: Partial Fractions (5 techniques)**
- `partial_fractions_linear` - Linear factors
- `linear_factors` - Linear factor decomposition
- `irreducible_quadratics` - Irreducible quadratic factors
- `repeated_roots` - Repeated root handling
- `polynomial_long_division` - Long division for improper fractions

**Section 3.7: Improper Integrals (4 techniques)**
- `improper_integral_limit` - Limit evaluation
- `comparison_test` - Comparison test
- `limit_comparison` - Limit comparison test
- `p_integrals` - P-integral convergence

**Section 4.1: Directly Integrable DEs (2 techniques)**
- `direct_integration` - Direct integration method
- `initial_value_problem` - IVP solving

**Section 4.2: Separable DEs (3 techniques)**
- `separation_of_variables` - Separation method
- `implicit_solution` - Implicit solutions
- `explicit_solution` - Explicit solutions

**Section 4.5: First-Order Linear DEs (3 techniques)**
- `integrating_factor` - Integrating factor method
- `standard_form` - Standard form conversion
- `variation_of_parameters` - Variation of parameters

**Each technique includes:**
- Recognition training (visual signals, verbal triggers, non-examples)
- Step-by-step algorithm with decision tree
- Worked examples (Easy/Medium/Hard difficulty)
- Common error diagnosis and fixes
- Interactive practice drills
- Cheat sheet with quick reference
- Mastery criteria and progress tracking

**New Files:**
- `frontend/src/data/techniques/*.json` - 27 technique content files
- `frontend/src/data/techniques/index.ts` - Technique loader with caching
- `frontend/src/pages/course/TechniqueMastery.tsx` - Full technique learning page (1123 lines)
- `frontend/src/types/technique.ts` - TypeScript interfaces

**New Route:**
- `/course/:slug/technique/:techniqueId` - Technique mastery page

---

### 🔧 Pattern Workbench Redesign (Master Craftsman's Codex)

**Complete redesign of the Pattern Workbench with Engineering Library aesthetic:**

**New Components:**
- `PatternWorkbenchTab.tsx` - Main container with tabbed navigation
- `PatternNavigation.tsx` - Section navigation with progress indicators
- `PatternSection.tsx` - Content sections with consistent styling
- `PatternFormulaCard.tsx` - Formula display with copy functionality
- `PatternExampleCard.tsx` - Example problems with step-by-step solutions
- `PatternPitfallAlert.tsx` - Common mistake warnings
- `PatternConfidenceCheck.tsx` - Interactive mastery checklist

**Features:**
- 14-element CODEX study briefing format
- Interactive pattern recognition training
- Worked examples with difficulty progression
- Common pitfalls with visual warnings
- Cross-topic link navigation
- Confidence checklist with progress tracking

**Files:**
- `frontend/src/components/patterns/PatternWorkbenchTab.tsx`
- `frontend/src/components/patterns/PatternNavigation.tsx`
- `frontend/src/components/patterns/PatternSection.tsx`
- `frontend/src/components/patterns/PatternFormulaCard.tsx`
- `frontend/src/components/patterns/PatternExampleCard.tsx`
- `frontend/src/components/patterns/PatternPitfallAlert.tsx`
- `frontend/src/components/patterns/PatternConfidenceCheck.tsx`

---

### 📊 Topic Analysis Data System

**Added structured topic analysis data:**

**7 Topic Analysis Files** in `topic analysis data/`:
1. `ibp.json` - Integration by Parts (3 types: Reduction, Algebraic Swap, Cyclic)
2. `trig_integration.json` - Trigonometric Integrals (Categories 1 & 2)
3. `trig_sub.json` - Trigonometric Substitution
4. `partial_fractions.json` - Partial Fractions decomposition
5. `separable_DE.json` - Separable Differential Equations
6. `linear_DE.json` - Linear Differential Equations
7. `improper_integrals.json` - Improper Integrals

**Each file contains:**
- Meta information (display name, course context, professor methodology, core formula)
- Pattern arrays with:
  - Recognition signals
  - Canonical forms (LaTeX)
  - Logic and reasoning
  - Efficiency tricks
  - Common pitfalls
  - Worked examples with solution steps
  - Study strategies
  - Confidence checklists

---

### 🔧 Frontend Updates

**New Pages:**
- `TechniqueMastery.tsx` - Comprehensive technique learning with 6 tabs
- `PatternWorkbench.tsx` - Pattern analysis tool

**Updated Components:**
- `DecisionTree.tsx` - Decision tree visualization
- `LatexRenderer.tsx` - Enhanced LaTeX rendering
- `LoadingState.tsx` - Improved loading UI
- `ErrorApology.tsx` - Better error handling

**New Data Files:**
- `frontend/src/data/patterns.json` - Pattern data
- `frontend/src/data/patternsData.ts` - Pattern data loader

**Updated Dependencies:**
- React 19.2.0 (latest)
- Vite 7.2.4 (latest)
- React Router 7.9.1 (latest)
- Tailwind CSS 4.0.0 (latest)
- GSAP 3.14.2 (latest)
- KaTeX 0.16.28 (latest)
- Lucide React 0.562.0 (latest)

---

### 🗄️ Database Updates

**Schema Changes:**
- Added `password_change_codes` table for password reset functionality
- Updated `users` table with `stripe_customer_id` and `stripe_subscription_id` fields
- Updated `exam_questions` table with additional metadata columns

**Data Updates:**
- Seeded 36 exam questions across 8 topics
- Added 8 identified question patterns

---

### 🔐 Account Management & Stripe Integration

**New Account Management Endpoints:**
- `POST /api/user/request-password-change` - Generate 6-digit verification code
- `POST /api/user/change-password` - Verify code and update password
- `POST /api/user/delete-account` - Secure account deletion with verification

**Stripe Placeholder Endpoints:**
- `POST /api/stripe/create-checkout` - Create Stripe checkout session
- `POST /api/stripe/webhook` - Handle Stripe payment webhooks

**Features:**
- 6-digit email verification codes for password changes (15-minute expiry)
- Secure account deletion requiring password verification and "DELETE" confirmation
- Stripe customer/subscription ID tracking in user records

---

### 🌐 Landing Page Optimization

**9 Structural Optimizations:**
1. Hero section with clear value proposition
2. Social proof statistics (36 questions, 8 topics, 5 exams)
3. Interactive demo with featured question
4. How it works step-by-step guide
5. Credit system explanation
6. Topic coverage preview
7. Testimonials section
8. FAQ accordion
9. Clear CTAs throughout

**Scroll Smoothness Fixes:**
- Fixed GSAP ScrollTrigger conflicts
- Improved scroll performance with passive listeners
- Added smooth scroll behavior for anchor links
- Optimized animation triggers

---

### 📄 Legal Pages

**New Pages:**
- `/terms` - Terms of Service page
- `/privacy` - Privacy Policy page

**Features:**
- Engineering Library aesthetic consistent with main site
- Responsive design for all screen sizes
- Clear sections with index card styling
- Last updated timestamps

---

### 🔧 Frontend Updates

**New Components:**
- `AccountSettings.tsx` - Account management page with password change and deletion
- `TermsOfService.tsx` - Terms of Service page
- `PrivacyPolicy.tsx` - Privacy Policy page

**Updated Components:**
- `LandingPage.tsx` - Optimized with 9 structural improvements
- `ScrollReveal.tsx` - Fixed scroll smoothness issues
- `Navigation.tsx` - Added legal page links in footer

---

### 🎨 UI/UX Improvements

**Engineering Library Aesthetic:**
- Consistent rubber stamp styling across topic briefings
- Improved index card shadows and borders
- Better typography hierarchy
- Enhanced mobile responsiveness

**Accessibility:**
- Improved focus indicators on form elements
- Better ARIA labels for screen readers
- Keyboard navigation for all interactive elements

---

### 📝 Documentation Updates

**New Documentation:**
- `docs/technique-content-generation/` - Technique content generation system:
  - `README.md` - Overview and usage guide
  - `gemini-generation-prompt.md` - AI generation prompt
  - `technique-content-schema.json` - JSON schema
  - `technique-master-list.md` - Complete technique list
  - `example-technique-content.json` - Example file

**Updated Documentation:**
- `docs/TECH_STACK.md` - Updated with latest dependencies
- `docs/PRD.md` - Updated product requirements
- `docs/README.md` - Updated documentation index

---

### 🔐 Backend Updates

**New Endpoints:**
- Admin endpoints now protected with `x-admin-key` header
- Enhanced session management

**Configuration:**
- Updated `wrangler.toml` with latest D1 configuration
- Added environment variable support for admin key

---

### 🎨 UI/UX Improvements

**Engineering Library Aesthetic:**
- Consistent design system across all pages
- Graph paper backgrounds
- Index card UI elements
- Technical drawing elements
- Improved animations with GSAP

**Accessibility:**
- Enhanced keyboard navigation
- Improved screen reader support
- Better focus indicators
- ARIA labels on interactive elements

---

### 🐛 Bug Fixes

- Fixed LaTeX rendering issues with auto-correction
- Fixed session persistence across page reloads
- Fixed credit deduction logic
- Fixed admin authentication middleware
- Fixed routing for technique pages

---

### ⚡ Performance Improvements

- Implemented technique content caching
- Optimized JSON loading with dynamic imports
- Reduced bundle size with code splitting
- Improved initial page load time

---

### 🔄 Breaking Changes

**None** - All changes are backward compatible

---

### 📦 Migration Guide

**For Developers:**

1. **Update Dependencies:**
   ```bash
   cd frontend && npm install
   cd ../worker && npm install
   ```

2. **Environment Variables:**
   - Set `ADMIN_API_KEY` in Cloudflare Workers dashboard (production)
   - Update `wrangler.toml` with latest configuration

3. **Database:**
   - Run database migrations if needed
   - Seed technique data (handled automatically)

4. **Frontend:**
   - Clear browser cache to load new assets
   - Test technique mastery pages
   - Verify LaTeX rendering

**For Users:**
- No action required - all changes are transparent

---

## [1.0.0] - February 8, 2026

### Initial Release

**Core Features:**
- User authentication with session management
- Credit system (5 free credits/month)
- Exam analysis dashboard
- Question archive browser
- Practice midterm generator
- IBP Premium briefing system
- Course analysis pages
- Landing page with featured questions

**Database:**
- 8 midterm topics (Ch 3.1-3.4, 3.7 + Ch 4.1, 4.2, 4.5)
- 36 exam questions
- 8 identified patterns
- User and session management

**Frontend:**
- React 19 with TypeScript
- Tailwind CSS 4 styling
- GSAP animations
- KaTeX math rendering
- Radix UI components

**Backend:**
- Cloudflare Workers API
- D1 SQLite database
- Session-based authentication
- Credit tracking and deduction
- Admin endpoints

---

## Version History

- **2.0.0** (Feb 9, 2026) - Technique Mastery System + Topic Analysis Data
- **1.0.0** (Feb 8, 2026) - Initial Release

---

**Maintained By:** Kiro AI
**Last Updated:** February 10, 2026
