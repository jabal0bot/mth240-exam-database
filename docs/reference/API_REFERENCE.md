---
title: "API Reference"
description: "Complete REST API documentation with endpoints, request/response examples, and error handling"
category: reference
status: current
created: 2026-02-10
updated: 2026-02-24
version: "1.1"
---

# API Reference

> **Last Updated:** February 24, 2026
> **Last Verified:** February 24, 2026
> **Base URL:** \`https://arkived.org\` (Production) / \`https://arkived.clawdbotinstaller.workers.dev\` (Staging)
> **API Version:** 1.1

---

## Overview

The Arkived API is a REST API built on Cloudflare Workers using the Hono framework. All responses are JSON-formatted. Authentication uses Bearer tokens in the Authorization header OR session cookies.

**Note on Technique Content:** The Technique Mastery System (29 techniques) is implemented entirely client-side with JSON files in \`frontend/src/data/techniques/\`. No API endpoints are needed for technique content loading.

---

## Agent Context

**For AI Agents Working in This Codebase:**

This document describes the backend API for the Arkived exam prep platform. Key architectural notes:

- **Backend Location:** \`worker/src/\` - Modular route architecture (9 route files, not monolithic)
- **Main Router:** \`worker/src/index.ts\` - Route registration and middleware
- **Route Modules:** Located in \`worker/src/routes/\`
  - authUserRoutes.ts - Authentication, user management, credits
  - courseAnalysisRoutes.ts - Course analysis, topics, techniques
  - midtermRoutes.ts - Midterm generation and sessions
  - stripeRoutes.ts - Payment processing
  - adminManagement.ts - Admin user/content management
  - adminSeedAnalyticsRoutes.ts - Analytics and seeding
  - publicCatalogRoutes.ts - Public course/topic data
  - publicMiscRoutes.ts - Health, stats, misc endpoints
  - dashboard.ts - Dashboard data
- **Database:** Cloudflare D1 SQLite - Schema in \`db/schema.sql\` and runtime checks in \`db/runtimeSchema.ts\`
- **Auth Pattern:** Bearer tokens via \`Authorization\` header OR session cookies
- **Credit System:** Most endpoints check credits via middleware. Check \`CREDIT_COSTS\` in \`worker/src/index.ts\` for current costs.
- **CORS:** Configured for trusted origins only (arkived.org, localhost:5173)

**When Adding Endpoints:**
1. Add to appropriate route file in \`worker/src/routes/\`
2. Add credit cost to \`CREDIT_COSTS\` in \`worker/src/index.ts\`
3. Update this documentation
4. Add Zod validation schemas

---

## Authentication

**Rate Limiting:** Login attempts are limited to 5 per 60 seconds per IP+email combination.

### Register

Create a new user account with 10 free credits using two-phase registration with email verification.

**Step 1 - Request Verification Code:**
**Endpoint:** \`POST /api/auth/register/request-code\`

**Request Body:**
\`\`\`json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepass123"
}
\`\`\`

**Response:** \`200 OK\`
\`\`\`json
{
  "success": true,
  "message": "Verification code sent to your email"
}
\`\`\`

**Step 2 - Complete Registration:**
**Endpoint:** \`POST /api/auth/register\`

**Request Body:**
\`\`\`json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepass123",
  "code": "123456"
}
\`\`\`

**Response:** \`200 OK\`
\`\`\`json
{
  "token": "sess_abc123xyz",
  "user": {
    "id": "usr_123",
    "email": "john@example.com",
    "name": "John Doe",
    "credits": 10,
    "plan": "free"
  }
}
\`\`\`

**Errors:**
- \`400\` - Email already exists
- \`400\` - Invalid email format
- \`400\` - Password too short (min 8 characters)
- \`400\` - Invalid or expired verification code

---

### Request Verification Code
Request email verification code for signup.

**Endpoint:** \`POST /api/auth/register/request-code\`

**Request Body:**
\`\`\`json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepass123"
}
\`\`\`

**Response:** \`200 OK\`
\`\`\`json
{
  "success": true,
  "message": "Verification code sent to your email"
}
\`\`\`

---

### Verify Reset Token
Validate password reset token validity.

**Endpoint:** \`POST /api/auth/reset-password/verify\`

**Request Body:**
\`\`\`json
{
  "token": "reset_token_xyz"
}
\`\`\`

**Response:** \`200 OK\`
\`\`\`json
{
  "valid": true
}
\`\`\`

---

### Login

Authenticate existing user and create session.

**Endpoint:** \`POST /api/auth/login\`

**Request Body:**
\`\`\`json
{
  "email": "john@example.com",
  "password": "securepass123"
}
\`\`\`

**Response:** \`200 OK\`
\`\`\`json
{
  "token": "sess_abc123xyz",
  "user": {
    "id": "usr_123",
    "email": "john@example.com",
    "name": "John Doe",
    "credits": 10,
    "plan": "free"
  }
}
\`\`\`

**Errors:**
- \`401\` - Invalid credentials
- \`400\` - Missing email or password
- \`429\` - Too many requests (rate limited)

---

### Get Current User

Get authenticated user information.

**Endpoint:** \`GET /api/auth/me\`

**Headers:**
\`\`\`
Authorization: Bearer sess_abc123xyz
\`\`\`

**Response:** \`200 OK\`
\`\`\`json
{
  "user": {
    "id": "usr_123",
    "email": "john@example.com",
    "name": "John Doe",
    "credits": 3,
    "plan": "free",
    "monthly_credits": 5,
    "credits_reset_at": 1710374400,
    "has_unlimited": 0
  }
}
\`\`\`

**Errors:**
- \`401\` - Invalid or expired token

---

### Logout

Invalidate current session.

**Endpoint:** \`POST /api/auth/logout\`

**Headers:**
\`\`\`
Authorization: Bearer sess_abc123xyz
\`\`\`

**Response:** \`200 OK\`
\`\`\`json
{
  "success": true,
  "message": "Logged out successfully"
}
\`\`\`

---

## Public Endpoints

### Health Check

Check API status.

**Endpoint:** \`GET /api/health\`

**Response:** \`200 OK\`
\`\`\`json
{
  "name": "Arkived API",
  "version": "1.0.0",
  "environment": "production",
  "status": "healthy"
}
\`\`\`

---

### Get Course Statistics

Get public statistics for a course (now dynamic, fetched from database).

**Endpoint:** \`GET /api/stats\`

**Query Parameters:**
- \`course_id\` (optional) - Course ID (default: 'calc2')

**Response:** \`200 OK\`
\`\`\`json
{
  "total_questions": 33,
  "exam_count": 5,
  "year_range": {
    "min": 2015,
    "max": 2025
  },
  "topic_count": 8,
  "difficulty_distribution": {
    "easy": 9,
    "medium": 16,
    "hard": 11
  },
  "top_topic": {
    "name": "Integration by Parts",
    "count": 8
  }
}
\`\`\`

**Note:** This endpoint now returns real database-derived statistics, not hardcoded values.

---

### Get Public Topics

Get list of topics with question counts.

**Endpoint:** \`GET /api/topics\`

**Response:** \`200 OK\`
\`\`\`json
{
  "topics": [
    {
      "id": "integration_by_parts",
      "course_id": "calc2",
      "name": "Integration by Parts",
      "slug": "integration-by-parts",
      "category": "integration",
      "difficulty": 3,
      "frequency_score": 0.75,
      "avg_points": 12.5,
      "total_appearances": 8,
      "question_count": 8
    }
  ]
}
\`\`\`

---

### Get Public Topic Detail

Get detailed information about a specific topic.

**Endpoint:** \`GET /api/topics/:topicId/public\`

**Response:** \`200 OK\`
\`\`\`json
{
  "topic": {
    "id": "integration_by_parts",
    "name": "Integration by Parts",
    "category": "integration",
    "difficulty": 3,
    "appearances": 8,
    "totalExams": 5,
    "avgDifficulty": 3,
    "avgPoints": 12
  },
  "questions": [
    {
      "id": "q_2023_m1_4",
      "question_text": "Evaluate $\\\\int x e^x \\\\, dx$",
      "difficulty": 3,
      "year": 2023,
      "semester": "Fall",
      "exam_type": "midterm"
    }
  ],
  "analysis": {
    "frequency": 8,
    "avgDifficulty": 3,
    "avgPoints": 12,
    "studyTips": [
      "Focus on Integration by Parts patterns that appear across multiple exams.",
      "Practice 8 available questions to master this topic."
    ]
  }
}
\`\`\`

---

### Get Public Questions

Get sample questions for landing page.

**Endpoint:** \`GET /api/questions/public\`

**Query Parameters:**
- \`limit\` (optional) - Number of questions (default: 20)
- \`course_id\` (optional) - Course ID (default: 'calc2')

**Response:** \`200 OK\`
\`\`\`json
{
  "questions": [
    {
      "id": "q_2023_m1_4",
      "question_text": "Evaluate $\\\\int x e^x \\\\, dx$",
      "difficulty": 3,
      "topic_id": "integration_by_parts",
      "topic_name": "Integration by Parts",
      "source_exam_year": 2023,
      "source_exam_type": "midterm",
      "source_points": 12
    }
  ]
}
\`\`\`

---
### List Pattern Workbench Patterns

Get all available pattern workbench patterns for a course.

**Endpoint:** \`GET /api/pattern-workbench/patterns\`

**Query Parameters:**
- \`courseId\` (optional) - Course ID (default: 'calc2')

**Response:** \`200 OK\`
\`\`\`json
{
  "patterns": [
    {
      "id": "polynomial-times-exponential",
      "name": "Polynomial × Exponential",
      "description": "Integration by parts with polynomial and exponential functions",
      "canonicalFormLatex": "\\\\int x^n e^{ax} dx",
      "identificationSignal": "Look for x^n multiplied by e^(ax)",
      "frequency": "high",
      "relatedTechniques": ["integration_by_parts", "tabular_integration"]
    }
  ]
}
\`\`\`

---

### Get Pattern Workbench Pattern

Get detailed information about a specific pattern.

**Endpoint:** \`GET /api/pattern-workbench/patterns/:patternId\`

**Parameters:**
- \`patternId\` - Pattern identifier (e.g., 'polynomial-times-exponential')

**Query Parameters:**
- \`courseId\` (optional) - Course ID (default: 'calc2')

**Response:** \`200 OK\`
\`\`\`json
{
  "id": "polynomial-times-exponential",
  "name": "Polynomial × Exponential",
  "description": "Integration by parts with polynomial and exponential functions",
  "canonicalFormLatex": "\\\\int x^n e^{ax} dx",
  "identificationSignal": "Look for x^n multiplied by e^(ax)",
  "frequency": "high",
  "strategy": {
    "steps": [
      "Identify the polynomial degree n",
      "Choose u = x^n, dv = e^(ax)dx",
      "Apply integration by parts n times",
      "Or use tabular method for efficiency"
    ],
    "tips": ["Tabular method recommended for n ≥ 2"]
  },
  "examReferences": [
    {"year": 2024, "type": "Midterm 1", "questionNumber": "3"}
  ],
  "relatedTechniques": ["integration_by_parts", "tabular_integration"]
}
\`\`\`

**Errors:**
- \`404\` - Pattern not found

---


### Get Featured Question

Get a random featured question for homepage.

**Endpoint:** \`GET /api/featured-question\`

**Response:** \`200 OK\`
\`\`\`json
{
  "question": {
    "id": "q_2023_m1_4",
    "question_text": "Evaluate $\\\\int x e^x \\\\, dx$",
    "solution_steps": "[{\\"step\\":1,\\"description\\":\\"Apply integration by parts\\",\\"latex\\":\\"...\\"}]",
    "answer": "$xe^x - e^x + C$",
    "difficulty": 3,
    "topic_name": "Integration by Parts",
    "techniques": "[\\"integration_by_parts\\"]",
    "estimated_time": 8,
    "source_exam_year": 2023,
    "source_exam_type": "midterm",
    "source_points": 12
  }
}
\`\`\`

---

### Get Technique Question Count

Get count of questions for a specific technique.

**Endpoint:** \`GET /api/courses/:id/techniques/:techniqueId/count\`

**Headers:**
\`\`\`
Authorization: Bearer sess_abc123xyz
\`\`\`

**Response:** \`200 OK\`
\`\`\`json
{
  "count": 8,
  "technique_id": "integration_by_parts"
}
\`\`\`

---

### Submit Contact Form

Submit a contact form message.

**Endpoint:** \`POST /api/contact\`

**Request Body:**
\`\`\`json
{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "subject": "Question about credits",
  "message": "How do monthly credits work?",
  "pageUrl": "https://arkived.org/",
  "userAgent": "Mozilla/5.0..."
}
\`\`\`

**Response:** \`200 OK\`
\`\`\`json
{
  "success": true,
  "message": "Message sent successfully"
}
\`\`\`

---

## Course Endpoints

### Get Courses

Get list of available courses.

**Endpoint:** \`GET /api/courses\`

**Headers:**
\`\`\`
Authorization: Bearer sess_abc123xyz
\`\`\`

**Response:** \`200 OK\`
\`\`\`json
{
  "courses": [
    {
      "id": "calc2",
      "name": "Calculus 2",
      "description": "Integration techniques, series, parametric equations",
      "exam_count": 5,
      "question_count": 33,
      "is_active": 1
    }
  ]
}
\`\`\`

---

### Get Course Analysis (2 Credits)

Get comprehensive topic analysis for a course (now uses real DB-derived data).

**Endpoint:** \`GET /api/courses/:id/analysis-detailed\`

**Headers:**
\`\`\`
Authorization: Bearer sess_abc123xyz
\`\`\`

**Cost:** 2 credits

**Scope:** Midterm topics only (Ch 3: 3.1-3.4, 3.7 + Ch 4: 4.1, 4.2, 4.5). Series topics (Ch 5-7) excluded but expandable later.

**Response:** \`200 OK\`
\`\`\`json
{
  "chapters": [
    {
      "chapter": "3",
      "name": "Integration",
      "totalQuestions": 25,
      "examFrequency": 1.0,
      "sections": [
        {
          "section": "3.1",
          "name": "Integration by Parts",
          "questionCount": 8,
          "avgDifficulty": 3.5,
          "avgTime": 8,
          "frequency": 0.8,
          "techniques": [
            {
              "name": "Integration by Parts (Basic)",
              "count": 5,
              "timeEstimate": "6-10 minutes",
              "commonTraps": [
                "LIATE rule violations",
                "Forgetting boundary terms"
              ],
              "studyStrategies": [
                "Always apply LIATE first",
                "Check if u-sub simplifies first"
              ],
              "sampleQuestions": [
                {
                  "id": "q_2023_m1_4",
                  "text": "Evaluate $\\\\int x e^x \\\\, dx$",
                  "year": 2023,
                  "points": 12
                }
              ]
            }
          ]
        }
      ]
    }
  ],
  "studyStrategy": {
    "highFrequency": ["Integration by Parts", "Trig Substitution"],
    "highValue": ["Improper Integrals", "Series Convergence"],
    "recommendation": "Focus on high-frequency sections first"
  }
}
\`\`\`

**Errors:**
- \`401\` - Unauthorized
- \`402\` - Insufficient credits (returns \`credits_needed\` and \`current_credits\`)

**Note:** Analysis now uses real database queries for topic distribution, difficulty stats, and high-value topics.

---

### Get Course Topics

Get all topics for a course with statistics.

**Endpoint:** \`GET /api/topics\`

**Headers:**
\`\`\`
Authorization: Bearer sess_abc123xyz
\`\`\`

**Response:** \`200 OK\`
\`\`\`json
{
  "topics": [
    {
      "id": "integration_by_parts",
      "name": "Integration by Parts",
      "category": "integration",
      "difficulty": 3,
      "question_count": 8,
      "frequency_score": 0.75,
      "avg_points": 12.5
    }
  ]
}
\`\`\`

---

### Get Public Topics
Public topics list for a course (no auth/credits required).

**Endpoint:** \`GET /api/courses/:id/topics/public\`

**Response:** \`200 OK\`
\`\`\`json
{
  "topics": [
    {
      "id": "integration-by-parts",
      "name": "Integration by Parts",
      "slug": "integration-by-parts",
      "questionCount": 42
    }
  ]
}
\`\`\`

---

### Get Practice Questions
Get practice questions for a technique with solutions.

**Endpoint:** \`GET /api/courses/:id/techniques/:techniqueId/practice\`

**Query:** \`?limit=4\`

**Auth:** Required

**Credit Cost:** 1 credit

**Response:** \`200 OK\`
\`\`\`json
{
  "questions": [
    {
      "id": "q123",
      "question_text": "\\\\int x^2 e^x dx",
      "solution_steps": [...],
      "answer": "..."
    }
  ]
}
\`\`\`

---

### Get Practice Preview
Get question stems only (no solutions) for locked overlays.

**Endpoint:** \`GET /api/courses/:id/techniques/:techniqueId/practice-preview\`

**Query:** \`?limit=4\`

**Auth:** Required

**Credit Cost:** 0 (preview only)

---

### Get Topic Detail

Get detailed analysis for a specific topic.

**Endpoint:** \`GET /api/courses/:courseId/topics/:topicId\`

**Headers:**
\`\`\`
Authorization: Bearer sess_abc123xyz
\`\`\`

**Response:** \`200 OK\`
\`\`\`json
{
  "topic": {
    "id": "integration_by_parts",
    "name": "Integration by Parts",
    "category": "integration",
    "difficulty": 3,
    "total_appearances": 8
  },
  "patterns": [
    {
      "id": "pattern_int_by_parts_poly",
      "name": "Polynomial times exponential",
      "appearance_count": 6,
      "appearance_rate": 0.67,
      "first_seen_year": 2015,
      "last_seen_year": 2025
    }
  ],
  "techniques": [
    {
      "name": "Integration by Parts (Basic)",
      "count": 5,
      "examples": [...]
    }
  ],
  "questions": [
    {
      "id": "q_2023_m1_4",
      "question_text": "Evaluate $\\\\int x e^x \\\\, dx$",
      "difficulty": 3,
      "year": 2023
    }
  ]
}
\`\`\`

---

### Get CODEX Study Briefing (NEW)

Get comprehensive 14-element study briefing for a specific topic.

**Endpoint:** \`GET /api/courses/:courseId/topics/:topicId\`

**Headers:**
\`\`\`
Authorization: Bearer sess_abc123xyz
\`\`\`

**Response:** \`200 OK\`
\`\`\`json
{
  "topic": {
    "id": "integration_by_parts",
    "name": "Integration by Parts",
    "section": "3.1",
    "course_id": "calc2",
    "category": "integration",
    "description": "Technique for integrating products of functions"
  },
  "stats": {
    "appearance_count": 8,
    "appearance_rate": 0.24,
    "last_seen_year": 2025,
    "recency_score": 1.0,
    "avg_difficulty": 3.5,
    "difficulty_distribution": {
      "1": 0,
      "2": 1,
      "3": 4,
      "4": 2,
      "5": 1
    },
    "avg_points": 12.5,
    "avg_time_minutes": 8
  },
  "patterns": [
    {
      "pattern_id": "int_poly_exp",
      "name": "Polynomial times exponential",
      "canonical_form": "\\\\int v1^{c1} e^{v1} dv1",
      "appearance_count": 6,
      "appearance_rate": 0.67,
      "example_question_ids": ["q_2023_m1_4", "q_2021_m1_3"]
    }
  ],
  "question_types": [
    "Polynomial times exponential",
    "Trigonometric times exponential",
    "Logarithmic integrals"
  ],
  "techniques": [
    {
      "id": "integration_by_parts",
      "count": 5
    },
    {
      "id": "u_substitution",
      "count": 3
    }
  ],
  "pitfalls": [
    "LIATE rule violations",
    "Forgetting boundary terms",
    "Cyclical integration loops"
  ],
  "examples": [
    {
      "id": "q_2023_m1_4",
      "question_text": "Evaluate $\\\\int x e^x \\\\, dx$",
      "difficulty": 3,
      "points": 12,
      "exam": {
        "year": 2023,
        "semester": "Fall",
        "type": "midterm"
      }
    }
  ],
  "cross_topic_links": [
    {
      "topic_id": "trig_substitution",
      "coappear_rate": 0.45
    }
  ],
  "study_strategy": [
    "Always apply LIATE first",
    "Check if u-sub simplifies first",
    "Tabular method for repeated integration"
  ],
  "practice_recommendation": {
    "target_questions": 5,
    "focus": ["Basic integration by parts", "Cyclic patterns"],
    "estimated_time_total": 40
  },
  "confidence_checklist": [
    "Can identify when to use integration by parts",
    "Can apply LIATE rule correctly",
    "Can handle cyclic integration patterns"
  ]
}
\`\`\`

**14 Elements:**
1. Topic overview (description)
2. Exam frequency (appearance_count, appearance_rate)
3. Recency weighting (last_seen_year, recency_score)
4. Question pattern clusters (patterns array)
5. Typical question types (question_types array)
6. Difficulty distribution (difficulty_distribution histogram)
7. Time expectations (avg_time_minutes)
8. Common tricks/pitfalls (pitfalls array)
9. Technique breakdown (techniques array)
10. Representative examples (examples array)
11. Study strategy (study_strategy array)
12. Practice recommendations (practice_recommendation object)
13. Confidence checklist (confidence_checklist array)
14. Cross-topic links (cross_topic_links array)

---

### Get IBP Premium Briefing (NEW - Premium Feature)

Get comprehensive IBP (Integrated Briefing Package) Premium content with 3-Type classification system.

**Endpoint:** \`GET /api/courses/:courseId/topics/:topicId/ibp-types\`

**Headers:**
\`\`\`
Authorization: Bearer sess_abc123xyz
\`\`\`

**Response:** \`200 OK\`
\`\`\`json
{
  "topic": {
    "id": "integration_by_parts",
    "name": "Integration by Parts",
    "section": "3.1"
  },
  "types": {
    "type1": {
      "title": "Core Mechanics",
      "description": "Fundamental integration by parts formula and LIATE rule",
      "content": "...",
      "examples": [...]
    },
    "type2": {
      "title": "Pattern Recognition",
      "description": "Common patterns: polynomial×exponential, trig×polynomial",
      "content": "...",
      "patterns": [...]
    },
    "type3": {
      "title": "Advanced Applications",
      "description": "Cyclic integration, tabular method, reduction formulas",
      "content": "...",
      "techniques": [...]
    }
  },
  "finder": {
    "quick_reference": "...",
    "formula_sheet": "...",
    "common_mistakes": [...]
  }
}
\`\`\`

**Note:** IBP Premium features an Engineering Binder aesthetic with tab navigation (Overview, Type 1, Type 2, Type 3, Finder) and curated content from \`worker/src/data/ibp-content.json\`.

---

### Get Course Exams

Get list of exams for a course.

**Endpoint:** \`GET /api/courses/:id/exams\`

**Headers:**
\`\`\`
Authorization: Bearer sess_abc123xyz
\`\`\`

**Response:** \`200 OK\`
\`\`\`json
{
  "exams": [
    {
      "id": "exam_2023_midterm_1",
      "year": 2023,
      "semester": "Fall",
      "exam_type": "midterm",
      "total_points": 100,
      "difficulty_label": "medium",
      "question_count": 8
    }
  ]
}
\`\`\`

---

## Practice Endpoints

### Get Practice Questions (1 Credit Each)

Get practice questions based on selected topics (index card UI).

**Endpoint:** \`POST /api/questions/practice\`

**Headers:**
\`\`\`
Authorization: Bearer sess_abc123xyz
\`\`\`

**Request Body:**
\`\`\`json
{
  "topic_ids": ["integration_by_parts", "trig_substitution"],
  "difficulty": 3,
  "count": 3
}
\`\`\`

**Cost:** 1 credit per question

**Response:** \`200 OK\`
\`\`\`json
{
  "questions": [
    {
      "id": "q_2023_m1_4",
      "question_text": "Evaluate $\\\\int x e^x \\\\, dx$",
      "solution_steps": "[...]",
      "answer": "$xe^x - e^x + C$",
      "difficulty": 3,
      "topic_id": "integration_by_parts",
      "topic_name": "Integration by Parts",
      "techniques": "[\\"integration_by_parts\\"]",
      "estimated_time": 8,
      "source_exam_year": 2023,
      "source_exam_type": "midterm",
      "source_points": 12
    }
  ],
  "credits_remaining": 2
}
\`\`\`

**Errors:**
- \`401\` - Unauthorized
- \`402\` - Insufficient credits

**Note:** Frontend displays questions in index card UI with Engineering Library aesthetic. Credit is deducted per question selected.

---

### Get Question Bundle (NEW)

Get a bundle of practice questions for a specific topic.

**Endpoint:** \`POST /api/questions/bundle\`

**Headers:**
\`\`\`
Authorization: Bearer sess_abc123xyz
\`\`\`

**Request Body:**
\`\`\`json
{
  "topic_id": "integration_by_parts",
  "count": 3
}
\`\`\`

**Cost:** 1 credit total (for 3 questions)

**Response:** \`200 OK\`
\`\`\`json
{
  "questions": [...],
  "credits_remaining": 0
}
\`\`\`

---

### Get Single Question

Get details for a specific question.

**Endpoint:** \`GET /api/questions/:id\`

**Headers:**
\`\`\`
Authorization: Bearer sess_abc123xyz
\`\`\`

**Response:** \`200 OK\`
\`\`\`json
{
  "question": {
    "id": "q_2023_m1_4",
    "question_text": "Evaluate $\\\\int x e^x \\\\, dx$",
    "solution_steps": "[{\\"step\\":1,\\"description\\":\\"Apply integration by parts\\",\\"latex\\":\\"...\\"}]",
    "answer": "$xe^x - e^x + C$",
    "difficulty": 3,
    "topic_id": "integration_by_parts",
    "topic_name": "Integration by Parts",
    "techniques": "[\\"integration_by_parts\\"]",
    "estimated_time": 8,
    "source_exam_year": 2023,
    "source_exam_type": "midterm",
    "source_points": 12,
    "canonical_form": "int_x_exp",
    "similar_to_exams": "[\\"exam_2022_midterm_1\\"]"
  }
}
\`\`\`

---

### Browse Questions

Browse all questions with filters.

**Endpoint:** \`GET /api/questions\`

**Headers:**
\`\`\`
Authorization: Bearer sess_abc123xyz
\`\`\`

**Query Parameters:**
- \`course_id\` (optional) - Filter by course
- \`topic_id\` (optional) - Filter by topic
- \`difficulty\` (optional) - Filter by difficulty (1-5)
- \`exam_type\` (optional) - Filter by exam type ('midterm', 'final')
- \`year\` (optional) - Filter by year
- \`limit\` (optional) - Number of results (default: 20)

**Response:** \`200 OK\`
\`\`\`json
{
  "questions": [
    {
      "id": "q_2023_m1_4",
      "question_text": "Evaluate $\\\\int x e^x \\\\, dx$",
      "difficulty": 3,
      "topic_name": "Integration by Parts",
      "source_exam_year": 2023,
      "source_exam_type": "midterm",
      "source_points": 12
    }
  ],
  "total": 36
}
\`\`\`

---

## Midterm Generation

### Get Midterm Presets

Get available midterm preset configurations (6 presets).

**Endpoint:** \`GET /api/midterm/presets\`

**Headers:**
\`\`\`
Authorization: Bearer sess_abc123xyz
\`\`\`

**Response:** \`200 OK\`
\`\`\`json
{
  "presets": [
    {
      "id": "balanced",
      "name": "Balanced Midterm",
      "description": "Well-rounded exam covering all topics evenly",
      "credits": 2,
      "questionCount": 6,
      "difficultyDistribution": {
        "easy": 0.33,
        "medium": 0.34,
        "hard": 0.33
      }
    },
    {
      "id": "cram",
      "name": "Cram Session",
      "description": "Quick practice with high-frequency questions",
      "credits": 2,
      "questionCount": 5,
      "difficultyDistribution": {
        "easy": 0.4,
        "medium": 0.4,
        "hard": 0.2
      }
    },
    {
      "id": "weakness",
      "name": "Weakness Targeting",
      "description": "Focus on difficult topics you struggle with",
      "credits": 3,
      "questionCount": 7,
      "difficultyDistribution": {
        "easy": 0.2,
        "medium": 0.3,
        "hard": 0.5
      }
    },
    {
      "id": "technique",
      "name": "Technique Mastery",
      "description": "Deep dive into specific techniques",
      "credits": 3,
      "questionCount": 8,
      "difficultyDistribution": {
        "easy": 0.25,
        "medium": 0.5,
        "hard": 0.25
      }
    },
    {
      "id": "exam",
      "name": "Exam Simulation",
      "description": "Realistic full-length exam experience",
      "credits": 4,
      "questionCount": 10,
      "difficultyDistribution": {
        "easy": 0.3,
        "medium": 0.4,
        "hard": 0.3
      }
    },
    {
      "id": "comprehensive",
      "name": "Comprehensive Review",
      "description": "Exhaustive coverage of all material",
      "credits": 4,
      "questionCount": 12,
      "difficultyDistribution": {
        "easy": 0.25,
        "medium": 0.5,
        "hard": 0.25
      }
    }
  ]
}
\`\`\`

**Note:** Credit costs range from 2-4 credits depending on preset complexity and question count.

---

### Generate Practice Midterm (2-4 Credits)

Generate a customized practice midterm.

**Endpoint:** \`POST /api/midterm/generate\`

**Headers:**
\`\`\`
Authorization: Bearer sess_abc123xyz
\`\`\`

**Request Body:**
\`\`\`json
{
  "preset": "sample",
  "courseId": "calc2",
  "weights": {
    "recency": 0.3,
    "repetition": 0.2,
    "coverage": 0.3,
    "difficulty": 0.2
  },
  "sectionFilter": ["3.1", "3.2", "3.3"],
  "techniqueFilter": ["integration_by_parts", "trig_substitution"],
  "sections": ["3.1", "3.2", "4.2"]
}
\`\`\`

**Note:** The \`sections\` parameter allows filtering questions by specific textbook sections (e.g., ["4.1", "4.2", "4.5"] for differential equations only).

**Cost:** 2-4 credits (depends on preset)

**Response:** \`200 OK\`
\`\`\`json
{
  "midterm": {
    "id": "midterm_abc123",
    "preset": "sample",
    "questionCount": 8,
    "totalPoints": 80,
    "estimatedTime": 60,
    "questions": [
      {
        "id": "q_2023_m1_4",
        "question_text": "Evaluate $\\\\int x e^x \\\\, dx$",
        "difficulty": 3,
        "points": 12,
        "topic_name": "Integration by Parts"
      }
    ],
    "difficultyBreakdown": {
      "easy": 2,
      "medium": 4,
      "hard": 2
    },
    "topicCoverage": [
      {
        "topic": "Integration by Parts",
        "count": 3
      },
      {
        "topic": "Trig Substitution",
        "count": 2
      }
    ]
  },
  "credits_remaining": 1
}
\`\`\`

**Errors:**
- \`401\` - Unauthorized
- \`402\` - Insufficient credits
- \`400\` - Invalid preset or configuration

---

### List Saved Midterms
Get user's saved midterm sessions.

**Endpoint:** \`GET /api/midterm/saved\`

**Query:** \`?course_id=calc2&status=in_progress&limit=20\`

**Auth:** Required

**Response:** \`200 OK\`
\`\`\`json
{
  "sessions": [
    {
      "id": "mid_123",
      "name": "Quick Review",
      "questionCount": 5,
      "completed": false,
      "currentIndex": 2,
      "createdAt": "2026-02-24T10:00:00Z"
    }
  ]
}
\`\`\`

---

### Get Midterm Session
Get specific midterm session details.

**Endpoint:** \`GET /api/midterm/:id\`

**Auth:** Required

**Response:** \`200 OK\`
\`\`\`json
{
  "session": { ... },
  "questions": [ ... ]
}
\`\`\`

---

### Update Midterm Progress
Update midterm progress (auto-save).

**Endpoint:** \`POST /api/midterm/:id/progress\`

**Request Body:**
\`\`\`json
{
  "current_question_index": 3,
  "time_spent_seconds": 1200,
  "status": "in_progress"
}
\`\`\`

**Response:** \`200 OK\`
\`\`\`json
{
  "success": true,
  "updated": true
}
\`\`\`

---

### Delete Midterm
Delete a saved midterm session.

**Endpoint:** \`POST /api/midterm/:id/delete\`

**Auth:** Required

**Response:** \`200 OK\`
\`\`\`json
{
  "success": true
}
\`\`\`

---

## Credit Management

### Get Credit Balance

Get current credit balance and plan information.

**Endpoint:** \`GET /api/credits/balance\`

**Headers:**
\`\`\`
Authorization: Bearer sess_abc123xyz
\`\`\`

**Response:** \`200 OK\`
\`\`\`json
{
  "credits": 3,
  "plan": "free",
  "monthly_credits": 5,
  "credits_reset_at": 1710374400,
  "has_unlimited": 0,
  "unlimited_until": null
}
\`\`\`

---

### Purchase Credits (Placeholder)

Initiate Stripe checkout for credit purchase.

**Endpoint:** \`POST /api/credits/purchase\`

**Headers:**
\`\`\`
Authorization: Bearer sess_abc123xyz
\`\`\`

**Request Body:**
\`\`\`json
{
  "plan": "starter"
}
\`\`\`

**Response:** \`200 OK\`
\`\`\`json
{
  "checkout_url": "https://checkout.stripe.com/...",
  "session_id": "cs_test_..."
}
\`\`\`

**Note:** This endpoint is a placeholder. Full Stripe integration is not yet implemented.

---

## Usage Tracking

### Get Usage Limits
Get feature usage limits for free plan users.

**Endpoint:** \`GET /api/usage/limits\`

**Auth:** Required

**Response:** \`200 OK\`
\`\`\`json
{
  "plan": "free",
  "window_days": 30,
  "limits": {
    "technique": 3,
    "pattern": 3
  },
  "usage": {
    "technique": 1,
    "pattern": 0
  },
  "remaining": {
    "technique": 2,
    "pattern": 3
  }
}
\`\`\`

---

### Track Feature Usage
Track feature usage for free tier limits.

**Endpoint:** \`POST /api/usage/track\`

**Request Body:**
\`\`\`json
{
  "feature_type": "technique",
  "feature_id": "cyclic_integration"
}
\`\`\`

**Response:** \`200 OK\`
\`\`\`json
{
  "tracked": true,
  "feature_type": "technique",
  "feature_id": "cyclic_integration",
  "plan": "free",
  "usage_in_window": 2,
  "limit": 3,
  "remaining": 1
}
\`\`\`

---

## Account Management

### Request Password Change

Generate a 6-digit verification code for password change.

**Endpoint:** \`POST /api/user/request-password-change\`

**Headers:**
\`\`\`
Authorization: Bearer sess_abc123xyz
\`\`\`

**Response:** \`200 OK\`
\`\`\`json
{
  "code_sent": true,
  "message": "Verification code sent to your email"
}
\`\`\`

**Errors:**
- \`401\` - Unauthorized
- \`429\` - Too many requests (rate limited)

---

### Change Password

Verify 6-digit code and update password.

**Endpoint:** \`POST /api/user/change-password\`

**Headers:**
\`\`\`
Authorization: Bearer sess_abc123xyz
\`\`\`

**Request Body:**
\`\`\`json
{
  "code": "123456",
  "newPassword": "newSecurePass123"
}
\`\`\`

**Response:** \`200 OK\`
\`\`\`json
{
  "success": true,
  "message": "Password changed successfully"
}
\`\`\`

**Errors:**
- \`400\` - Invalid or expired verification code
- \`400\` - New password too short (min 8 characters)
- \`401\` - Unauthorized

---

### Delete Account

Securely delete user account with verification.

**Endpoint:** \`POST /api/user/delete-account\`

**Headers:**
\`\`\`
Authorization: Bearer sess_abc123xyz
\`\`\`

**Request Body:**
\`\`\`json
{
  "password": "currentpass123",
  "confirmation": "DELETE"
}
\`\`\`

**Response:** \`200 OK\`
\`\`\`json
{
  "success": true,
  "message": "Account deleted successfully"
}
\`\`\`

**Errors:**
- \`400\` - Password incorrect
- \`400\` - Confirmation text missing or incorrect
- \`401\` - Unauthorized

**Note:** This permanently deletes the user account, all sessions, and credit transaction history.

---

### Record Technique Mastery

Mark a technique as mastered by the user.

**Endpoint:** \`POST /api/user/technique-mastered\`

**Headers:**
\`\`\`
Authorization: Bearer sess_abc123xyz
Content-Type: application/json
\`\`\`

**Request Body:**
\`\`\`json
{
  "techniqueId": "integration_by_parts"
}
\`\`\`

**Response:** \`200 OK\`
\`\`\`json
{
  "success": true,
  "message": "Technique marked as mastered"
}
\`\`\`

**Errors:**
- \`400\` - Invalid technique ID
- \`401\` - Unauthorized

---

### Get Technique Mastery

Retrieve all mastered techniques for the current user.

**Endpoint:** \`GET /api/user/technique-mastery\`

**Headers:**
\`\`\`
Authorization: Bearer sess_abc123xyz
\`\`\`

**Response:** \`200 OK\`
\`\`\`json
{
  "masteredTechniques": ["integration_by_parts", "trig_identity", "partial_fractions"],
  "count": 3,
  "totalAvailable": 29
}
\`\`\`

**Errors:**
- \`401\` - Unauthorized

---

### Get Referral Code
Get user's referral code and stats.

**Endpoint:** \`GET /api/user/referral-code\`

**Auth:** Required

**Response:** \`200 OK\`
\`\`\`json
{
  "referral_code": "ABC123",
  "referral_link": "https://arkived.org/signup?ref=ABC123",
  "referrals_count": 5,
  "total_credits_earned": 50
}
\`\`\`

---

## Stripe Integration (Placeholders)

### Create Checkout Session

Initiate Stripe checkout for credit or subscription purchase.

**Endpoint:** \`POST /api/stripe/create-checkout\`

**Headers:**
\`\`\`
Authorization: Bearer sess_abc123xyz
\`\`\`

**Request Body:**
\`\`\`json
{
  "plan": "starter",
  "success_url": "https://arkived.org/success",
  "cancel_url": "https://arkived.org/cancel"
}
\`\`\`

**Response:** \`200 OK\`
\`\`\`json
{
  "checkout_url": "https://checkout.stripe.com/...",
  "session_id": "cs_test_..."
}
\`\`\`

**Errors:**
- \`400\` - Invalid plan specified
- \`401\` - Unauthorized

**Note:** This is a placeholder endpoint. Full Stripe integration pending.

---

### Stripe Webhook

Handle Stripe payment webhooks.

**Endpoint:** \`POST /api/stripe/webhook\`

**Headers:**
\`\`\`
Stripe-Signature: <stripe_signature>
\`\`\`

**Request Body:** (Stripe event payload)
\`\`\`json
{
  "id": "evt_...",
  "type": "checkout.session.completed",
  "data": {
    "object": {
      "id": "cs_...",
      "customer": "cus_...",
      "metadata": {
        "user_id": "usr_..."
      }
    }
  }
}
\`\`\`

**Response:** \`200 OK\`
\`\`\`json
{
  "received": true
}
\`\`\`

**Events Handled:**
- \`checkout.session.completed\` - Payment successful, add credits/subscription
- \`invoice.payment_failed\` - Payment failed, notify user
- \`customer.subscription.deleted\` - Subscription cancelled

**Note:** This is a placeholder endpoint. Full Stripe integration pending.

---

## Admin Endpoints

### Initialize Database

Create database tables and seed initial data.

**Endpoint:** \`POST /init\`

**Headers:**
\`\`\`
x-admin-key: <admin_key>
\`\`\`

**Response:** \`200 OK\`
\`\`\`json
{
  "success": true,
  "message": "Database initialized successfully"
}
\`\`\`

**Note:** Requires admin authentication via \`x-admin-key\` header. Only available with valid admin key.

---

### Seed MTH240 Data

Seed database with MTH240 exam questions (33 questions).

**Endpoint:** \`POST /api/admin/seed-mth240\`

**Headers:**
\`\`\`
x-admin-key: <admin_key>
\`\`\`

**Response:** \`200 OK\`
\`\`\`json
{
  "success": true,
  "message": "MTH240 data seeded",
  "count": 36
}
\`\`\`

**Note:** Seeds 33 exam questions across 8 topics with 8 identified patterns.

---

### Create Test Users

Create test user accounts for development.

**Endpoint:** \`POST /api/admin/create-test-users\`

**Headers:**
\`\`\`
x-admin-key: <admin_key>
\`\`\`

**Response:** \`200 OK\`
\`\`\`json
{
  "success": true,
  "users": [
    {
      "email": "test@example.com",
      "password": "test123",
      "plan": "free",
      "credits": 10
    },
    {
      "email": "unlimited@example.com",
      "password": "test123",
      "plan": "unlimited",
      "credits": 999
    }
  ]
}
\`\`\`

**Note:** Admin endpoints use \`requireAdmin\` middleware that checks for \`x-admin-key\` header.

---

## Error Responses

### Standard Error Format

\`\`\`json
{
  "error": "Error message",
  "details": "Additional error details (optional)"
}
\`\`\`

### HTTP Status Codes

- \`200\` - Success
- \`400\` - Bad Request (validation error)
- \`401\` - Unauthorized (invalid/missing token)
- \`402\` - Payment Required (insufficient credits)
- \`404\` - Not Found
- \`500\` - Internal Server Error

### Insufficient Credits Error

\`\`\`json
{
  "error": "Insufficient credits",
  "credits_needed": 2,
  "current_credits": 0,
  "upgrade_url": "/upgrade"
}
\`\`\`

---

## Rate Limiting

Currently no rate limiting is implemented. Planned for future release.

---

## Pagination

Endpoints that return lists support pagination via query parameters:
- \`limit\` - Number of results per page (default: 20, max: 100)
- \`offset\` - Number of results to skip (default: 0)

---

## CORS

CORS is enabled for the following origins:
- \`http://localhost:5173\` (development)
- \`https://arkived.org\` (production)
- \`https://www.arkived.org\` (production)

---

## Related Documentation

- [ARCHITECTURE.md](./ARCHITECTURE.md) - System architecture
- [DATABASE.md](./DATABASE.md) - Database schema
- [AUTHENTICATION.md](./AUTHENTICATION.md) - Auth implementation
- [CREDIT_SYSTEM.md](./CREDIT_SYSTEM.md) - Credit mechanics
