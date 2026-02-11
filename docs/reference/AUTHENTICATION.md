---
title: "Authentication System"
description: "This document describes the authentication and session management system used in Arkived."
category: reference
status: current
created: 2026-02-10
updated: 2026-02-10
version: "1.0"
---

# Authentication System

This document describes the authentication and session management system used in Arkived.

## Overview

The authentication system uses:
- **Password Hashing**: PBKDF2 with SHA-256 (100,000 iterations)
- **Session Management**: UUID-based tokens with 7-day expiration
- **Storage**: Sessions stored in D1 database with user references

## Password Hashing

### Implementation

Passwords are hashed using PBKDF2 (Password-Based Key Derivation Function 2) with the following parameters:

```typescript
const hashPassword = async (password: string, salt?: Uint8Array) => {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    'raw', 
    enc.encode(password), 
    'PBKDF2', 
    false, 
    ['deriveBits']
  );
  
  const saltBytes = salt ?? crypto.getRandomValues(new Uint8Array(16));
  
  const bits = await crypto.subtle.deriveBits(
    { 
      name: 'PBKDF2', 
      salt: saltBytes, 
      iterations: 100_000,  // 100k iterations
      hash: 'SHA-256' 
    },
    baseKey,
    256  // 256-bit output
  );
  
  return { 
    saltHex: toHex(saltBytes), 
    hashHex: toHex(new Uint8Array(bits)) 
  };
};
```

### Storage Format

Passwords are stored in the database as: `{salt}:{hash}` (both in hexadecimal)

Example: `a1b2c3d4e5f6...:{hash_value}`

### Verification

```typescript
const verifyPassword = async (password: string, stored: string) => {
  const [saltHex, hashHex] = stored.split(':');
  if (!saltHex || !hashHex) return false;
  
  const { hashHex: computed } = await hashPassword(password, fromHex(saltHex));
  return computed === hashHex;
};
```

## Session Management

### Session Creation

When a user logs in or registers, a new session is created:

```typescript
const sessionId = crypto.randomUUID();  // e.g., "550e8400-e29b-41d4-a716-446655440000"
const expiresAt = nowTs() + 7 * 24 * 3600;  // 7 days from now (Unix timestamp)

await db.prepare(
  'INSERT INTO sessions (id, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)'
).bind(sessionId, userId, expiresAt, nowTs()).run();
```

### Session Storage

Sessions are stored in the `sessions` table:

```sql
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,              -- UUID token
  user_id TEXT NOT NULL,            -- Reference to users table
  expires_at INTEGER NOT NULL,      -- Unix timestamp
  created_at INTEGER DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### Session Validation

The `requireAuth` middleware validates sessions on protected routes:

```typescript
const requireAuth = async (c, next) => {
  const token = getAuthToken(c);  // Extract from Authorization header
  if (!token) return c.json({ error: 'Unauthorized' }, 401);

  const session = await db.prepare(
    'SELECT * FROM sessions WHERE id = ?'
  ).bind(token).first();
  
  if (!session) return c.json({ error: 'Unauthorized' }, 401);
  
  // Check expiration
  if (session.expires_at && session.expires_at < nowTs()) {
    return c.json({ error: 'Session expired' }, 401);
  }

  c.set('userId', session.user_id);
  await next();
};
```

### Token Format

Tokens are sent in the `Authorization` header:

```
Authorization: Bearer {session_id}
```

Example:
```
Authorization: Bearer 550e8400-e29b-41d4-a716-446655440000
```

## Registration Flow

### 1. Client Request

```typescript
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",      // Optional
  "email": "user@example.com",
  "password": "securePassword123"
}
```

### 2. Server Processing

```typescript
// 1. Validate input
if (!body.email || !body.password) {
  return c.json({ error: 'Missing fields' }, 400);
}

// 2. Check for existing user
const existing = await db.prepare(
  'SELECT id FROM users WHERE email = ?'
).bind(body.email).first();

if (existing) {
  return c.json({ error: 'Email already registered' }, 409);
}

// 3. Hash password
const { saltHex, hashHex } = await hashPassword(body.password);

// 4. Create user
const userId = crypto.randomUUID();
const creditsResetAt = nowTs() + 30 * 24 * 3600;  // 30 days

await db.prepare(
  'INSERT INTO users (id, email, password_hash, credits, plan, monthly_credits, credits_reset_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
).bind(userId, body.email, `${saltHex}:${hashHex}`, 5, 'free', 5, creditsResetAt).run();

// 5. Create session
const sessionId = crypto.randomUUID();
await db.prepare(
  'INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)'
).bind(sessionId, userId, nowTs() + 7 * 24 * 3600).run();
```

### 3. Server Response

```json
{
  "success": true,
  "token": "550e8400-e29b-41d4-a716-446655440000",
  "user": {
    "id": "user-uuid",
    "email": "user@example.com",
    "credits": 5,
    "plan": "free",
    "has_unlimited": 0
  }
}
```

## Login Flow

### 1. Client Request

```typescript
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

### 2. Server Processing

