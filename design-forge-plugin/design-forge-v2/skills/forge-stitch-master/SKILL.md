---
name: Forge Stitch Master
description: This skill should be used when generating visual designs with Google Stitch, creating UI mockups, iterating on design concepts, or producing design assets from specifications.
version: 2.0.0
---

# Forge Stitch Master

Generate visual designs using Google Stitch MCP. Create screens from design specifications with iterative refinement.

## When to Use

Activate this skill when:
- User asks to generate visual designs
- Need to create UI mockups from specs
- Iterating on design concepts with Stitch
- Converting design system to visual assets
- User says "generate screens" or "Stitch preview"

## Prerequisites

Requires:
- Stitch MCP server configured
- `STITCH_API_KEY` environment variable set
- Design system specifications (from `forge-design-system`)

## Workflow

### Step 1: Create Stitch Project

Use MCP stitch tool to create project:

```
- Create new Stitch project
- Name: {project-name}
- Description: {design system summary}
```

### Step 2: Generate Screens

Generate screens for each key view:

```
Generate Stitch screen for:
- Page: {page name}
- Design system: {reference to MASTER.md}
- Key elements: {list components}
- Style: {modern/minimal/bold/etc.}
```

### Step 3: Iterate

Review generated screens and iterate:

```
If changes needed:
- Specify what to modify
- Request new generation
- Compare versions
```

### Step 4: Export Assets

Download generated screens:

```
- Download HTML/PNG versions
- Save to .design-forge/{project}/queue/
- Create metadata.json with screen info
```

## Project Structure

```
.design-forge/{project}/
├── stitch.json          # Project ID and config
└── queue/               # Generated assets
    ├── home.html
    ├── home.png
    ├── dashboard.html
    ├── dashboard.png
    └── metadata.json
```

## metadata.json Format

```json
{
  "projectId": "stitch-project-id",
  "screens": [
    {
      "name": "home",
      "prompt": "Original prompt used",
      "version": 1,
      "files": {
        "html": "home.html",
        "png": "home.png"
      }
    }
  ],
  "designSystem": "../design-system/MASTER.md"
}
```

## Prompt Templates

### Landing Page

```
Create a modern landing page for {product}.

Design specifications:
- Primary color: {hex}
- Background: {hex}
- Typography: Clean sans-serif
- Style: {modern/minimal/bold}

Sections:
1. Hero with headline and CTA
2. Feature grid (3 cards)
3. Testimonial section
4. Pricing table
5. Footer

Ensure high contrast and accessible design.
Use the specified color palette consistently.
```

### Dashboard

```
Create a dashboard interface for {product}.

Layout:
- Sidebar navigation
- Top header with user menu
- Main content area with:
  - Stats cards (4 metrics)
  - Chart area
  - Recent activity list

Design specifications:
- Primary: {hex}
- Surface: {hex}
- Clean, professional aesthetic
- Card-based organization
- Clear visual hierarchy
```

## Integration

Works with:
- `forge-orchestrator` for Phase 4
- `forge-design-system` for design specifications
- `forge-react-generator` for converting to code

## Tips

1. Start with low-fidelity prompts
2. Iterate based on feedback
3. Maintain design system consistency
4. Generate mobile and desktop variants
5. Save all iterations for comparison
