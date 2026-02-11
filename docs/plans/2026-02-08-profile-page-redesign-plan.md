---
title: "profile page redesign plan"
description: "Implementation plan for profile page redesign plan"
category: plan
status: current
created: 2026-02-08
updated: 2026-02-08
version: "1.0"
---

# Profile Page Redesign - Swarm Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Complete redesign of the Profile Page with real credit transaction history, usage statistics, upgrade CTA, and account settings using the Engineering Library aesthetic.

**Architecture:** Replace `ProfilePage.tsx` entirely with new components. Add backend API endpoints for transactions and stats. Follow existing patterns in codebase (index-card containers, date-stamp badges, technical-stamp callouts).

**Tech Stack:** React 19, TypeScript, Tailwind CSS, Cloudflare Workers, Hono, D1

---

## Overview

This plan implements a comprehensive Profile Page redesign with 6 major sections:
1. **ProfileHeader** - User identity with avatar and upgrade CTA
2. **CreditDashboard** - Credit balance, plan status, reset countdown
3. **UsageStatistics** - Metrics cards (questions viewed, analyses run, midterms generated)
4. **ActivityHistory** - Transaction log with filter tabs
5. **UpgradeCard** - Prominent upgrade CTA for free users
6. **AccountSettings** - Password change and account deletion

---

## Dependency Graph

```
Backend Tasks:
T1 ──┬── T3 ──┐
     │        ├── T5 ── T6
T2 ──┴── T4 ──┘
     │
     └── T4b ──┘

Frontend Tasks:
T7 ──┬── T9 ──┐
     │        ├── T11 ──┐
T8 ──┴── T10 ─┘        ├── T14 ── T15 ── T16
        │              │
T10b ───┴──────────────┤
                       │
T12b ──────────────────┤
        │
T12 ────┘
        │
T13 ────┘

Integration:
T14 (depends on T6, T10b, T11, T12, T12b, T13)
```

---

## Tasks

