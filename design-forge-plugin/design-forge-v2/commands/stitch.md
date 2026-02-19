---
name: stitch
description: Generate visual designs using Google Stitch from design specifications
argument-hint: "[screen-name] - specific screen to generate"
---

# /stitch - Generate Visual Designs

Create visual designs using Google Stitch MCP from design system specifications.

## Usage

```
/stitch                     # Generate all screens
/stitch homepage           # Generate specific screen
/stitch --iterate          # Iterate on existing design
```

## Process

1. **Read Design System** - Load `design-system/MASTER.md`
2. **Create Project** - Initialize Stitch project
3. **Generate Screens** - Create visual mockups
4. **Export Assets** - Download to `queue/`

## Output

Creates in `.design-forge/{project}/queue/`:
- `{screen}.html` - Interactive HTML version
- `{screen}.png` - Image export
- `metadata.json` - Project metadata

## Configuration

Requires:
- `STITCH_API_KEY` environment variable
- Design system specifications
- Screen descriptions

## Example

```
User: /stitch dashboard

DesignForge: Generating dashboard screen...

→ Creating Stitch project
→ Generating dashboard mockup
→ Exporting assets

[Output]
✅ queue/dashboard.html
✅ queue/dashboard.png
✅ queue/metadata.json
```

## Integration

Used by:
- `/forge` command (Phase 4)
- `forge-stitch-master` skill

## Tips

- Start with key screens (home, dashboard, profile)
- Iterate based on feedback
- Maintain design system consistency
- Generate mobile variants separately
