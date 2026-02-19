---
name: forge
description: Complete autonomous design-to-code workflow - from discovery to deployed React + Cloudflare app
argument-hint: "[project-name] - optional name for the design project"
---

# /forge - Complete Design-to-Code Workflow

Execute the full DesignForge 9-phase workflow to transform a concept into a production-ready React + Cloudflare application.

## Usage

```
/forge                    # Start workflow with interactive naming
/forge my-dashboard       # Start with specific project name
```

## 9-Phase Workflow

This command orchestrates all DesignForge capabilities:

1. **Discovery** - `brainstorming` skill for requirements gathering
2. **Design System** - `forge-design-system` for comprehensive specs
3. **Variations** - `design-lab` for 5 design variants
4. **Stitch Preview** - `forge-stitch-master` for visual generation
5. **Animation** - `interaction-design` + `12-principles-of-animation` for motion
6. **Quality Gate** - `forge-quality-auditor` for accessibility & UI validation
7. **React Conversion** - `forge-react-generator` for code generation
8. **Cloudflare Integration** - `forge-cloudflare-integrator` for backend
9. **Arkived Integration** - `forge-arkived-bridge` for Arkived projects (optional)

## Process

### Phase 1: Discovery
- Interview user for: purpose, audience, style preferences, key features
- Store context in `.design-forge/{project}/context.md`
- Identify technical constraints and requirements

### Phase 2: Design System
- Run `forge-design-system` for design tokens
- Generate `design-system/MASTER.md`
- Create Tailwind configuration

### Phase 3: Variations
- Activate `design-lab` skill
- Generate 5 distinct variants (A-E) in `.design-forge/lab/`
- Collect feedback and select winner

### Phase 4: Stitch Preview
- Activate `forge-stitch-master` skill
- Generate Stitch screens from selected variant
- Download assets to `queue/`
- Iterate based on user feedback

### Phase 5: Animation
- Activate `interaction-design` and `12-principles-of-animation` skills
- Add microinteractions and transitions
- Create animation variants
- Optimize performance

### Phase 6: Quality Gate
- Activate `forge-quality-auditor` skill
- Check accessibility (WCAG 2.1 AA)
- Validate baseline-ui compliance
- Block if issues found - fix and re-audit

### Phase 7: React Conversion
- Activate `forge-react-generator` skill
- Convert designs to React components
- Generate: `src/components/`, `src/hooks/`, `src/lib/`
- Apply TypeScript and best practices

### Phase 8: Cloudflare Integration
- Activate `forge-cloudflare-integrator` skill
- Set up Worker project structure
- Configure CORS and auth middleware
- Create API routes

### Phase 9: Arkived Integration (Optional)
- Detect if Arkived project
- Activate `forge-arkived-bridge` skill
- Apply Arkived design patterns
- Integrate with existing components

## Output

Upon completion:
- ✅ Production-ready React application
- ✅ Cloudflare Worker backend
- ✅ Comprehensive design system documentation
- ✅ Reusable component library
- ✅ API integration layer
- ✅ Animation system with variants
- ✅ WCAG 2.1 AA accessibility compliance
- ✅ Arkived integration (if applicable)

## User Checkpoints

The workflow pauses at these points:
1. After Design System generation
2. After Design Lab (select variant)
3. After Stitch preview (approve/iterate)
4. After Animation (review motion)
5. After React conversion (review code)
6. Final approval before completion

## Example

```
User: /forge saas-dashboard

DesignForge: Starting complete workflow for "saas-dashboard"...

[Phase 1/9] Discovery
→ What problem does this dashboard solve?
→ Who is the primary user?
→ What visual style? (modern/minimal/bold/playful)

[Phase 2/9] Design System
→ Running forge-design-system...
→ Generated design-system/MASTER.md

[Phase 3/9] Variations
→ Creating 5 design variants...
→ View at: http://localhost:5173/__design_lab
→ Which variant? (A/B/C/D/E)

...continues through all 9 phases
```

## Related Commands

- `/design-system` - Design system only (phases 1-2)
- `/stitch` - Stitch generation only (phase 4)
- `/convert` - Convert to React only (phase 7)
- `/sync` - Backend integration only (phase 8)
- `/audit` - Quality check only (phase 6)

## Skills Used

- `forge-orchestrator` - Main workflow coordination
- `forge-design-system` - Design system creation
- `forge-stitch-master` - Visual preview
- `forge-react-generator` - Code generation
- `forge-quality-auditor` - QA & accessibility
- `forge-cloudflare-integrator` - Backend setup
- `forge-arkived-bridge` - Arkived integration
