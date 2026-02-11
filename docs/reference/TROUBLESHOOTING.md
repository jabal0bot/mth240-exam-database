---
title: "Troubleshooting Guide"
description: "This document provides solutions to common issues encountered when developing or using Arkived."
category: reference
status: current
created: 2026-02-10
updated: 2026-02-10
version: "1.0"
---

# Troubleshooting Guide

This document provides solutions to common issues encountered when developing or using Arkived.

## Table of Contents

1. [Authentication Errors](#authentication-errors)
2. [Credit System Errors](#credit-system-errors)
3. [Database Issues](#database-issues)
4. [CORS Errors](#cors-errors)
5. [Build Errors](#build-errors)
6. [Runtime Errors](#runtime-errors)
7. [Performance Issues](#performance-issues)
8. [Deployment Issues](#deployment-issues)
9. [LaTeX Rendering Issues](#latex-rendering-issues)
10. [Admin Authentication Errors](#admin-authentication-errors)
11. [IBP Content Loading Issues](#ibp-content-loading-issues)
12. [Technique Content Loading Issues](#technique-content-loading-issues)
13. [JSON Parsing Errors](#json-parsing-errors)
14. [Progress Tracking Issues](#progress-tracking-issues)
15. [ScrollTrigger Animation Issues](#scrolltrigger-animation-issues)
16. [Hint Functionality Issues](#hint-functionality-issues)
17. [Grid Pattern Misalignment](#grid-pattern-misalignment)
18. [Pattern Workbench Issues](#pattern-workbench-issues)

---

## Authentication Errors

### Error 401: Unauthorized

**Symptom**: API requests return 401 status code

**Possible Causes**:
1. Missing or invalid session token
2. Session expired (>7 days old)
3. Token not included in Authorization header

**Solutions**:

```typescript
// Check if token exists
const token = localStorage.getItem('session');
if (!token) {
  // Redirect to login
  navigate('/login');
}

// Verify token format in request
fetch('/api/auth/me', {
  headers: {
    'Authorization': `Bearer ${token}`,  // Must include "Bearer " prefix
    'Content-Type': 'application/json'
  }
});

// Handle 401 responses
if (response.status === 401) {
  localStorage.removeItem('session');
  navigate('/login');
}
```

### Error: Session Expired

**Symptom**: "Session expired" error message

**Cause**: Session token is older than 7 days

**Solution**:

```typescript
// Implement automatic logout on session expiration
const handleApiError = (error: any) => {
  if (error.message.includes('Session expired')) {
    localStorage.removeItem('session');
    window.location.href = '/login';
  }
};

// Or implement token refresh mechanism
const refreshSession = async () => {
  // Re-login to get new token
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await response.json();
  localStorage.setItem('session', data.token);
};
```

### Error: Invalid Credentials

**Symptom**: Login fails with "Invalid credentials"

**Possible Causes**:
1. Wrong email or password
2. User doesn't exist
3. Password hash mismatch

**Solutions**:

```typescript
// Verify email format
const isValidEmail = (email: string) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

// Check for typos
console.log('Attempting login with:', { email, password: '***' });

// Reset password if forgotten (implement password reset flow)
```

### Error: Email Already Registered

**Symptom**: Registration fails with 409 status

**Cause**: User with that email already exists

**Solution**:

```typescript
// Check if user exists before registration
const checkEmailExists = async (email: string) => {
  // Implement a check endpoint or handle 409 gracefully
  try {
    await apiPost('/api/auth/register', { email, password });
  } catch (error) {
    if (error.status === 409) {
      setError('Email already registered. Try logging in instead.');
      // Offer to redirect to login
    }
  }
};
```

---

## Credit System Errors

### Error 402: Insufficient Credits

**Symptom**: API returns 402 status with credit information

**Response Example**:
```json
{
  "error": "Insufficient credits",
  "credits_needed": 2,
  "credits_available": 1
}
```

**Solutions**:

```typescript
// Check credits before expensive operations
const checkCredits = async (required: number) => {
  const balance = await apiGet('/api/credits/balance');
  
  if (!balance.has_unlimited && balance.credits < required) {
    // Show upgrade modal
    setShowUpgradeModal(true);
    return false;
  }
  return true;
};

// Handle 402 responses
if (response.status === 402) {
  const data = await response.json();
  alert(`You need ${data.credits_needed} credits but only have ${data.credits_available}. Please upgrade.`);
  navigate('/upgrade');
}

// Display credit balance prominently
<div className="credit-display">
  {user.has_unlimited ? 'UNLIMITED' : `${user.credits} credits remaining`}
</div>
```

### Error: Credits Not Resetting

**Symptom**: Credits don't reset after 30 days

**Cause**: `credits_reset_at` timestamp not updating

**Solution**:

```typescript
// Check reset timestamp
const user = await apiGet('/api/auth/me');
console.log('Credits reset at:', new Date(user.credits_reset_at * 1000));

// Manually trigger reset (admin only)
await db.prepare(
  'UPDATE users SET credits = monthly_credits, credits_reset_at = ? WHERE id = ?'
).bind(nowTs() + 30 * 24 * 3600, userId).run();

// Verify ensureMonthlyCredits is called on protected routes
const user = await ensureMonthlyCredits(db, userId);
```

### Error: Credits Deducted Twice

**Symptom**: Credits deducted multiple times for same action

**Cause**: Duplicate API calls or missing idempotency

**Solution**:

```typescript
// Implement idempotency with request IDs
const requestId = crypto.randomUUID();

await apiPost('/api/courses/calc2/analysis', {
  idempotency_key: requestId
});

// Server-side: Check if request already processed
const existing = await db.prepare(
  'SELECT * FROM credit_transactions WHERE idempotency_key = ?'
).bind(requestId).first();

if (existing) {
  return c.json({ cached: true, ...existing.result });
}

// Prevent double-click
const [isLoading, setIsLoading] = useState(false);

const handleAnalysis = async () => {
  if (isLoading) return;
  setIsLoading(true);
  try {
    await apiGet('/api/courses/calc2/analysis');
  } finally {
    setIsLoading(false);
  }
};
```

---

## Database Issues

### Error: Database Not Found

**Symptom**: "Database not found" or D1 binding error

**Cause**: Database not created or binding misconfigured

**Solution**:

```bash
# Create database
wrangler d1 create testament-db

# Update wrangler.toml with database_id
[[d1_databases]]
binding = "DB"
database_name = "testament-db"
database_id = "your-database-id-here"

# Verify binding
wrangler d1 list
```

### Error: Table Does Not Exist

**Symptom**: SQL error "no such table: users"

**Cause**: Database schema not initialized

**Solution**:

```bash
# Initialize schema
wrangler d1 execute testament-db --local --file=schema.sql

# Or use init endpoint
curl -X POST http://localhost:8787/init

# Verify tables exist
wrangler d1 execute testament-db --local --command="SELECT name FROM sqlite_master WHERE type='table'"
```

### Error: Foreign Key Constraint Failed

**Symptom**: "FOREIGN KEY constraint failed" on insert/delete

**Cause**: Referenced record doesn't exist or cascade not configured

**Solution**:

```sql
-- Ensure foreign keys are enabled
PRAGMA foreign_keys = ON;

-- Use ON DELETE CASCADE for automatic cleanup
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Check if referenced record exists before insert
const user = await db.prepare('SELECT id FROM users WHERE id = ?').bind(userId).first();
if (!user) {
  return c.json({ error: 'User not found' }, 404);
}
```

### Error: Database Locked

**Symptom**: "database is locked" error

**Cause**: Concurrent writes or long-running transaction

**Solution**:

```typescript
// Use transactions for multiple operations
await db.batch([
  db.prepare('UPDATE users SET credits = credits - 2 WHERE id = ?').bind(userId),
  db.prepare('INSERT INTO credit_transactions (...) VALUES (...)').bind(...)
]);

// Avoid long-running queries
// Add LIMIT to queries
const results = await db.prepare('SELECT * FROM questions LIMIT 100').all();

// Use indexes for faster queries
CREATE INDEX idx_questions_topic ON questions(topic_id);
```

---

## CORS Errors

### Error: CORS Policy Blocked

**Symptom**: "Access to fetch at '...' from origin '...' has been blocked by CORS policy"

**Cause**: Origin not allowed in CORS configuration

**Solution**:

```typescript
// worker/src/index.ts
app.use('*', cors({
  origin: [
    'http://localhost:5173',      // Local dev
    'https://arkived.org',        // Production
    'https://www.arkived.org',    // Production www
    'https://preview.arkived.org' // Preview environment
  ],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

// Frontend: Ensure credentials are included
fetch('/api/auth/me', {
  credentials: 'include',  // Important for cookies
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

### Error: Preflight Request Failed

**Symptom**: OPTIONS request returns error

**Cause**: CORS middleware not handling OPTIONS requests

**Solution**:

```typescript
// Ensure CORS middleware is applied to all routes
app.use('*', cors({ /* config */ }));

// Verify OPTIONS requests work
curl -X OPTIONS http://localhost:8787/api/auth/me \
  -H "Origin: http://localhost:5173" \
  -H "Access-Control-Request-Method: GET" \
  -H "Access-Control-Request-Headers: Authorization"

// Should return 200 with CORS headers
```

---

## Build Errors

### Error: Module Not Found

**Symptom**: "Cannot find module '@/components/...'"

**Cause**: Path alias not configured

**Solution**:

```typescript
// vite.config.ts
import path from "path"

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});

// tsconfig.json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

### Error: TypeScript Compilation Failed

**Symptom**: Build fails with TypeScript errors

**Solution**:

```bash
# Check for type errors
npm run tsc --noEmit

# Fix common issues
// Add type annotations
const [user, setUser] = useState<User | null>(null);

// Import types
import type { User } from '@/types';

// Use type assertions carefully
const data = response.json() as User;
```

### Error: Vite Build Failed

**Symptom**: "Build failed with errors"

**Possible Causes**:
1. Syntax errors in code
2. Missing dependencies
3. Environment variable issues

**Solution**:

```bash
# Clear cache and rebuild
rm -rf node_modules dist .vite
npm install
npm run build

# Check for syntax errors
npm run lint

# Verify all dependencies installed
npm list

# Check environment variables
echo $VITE_API_URL
```

### Error: Worker Build Failed

**Symptom**: Wrangler deploy fails

**Solution**:

```bash
# Check wrangler.toml syntax
wrangler validate

# Verify main entry point exists
ls worker/src/index.ts

# Check for TypeScript errors
cd worker
npm run build

# Deploy with verbose logging
wrangler deploy --log-level debug
```

---

## Runtime Errors

### Error: Cannot Read Property of Undefined

**Symptom**: "Cannot read property 'X' of undefined"

**Cause**: Accessing property on null/undefined object

**Solution**:

```typescript
// Use optional chaining
const name = user?.name ?? 'Guest';

// Check before accessing
if (user && user.credits) {
  console.log(user.credits);
}

// Provide default values
const credits = user?.credits || 0;

// Use type guards
if (!user) {
  return <div>Loading...</div>;
}
return <div>{user.name}</div>;
```

### Error: JSON Parse Error

**Symptom**: "Unexpected token in JSON"

**Cause**: Invalid JSON response or parsing non-JSON

**Solution**:

```typescript
// Check response content-type
const response = await fetch('/api/auth/me');
const contentType = response.headers.get('content-type');

if (contentType?.includes('application/json')) {
  const data = await response.json();
} else {
  const text = await response.text();
  console.error('Non-JSON response:', text);
}

// Handle parse errors
try {
  const data = JSON.parse(jsonString);
} catch (error) {
  console.error('Invalid JSON:', jsonString);
  // Use default value
  const data = {};
}
```

### Error: Maximum Call Stack Size Exceeded

**Symptom**: Stack overflow error

**Cause**: Infinite recursion or circular dependency

**Solution**:

```typescript
// Check for circular dependencies
// Avoid importing components that import each other

// Fix infinite loops
useEffect(() => {
  fetchData();
}, []);  // Add dependency array!

// Not:
useEffect(() => {
  fetchData();
  // This runs on every render, causing infinite loop
});

// Check recursive functions
const factorial = (n: number): number => {
  if (n <= 1) return 1;  // Base case!
  return n * factorial(n - 1);
};
```

---

## Performance Issues

### Issue: Slow Page Load

**Symptom**: Pages take >3 seconds to load

**Solutions**:

```typescript
// 1. Lazy load routes
const CourseAnalysis = lazy(() => import('./pages/course/CourseAnalysis'));

// 2. Optimize images
// Use WebP format, compress images

// 3. Code splitting
// Vite does this automatically

// 4. Reduce bundle size
npm run build -- --analyze

// 5. Use React.memo for expensive components
const ExpensiveComponent = React.memo(({ data }) => {
  // Expensive rendering logic
});

// 6. Optimize database queries
// Add indexes, use LIMIT, avoid N+1 queries
```

### Issue: High Memory Usage

**Symptom**: Browser tab uses excessive memory

**Solutions**:

```typescript
// 1. Clean up effects
useEffect(() => {
  const timer = setInterval(() => {}, 1000);
  return () => clearInterval(timer);  // Cleanup!
}, []);

// 2. Avoid memory leaks
useEffect(() => {
  let mounted = true;
  
  fetchData().then(data => {
    if (mounted) {
      setData(data);
    }
  });
  
  return () => { mounted = false; };
}, []);

// 3. Limit list rendering
// Use virtualization for long lists
import { FixedSizeList } from 'react-window';
```

### Issue: Slow API Responses

**Symptom**: API requests take >1 second

**Solutions**:

```sql
-- 1. Add database indexes
CREATE INDEX idx_questions_topic ON questions(topic_id);
CREATE INDEX idx_questions_course ON questions(course_id);

-- 2. Optimize queries
-- Use LIMIT
SELECT * FROM questions WHERE course_id = ? LIMIT 20;

-- Avoid SELECT *
SELECT id, question_text, difficulty FROM questions;

-- Use prepared statements
const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
```

```typescript
// 3. Implement caching
const cache = new Map();

app.get('/api/topics', async (c) => {
  const cached = cache.get('topics');
  if (cached && Date.now() - cached.timestamp < 3600000) {
    return c.json(cached.data);
  }
  
  const topics = await db.prepare('SELECT * FROM topics').all();
  cache.set('topics', { data: topics, timestamp: Date.now() });
  return c.json(topics);
});
```

---

## Deployment Issues

### Issue: Worker Not Updating

**Symptom**: Changes not reflected after deployment

**Solutions**:

```bash
# 1. Clear Cloudflare cache
# Dashboard > Caching > Purge Everything

# 2. Force redeploy
wrangler deploy --force

# 3. Check deployment status
wrangler deployments list

# 4. Verify correct environment
wrangler whoami
```

### Issue: Environment Variables Not Working

**Symptom**: `c.env.JWT_SECRET` is undefined

**Solutions**:

```bash
# 1. Set secrets
wrangler secret put JWT_SECRET

# 2. Verify secrets
wrangler secret list

# 3. Check wrangler.toml
[vars]
ENVIRONMENT = "production"

# 4. Redeploy after setting secrets
wrangler deploy
```

### Issue: Database Not Accessible in Production

**Symptom**: D1 queries fail in production

**Solutions**:

```bash
# 1. Verify database exists
wrangler d1 list

# 2. Check binding in wrangler.toml
[[d1_databases]]
binding = "DB"
database_name = "testament-db"
database_id = "correct-id-here"

# 3. Initialize production database
wrangler d1 execute testament-db --file=schema.sql

# 4. Check database has data
wrangler d1 execute testament-db --command="SELECT COUNT(*) FROM users"
```

---

## LaTeX Rendering Issues

### Issue: LaTeX Not Rendering

**Symptom**: Math formulas display as raw LaTeX code

**Possible Causes**:
1. KaTeX not loaded
2. Missing `$` delimiters
3. Invalid LaTeX syntax

**Solutions**:

```typescript
// Check if KaTeX is loaded
import 'katex/dist/katex.min.css';

// Use LatexRenderer component
import LatexRenderer from '@/components/LatexRenderer';

<LatexRenderer latex="$\int x e^x \, dx$" />

// Auto-correction is built-in
// Handles common errors automatically
```

### Issue: LaTeX Syntax Errors

**Symptom**: "KaTeX parse error" in console

**Cause**: Invalid LaTeX commands or syntax

**Solutions**:

```typescript
// Common fixes applied automatically by LatexRenderer:
// 1. Add missing $ delimiters
// 2. Escape special characters
// 3. Fix malformed fractions
// 4. Correct command syntax

// Manual debugging:
console.log('LaTeX input:', latexString);

// Test in KaTeX playground:
// https://katex.org/
```

### Issue: Rendering Performance

**Symptom**: Slow page load with many equations

**Solutions**:

```typescript
// 1. Use React.memo for LatexRenderer
const LatexRenderer = React.memo(({ latex }) => {
  // Rendering logic
});

// 2. Lazy load questions
const [questions, setQuestions] = useState([]);
useEffect(() => {
  // Load questions on demand
}, []);

// 3. Limit visible equations
// Use virtualization for long lists
```

---

## Admin Authentication Errors

### Error 401: Admin Unauthorized

**Symptom**: Admin endpoints return 401 status

**Cause**: Missing or invalid `x-admin-key` header

**Solutions**:

```bash
# Set admin key secret
wrangler secret put ADMIN_KEY

# Use in requests
curl -X POST https://arkived.clawdbotinstaller.workers.dev/init \
  -H "x-admin-key: your-admin-key-here"

# Verify key is set
wrangler secret list
```

### Error: Admin Key Not Working

**Symptom**: Admin endpoints still return 401 after setting key

**Possible Causes**:
1. Key not deployed
2. Wrong header name
3. Key mismatch

**Solutions**:

```typescript
// Check middleware implementation
const requireAdmin = async (c, next) => {
  const adminKey = c.req.header('x-admin-key');
  const expectedKey = c.env.ADMIN_KEY;
  
  if (!adminKey || adminKey !== expectedKey) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  
  await next();
};

// Verify header name is correct
// Must be 'x-admin-key' (lowercase)

// Redeploy after setting secret
wrangler deploy
```

---

## IBP Content Loading Issues

### Issue: IBP Content Not Loading

**Symptom**: IBP Premium page shows empty or error

**Possible Causes**:
1. `ibp-content.json` not deployed
2. API endpoint not returning data
3. Frontend data files missing

**Solutions**:

```bash
# Check if backend data file exists
ls worker/src/data/ibp-content.json

# Check if frontend data files exist
ls frontend/src/data/ibpTypes.ts
ls frontend/src/data/techniqueMetadata.ts

# Test API endpoint
curl https://arkived.clawdbotinstaller.workers.dev/api/courses/calc2/topics/integration_by_parts/ibp-types \
  -H "Authorization: Bearer <token>"

# Rebuild and redeploy
cd frontend && npm run build
cd ../worker && wrangler deploy
```

### Issue: IBP Types Not Displaying

**Symptom**: IBP tabs show but content is empty

**Cause**: Data structure mismatch or missing content

**Solutions**:

```typescript
// Check data structure in ibp-content.json
{
  "integration_by_parts": {
    "type1": { "title": "...", "content": "..." },
    "type2": { "title": "...", "content": "..." },
    "type3": { "title": "...", "content": "..." },
    "finder": { "quick_reference": "..." }
  }
}

// Verify API response matches expected structure
const response = await apiGet(`/api/courses/calc2/topics/${topicId}/ibp-types`);
console.log('IBP data:', response);

// Check component props
<IBPBriefingPage topicId={topicId} data={ibpData} />
```

### Issue: IBP Animations Not Working

**Symptom**: Tab transitions are instant, no animations

**Cause**: Framer Motion not loaded or CSS conflicts

**Solutions**:

```typescript
// Verify Framer Motion is installed
npm list framer-motion

// Check animation configuration
import { motion } from 'framer-motion';

<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.3 }}
>
  {content}
</motion.div>

// Check for CSS conflicts
// Ensure no `transition: none` in global styles
```

---

## Technique Content Loading Issues

### Issue: Technique Not Loading

**Symptom:** TechniqueMastery page shows loading spinner indefinitely or displays error

**Possible Causes:**
1. Technique JSON file missing
2. Invalid technique ID
3. JSON parsing error
4. Import path incorrect

**Solutions:**

```bash
# Check if technique file exists
ls frontend/src/data/techniques/technique-integration_by_parts.json

# Verify all 27 technique files are present
ls frontend/src/data/techniques/ | grep technique- | wc -l
# Should output: 27

# Check technique ID matches filename
# URL: /course/calc2/technique/integration_by_parts
# File: technique-integration_by_parts.json
```

```typescript
// Check loader implementation
import { loadTechnique } from '@/data/techniques';

try {
  const technique = await loadTechnique('integration_by_parts');
  console.log('Loaded technique:', technique);
} catch (error) {
  console.error('Failed to load technique:', error);
}

// Verify technique ID is valid
const validTechniqueIds = [
  'integration_by_parts', 'cyclic_integration', 'tabular_integration',
  'trig_identity', 'power_reduction', 'half_angle', 'product_to_sum',
  'trigonometric_substitution', 'inverse_trig',
  'partial_fractions_linear', 'linear_factors', 'irreducible_quadratics',
  'repeated_roots', 'polynomial_long_division',
  'improper_integral_limit', 'comparison_test', 'limit_comparison', 'p_integrals',
  'direct_integration', 'initial_value_problem',
  'separation_of_variables', 'implicit_solution', 'explicit_solution',
  'integrating_factor', 'standard_form', 'variation_of_parameters'
];

if (!validTechniqueIds.includes(techniqueId)) {
  console.error('Invalid technique ID:', techniqueId);
}
```

### Issue: Technique Cache Not Working

**Symptom:** Technique loads slowly on repeated visits

**Cause:** Cache not persisting or being cleared

**Solutions:**

```typescript
// Check cache implementation in index.ts
const techniqueCache = new Map<string, Technique>();

export async function loadTechnique(techniqueId: string): Promise<Technique> {
  // Check cache first
  if (techniqueCache.has(techniqueId)) {
    console.log('Loading from cache:', techniqueId);
    return techniqueCache.get(techniqueId)!;
  }

  console.log('Loading from file:', techniqueId);
  const module = await import(`./technique-${techniqueId}.json`);
  const technique = module.default;
  
  // Cache for future use
  techniqueCache.set(techniqueId, technique);
  
  return technique;
}

// Clear cache if needed
techniqueCache.clear();
```

### Issue: Technique Tabs Not Switching

**Symptom:** Clicking tabs doesn't change content

**Cause:** State not updating or event handlers not attached

**Solutions:**

```typescript
// Check tab state management
const [activeTab, setActiveTab] = useState<'overview' | 'algorithm' | 'examples' | 'practice' | 'errors' | 'cheat'>('overview');

// Verify tab click handler
<button onClick={() => setActiveTab('algorithm')}>
  Algorithm
</button>

// Check conditional rendering
{activeTab === 'algorithm' && <AlgorithmTab technique={technique} />}

// Debug state changes
useEffect(() => {
  console.log('Active tab changed to:', activeTab);
}, [activeTab]);
```

---

## JSON Parsing Errors

### Issue: Invalid JSON in Technique Files

**Symptom:** "Unexpected token" or "JSON parse error" when loading technique

**Possible Causes:**
1. Malformed JSON syntax
2. Missing commas or brackets
3. Trailing commas (not allowed in JSON)
4. Unescaped special characters

**Solutions:**

```bash
# Validate JSON syntax
cat frontend/src/data/techniques/technique-integration_by_parts.json | jq .

# Check for common errors
# - Missing commas between array elements
# - Trailing commas before closing brackets
# - Unescaped quotes in strings
# - Missing closing brackets

# Use JSON validator
npx jsonlint frontend/src/data/techniques/technique-integration_by_parts.json
```

```typescript
// Add error handling to loader
export async function loadTechnique(techniqueId: string): Promise<Technique> {
  try {
    const module = await import(`./technique-${techniqueId}.json`);
    const technique = module.default;
    
    // Validate structure
    if (!technique.id || !technique.name || !technique.section) {
      throw new Error('Invalid technique structure');
    }
    
    return technique;
  } catch (error) {
    console.error(`Failed to load technique ${techniqueId}:`, error);
    throw new Error(`Technique ${techniqueId} not found or invalid`);
  }
}
```

### Issue: Topic Analysis Data Not Parsing

**Symptom:** Error loading topic analysis JSON files

**Cause:** Invalid JSON or incorrect file path

**Solutions:**

```bash
# Validate topic analysis JSON files
cd "topic analysis data"
for file in *.json; do
  echo "Validating $file..."
  cat "$file" | jq . > /dev/null && echo "✓ Valid" || echo "✗ Invalid"
done

# Check file names match expected format
ls -1 "topic analysis data/"
# Should show:
# ibp.json
# trig_integration.json
# trig_sub.json
# partial_fractions.json
# separable_DE.json
# linear_DE.json
# improper_integrals.json
```

```typescript
// Load topic analysis with error handling
async function loadTopicAnalysis(topicId: string) {
  try {
    const response = await fetch(`/topic analysis data/${topicId}.json`);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    
    // Validate structure
    if (!data.meta || !data.patterns) {
      throw new Error('Invalid topic analysis structure');
    }
    
    return data;
  } catch (error) {
    console.error(`Failed to load topic analysis for ${topicId}:`, error);
    return null;
  }
}
```

---

## Progress Tracking Issues

### Issue: Progress Not Saving

**Symptom:** Technique progress resets on page reload

**Cause:** localStorage not working or being cleared

**Solutions:**

```typescript
// Check localStorage availability
function isLocalStorageAvailable() {
  try {
    const test = '__localStorage_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch (e) {
    return false;
  }
}

if (!isLocalStorageAvailable()) {
  console.error('localStorage is not available');
  // Fall back to in-memory storage
}

// Save progress
function saveProgress(techniqueId: string, progress: TechniqueProgress) {
  try {
    const key = `technique-progress-${techniqueId}`;
    localStorage.setItem(key, JSON.stringify(progress));
    console.log('Progress saved:', key, progress);
  } catch (error) {
    console.error('Failed to save progress:', error);
  }
}

// Load progress
function loadProgress(techniqueId: string): TechniqueProgress | null {
  try {
    const key = `technique-progress-${techniqueId}`;
    const stored = localStorage.getItem(key);
    
    if (!stored) {
      console.log('No progress found for:', techniqueId);
      return null;
    }
    
    const progress = JSON.parse(stored);
    console.log('Progress loaded:', key, progress);
    return progress;
  } catch (error) {
    console.error('Failed to load progress:', error);
    return null;
  }
}
```

### Issue: Mastery Level Not Updating

**Symptom:** Mastery level stays at "not-started" despite completing drills

**Cause:** Calculation logic not running or thresholds not met

**Solutions:**

```typescript
// Debug mastery level calculation
function calculateMasteryLevel(progress: TechniqueProgress): MasteryLevel {
  const { completedDrills, recognitionScore, executionScore, timeSpent } = progress;
  const totalDrills = 10; // Adjust based on technique
  
  console.log('Calculating mastery level:', {
    completedDrills: completedDrills.length,
    totalDrills,
    recognitionScore,
    executionScore,
    timeSpent
  });
  
  // Not started
  if (completedDrills.length === 0 && timeSpent < 60) {
    console.log('→ not-started');
    return 'not-started';
  }
  
  // Learning (< 50% drills, < 60% scores)
  if (completedDrills.length < totalDrills * 0.5 || 
      recognitionScore < 60 || 
      executionScore < 60) {
    console.log('→ learning');
    return 'learning';
  }
  
  // Practicing (50-80% drills, 60-80% scores)
  if (completedDrills.length < totalDrills * 0.8 || 
      recognitionScore < 80 || 
      executionScore < 80) {
    console.log('→ practicing');
    return 'practicing';
  }
  
  // Mastered (>80% drills, >80% scores, >30 min practice)
  if (completedDrills.length >= totalDrills * 0.8 && 
      recognitionScore >= 80 && 
      executionScore >= 80 && 
      timeSpent >= 1800) {
    console.log('→ mastered');
    return 'mastered';
  }
  
  console.log('→ practicing (default)');
  return 'practicing';
}

// Update mastery level after completing drill
function completeDrill(drillId: string) {
  const progress = loadProgress(techniqueId);
  
  if (!progress.completedDrills.includes(drillId)) {
    progress.completedDrills.push(drillId);
  }
  
  // Recalculate mastery level
  progress.masteryLevel = calculateMasteryLevel(progress);
  
  saveProgress(techniqueId, progress);
}
```

### Issue: Progress Lost After Browser Clear

**Symptom:** All progress disappears after clearing browser data

**Cause:** localStorage is cleared with browser data

**Solutions:**

```typescript
// Implement export/import functionality
function exportProgress(): string {
  const allProgress: Record<string, TechniqueProgress> = {};
  
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith('technique-progress-')) {
      const techniqueId = key.replace('technique-progress-', '');
      const progress = loadProgress(techniqueId);
      if (progress) {
        allProgress[techniqueId] = progress;
      }
    }
  }
  
  return JSON.stringify(allProgress, null, 2);
}

function importProgress(jsonString: string) {
  try {
    const allProgress = JSON.parse(jsonString);
    
    for (const [techniqueId, progress] of Object.entries(allProgress)) {
      saveProgress(techniqueId, progress as TechniqueProgress);
    }
    
    console.log('Progress imported successfully');
  } catch (error) {
    console.error('Failed to import progress:', error);
  }
}

// Add export/import buttons to UI
<button onClick={() => {
  const json = exportProgress();
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'technique-progress.json';
  a.click();
}}>
  Export Progress
</button>

<input type="file" accept=".json" onChange={(e) => {
  const file = e.target.files?.[0];
  if (file) {
    file.text().then(importProgress);
  }
}} />
```

---

## ScrollTrigger Animation Issues

### Issue: ScrollTrigger Animations Not Working

**Symptom:** Elements with scroll-triggered animations don't animate or animate incorrectly

**Possible Causes:**
1. GSAP/ScrollTrigger not properly imported
2. Missing `useGSAP` hook implementation
3. Animation cleanup issues
4. Container ref not properly attached

**Solutions:**

```typescript
// Use the useGSAP hook for proper cleanup
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function MyComponent() {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    // Animation setup
    gsap.from('.animate-item', {
      y: 50,
      opacity: 0,
      duration: 0.8,
      stagger: 0.1,
      scrollTrigger: {
        trigger: containerRef.current,
        start: 'top 80%',
        toggleActions: 'play none none reverse'
      }
    });
  }, { scope: containerRef }); // Important: scope for proper cleanup

  return (
    <div ref={containerRef}>
      <div className="animate-item">Item 1</div>
      <div className="animate-item">Item 2</div>
    </div>
  );
}
```

```typescript
// Ensure proper cleanup on unmount
useEffect(() => {
  return () => {
    // Kill all ScrollTriggers in this component
    ScrollTrigger.getAll().forEach(trigger => trigger.kill());
  };
}, []);
```

### Issue: Animations Firing Too Early/Late

**Symptom:** Scroll animations trigger at wrong scroll positions

**Solutions:**

```typescript
// Adjust start/end triggers
gsap.to(element, {
  scrollTrigger: {
    trigger: element,
    start: 'top center',    // When top of element hits center of viewport
    end: 'bottom top',      // When bottom of element hits top of viewport
    scrub: 1,               // Smooth scrubbing (1 second delay)
    markers: true           // Debug markers (remove in production)
  }
});
```

---

## Hint Functionality Issues

### Issue: Hints Not Displaying

**Symptom:** Clicking "Show Hint" doesn't reveal hint content

**Possible Causes:**
1. Newline regex not matching hint format
2. Hint delimiter format changed
3. Hint extraction logic failing

**Solutions:**

```typescript
// Check hint extraction in PatternWorkbenchTab.tsx
const extractHints = (text: string): string[] => {
  // Match "Hint:" followed by content until newline or end
  const hintRegex = /Hint:\s*([^\n]+)/g;
  const hints: string[] = [];
  let match;

  while ((match = hintRegex.exec(text)) !== null) {
    hints.push(match[1].trim());
  }

  return hints;
};

// Alternative: Handle multiline hints
const extractHintsMultiline = (text: string): string[] => {
  // Match "Hint:" followed by content until next "Hint:" or end
  const hintRegex = /Hint:\s*([\s\S]*?)(?=Hint:|$)/g;
  const hints: string[] = [];
  let match;

  while ((match = hintRegex.exec(text)) !== null) {
    hints.push(match[1].trim());
  }

  return hints;
};
```

```typescript
// Debug hint extraction
const debugHints = (text: string) => {
  console.log('Raw text:', text);
  console.log('Hints found:', extractHints(text));
  console.log('Hint count:', extractHints(text).length);
};
```

---

## Grid Pattern Misalignment

### Issue: Grid Pattern Misaligned

**Symptom:** Grid background patterns don't align with content or appear offset

**Possible Causes:**
1. Grid size mismatch between containers
2. Padding/margin affecting grid alignment
3. Grid pattern not using consistent units

**Solutions:**

```css
/* Ensure consistent grid sizing */
.grid-pattern {
  background-image:
    linear-gradient(to right, rgba(30, 58, 95, 0.05) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(30, 58, 95, 0.05) 1px, transparent 1px);
  background-size: 40px 40px; /* Consistent grid size */
  background-position: center top; /* Align from top */
}

/* Container with proper positioning */
.grid-container {
  position: relative;
  padding: 2rem;
  /* Grid aligns to content box, not padding box */
  background-clip: content-box;
}
```

```typescript
// Use CSS custom properties for consistent grid
const gridStyle = {
  '--grid-size': '40px',
  backgroundImage: `
    linear-gradient(to right, var(--grid-color) 1px, transparent 1px),
    linear-gradient(to bottom, var(--grid-color) 1px, transparent 1px)
  `,
  backgroundSize: 'var(--grid-size) var(--grid-size)'
} as React.CSSProperties;
```

---

## Pattern Workbench Issues

### Issue: Pattern Workbench Not Loading

**Symptom:** Pattern Workbench tab shows error or empty content

**Possible Causes:**
1. patterns.json not loaded
2. Pattern ID mismatch
3. Component import error

**Solutions:**

```typescript
// Verify patterns.json is loaded
import patternsData from '@/data/patterns.json';

console.log('Patterns loaded:', patternsData.patterns.length);
console.log('Pattern IDs:', patternsData.patterns.map(p => p.id));

// Check pattern exists before rendering
const pattern = patternsData.patterns.find(p => p.id === patternId);
if (!pattern) {
  return <ErrorApology title="Pattern not found" message={`Pattern ${patternId} not found in database`} />;
}
```

```typescript
// Check PatternWorkbenchTab implementation
import { PatternWorkbenchTab } from '@/components/patterns/PatternWorkbenchTab';

// Ensure all required props are passed
<PatternWorkbenchTab
  patternId={activePatternId}
  onComplete={(result) => console.log('Pattern completed:', result)}
/>
```

### Issue: Pattern Steps Not Advancing

**Symptom:** Clicking "Next Step" doesn't advance to next pattern step

**Solutions:**

```typescript
// Check step state management
const [currentStep, setCurrentStep] = useState(0);
const [completedSteps, setCompletedSteps] = useState<number[]>([]);

const handleNextStep = () => {
  // Mark current step as completed
  if (!completedSteps.includes(currentStep)) {
    setCompletedSteps([...completedSteps, currentStep]);
  }

  // Advance to next step
  if (currentStep < totalSteps - 1) {
    setCurrentStep(currentStep + 1);
  }
};

// Debug step transitions
useEffect(() => {
  console.log('Current step:', currentStep);
  console.log('Completed steps:', completedSteps);
}, [currentStep, completedSteps]);
```

---

## Getting Help

If you're still experiencing issues:

1. **Check Logs**
   ```bash
   # Worker logs
   wrangler tail
   
   # Browser console
   # Open DevTools > Console
   ```

2. **Enable Debug Mode**
   ```typescript
   // Add debug logging
   console.log('Debug:', { user, credits, timestamp: Date.now() });
   ```

3. **Test in Isolation**
   ```bash
   # Test API endpoint directly
   curl -X GET http://localhost:8787/api/health
   
   # Test with authentication
   curl -H "Authorization: Bearer {token}" http://localhost:8787/api/auth/me
   ```

4. **Check Documentation**
   - [Cloudflare Workers Docs](https://developers.cloudflare.com/workers)
   - [D1 Database Docs](https://developers.cloudflare.com/d1)
   - [React Router Docs](https://reactrouter.com)
   - [Vite Docs](https://vitejs.dev)

5. **Community Support**
   - Cloudflare Discord
   - Stack Overflow
   - GitHub Issues

## Quick Reference

### Common Commands

```bash
# Development
npm run dev                    # Start dev server
wrangler dev                   # Start worker locally
wrangler tail                  # View logs

# Database
wrangler d1 list              # List databases
wrangler d1 execute DB --command="SELECT * FROM users"

# Deployment
npm run build                  # Build frontend
wrangler deploy               # Deploy worker
wrangler deployments list     # List deployments

# Debugging
wrangler tail --format pretty # Pretty logs
wrangler dev --log-level debug # Debug mode
```

### HTTP Status Codes

| Code | Meaning | Common Cause |
|------|---------|--------------|
| 400 | Bad Request | Missing required fields |
| 401 | Unauthorized | Invalid/missing token |
| 402 | Payment Required | Insufficient credits |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Email already registered |
| 500 | Server Error | Unhandled exception |