```typescript
// 1. Validate input
if (!body.email || !body.password) {
  return c.json({ error: 'Missing fields' }, 400);
}

// 2. Find user
const user = await db.prepare(
  'SELECT * FROM users WHERE email = ?'
).bind(body.email).first();

if (!user) {
  return c.json({ error: 'Invalid credentials' }, 401);
}

// 3. Verify password
const valid = await verifyPassword(body.password, user.password_hash);
if (!valid) {
  return c.json({ error: 'Invalid credentials' }, 401);
}

// 4. Create new session
const sessionId = crypto.randomUUID();
await db.prepare(
  'INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)'
).bind(sessionId, user.id, nowTs() + 7 * 24 * 3600).run();
```

### 3. Server Response

```json
{
  "success": true,
  "token": "550e8400-e29b-41d4-a716-446655440000",
  "user": {
    "id": "user-uuid",
    "email": "user@example.com",
    "credits": 5,
    "plan": "free",
    "has_unlimited": 0
  }
}
```

## Logout Flow

### 1. Client Request

```typescript
POST /api/auth/logout
Authorization: Bearer {session_id}
```

### 2. Server Processing

```typescript
const token = getAuthToken(c);
if (token) {
  await db.prepare('DELETE FROM sessions WHERE id = ?').bind(token).run();
}
return c.json({ success: true });
```

## Token Validation

### Get Current User

```typescript
GET /api/auth/me
Authorization: Bearer {session_id}
```

Response:
```json
{
  "user": {
    "id": "user-uuid",
    "email": "user@example.com",
    "credits": 5,
    "has_unlimited": 0,
    "unlimited_until": null,
    "credits_reset_at": 1740000000,
    "plan": "free",
    "monthly_credits": 5
  }
}
```

## Frontend Integration

### AuthContext

The frontend uses React Context for authentication state:

```typescript
// Store token on login
localStorage.setItem('session', token);

// Include token in API requests
const authHeaders = (): Record<string, string> => {
  const token = localStorage.getItem('session');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Validate token on app load
const validateToken = async (token: string): Promise<boolean> => {
  const response = await fetch('/api/auth/me', {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
  
  return response.status === 200;
};
```

### Protected Routes

```typescript
function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
```

## Security Considerations

### Password Security

1. **Strong Hashing**: PBKDF2 with 100,000 iterations makes brute-force attacks computationally expensive
2. **Unique Salts**: Each password gets a unique 16-byte random salt
3. **No Plaintext Storage**: Passwords are never stored in plaintext

### Session Security

1. **UUID Tokens**: Cryptographically random, unpredictable session IDs
2. **Expiration**: Sessions expire after 7 days
3. **Database Storage**: Sessions stored server-side, not in JWT
4. **Cascade Deletion**: Sessions deleted when user is deleted

### API Security

1. **CORS Configuration**: Restricted to specific origins
2. **Authorization Header**: Token sent in header, not URL
3. **HTTPS Only**: Production uses HTTPS (Cloudflare Workers)
4. **Rate Limiting**: Consider implementing rate limiting for auth endpoints

### Best Practices

1. **Token Storage**: Store tokens in `localStorage` (or `httpOnly` cookies for enhanced security)
2. **Token Refresh**: Consider implementing token refresh for long-lived sessions
3. **Password Requirements**: Enforce strong password requirements on frontend
4. **Account Lockout**: Consider implementing account lockout after failed attempts
5. **Email Verification**: Consider adding email verification for new accounts

## Error Handling

### Common Error Responses

| Status | Error | Meaning |
|--------|-------|---------|
| 400 | Missing fields | Required fields not provided |
| 401 | Unauthorized | Invalid or missing token |
| 401 | Invalid credentials | Wrong email/password |
| 401 | Session expired | Token expired (>7 days old) |
| 409 | Email already registered | User already exists |

### Example Error Response

```json
{
  "error": "Invalid credentials"
}
```

## Database Schema

### Users Table

```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  name TEXT,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  credits INTEGER DEFAULT 5,
  plan TEXT DEFAULT 'free',
  monthly_credits INTEGER DEFAULT 5,
  has_unlimited INTEGER DEFAULT 0,
  unlimited_until INTEGER,
  credits_reset_at INTEGER,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
```

### Sessions Table

```sql
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_sessions_user ON sessions(user_id);
```

## Testing

### Test Users

Create test users for development:

```typescript
POST /api/admin/create-test-users
x-admin-key: {JWT_SECRET}

// Creates:
// - test@example.com / test123 (free plan, 5 credits)
// - unlimited@example.com / test123 (unlimited plan)
```

### Manual Testing

```bash
# Register
curl -X POST http://localhost:8787/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'

# Login
curl -X POST http://localhost:8787/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'

# Get current user
curl http://localhost:8787/api/auth/me \
  -H "Authorization: Bearer {token}"

# Logout
curl -X POST http://localhost:8787/api/auth/logout \
  -H "Authorization: Bearer {token}"
```

## Future Enhancements

1. **Two-Factor Authentication (2FA)**: Add TOTP-based 2FA
2. **Password Reset**: Email-based password reset flow
3. **Email Verification**: Verify email addresses on registration
4. **OAuth Integration**: Google/GitHub login
5. **Session Management**: Allow users to view/revoke active sessions
6. **Refresh Tokens**: Implement refresh token rotation
7. **Account Recovery**: Security questions or backup codes
