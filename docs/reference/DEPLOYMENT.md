---
title: "Deployment Guide"
description: "This document describes how to deploy Arkived to production using a single Cloudflare Worker that se"
category: reference
status: current
created: 2026-02-10
updated: 2026-02-10
version: "1.0"
---

# Deployment Guide

This document describes how to deploy Arkived to production using a single Cloudflare Worker that serves both the frontend and backend.

## Architecture Overview

```
┌─────────────────────┐
│  Cloudflare Worker  │  Full Stack (Frontend + Backend)
│  arkived.org        │  - Serves static assets (React SPA)
│                     │  - Handles API requests (/api/*)
└──────────┬──────────┘
           │
           │ Database queries
           ▼
┌─────────────────────┐
│   Cloudflare D1     │  Database
│   testament-db      │  SQLite at the edge
└─────────────────────┘
```

## Prerequisites

- Node.js 18+ installed
- Cloudflare account
- Wrangler CLI installed: `npm install -g wrangler`
- Git repository

## Local Development Setup

### 1. Clone Repository

```bash
git clone <repository-url>
cd exam-prep-platform
```

### 2. Install Dependencies

```bash
# Install worker dependencies
cd worker
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 3. Configure Environment

```bash
# worker/.dev.vars (local development only, not committed)
JWT_SECRET=your-secret-key-here
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRICE_ID_UNLIMITED=price_...
RESEND_API_KEY=re_...
RESEND_FROM_EMAIL=Arkived <noreply@arkived.org>
ADMIN_API_KEY=your-admin-key-here
```

### 4. Initialize Database

```bash
# Create local D1 database
cd worker
wrangler d1 create testament-db

# Update wrangler.toml with database_id from output

# Initialize schema
wrangler d1 execute testament-db --local --file=schema.sql

# Or use the API endpoint
curl -X POST http://localhost:8787/init
```

### 5. Start Development Servers

```bash
# Terminal 1: Start worker (API)
cd worker
npm run dev
# Runs on http://localhost:8787

# Terminal 2: Start frontend
cd frontend
npm run dev
# Runs on http://localhost:5173
```

## Environment Variables

### Worker Environment Variables

Set in Cloudflare Workers dashboard or `wrangler.toml`:

```toml
# wrangler.toml
name = "arkived"
main = "src/index.ts"
compatibility_date = "2025-02-05"

[vars]
ENVIRONMENT = "production"
ADMIN_KEY = "your-admin-key-here"  # For admin endpoints

[[d1_databases]]
binding = "DB"
database_name = "testament-db"
database_id = "your-database-id"

[assets]
directory = "./public"
binding = "ASSETS"
```

Secrets (set via Wrangler CLI):

```bash
# Set secrets (not in wrangler.toml)
wrangler secret put JWT_SECRET
wrangler secret put STRIPE_SECRET_KEY
wrangler secret put STRIPE_WEBHOOK_SECRET
wrangler secret put STRIPE_PRICE_ID_UNLIMITED
wrangler secret put RESEND_API_KEY
wrangler secret put RESEND_FROM_EMAIL
wrangler secret put ADMIN_API_KEY  # For admin authentication
```

**Stripe Configuration:**
- `STRIPE_SECRET_KEY` - Stripe API secret key (sk_test_* or sk_live_*)
- `STRIPE_WEBHOOK_SECRET` - Webhook endpoint secret for payment events (whsec_*)
- `STRIPE_PRICE_ID_UNLIMITED` - Price ID for unlimited plan (price_*)
- Used for payment processing and unlimited plan subscriptions

**Resend Email Configuration:**
- `RESEND_API_KEY` - Resend API key for sending emails (re_*)
- `RESEND_FROM_EMAIL` - From address for emails (e.g., "Arkived <noreply@arkived.org>")
- Used for password change verification codes and transactional emails

**Admin API Key Setup:**
- Admin endpoints require `x-admin-key` header
- Used for database initialization and seeding
- POST /init, POST /api/admin/seed-mth240, POST /api/admin/create-test-users
- Set via `wrangler secret put ADMIN_API_KEY`

### Frontend Environment Variables

The frontend is served as static files from the Worker, so API calls use relative paths (e.g., `/api/health`). No separate API URL configuration is needed since everything is served from the same origin.

## Building for Production

### 1. Build Frontend

```bash
cd frontend
npm run build

