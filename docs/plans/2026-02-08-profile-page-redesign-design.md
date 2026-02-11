---
title: "profile page redesign design"
description: "Implementation plan for profile page redesign design"
category: plan
status: current
created: 2026-02-08
updated: 2026-02-08
version: "1.0"
---

# Profile Page Redesign - Design Document

## Overview

Comprehensive redesign of the Profile Page to provide users with full visibility into their credit usage, activity history, and clear upgrade path to Unlimited plan.

## Architecture

### Layout Structure
```
ProfilePage
├── ProfileHeader (user info + upgrade CTA)
├── CreditDashboard (balance, reset countdown, plan status)
├── UsageStatistics (metrics cards)
├── ActivityHistory (transaction log)
└── AccountSettings (password, delete account)
```

### Component Breakdown

#### 1. ProfileHeader
- **Purpose**: User identity + primary upgrade CTA
- **Layout**: Horizontal flex - avatar left, info center, CTA right
- **Elements**:
  - Large avatar (80px) with blueprint-navy background
  - User name (from email prefix or stored name)
  - Email address
  - Join date with "date-stamp" styling
  - Upgrade button (prominent for free users, subtle for unlimited)

#### 2. CreditDashboard
- **Purpose**: Credit status visualization
- **Layout**: 3-column grid on desktop, stack on mobile
- **Elements**:
  - Current balance (large monospace number)
  - Plan badge ("Free" or "Unlimited" with stamp styling)
  - Reset countdown progress bar
  - "Next reset in X days" text

#### 3. UsageStatistics
- **Purpose**: Show value derived from platform
- **Layout**: 4-column grid of metric cards
- **Metrics**:
  - Questions Viewed (with icon: Eye)
  - Analyses Run (with icon: BarChart3)
  - Midterms Generated (with icon: FileText)
  - Credits Saved (for unlimited users)

#### 4. ActivityHistory
- **Purpose**: Transaction transparency
- **Layout**: Timeline list with filter tabs
- **Elements**:
  - Tabs: "All Activity", "Credits Used", "Purchases"
  - Transaction rows with:
    - Icon (based on type)
    - Description
    - Credit amount (negative in red-pen, positive in green)
    - Date with "date-stamp" styling
  - Empty state for new users

#### 5. UpgradeCard (for free users)
- **Purpose**: Conversion optimization
- **Layout**: Full-width callout card
- **Elements**:
  - "Upgrade to Unlimited" headline
  - Bullet benefits (unlimited access, no credit anxiety, support development)
  - "$12 one-time" price with stamp styling
  - "Upgrade Now" button (blueprint-navy bg)

#### 6. AccountSettings
- **Purpose**: Account management
- **Layout**: Simple list with actions
- **Elements**:
  - Change password (modal trigger)
  - Delete account (danger zone with confirmation)

## Data Requirements

### Existing API Endpoints
- `GET /api/auth/me` - User data
- `GET /api/credits/balance` - Credit status

### New API Endpoints Needed
1. `GET /api/credits/transactions`
   - Returns: `{ transactions: [{ id, amount, type, description, created_at }] }`
   - Pagination: limit=20, offset

2. `GET /api/user/stats`
   - Returns: `{ questions_viewed, analyses_run, midterms_generated }`
   - Computed from transaction history

### Frontend State Structure
```typescript
interface ProfileData {
  user: {
    id: string;
    name: string;
    email: string;
    created_at: string;
  };
  credits: {
    balance: number;
    plan: 'free' | 'unlimited';
    monthly_credits: number;
    reset_at: string;
  };
  stats: {
    questions_viewed: number;
    analyses_run: number;
    midterms_generated: number;
    total_credits_used: number;
  };
  transactions: CreditTransaction[];
}
```

## Visual Design

### Color Usage
- **paper-cream**: Page background
- **blueprint-navy**: Headers, primary buttons, avatar bg
- **ink-black**: Text, icons
- **pencil-gray**: Secondary text, borders
- **stamp-red**: Negative credits, danger actions
- **green-600**: Positive credits, success states

### Typography
- Headings: Source Serif 4, semibold
- Body: Inter, regular
- Numbers: JetBrains Mono, medium

### Components from Design System
- `index-card`: All content cards
- `date-stamp`: Dates in activity list
- `technical-stamp`: Plan badges
- `btn-blueprint`: Primary actions
- `min-touch-target`: All interactive elements

### Layout Specs
- Max width: 960px centered
- Padding: px-8 lg:px-[8vw]
- Card padding: p-6
- Grid gaps: gap-6
- Section margins: mb-8

## Interaction Design

### Loading States
- Skeleton cards for each section
- Progressive loading (show user first, stats second)

### Empty States
- New users: "Welcome! Start exploring to see your activity here."
- No transactions: "No activity yet. Your credit usage will appear here."

### Error Handling
- API failures show inline error cards
- Retry buttons on failed sections

### Animations
- Credit number: count-up animation on load
- Progress bar: smooth fill animation
- New transactions: subtle fade-in

## Responsive Behavior

### Desktop (lg+)
- 3-column credit dashboard
- 4-column stats grid
- Side-by-side header layout

### Tablet (md)
- 2-column grids
- Stack header vertically

### Mobile
- Single column throughout
- Compact stats (2x2 grid)
- Full-width upgrade CTA

## Upgrade Flow Integration

### Free User View
- Prominent upgrade card in header
- Credit dashboard shows "5/month" limit
- Usage stats show lock icon on limit
- Activity shows "Upgrade to see full history" after 10 items

### Unlimited User View
- Subtle "Unlimited" badge in header
- Credit dashboard shows "∞"
- All stats unlocked
- Full transaction history
- "Your purchase" card showing $12 payment

## Engineering Library Elements

### Index Card Styling
```css
index-card p-6 mb-8
bg-white border border-pencil-gray/20
shadow-index hover:shadow-index-hover transition-shadow
```

### Date Stamp
```css
date-stamp
font-condensed text-[10px] uppercase tracking-wider
text-pencil-gray border border-pencil-gray/30 px-2 py-0.5
```

### Technical Stamp (Plan Badge)
```css
technical-stamp
border-2 border-stamp-red rounded-sm px-3 py-1
text-stamp-red font-condensed text-xs uppercase tracking-[0.2em]
```

### Credit Display
```css
font-mono text-3xl font-medium text-ink-black
```

## Implementation Notes

1. Start with static layout using mock data
2. Add API endpoint for transactions
3. Implement real-time credit updates
4. Add upgrade flow integration
5. Polish animations and transitions

## Success Metrics

- Upgrade conversion rate from profile page
- Time spent on profile page
- Credit transparency (user understanding of system)
- Reduced support questions about credits
