# Phase 8 Roadmap: Rapid Course Adding + Automation

> **Status:** Planning Document (Not Implemented)
> **For:** Future Codex autonomous implementation
> **Context:** Arkived Exam Prep Platform - React 19, TypeScript, Cloudflare Workers, D1

---

## Executive Summary

This roadmap enables adding new courses to Arkived in **hours instead of weeks** by transforming the current single-course architecture into a **config-driven, multi-course platform** with automated content pipelines.

**Current State:** Single course (MTH240/Calc2) with 50+ hardcoded `calc2` references
**Target State:** Drop-in course support via manifest files + automated content validation

**Estimated Implementation:** 80-120 hours across 6 milestones

---

## A) Content Ingestion + Schema Strategy

### A1. Course Manifest Format

Each course is defined by a single `course-manifest.json` file:

```typescript
// schemas/courseManifest.ts
interface CourseManifest {
  // Identity
  courseId: string;           // URL-safe identifier (e.g., "pcs125", "ec801")
  displayName: string;        // Human-readable name
  shortName: string;          // For nav/header (e.g., "Physics 1")

  // Academic metadata
  department: string;         // "Mathematics", "Physics", etc.
  courseCode: string;         // "MTH240", "PCS125", etc.
  semester?: string;          // "Fall 2025"

  // Content structure
  units: UnitConfig[];

  // Feature flags
  features: {
    patternWorkbench: boolean;
    techniqueMastery: boolean;
    midtermGenerator: boolean;
    topicAnalysis: boolean;
  };

  // Theming (within Arkived brand)
  theme: {
    accentColor: 'navy' | 'red' | 'amber' | 'green';
    heroIcon: string;         // Lucide icon name
  };

  // Content sources
  content: {
    topicsSource: 'json' | 'api' | 'hybrid';
    topicsPath: string;       // Relative path or API endpoint
    patternsPath?: string;
    examsPath?: string;
  };

  // Access control
  access: {
    defaultPlan: 'free' | 'starter' | 'unlimited';
    earlyAccess?: boolean;
  };

  version: string;            // Semver for content versioning
}

interface UnitConfig {
  unitId: string;
  title: string;
  description: string;
  order: number;
  topics: string[];           // Topic IDs in this unit
  sections: string[];         // Academic sections (e.g., "3.1", "3.2")
}
```

**Example Manifest:**
```json
{
  "courseId": "pcs125",
  "displayName": "Physics: Mechanics",
  "shortName": "Physics 1",
  "department": "Physics",
  "courseCode": "PCS125",

  "units": [
    {
      "unitId": "kinematics",
      "title": "Kinematics",
      "description": "Motion in one and two dimensions",
      "order": 1,
      "topics": ["1d_motion", "2d_motion", "projectiles"],
      "sections": ["2.1", "2.2", "2.3"]
    }
  ],

  "features": {
    "patternWorkbench": true,
    "techniqueMastery": true,
    "midtermGenerator": true,
    "topicAnalysis": true
  },

  "theme": {
    "accentColor": "amber",
    "heroIcon": "Atom"
  },

  "content": {
    "topicsSource": "json",
    "topicsPath": "./content/pcs125/topics",
    "patternsPath": "./content/pcs125/patterns.json"
  },

  "access": {
    "defaultPlan": "free"
  },

  "version": "1.0.0"
}
```

### A2. File Drop-In Structure

Courses are added by creating a directory:

```
content/
├── calc2/                          # Existing course
│   ├── manifest.json
│   ├── topics/
│   │   ├── integration_by_parts.json
│   │   ├── partial_fractions.json
│   │   └── ...
│   ├── patterns.json
│   ├── exams/
│   │   ├── 2015_winter_midterm.json
│   │   └── ...
│   └── techniques/
│       ├── ibp_recognition.json
│       └── ...
│
├── pcs125/                         # New course (drop-in)
│   ├── manifest.json
│   ├── topics/
│   │   ├── 1d_motion.json
│   │   ├── 2d_motion.json
│   │   └── ...
│   ├── patterns.json
│   └── exams/
│       └── ...
│
└── course-registry.json            # Index of all courses
```