### T1: Create `/api/credits/transactions` Endpoint
- **depends_on**: []
- **location**: `worker/src/index.ts` (add after `/api/credits/balance` endpoint)
- **description**: Add GET endpoint that returns paginated credit transactions for authenticated user. Query `credit_transactions` table with limit=20, offset support. Return `{ transactions: [{ id, amount, type, description, created_at }] }`.
- **validation**: Test with curl - should return array of transactions for logged-in user
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T2: Create `/api/user/stats` Endpoint
- **depends_on**: []
- **location**: `worker/src/index.ts` (add near other user endpoints)
- **description**: Add GET endpoint that returns aggregated user statistics. Query `credit_transactions` table to compute: questions_viewed (type='question_view'), analyses_run (type='analysis_view' or 'analysis_detailed'), midterms_generated (type='midterm'), total_credits_used (sum of negative amounts).
- **validation**: Test with curl - should return stats object with computed values
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T3: Add Transaction Types to Credit System
- **depends_on**: [T1]
- **location**: `worker/src/index.ts` (in `ensureMonthlyCredits` and deduction functions)
- **description**: Verify all credit deductions log to `credit_transactions` table with proper types: `analysis_view` (2 credits), `analysis_detailed` (2 credits), `question_view` (1 credit), `midterm` (2-4 credits), `monthly_reset` (positive). Ensure `description` field is descriptive.
- **validation**: Check existing credit functions log transactions with proper metadata
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T4: Add User Join Date to Auth Response
- **depends_on**: []
- **location**: `worker/src/index.ts` (GET /api/auth/me, POST /api/auth/login, POST /api/auth/register)
- **description**: Add `created_at` field to all user API responses. Format as ISO string. Used for "Member since" display.
- **validation**: All three auth endpoints return user object with `created_at` field
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T4b: Add Database Indexes for Stats Queries
- **depends_on**: [T1, T2]
- **location**: `worker/src/index.ts` (in `/init` endpoint)
- **description**: Add indexes to support stats aggregation queries. Add after table creation: `CREATE INDEX IF NOT EXISTS idx_transactions_user_type ON credit_transactions(user_id, type)` and `CREATE INDEX IF NOT EXISTS idx_transactions_user_created ON credit_transactions(user_id, created_at)`.
- **validation**: Indexes exist in schema, queries use indexes (verify with EXPLAIN if possible)
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T5: Backend TypeScript Verification
- **depends_on**: [T3, T4, T4b]
- **location**: `worker/`
- **description**: Run TypeScript compiler to ensure no errors in new endpoints. Command: `cd worker && npx tsc --noEmit`
- **validation**: Zero TypeScript errors
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T6: Commit Backend Changes
- **depends_on**: [T5]
- **location**: `worker/`
- **description**: Commit all backend changes with descriptive message. Include: new endpoints, transaction logging, auth response updates.
- **validation**: `git log` shows commit, `git status` clean
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T7: Create Frontend Types for Profile Data
- **depends_on**: []
- **location**: `frontend/src/types/profile.ts` (new file)
- **description**: Define TypeScript interfaces: `CreditTransaction`, `UserStats`, `CreditBalance`, `ProfileData`. Match backend response shapes exactly.
- **validation**: Types compile without errors, can be imported by components
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T8: Add Profile API Functions
- **depends_on**: []
- **location**: `frontend/src/lib/api.ts`
- **description**: Add `getCreditTransactions()` and `getUserStats()` functions following existing pattern. Use `apiGet<T>()` helper with proper typing.
- **validation**: Functions are callable and return typed promises
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T9: Create ProfileHeader Component
- **depends_on**: [T7]
- **location**: `frontend/src/components/profile/ProfileHeader.tsx` (new file)
- **description**: Component showing: large avatar (80px) with blueprint-navy background, user name, email, join date with date-stamp styling, upgrade button (prominent for free users, subtle badge for unlimited). Props: `user`, `plan`, `onUpgradeClick`.
- **validation**: Renders correctly with mock data, matches Engineering Library aesthetic
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T10: Create CreditDashboard Component
- **depends_on**: [T7]
- **location**: `frontend/src/components/profile/CreditDashboard.tsx` (new file)
- **description**: Component showing: current balance (large monospace number), plan badge ("Free" or "Unlimited" with technical-stamp styling), reset countdown progress bar, "Next reset in X days" text. Props: `credits`, `plan`, `resetAt`.
- **validation**: Progress bar animates, countdown calculates correctly, responsive layout
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T10b: Create ProfileSkeleton Component
- **depends_on**: []
- **location**: `frontend/src/components/profile/ProfileSkeleton.tsx` (new file)
- **description**: Skeleton loading placeholders for all 6 profile sections. Match the layout of ProfileHeader, CreditDashboard, UsageStatistics, ActivityHistory, UpgradeCard, and AccountSettings with animated pulse backgrounds.
- **validation**: Skeletons match final layout dimensions, animate smoothly, responsive
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T11: Create UsageStatistics Component
- **depends_on**: [T9, T10]
- **location**: `frontend/src/components/profile/UsageStatistics.tsx` (new file)
- **description**: 4-column grid of metric cards showing: Questions Viewed (Eye icon), Analyses Run (BarChart3 icon), Midterms Generated (FileText icon), Credits Saved (for unlimited users). Use index-card styling for each metric. Props: `stats`.
- **validation**: All 4 metrics display, icons render, responsive grid (4→2→1 columns)
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T12: Create ActivityHistory Component
- **depends_on**: [T9, T10]
- **location**: `frontend/src/components/profile/ActivityHistory.tsx` (new file)
- **description**: Timeline list with tabs: "All Activity", "Credits Used", "Purchases". Transaction rows with: icon (based on type), description, credit amount (negative in red-pen, positive in green), date with date-stamp styling. Props: `transactions`, `filter`.
- **validation**: Tabs filter correctly, dates formatted properly
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T12b: Create EmptyState Component
- **depends_on**: []
- **location**: `frontend/src/components/profile/EmptyState.tsx` (new file)
- **description**: Empty state illustration and message for users with no activity history. Show friendly message like "Welcome! Start exploring to see your activity here." with a subtle illustration or icon. Used by ActivityHistory when transactions array is empty.
- **validation**: Component renders with icon and message, matches Engineering Library aesthetic
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T13: Create UpgradeCard and AccountSettings Components
- **depends_on**: [T9, T10]
- **location**: `frontend/src/components/profile/UpgradeCard.tsx`, `frontend/src/components/profile/AccountSettings.tsx` (new files)
- **description**:
  - **UpgradeCard**: Full-width callout with "Upgrade to Unlimited" headline, bullet benefits, "$12 one-time" price with stamp styling, "Upgrade Now" button (blueprint-navy bg). Only shown for free users.
  - **AccountSettings**: Simple list with "Change password" (modal trigger) and "Delete account" (danger zone with confirmation).
