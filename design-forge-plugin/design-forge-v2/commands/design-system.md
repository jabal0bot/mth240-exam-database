---
name: design-system
description: Create comprehensive design system with colors, typography, spacing, and component patterns
argument-hint: "[name] - optional design system name"
---

# /design-system - Create Design System

Generate a comprehensive design system with colors, typography, spacing, and component patterns.

## Usage

```
/design-system              # Create default design system
/design-system my-brand     # Create named design system
```

## Process

1. **Interview** - Ask about brand personality, target audience
2. **Generate** - Create design tokens and specifications
3. **Document** - Output to `design-system/MASTER.md`
4. **Configure** - Generate Tailwind config and CSS variables

## Output

Creates:
- `design-system/MASTER.md` - Complete specifications
- `tailwind.config.ts` - Tailwind configuration
- `src/styles/variables.css` - CSS custom properties

## Specifications Include

- Color palette (primary, secondary, neutral, semantic)
- Typography scale (font families, sizes, weights)
- Spacing scale (4px base system)
- Border radius tokens
- Shadow definitions
- Component patterns (Button, Card, Input)
- Layout guidelines

## Example

```
User: /design-system

DesignForge: Creating design system...

→ What is your brand personality? (professional/friendly/bold/minimal)
→ Who is your target audience?
→ Preferred color direction? (warm/cool/neutral/vibrant)

[Output]
✅ design-system/MASTER.md
✅ tailwind.config.ts
✅ src/styles/variables.css
```

## Integration

Used by:
- `/forge` command (Phase 2)
- `forge-orchestrator` skill
- All DesignForge workflows