**Registry File:**
```json
{
  "courses": [
    { "id": "calc2", "manifestPath": "./calc2/manifest.json", "status": "active" },
    { "id": "pcs125", "manifestPath": "./pcs125/manifest.json", "status": "active" },
    { "id": "ec801", "manifestPath": "./ec801/manifest.json", "status": "beta" }
  ]
}
```

### A3. Validation Tooling

**Pre-Commit Validation Pipeline:**

```bash
# package.json scripts
"content:validate": "npm run content:schema && npm run content:links && npm run content:latex",
"content:schema": "tsx scripts/validate-course-manifest.ts",
"content:links": "tsx scripts/validate-cross-references.ts",
"content:latex": "vitest run tests/latexValidation.test.ts",
"content:coverage": "tsx scripts/generate-coverage-report.ts"
```

**Validation Checks:**

1. **Schema Validation** (Zod)
   - Manifest structure
   - Topic JSON structure
   - Pattern JSON structure
   - All required fields present
   - No duplicate IDs

2. **Cross-Reference Validation**
   - All topic IDs in units exist
   - All technique references resolve
   - All exam references in patterns exist
   - No orphaned content files

3. **LaTeX Validation** (existing + enhanced)
   - Balanced delimiters
   - Renderable math
   - Consistent notation
   - No deprecated commands

4. **Coverage Validation**
   - Every topic has content
   - Every pattern has examples
   - Every exam has questions
   - No empty required fields

**Validation Output:**
```typescript
interface ValidationReport {
  courseId: string;
  timestamp: string;
  passed: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
  coverage: {
    topics: { total: number; withContent: number };
    patterns: { total: number; withExamples: number };
    exams: { total: number; questions: number };
  };
}
```

---

## B) Rendering Architecture

### B1. Generic CourseShell Component

**Replaces:** Hardcoded CourseHome, CourseArchive pages

```typescript
// components/course/CourseShell.tsx
interface CourseShellProps {
  courseId: string;
  manifest: CourseManifest;
}

// Usage: <CourseShell courseId="pcs125" manifest={manifest} />
// Renders the entire course experience based on manifest configuration
```

**CourseShell Features:**
- Dynamic hero section based on manifest theme
- Configurable study actions (from manifest features)
- Unit/topic navigation from manifest structure
- Feature-gated sections (pattern workbench, etc.)
- Course-specific theming (within brand guidelines)

### B2. Reusable StudyTab Components

**Config-Driven Tab System:**

```typescript
// components/course/StudyTabs.tsx
interface StudyTabConfig {
  id: string;
  label: string;
  icon: LucideIcon;
  component: React.ComponentType<TabProps>;
  requiredFeature?: keyof CourseFeatures;
  requiredPlan?: PlanType;
}

// Tab registry per course
const STUDY_TABS: StudyTabConfig[] = [
  {
    id: 'analysis',
    label: 'Topic Analysis',
    icon: BarChart3,
    component: TopicAnalysisTab,
    requiredFeature: 'topicAnalysis'
  },
  {
    id: 'techniques',
    label: 'Techniques',
    icon: Calculator,
    component: TechniquesTab,
    requiredFeature: 'techniqueMastery'
  },
  {
    id: 'patterns',
    label: 'Patterns',
    icon: GitBranch,
    component: PatternsTab,
    requiredFeature: 'patternWorkbench'
  },
  {
    id: 'exams',
    label: 'Exam Archive',
    icon: FileText,
    component: ExamArchiveTab
  },
  {
    id: 'midterms',
    label: 'Midterms',
    icon: Timer,
    component: MidtermTab,
    requiredFeature: 'midtermGenerator'
  }
];
```

### B3. Content Mapping Layer

**Teaching-Presentable Copy System:**

