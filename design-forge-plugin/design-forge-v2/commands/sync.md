---
name: sync
description: Sync React components with Cloudflare backend and wire up data
argument-hint: "[endpoint] - specific API endpoint to sync"
---

# /sync - Backend Integration

Connect React frontend to Cloudflare Workers backend with automatic API integration.

## Usage

```
/sync                      # Full backend sync
/sync api/users           # Sync specific endpoint
/sync --auth clerk        # Set up auth integration
```

## Process

1. **Analyze Components** - Identify data requirements
2. **Create API Routes** - Generate Worker endpoints
3. **Add Middleware** - CORS and auth setup
4. **Generate Client** - Create API client
5. **Connect Components** - Wire up data fetching

## Output

Creates/updates:
- `worker/src/routes/api.ts` - API routes
- `worker/src/middleware/` - CORS, auth middleware
- `frontend/src/lib/api.ts` - API client
- Component updates for data fetching

## Features

- Automatic CORS configuration
- Clerk auth integration (optional)
- D1 database queries
- Type-safe API client
- Loading/error states

## Example

```
User: /sync

DesignForge: Syncing with Cloudflare backend...

→ Detecting existing Worker structure
→ Creating API routes for components
→ Adding CORS middleware
→ Setting up API client
→ Connecting components to data

[Output]
✅ worker/src/routes/api.ts
✅ worker/src/middleware/cors.ts
✅ frontend/src/lib/api.ts
✅ Components updated with data fetching
```

## Integration

Used by:
- `/forge` command (Phase 8)
- `forge-cloudflare-integrator` skill

## Prerequisites

- Cloudflare Workers project initialized
- Wrangler configured
- Frontend using React
