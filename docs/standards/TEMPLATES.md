# Documentation Templates

> **Version:** 1.0
> **Last Updated:** 2026-02-10
> **Status:** Current

---

## Reference Document Template

Use for: Architecture, API, Database, etc.

```markdown
---
title: "API Reference"
description: "Complete API endpoint documentation with examples"
category: reference
status: current
created: 2026-02-10
updated: 2026-02-10
version: "1.0"
authors: [team]
tags: [api, endpoints, reference]
related:
  - ./ARCHITECTURE.md
  - ../guides/QUICK_START.md
---

# API Reference

> **Version:** 1.0
> **Last Updated:** February 10, 2026
> **Status:** Current

---

## Overview

Brief description of what this API does and its purpose.

**Base URL:** `https://api.example.com/v1`

---

## Authentication

Describe authentication method.

```bash
Authorization: Bearer <token>
```

---

## Endpoints

### GET /resource

Description of what this endpoint does.

**Request:**
```bash
curl https://api.example.com/v1/resource \
  -H "Authorization: Bearer <token>"
```

**Response:**
```json
{
  "id": "123",
  "name": "Example"
}
```

**Error Responses:**
| Status | Description |
|--------|-------------|
| 401 | Unauthorized |
| 404 | Resource not found |

---

## Examples

### Common Use Case

```javascript
// Working code example
const result = await fetch('/api/resource');
```

---

## Related Documentation

- [Architecture](./ARCHITECTURE.md)
- [Quick Start Guide](../guides/QUICK_START.md)

---

**Document Version:** 1.0
**Last Updated:** 2026-02-10
```

---

## Guide Document Template

Use for: Quick start, deployment, troubleshooting, etc.

```markdown
---
title: "Quick Start Guide"
description: "Get up and running in 30 minutes"
category: guide
status: current
created: 2026-02-10
updated: 2026-02-10
version: "1.0"
authors: [team]
tags: [setup, beginner, tutorial]
related:
  - ./DEPLOYMENT.md
  - ../reference/ARCHITECTURE.md
---

# Quick Start Guide

> **Version:** 1.0
> **Last Updated:** February 10, 2026
> **Status:** Current

---

## Prerequisites

- Node.js 18+
- npm or yarn
- Git

---

## Installation

### Step 1: Clone Repository

```bash
git clone <repo-url>
cd project
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment

```bash
cp .env.example .env
# Edit .env with your values
```

---

## Running Locally

```bash
npm run dev
```

Visit http://localhost:3000

---

## Verification

Test that everything works:

```bash
npm test
```

---

## Next Steps

- [Deployment Guide](./DEPLOYMENT.md)
- [Architecture Overview](../reference/ARCHITECTURE.md)

---

## Troubleshooting

### Common Issue

**Problem:** Description

**Solution:** Steps to fix

---

**Document Version:** 1.0
**Last Updated:** 2026-02-10
```

---

## Implementation Plan Template

Use for: Feature plans, redesigns, migrations

```markdown
---
title: "Feature Implementation Plan"
description: "Plan for implementing feature X"
category: plan
status: draft
created: 2026-02-10
updated: 2026-02-10
version: "1.0"
authors: [team]
tags: [plan, feature, implementation]
related:
  - ../reference/ARCHITECTURE.md
  - ../decisions/2026-02-08-decision.md
---

# Feature Implementation Plan

> **Version:** 1.0
> **Last Updated:** February 10, 2026
> **Status:** Draft

---

## Overview

What we're building and why.

**Goal:** Clear statement of objective
**Success Criteria:** How we know it's done

---

## Background

Context and motivation for this plan.

---

## Proposed Solution

### Approach

High-level approach description.

### Technical Design

Key technical decisions.

---

## Implementation Phases

### Phase 1: Foundation (Week 1)

- [ ] Task 1
- [ ] Task 2
- [ ] Task 3

### Phase 2: Core Features (Week 2)

- [ ] Task 4
- [ ] Task 5

### Phase 3: Polish (Week 3)

- [ ] Task 6
- [ ] Final testing

---

## Risks and Mitigation

| Risk | Impact | Mitigation |
|------|--------|------------|
| Risk 1 | High | How to handle |
| Risk 2 | Medium | How to handle |

---

## Resources

- Team: @person1, @person2
- Budget: $X
- Timeline: Y weeks

---

## Related

- [Architecture Decision](../decisions/2026-02-08-decision.md)
- [System Architecture](../reference/ARCHITECTURE.md)

---

**Document Version:** 1.0
**Last Updated:** 2026-02-10
```

---

## Architecture Decision Record (ADR) Template

Use for: Documenting significant technical decisions

```markdown
---
title: "Use Cloudflare D1 Database"
description: "Decision to use D1 over other database options"
category: decision
status: current
created: 2026-02-10
updated: 2026-02-10
version: "1.0"
authors: [team]
tags: [decision, database, architecture]
related:
  - ../reference/DATABASE.md
  - ../plans/2026-02-10-migration.md
---

# ADR: Use Cloudflare D1 Database

> **Version:** 1.0
> **Last Updated:** February 10, 2026
> **Status:** Current

---

## Context

What is the issue that we're seeing that is motivating this decision?

---

## Decision

We will use Cloudflare D1 as our primary database.

---

## Consequences

### Positive

- Edge deployment compatibility
- SQLite API familiarity
- Zero cold starts

### Negative

- Limited to Cloudflare ecosystem
- Smaller community than PostgreSQL
- Newer technology (less mature)

### Neutral

- Requires Wrangler CLI for migrations

---

## Alternatives Considered

### PostgreSQL

**Pros:** Mature, large ecosystem
**Cons:** Requires separate hosting, connection pooling complexity

### SQLite (local)

**Pros:** Simple, zero config
**Cons:** No multi-region replication

---

## Related Decisions

- [Previous Decision](./2026-02-05-previous.md)

---

**Document Version:** 1.0
**Last Updated:** 2026-02-10
```

---

## README Template

Use for: docs/ folder README

```markdown
---
title: "Project Documentation"
description: "Entry point for all project documentation"
category: guide
status: current
created: 2026-02-10
updated: 2026-02-10
version: "1.0"
---

# Project Documentation

> **Version:** 1.0
> **Last Updated:** February 10, 2026
> **Status:** Current

---

## Quick Navigation

### Getting Started
- [Quick Start](./guides/QUICK_START.md)
- [Architecture](./reference/ARCHITECTURE.md)

### Development
- [API Reference](./reference/API_REFERENCE.md)
- [Database](./reference/DATABASE.md)

### Operations
- [Deployment](./guides/DEPLOYMENT.md)
- [Troubleshooting](./guides/TROUBLESHOOTING.md)

---

## Documentation Structure

```
docs/
├── reference/    # Technical reference
├── guides/       # How-to guides
├── plans/        # Implementation plans
└── decisions/    # Architecture decisions
```

---

## Contributing

See [Contributing Guide](./guides/CONTRIBUTING.md)

---

**Document Version:** 1.0
**Last Updated:** 2026-02-10
```

---

**Document Version:** 1.0
**Last Updated:** 2026-02-10
