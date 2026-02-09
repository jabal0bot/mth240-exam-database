# Changelog

> **Last Updated:** February 9, 2026  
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
- Updated `exam_questions` table with additional metadata columns

**Data Updates:**
- Seeded 36 exam questions across 8 topics
- Added 8 identified question patterns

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
**Last Updated:** February 9, 2026
