---
title: "Credit System"
description: "This document describes the credit-based access control system used in Arkived."
category: reference
status: current
created: 2026-02-10
updated: 2026-02-10
version: "1.0"
---

# Credit System

This document describes the credit-based access control system used in Arkived.

## Overview

The credit system controls access to premium features:
- **Free Plan**: 5 credits/month
- **Starter Plan**: 15 credits/month ($10/month)
- **Unlimited Plan**: Unlimited access ($20/month)

Credits reset automatically every 30 days.

## Credit Costs

### Feature Pricing

| Feature | Cost | Description |
|---------|------|-------------|
| **Analysis View** | 2 credits | Topic distribution and exam analysis |
| **Detailed Analysis** | 2 credits | Chapter-level breakdown with techniques |
| **Practice Bundle** | 1 credit | 3 practice questions |
| **Practice Questions** | 1 credit/question | Individual practice questions |
| **Midterm Generation** | 2-4 credits | Custom midterm based on difficulty |

### Midterm Pricing

```typescript
const creditCost = config?.creditCost || (
  difficulty === 'easy' ? 2 :
  difficulty === 'hard' ? 3 :
  3  // default
);
```

Preset configurations:
- **Cram Mode**: 2 credits (5 questions, 45 min)
- **Balanced Practice**: 3 credits (7 questions, 75 min)
- **Weakness Drill**: 3 credits (10 questions, 90 min)
- **Technique Mastery**: 3 credits (8 questions, 60 min)
- **Exam Simulation**: 3 credits (7 questions, 90 min)
- **Comprehensive Review**: 4 credits (10 questions, 120 min)

## Plan Types

### Free Plan

```typescript
{
  plan: 'free',
  credits: 5,
  monthly_credits: 5,
  has_unlimited: 0,
  credits_reset_at: <30_days_from_now>
}
```

- 5 credits per month
- Resets every 30 days
- Access to all features (limited by credits)

### Starter Plan

```typescript
{
  plan: 'starter',
  credits: 15,
  monthly_credits: 15,
  has_unlimited: 0,
  credits_reset_at: <30_days_from_now>,
  stripe_subscription_id: 'sub_...'
}
```

- 15 credits per month
- $10/month via Stripe
- Resets every 30 days

### Unlimited Plan

```typescript
{
  plan: 'unlimited',
  credits: 999,
  monthly_credits: 999,
  has_unlimited: 1,
  unlimited_until: <future_timestamp>,
  stripe_subscription_id: 'sub_...'
}
```

- Unlimited access to all features
- $20/month via Stripe
- No credit deductions

## Monthly Reset Logic

### Automatic Reset

Credits reset automatically when accessed:

```typescript
const ensureMonthlyCredits = async (db: D1Database, userId: string) => {
  const user = await db.prepare('SELECT * FROM users WHERE id = ?').bind(userId).first();
  if (!user) return null;
  
  // Skip reset for unlimited users
  if (user.has_unlimited || user.plan === 'unlimited') return user;

  const resetAt = user.credits_reset_at ?? 0;
  
  // Check if reset is needed
  if (resetAt && resetAt > nowTs()) return user;

  // Reset credits
  const nextReset = nowTs() + 30 * 24 * 3600;  // 30 days from now
  const monthlyCredits = user.monthly_credits ?? 5;
  
  await db.prepare(
    'UPDATE users SET credits = ?, credits_reset_at = ? WHERE id = ?'
  ).bind(monthlyCredits, nextReset, userId).run();

  return { ...user, credits: monthlyCredits, credits_reset_at: nextReset };
};
```

### Reset Cycle

- **Duration**: 30 days (not calendar month)
- **Trigger**: Checked on every authenticated request
- **Behavior**: Credits set to `monthly_credits` value
- **Timestamp**: `credits_reset_at` updated to 30 days from now

## Credit Deduction Flow

### 1. Check User Credits

```typescript
const user = await ensureMonthlyCredits(db, userId);
if (!user) return c.json({ error: 'Not found' }, 404);

// Check if unlimited
if (isUnlimitedPlan(user)) {
  // Skip credit check and deduction
} else {
  // Check sufficient credits
  if (user.credits < requiredCredits) {
    return c.json({ 
      error: 'Insufficient credits',
      credits_needed: requiredCredits,
      credits_available: user.credits 
    }, 402);
  }
}
```

### 2. Deduct Credits

```typescript
if (!isUnlimitedPlan(user)) {
  // Deduct from user balance
  await db.prepare(
    'UPDATE users SET credits = credits - ? WHERE id = ?'
  ).bind(creditCost, userId).run();
  
  // Log transaction
  await db.prepare(
    'INSERT INTO credit_transactions (id, user_id, amount, type, description, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).bind(
    crypto.randomUUID(),
    userId,
    -creditCost,  // Negative for deduction
    'analysis_view',  // Transaction type
    'Exam analysis',  // Description
    nowTs()
  ).run();
}
```

### 3. Return Response

```typescript
return c.json({
  credits_deducted: isUnlimitedPlan(user) ? 0 : creditCost,
  // ... feature data
});
```

## Transaction Logging

### Transaction Types