# Copy built files to worker's public directory
cp -r dist/* ../worker/public/
```

### 2. Deploy Worker (includes frontend)

```bash
cd ../worker
wrangler deploy
```

The Worker now serves both:
- Frontend static files at `/*`
- API endpoints at `/api/*`

# Output: dist/
# - index.js (bundled worker code)
```

## Cloudflare Workers Deployment

### 1. Login to Cloudflare

```bash
wrangler login
```

### 2. Create D1 Database (Production)

```bash
# Create production database
wrangler d1 create testament-db

# Copy database_id to wrangler.toml
```

### 3. Initialize Database Schema

```bash
# Run migrations
wrangler d1 execute testament-db --file=schema.sql

# Or use the init endpoint
curl -X POST https://arkived.clawdbotinstaller.workers.dev/init
```

### 4. Set Secrets

```bash
# Set production secrets
wrangler secret put JWT_SECRET
# Enter: <strong-random-secret>

wrangler secret put STRIPE_SECRET_KEY
# Enter: sk_live_...

wrangler secret put STRIPE_WEBHOOK_SECRET
# Enter: whsec_...

wrangler secret put ADMIN_API_KEY
# Enter: <admin-key-for-admin-endpoints>

wrangler secret put STRIPE_PRICE_ID_UNLIMITED
# Enter: price_...

wrangler secret put RESEND_API_KEY
# Enter: re_...

wrangler secret put RESEND_FROM_EMAIL
# Enter: Arkived <noreply@arkived.org>
```

**Note:** Admin key is required for admin endpoints (POST /init, POST /api/admin/*). Store securely.

### 5. Deploy Worker

```bash
cd worker
wrangler deploy

# Output:
# ✨ Successfully published your script to
#    https://arkived.clawdbotinstaller.workers.dev
```

### 6. Configure Custom Domain (Optional)

```bash
# Add custom domain in Cloudflare dashboard
# Workers & Pages > arkived > Settings > Triggers > Custom Domains
# Add: api.arkived.org
```

## Cloudflare Pages Deployment

### Option 1: Git Integration (Recommended)

1. **Connect Repository**
   - Go to Cloudflare Dashboard > Pages
   - Click "Create a project"
   - Connect your Git repository (GitHub/GitLab)

2. **Configure Build Settings**
   ```
   Framework preset: Vite
   Build command: npm run build
   Build output directory: dist
   Root directory: frontend
   ```

3. **Set Environment Variables**
   ```
   VITE_API_URL=https://arkived.clawdbotinstaller.workers.dev
   # Or leave empty to use same origin
   ```

4. **Deploy**
   - Click "Save and Deploy"
   - Cloudflare will build and deploy automatically
   - Access at: https://<project-name>.pages.dev

5. **Configure Custom Domain**
   - Pages > Settings > Custom domains
   - Add: arkived.org and www.arkived.org

### Option 2: Direct Upload

```bash
cd frontend
npm run build

# Install Wrangler if not already
npm install -g wrangler

# Deploy to Pages
wrangler pages deploy dist --project-name=arkived

# Output:
# ✨ Deployment complete!
#    https://arkived.pages.dev
```

## Database Migrations

### Creating Migrations

```sql
-- migrations/001_add_column.sql
ALTER TABLE users ADD COLUMN new_field TEXT;
```

### Running Migrations

```bash
# Local
wrangler d1 execute testament-db --local --file=migrations/001_add_column.sql

# Production
wrangler d1 execute testament-db --file=migrations/001_add_column.sql
```

### Backup Database

```bash
# Export data
wrangler d1 export testament-db --output=backup.sql

# Import data
wrangler d1 execute testament-db --file=backup.sql
```

## Monitoring and Logs

### View Worker Logs

```bash
# Real-time logs
wrangler tail

# Filter by status
wrangler tail --status error

# Filter by method
wrangler tail --method POST
```

### Cloudflare Dashboard

- **Analytics**: Workers & Pages > arkived > Analytics
- **Logs**: Workers & Pages > arkived > Logs
- **Metrics**: Requests, errors, CPU time, duration

### Error Tracking

```typescript
// worker/src/index.ts
app.onError((err, c) => {
  console.error('Application error:', err);
  
  // Send to error tracking service (e.g., Sentry)
  // Sentry.captureException(err);
  
  return c.json({ error: 'Internal Server Error' }, 500);
});
```

## Performance Optimization

### Frontend Optimization

1. **Code Splitting**
   ```typescript
   // Lazy load routes
   const CourseAnalysis = lazy(() => import('./pages/course/CourseAnalysis'));
   ```

2. **Asset Optimization**
   ```bash
   # Vite automatically optimizes
   npm run build
   # - Minifies JS/CSS
   # - Generates source maps
   # - Optimizes images
   ```

3. **Caching Headers**
   ```typescript
   // Cloudflare Pages automatically sets cache headers
   // Static assets: Cache-Control: public, max-age=31536000, immutable
   // HTML: Cache-Control: public, max-age=0, must-revalidate
   ```

### Worker Optimization

1. **Database Indexing**
   ```sql
   CREATE INDEX idx_users_email ON users(email);
   CREATE INDEX idx_sessions_user ON sessions(user_id);
   CREATE INDEX idx_questions_topic ON questions(topic_id);
   ```

2. **Query Optimization**
   ```typescript
   // Use prepared statements
   const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
   const user = await stmt.bind(email).first();
   
   // Limit results
   const questions = await db.prepare('SELECT * FROM questions LIMIT ?').bind(20).all();
   ```

3. **Response Caching**
   ```typescript
   // Cache public endpoints
   app.get('/api/topics', async (c) => {
     c.header('Cache-Control', 'public, max-age=3600');
     // ... fetch topics
   });
   ```

## Security Considerations

### 1. CORS Configuration

```typescript
app.use('*', cors({
  origin: [
    'http://localhost:5173',
    'https://arkived.org',
    'https://www.arkived.org'
  ],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));
```

### 2. Rate Limiting

```typescript
// Consider implementing rate limiting
// Using Cloudflare Rate Limiting or custom middleware
```

### 3. Input Validation

```typescript
// Validate all user inputs
if (!body.email || !body.password) {
  return c.json({ error: 'Missing fields' }, 400);
}

// Sanitize inputs
const email = body.email.trim().toLowerCase();
```

### 4. SQL Injection Prevention

```typescript
// Always use prepared statements
const user = await db.prepare(
  'SELECT * FROM users WHERE email = ?'
).bind(email).first();

// NEVER concatenate SQL
// BAD: `SELECT * FROM users WHERE email = '${email}'`
```

## Rollback Strategy

### Worker Rollback

```bash
# List deployments
wrangler deployments list

# Rollback to previous version
wrangler rollback --message "Rollback due to bug"
```

### Pages Rollback

1. Go to Cloudflare Dashboard > Pages > arkived
2. Click "Deployments"
3. Find previous successful deployment
4. Click "..." > "Rollback to this deployment"

## Health Checks

### Worker Health Check

```bash
curl https://arkived.clawdbotinstaller.workers.dev/api/health

# Response:
{
  "name": "Arkived API",
  "version": "1.0.0",
  "environment": "production",
  "status": "healthy"
}
```

### Frontend Health Check

```bash
curl https://arkived.org

# Should return 200 OK with HTML
```

## Troubleshooting

### Common Issues

**Issue**: Worker deployment fails
- **Solution**: Check wrangler.toml syntax, ensure D1 database exists

**Issue**: Database not accessible
- **Solution**: Verify database_id in wrangler.toml, check bindings

**Issue**: CORS errors in production
- **Solution**: Add production domain to CORS origins list

**Issue**: 404 on frontend routes
- **Solution**: Ensure SPA fallback is configured (Cloudflare Pages handles this automatically)

**Issue**: Environment variables not working
- **Solution**: Check Cloudflare dashboard settings, redeploy after changes

### Debug Mode

```bash
# Enable debug logging
wrangler dev --log-level debug

# Check worker logs
wrangler tail --format pretty
```

## CI/CD Pipeline

### GitHub Actions Example

```yaml
# .github/workflows/deploy.yml
name: Deploy to Cloudflare

on:
  push:
    branches: [main]

jobs:
  deploy-worker:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - name: Install dependencies
        run: cd worker && npm ci
      - name: Deploy Worker
        run: cd worker && npx wrangler deploy
        env:
          CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}

  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - name: Install dependencies
        run: cd frontend && npm ci
      - name: Build
        run: cd frontend && npm run build
      - name: Deploy to Pages
        run: cd frontend && npx wrangler pages deploy dist --project-name=arkived
        env:
          CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}
```

## Cost Estimation

### Cloudflare Workers

- **Free Tier**: 100,000 requests/day
- **Paid Plan**: $5/month for 10M requests
- **D1 Database**: Free tier includes 5GB storage, 5M reads/day

### Cloudflare Pages

- **Free Tier**: Unlimited requests, 500 builds/month
- **Paid Plan**: $20/month for advanced features

### Estimated Monthly Cost

- Small app (<100k requests/day): **$0** (free tier)
- Medium app (1M requests/day): **$5-10**
- Large app (10M requests/day): **$20-50**

## Backup and Disaster Recovery

### Database Backups

```bash
# Automated daily backups
wrangler d1 export testament-db --output=backups/backup-$(date +%Y%m%d).sql

# Restore from backup
wrangler d1 execute testament-db --file=backups/backup-20250101.sql
```

### Code Backups

- Git repository (GitHub/GitLab)
- Cloudflare keeps deployment history
- Consider additional backup to S3/R2

## Post-Deployment Checklist

- [ ] Worker deployed successfully
- [ ] Frontend deployed successfully
- [ ] Custom domains configured
- [ ] SSL certificates active
- [ ] Database initialized and seeded (33 questions)
- [ ] Environment variables set
- [ ] Admin key configured
- [ ] Data files deployed (ibp-content.json, techniqueMetadata.ts, ibpTypes.ts)
- [ ] Health checks passing
- [ ] CORS configured correctly
- [ ] Error tracking enabled
- [ ] Monitoring dashboards set up
- [ ] Backup strategy in place
- [ ] LaTeX rendering tested
- [ ] Documentation updated

### Password Change Code Table Migration

If upgrading from a version before February 2026, run this migration:

```sql
-- migrations/002_password_change_codes.sql
CREATE TABLE IF NOT EXISTS password_change_codes (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  code TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  used INTEGER DEFAULT 0,
  created_at INTEGER,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX idx_password_codes_user ON password_change_codes(user_id);
CREATE INDEX idx_password_codes_expires ON password_change_codes(expires_at);
```

```bash
# Run migration locally
wrangler d1 execute testament-db --local --file=migrations/002_password_change_codes.sql

# Run migration in production
wrangler d1 execute testament-db --file=migrations/002_password_change_codes.sql
```

---

## Environment Variables Reference

### Required Secrets

| Secret | Description | Format | Used For |
|--------|-------------|--------|----------|
| `JWT_SECRET` | Session token signing | Random string | Authentication |
| `STRIPE_SECRET_KEY` | Stripe API access | `sk_test_*` or `sk_live_*` | Payment processing |
| `STRIPE_WEBHOOK_SECRET` | Webhook verification | `whsec_*` | Payment events |
| `STRIPE_PRICE_ID_UNLIMITED` | Unlimited plan price | `price_*` | Subscription product |
| `RESEND_API_KEY` | Email service | `re_*` | Transactional emails |
| `RESEND_FROM_EMAIL` | Sender address | `Name <email@domain.com>` | Email from header |
| `ADMIN_API_KEY` | Admin endpoints | Random string | Database management |

### Setting All Secrets

```bash
# Set all required secrets
wrangler secret put JWT_SECRET
wrangler secret put STRIPE_SECRET_KEY
wrangler secret put STRIPE_WEBHOOK_SECRET
wrangler secret put STRIPE_PRICE_ID_UNLIMITED
wrangler secret put RESEND_API_KEY
wrangler secret put RESEND_FROM_EMAIL
wrangler secret put ADMIN_API_KEY

# Verify secrets are set
wrangler secret list
```

---

## Data Files Deployment

### IBP Content Data

The IBP Premium feature requires curated content files:

**Backend:**
- `worker/src/data/ibp-content.json` - 3-Type classification content
- Deployed automatically with worker

**Frontend:**
- `frontend/src/data/ibpTypes.ts` - Type metadata
- `frontend/src/data/techniqueMetadata.ts` - 894 lines of technique data
- Bundled with frontend build

**Verification:**
```bash
# Check if IBP content is accessible
curl https://arkived.clawdbotinstaller.workers.dev/api/courses/calc2/topics/integration_by_parts/ibp-types \
  -H "Authorization: Bearer <token>"
```

---

## LaTeX Pipeline Notes

### Auto-Correction System

The frontend includes a LaTeX auto-correction system in `LatexRenderer` component:

**Common Auto-Fixes:**
- Missing `$` delimiters
- Unescaped special characters
- Malformed fractions
- Invalid command syntax

**Documentation:**
- See `docs/LATEX_PIPELINE.md` for complete details
- Error handling logs to console in development
- Fallback to raw text if rendering fails

**Testing LaTeX:**
```bash
# Test question rendering
curl https://arkived.clawdbotinstaller.workers.dev/api/featured-question
# Check question_text field for LaTeX
```

## Support and Resources

- **Cloudflare Docs**: https://developers.cloudflare.com
- **Wrangler CLI**: https://developers.cloudflare.com/workers/wrangler
- **D1 Database**: https://developers.cloudflare.com/d1
- **Cloudflare Pages**: https://developers.cloudflare.com/pages
- **Community Discord**: https://discord.gg/cloudflaredev