- **validation**: UpgradeCard hidden for unlimited users, AccountSettings actions trigger modals
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T14: Integrate New ProfilePage
- **depends_on**: [T6, T10b, T11, T12, T12b, T13]
- **location**: `frontend/src/pages/ProfilePage.tsx` (replace entirely)
- **description**: New ProfilePage that: fetches all data on mount (user, credits, stats, transactions), shows skeleton loading states (ProfileSkeleton), renders all 6 sections in order, handles errors with ErrorApology component, implements upgrade flow navigation. Max-width 960px centered. Use EmptyState component when transactions array is empty.
- **validation**: Page loads data, all sections render, loading states work, errors handled gracefully
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T15: Frontend Build Verification
- **depends_on**: [T14]
- **location**: `frontend/`
- **description**: Run TypeScript check and build. Commands: `cd frontend && npx tsc --noEmit && npm run build`
- **validation**: Zero TypeScript errors, build succeeds with no warnings
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T16: Final Commit
- **depends_on**: [T15]
- **location**: `frontend/`
- **description**: Commit all frontend changes. Include: new components, updated ProfilePage, type definitions, API functions.
- **validation**: `git log` shows commit, `git status` clean
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

---

## Parallel Execution Groups

| Wave | Tasks | Can Start When |
|------|-------|----------------|
| 1 | T1, T2, T4, T7, T8, T10b, T12b | Immediately |
| 2 | T3, T4b, T9, T10 | Wave 1 complete |
| 3 | T5, T11, T12, T13 | T3, T4, T4b complete |
| 4 | T6 | T5 complete |
| 5 | T14 | T6, T10b, T11, T12, T12b, T13 complete |
| 6 | T15 | T14 complete |
| 7 | T16 | T15 complete |

---

## Testing Strategy

### Backend Testing
1. Test `/api/credits/transactions` with authenticated request
2. Test `/api/user/stats` returns correct aggregates
3. Verify transaction logging on credit deductions
4. Check auth responses include `created_at`

### Frontend Testing
1. ProfilePage loads and displays all sections
2. Loading skeletons appear during data fetch
3. Error states show ErrorApology component
4. Responsive layout works (desktop, tablet, mobile)
5. Upgrade button navigates to upgrade flow
6. Account settings modals open correctly

### Integration Testing
1. End-to-end: Login → Profile Page → Verify data loads
2. Credit transaction appears after viewing question
3. Stats update after using platform features

---

## Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Backend API shape mismatch | High | T7 types must match T1/T2 exactly - validate with shared interfaces |
| Transaction table empty | Medium | T12 must handle empty state gracefully with welcome message |
| Date formatting issues | Low | Use standard ISO format, format client-side with Intl.DateTimeFormat |
| Mobile layout breaks | Medium | Test responsive breakpoints, use Tailwind grid classes |
| Auth token expiration | Medium | Handle 401 errors, redirect to login |

---

## Design System Reference

### Colors
- `bg-paper-cream` - Page background
- `bg-blueprint-navy` - Headers, primary buttons, avatar bg
- `text-ink-black` - Text, icons
- `text-pencil-gray` - Secondary text, borders
- `text-stamp-red` - Negative credits, danger actions
- `text-green-600` - Positive credits, success states

### Typography
- Headings: `font-serif` (Source Serif 4), semibold
- Body: `font-sans` (Inter), regular
- Numbers: `font-mono` (JetBrains Mono), medium

### Components
- `index-card` - All content cards
- `date-stamp` - Dates in activity list
- `technical-stamp` - Plan badges
- `btn-blueprint` - Primary actions
- `min-touch-target` - All interactive elements

### Layout Specs
- Max width: 960px centered
- Padding: `px-8 lg:px-[8vw]`
- Card padding: `p-6`
- Grid gaps: `gap-6`
- Section margins: `mb-8`

---

**Plan complete. Ready for swarm execution with superpowers:executing-plans.**