| Type | Description | Amount |
|------|-------------|--------|
| `analysis_view` | Topic analysis | -2 |
| `analysis_detailed` | Detailed chapter analysis | -2 |
| `question_view` | Practice bundle | -1 |
| `midterm` | Midterm generation | -2 to -4 |
| `purchase` | Credit purchase | +amount |

### Transaction Schema

```sql
CREATE TABLE credit_transactions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  amount INTEGER NOT NULL,           -- Negative for deductions, positive for purchases
  type TEXT NOT NULL,                -- Transaction type
  description TEXT,                  -- Human-readable description
  stripe_payment_intent_id TEXT,     -- For purchases
  created_at INTEGER DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### Example Transactions

```typescript
// Analysis view
{
  id: 'tx_uuid',
  user_id: 'user_uuid',
  amount: -2,
  type: 'analysis_view',
  description: 'Exam analysis',
  created_at: 1740000000
}

// Midterm generation
{
  id: 'tx_uuid',
  user_id: 'user_uuid',
  amount: -3,
  type: 'midterm',
  description: 'Midterm balanced',
  created_at: 1740000000
}

// Credit purchase (future)
{
  id: 'tx_uuid',
  user_id: 'user_uuid',
  amount: 10,
  type: 'purchase',
  description: 'Credit pack purchase',
  stripe_payment_intent_id: 'pi_...',
  created_at: 1740000000
}
```

## API Endpoints

### Get Credit Balance

```typescript
GET /api/credits/balance
Authorization: Bearer {token}
```

Response:
```json
{
  "credits": 5,
  "has_unlimited": 0,
  "unlimited_until": null,
  "credits_reset_at": 1740000000,
  "plan": "free",
  "monthly_credits": 5
}
```

### Purchase Credits (Placeholder)

```typescript
POST /api/credits/purchase
Authorization: Bearer {token}
Content-Type: application/json

{
  "plan": "starter" | "unlimited"
}
```

Response:
```json
{
  "checkout_url": "https://checkout.stripe.com/...",
  "session_id": "cs_test..."
}
```

## Unlimited Plan Detection

```typescript
const isUnlimitedPlan = (user: any) => {
  if (!user) return false;
  
  // Permanent unlimited flag
  if (user.has_unlimited || user.plan === 'unlimited') return true;
  
  // Temporary unlimited (e.g., trial)
  if (user.unlimited_until && user.unlimited_until > nowTs()) return true;
  
  return false;
};
```

## Error Handling

### Insufficient Credits (402)

```json
{
  "error": "Insufficient credits",
  "credits_needed": 2,
  "credits_available": 1
}
```

### Frontend Handling

```typescript
try {
  const response = await fetch('/api/courses/calc2/analysis', {
    headers: { Authorization: `Bearer ${token}` }
  });
  
  if (response.status === 402) {
    const data = await response.json();
    // Show upgrade prompt
    navigate('/upgrade');
  }
} catch (error) {
  // Handle error
}
```

## Frontend Integration

### Credit Display

```typescript
// Navbar component
<span className="date-stamp">
  {user?.plan === 'unlimited' ? 'UNLIMITED' : `${user?.credits} CREDITS`}
</span>
```

### Credit Check Before Action

```typescript
const handleAnalysisClick = async () => {
  // Check credits first
  const balance = await apiGet('/api/credits/balance');
  
  if (balance.credits < 2 && !balance.has_unlimited) {
    // Show upgrade modal
    setShowUpgradeModal(true);
    return;
  }
  
  // Proceed with action
  navigate('/course/calc2/analysis');
};
```

## Database Schema

### Users Table (Credit Fields)

```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  
  -- Credit fields
  credits INTEGER DEFAULT 5,
  plan TEXT DEFAULT 'free',
  monthly_credits INTEGER DEFAULT 5,
  has_unlimited INTEGER DEFAULT 0,
  unlimited_until INTEGER,
  credits_reset_at INTEGER,
  
  -- Stripe fields
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Testing

### Test Users

```bash
# Free user (5 credits)
email: test@example.com
password: test123
credits: 5

# Unlimited user
email: unlimited@example.com
password: test123
plan: unlimited
```

### Manual Testing

```bash
# Check balance
curl http://localhost:8787/api/credits/balance \
  -H "Authorization: Bearer {token}"

# Use feature (deducts credits)
curl http://localhost:8787/api/courses/calc2/analysis \
  -H "Authorization: Bearer {token}"

# Check balance again (should be reduced)
curl http://localhost:8787/api/credits/balance \
  -H "Authorization: Bearer {token}"
```

## Best Practices

1. **Always check credits before deduction**: Prevent negative balances
2. **Log all transactions**: Maintain audit trail
3. **Handle unlimited users**: Skip deduction for unlimited plans
4. **Reset automatically**: Check and reset on every request
5. **Clear error messages**: Tell users exactly what they need
6. **Frontend validation**: Check credits before expensive operations

## Future Enhancements

1. **Credit Packs**: One-time credit purchases
2. **Referral Credits**: Bonus credits for referrals
3. **Usage Analytics**: Track credit usage patterns
4. **Credit Expiration**: Expire unused credits after period
5. **Credit Gifting**: Transfer credits between users
6. **Rollover Credits**: Carry unused credits to next month
7. **Usage Notifications**: Alert users when credits low