```typescript
// lib/contentMapper.ts

// Transforms raw JSON content into teaching-ready UI text
export function mapToTeachingCopy(
  rawContent: RawTopicContent,
  context: TeachingContext
): TeachingCopy {
  return {
    // Rewrites robotic content into lab manual style
    overview: rewriteOverview(rawContent.overview),

    // Structures content into pedagogical sections
    decisionRules: extractDecisionRules(rawContent),
    whyItWorks: generateWhyItWorks(rawContent),
    commonTraps: rawContent.pitfalls.map(enhancePitfall),
    fastChecks: generateFastChecks(rawContent),
    connections: generateConnections(rawContent),

    // Preserves all original data
    raw: rawContent
  };
}

// Example transformation:
// Input:  "Use integration by parts when you see a product of functions"
// Output: "Decision Rule: When you encounter ∫f(x)g(x)dx, check if one function
//          simplifies when differentiated (like x^n) and the other is easy
//          to integrate (like e^x, sin x). If so, integration by parts is
//          your path forward."
```

**Content Templates:**

```typescript
// templates/topicOverview.ts
export const TOPIC_OVERVIEW_TEMPLATE = `
## {{topicName}}

### Why This Matters
{{contextualize topic.importance examFrequency=stats.frequency}}

### The Core Pattern
{{describe topic.canonicalPattern}}

### Decision Framework
{{renderDecisionTree topic.decisionRules}}

