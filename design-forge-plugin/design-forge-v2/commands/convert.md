---
name: convert
description: Convert designs to React components with TypeScript and Tailwind
argument-hint: "[source] - design source (stitch/storybook/specs)"
---

# /convert - Convert Designs to React

Transform designs into production-ready React components with TypeScript and Tailwind CSS.

## Usage

```
/convert                    # Convert from latest designs
/convert stitch            # Convert from Stitch assets
/convert --path ./designs  # Convert from custom path
```

## Process

1. **Read Designs** - Load design assets
2. **Analyze** - Identify components and patterns
3. **Generate** - Create React components
4. **Type** - Add TypeScript definitions
5. **Style** - Apply Tailwind classes

## Output

Generates:
- `src/components/ui/` - Primitive components
- `src/components/layout/` - Layout components
- `src/components/sections/` - Page sections
- `src/hooks/` - Custom hooks
- `src/lib/` - Utilities

## Component Patterns

Generated components follow:
- TypeScript with typed props
- Forward refs
- Composition patterns
- Accessible markup
- Tailwind styling

## Example

```
User: /convert

DesignForge: Converting designs to React...

→ Reading design assets from queue/
→ Identifying component patterns
→ Generating Button, Card, Input components
→ Creating layout components
→ Adding TypeScript definitions

[Output]
✅ src/components/ui/Button.tsx
✅ src/components/ui/Card.tsx
✅ src/components/ui/Input.tsx
✅ src/components/layout/Header.tsx
✅ src/lib/utils.ts
```

## Integration

Used by:
- `/forge` command (Phase 7)
- `forge-react-generator` skill

## Dependencies

Installs if needed:
- `clsx` - Class merging
- `tailwind-merge` - Tailwind class deduplication
- `class-variance-authority` - Component variants