### Common Traps
{{#each topic.pitfalls}}
- **{{trap.title}}**: {{trap.description}}
  - *How to avoid*: {{trap.avoidance}}
{{/each}}

### Quick Checks
{{#each topic.fastChecks}}
- [ ] {{check.description}}
{{/each}}
`;
```

### B4. Per-Course Theme Hooks

**Within Arkived Brand Rules:**

```typescript
// hooks/useCourseTheme.ts
const COURSE_THEMES: Record<string, CourseTheme> = {
  calc2: {
    accentColor: 'navy',
    accentHex: '#1E3A5F',
    heroPattern: 'blueprint-grid',
    sectionIcons: {
      integration: 'Calculator',
      differentiation: 'TrendingUp',
      series: 'Sigma'
    }
  },
  pcs125: {
    accentColor: 'amber',
    accentHex: '#D97706',
    heroPattern: 'motion-vectors',
    sectionIcons: {
      kinematics: 'Move',
      dynamics: 'Scale',
      energy: 'Zap'
    }
  }
};

// Usage in components:
const theme = useCourseTheme(courseId);
// Returns brand-compliant theme for that course
```

---

## C) Automation Plan

### C1. Content Generation Pipeline

**Batch Content Generation Workflow:**

```mermaid
graph LR
    A[Course Outline CSV] --> B[Generate Topics]
    B --> C[Generate Patterns]
    C --> D[Generate Questions]
    D --> E[LaTeX Validation]
    E --> F[Human Review]
    F --> G[Publish]
```

**Pipeline Stages:**

1. **Input:** Course outline (CSV/JSON with unit/topic structure)

2. **Topic Generation** (`scripts/generate-topic-content.ts`)
   ```typescript
   // Input: { topicId: '1d_motion', unit: 'Kinematics', ... }
   // Output: Complete topic JSON with:
   // - Overview text
   // - 3-5 worked examples
   // - Common pitfalls
   // - Practice recommendations
   ```

3. **Pattern Generation** (`scripts/generate-patterns.ts`)
   - Identifies canonical forms from topic content
   - Generates identification signals
   - Creates step-by-step strategies

4. **Question Generation** (`scripts/generate-questions.ts`)
   - Creates question variants based on patterns
   - Generates LaTeX solutions
   - Assigns difficulty ratings

5. **Validation Gate** (automated)
   - Schema validation
   - LaTeX compilation check
   - Cross-reference validation
   - Coverage report generation

6. **Human Review UI** (`/admin/content-review`)
   - Side-by-side: generated vs preview
   - One-click approve/reject/regenerate
   - Batch approval for low-risk content

7. **Publish** (`scripts/publish-course-content.ts`)
   - Copies approved content to production
   - Updates registry
   - Clears CDN cache

### C2. QA Checks

**Math Render Contract Tests:**

```typescript
// tests/mathRender.contract.test.ts
const REPRESENTATIVE_EQUATIONS = [
  '\\int x^2 e^{3x} dx',                    // Integration by parts
  '\\frac{d}{dx} \\left( \\sin^2 x \\right)', // Chain rule
  '\\sum_{n=1}^{\\infty} \\frac{1}{n^2}',    // Series
  // ... 50 representative equations per course
];

test.each(REPRESENTATIVE_EQUATIONS)(
  'equation "%s" renders without error',
  (latex) => {
    const { container } = render(<LatexRenderer tex={latex} />);
    expect(container.textContent).not.toBe('');
    expect(container.querySelector('.latex-error')).toBeNull();
  }
);
```

**Coverage Validation:**

```typescript
// scripts/validate-coverage.ts
interface CoverageReport {
  courseId: string;
  topics: {
    total: number;
    withOverview: number;
    withExamples: number;
    withPitfalls: number;
    withPracticeRecs: number;
  };
  patterns: {
    total: number;
    withCanonicalForm: number;
    withIdentificationSignal: number;
    withStrategy: number;
  };
  exams: {
    total: number;
    questionsPerExam: Record<string, number>;
    coverageByTopic: Record<string, number>;
  };
}

// Fails CI if coverage < 90% for any category
```

**Snapshot Testing:**

```typescript
// tests/visual/content-pages.visual.test.ts
test('TopicAnalysisDetail visual regression', async () => {
  await page.goto('/course/calc2/topic/integration_by_parts');
  expect(await page.screenshot()).toMatchSnapshot();
});
```

### C3. Admin Workflow

**Content Management Dashboard:**

```typescript
// pages/admin/content-management.tsx
interface ContentManagementFeatures {
  // Course lifecycle
  createCourse: (manifest: CourseManifest) => void;
  publishCourse: (courseId: string) => void;
  unpublishCourse: (courseId: string) => void;
  archiveCourse: (courseId: string) => void;

  // Module management
  publishModule: (courseId: string, moduleId: string) => void;
  unpublishModule: (courseId: string, moduleId: string) => void;

  // Content review
  reviewQueue: GeneratedContent[];
  approveContent: (contentId: string) => void;
  rejectContent: (contentId: string, reason: string) => void;

  // Analytics
  contentCoverage: CoverageReport;
  userProgressByCourse: Record<string, ProgressStats>;
}
```

---

## D) Maintenance Minimization

### D1. Single Source of Truth

**Shared Content Library:**

```
shared-content/
├── techniques/
│   ├── common-patterns/        # Cross-course technique patterns
│   ├── mistake-models/         # Common student misconceptions
│   └── study-strategies/       # Generic study tips
│
├── templates/
│   ├── topic-overview.hbs      # Topic page template
│   ├── technique-guide.hbs     # Technique page template
│   └── pattern-card.hbs        # Pattern display template
│
└── components/
    ├── math-notation/          # Consistent math rendering
    ├── decision-trees/         # Reusable decision components
    └── progress-indicators/    # Standard progress UI
```

### D2. Shared Technique Library

```typescript
// shared/techniques/common.ts
export const COMMON_TECHNIQUES: Record<string, SharedTechnique> = {
  'pattern-recognition': {
    id: 'pattern-recognition',
    applicableTo: ['math', 'physics', 'engineering'],
    description: 'Identify the problem type before applying solution methods',
    decisionFramework: [
      'What is the canonical form?',
      'What are the identifying features?',
      'What similar problems have you solved?'
    ]
  },

  'dimensional-analysis': {
    id: 'dimensional-analysis',
    applicableTo: ['physics', 'engineering'],
    description: 'Verify units are consistent throughout the problem',
    // ...
  }
};

// Courses reference shared techniques:
// technique.extends = 'pattern-recognition'
```

### D3. Versioning Strategy

**Content Versioning:**

```typescript
// Manifest includes version
{
  "courseId": "calc2",
  "version": "2.1.0",  // Semver for content
  // ...
}

// Version bump rules:
// MAJOR: Structural changes (breaking)
// MINOR: New content (non-breaking)
// PATCH: Corrections, clarifications
```

**Migration Strategy:**

```typescript
// Database tracks content versions per user
interface UserCourseProgress {
  userId: string;
  courseId: string;
  contentVersion: string;  // Version when user started
  currentVersion: string;  // Current course version

  // If versions differ, show migration notice:
  // "Course content has been updated. Your progress is preserved
  //  but some questions may have changed."
}
```

**Content Updates Without Breaking Users:**

1. Add new content with `status: 'draft'`
2. Publish when ready (bumps minor version)
3. Existing users continue with their version
4. New users get latest version
5. Optional: Users can "update" to latest content

---

## E) Execution Plan

### E1. Milestones & Order of Operations

**Milestone 1: Foundation (Week 1-2)**
- [ ] Create course manifest schema
- [ ] Build manifest validation tooling
- [ ] Create content directory structure
- [ ] Migrate calc2 to manifest format
- [ ] **Codex Prompt:** "Create the course manifest schema and validation system. Migrate the existing calc2 course data into the new manifest format. Add validation scripts that run in pre-commit hooks."

**Estimated:** 16-20 hours
**Risk:** Low (no production changes)
**Validation:** Manifest validates, calc2 content loads from new structure

---

**Milestone 2: Dynamic Rendering (Week 3-4)**
- [ ] Build CourseShell component
- [ ] Build StudyTabs system
- [ ] Create content mapping layer
- [ ] Refactor CourseHome to use CourseShell
- [ ] Refactor CourseArchive to use StudyTabs
- [ ] **Codex Prompt:** "Build the CourseShell and StudyTabs components. Refactor CourseHome and CourseArchive to be config-driven based on the course manifest. Ensure all existing calc2 functionality works exactly as before."

**Estimated:** 24-32 hours
**Risk:** Medium (touches core pages)
**Validation:** All existing tests pass, visual regression minimal

---

**Milestone 3: Multi-Course Backend (Week 5-6)**
- [ ] Remove hardcoded `calc2` from all API endpoints
- [ ] Add course-scoped data loading
- [ ] Create course registry endpoint
- [ ] Add course-scoped user progress
- [ ] **Codex Prompt:** "Remove all hardcoded calc2 references from the backend API. Make every endpoint properly accept and use course_id parameters. Create a course registry system that loads available courses from manifests."

**Estimated:** 20-24 hours
**Risk:** Medium (API changes)
**Validation:** API tests pass, can fetch data for any course

---

**Milestone 4: Course Switcher UI (Week 7)**
- [ ] Add course selector to navigation
- [ ] Create course landing page
- [ ] Handle course-specific routing
- [ ] Add course-scoped localStorage
- [ ] **Codex Prompt:** "Add a course switcher to the main navigation. Create a course selection landing page. Ensure all localStorage and progress tracking is course-scoped so switching courses maintains separate progress."

**Estimated:** 12-16 hours
**Risk:** Low (new features)
**Validation:** Can switch between courses, progress is isolated

---

**Milestone 5: Content Automation (Week 8-10)**
- [ ] Build content generation scripts
- [ ] Create human review UI
- [ ] Add batch approval workflow
- [ ] Integrate validation pipeline
- [ ] **Codex Prompt:** "Build the content generation pipeline with human review. Create scripts that can generate topic content from outlines. Build an admin UI for reviewing generated content. Integrate the validation pipeline into the generation workflow."

**Estimated:** 24-32 hours
**Risk:** Medium (new systems)
**Validation:** Can generate and publish new content via pipeline

---

**Milestone 6: Shared Libraries (Week 11-12)**
- [ ] Extract shared techniques
- [ ] Create template system
- [ ] Build shared component library
- [ ] Document reuse patterns
- [ ] **Codex Prompt:** "Extract common techniques and patterns into a shared content library. Create a template system for consistent content rendering. Build reusable components that can be shared across courses. Document how courses can extend shared content."

**Estimated:** 16-20 hours
**Risk:** Low (refactoring)
**Validation:** New course can reuse shared techniques

---

### E2. Exact Future Codex Prompts

**Prompt for Adding a New Course:**

```
Add a new course "PCS125 - Physics: Mechanics" to Arkived.

Steps:
1. Create content/pcs125/manifest.json with:
   - 4 units: Kinematics, Dynamics, Energy, Momentum
   - 3 topics per unit (12 topics total)
   - Enable all features

2. Create initial topic content for Unit 1 (Kinematics):
   - 1D Motion
   - 2D Motion
   - Projectile Motion

   Each topic should have:
   - Overview (2-3 paragraphs)
   - 3 worked examples with LaTeX
   - 2 common pitfalls
   - Practice recommendations

3. Run validation: npm run content:validate
4. Fix any validation errors
5. Add course to registry
6. Verify course loads at /course/pcs125

Do NOT implement the full content generation pipeline - just manually create the initial content to validate the system works.
```

**Prompt for Content Generation:**

```
Implement the content generation pipeline for Arkived.

Create scripts/ directory with:
1. generate-topic-content.ts - Takes topic outline, generates full content using templates
2. generate-patterns.ts - Identifies patterns from topic content
3. generate-questions.ts - Creates question variants

All generators must:
- Use shared templates from shared-content/templates/
- Output valid JSON matching our schemas
- Pass validation before saving
- Include human review markers for uncertain content

Add admin page at /admin/content-review for human approval.
```

**Prompt for Adding Shared Technique:**

```
Add the "pattern-recognition" shared technique to Arkived's shared content library.

1. Create shared/techniques/pattern-recognition.json with:
   - Applicable to: math, physics, engineering
   - Decision framework (3 questions)
   - 2 worked examples per subject
   - Common mistakes

2. Update calc2 Integration by Parts topic to reference this technique
3. Update the technique rendering to show shared technique content
4. Document how future courses can extend shared techniques
```

---

### E3. Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| **Breaking existing calc2** | Medium | High | Extensive test coverage, visual regression tests, feature flags |
| **Performance degradation** | Low | Medium | Lazy loading per course, CDN caching, bundle analysis |
| **Content validation gaps** | Medium | Medium | Incremental validation, human review gates, staged rollout |
| **User progress loss** | Low | High | Version migration strategy, backup before migration, gradual rollout |
| **Schema too restrictive** | Medium | Medium | Flexible schema design, escape hatches, iterative refinement |
| **Team adoption friction** | Medium | Medium | Documentation, migration guide, training session |

---

### E4. Required Data Migrations

**Migration 1: Course ID Parameterization**
```sql
-- Add course_id to tables that need it
ALTER TABLE user_progress ADD COLUMN course_id TEXT DEFAULT 'calc2';
ALTER TABLE user_midterms ADD COLUMN course_id TEXT DEFAULT 'calc2';

-- Update queries to use course_id
UPDATE user_progress SET course_id = 'calc2' WHERE course_id IS NULL;
```

**Migration 2: Content Version Tracking**
```sql
-- Add content version to user progress
ALTER TABLE user_progress ADD COLUMN content_version TEXT DEFAULT '1.0.0';

-- Create content version registry table
CREATE TABLE content_versions (
  course_id TEXT,
  version TEXT,
  published_at TIMESTAMP,
  changes_summary TEXT
);
```

**Migration 3: Manifest Extraction**
```typescript
// One-time script to extract calc2 manifest from existing code
// Run: npx tsx scripts/extract-calc2-manifest.ts
// Output: content/calc2/manifest.json
```

---

## Appendix A: Success Metrics

**Time to Add New Course:**
- Current: 40-55 hours (estimated)
- Target: 4-8 hours
- Success: < 8 hours for standard course

**Content Coverage:**
- Current: Manual verification
- Target: 95%+ automated coverage validation
- Success: CI fails if coverage < 90%

**Human Review Time:**
- Current: All content manual
- Target: 80% auto-approved, 20% human review
- Success: < 2 hours review per 10 topics

---

## Appendix B: Definition of Done

This roadmap is complete when:

1. [ ] Any developer can add a new course by:
   - Creating a manifest.json
   - Adding content files
   - Running validation
   - No UI code changes required

2. [ ] Content validation runs automatically on every commit

3. [ ] Generated content can be reviewed and approved via admin UI

4. [ ] All existing calc2 functionality works unchanged

5. [ ] Documentation exists for:
   - Manifest format
   - Content structure
   - Validation rules
   - Adding shared techniques

---

**Document Version:** 1.0.0
**Last Updated:** 2026-02-18
**Ready for Implementation:** Yes
