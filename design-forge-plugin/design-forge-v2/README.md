# DesignForge Plugin v2.0

A comprehensive Claude Code plugin for complete design-to-code workflows with Cloudflare backend integration. Works seamlessly with the Arkived plugin for full-stack React + Cloudflare development.

## What's New in v2.0

- **Self-contained** - No external skill dependencies
- **Cloudflare Integration** - Full-stack patterns for Workers + React
- **Arkived Bridge** - Seamless integration with Arkived projects
- **7 Integrated Skills** - Complete workflow coverage
- **6 Slash Commands** - Comprehensive command suite
- **5 Specialized Agents** - Expert guidance at each phase

## Features

- **9-Phase Workflow**: Complete pipeline from discovery to deployment
- **Design System Generation**: Colors, typography, spacing, components
- **Visual Design**: Google Stitch integration for mockups
- **React Generation**: TypeScript + Tailwind components
- **Cloudflare Backend**: Workers, D1, CORS, Auth setup
- **Quality Gates**: WCAG 2.1 AA + baseline-ui enforcement
- **Arkived Integration**: Automatic detection and pattern sync

## Installation

### Option 1: Install to Global Plugins

```bash
# Copy to global plugins directory
cp -r design-forge-v2 ~/.claude/plugins/design-forge

# Or create symlink
ln -s $(pwd)/design-forge-v2 ~/.claude/plugins/design-forge
```

### Option 2: Install to Project

```bash
# Copy to project .claude directory
cp -r design-forge-v2 /path/to/project/.claude/plugins/design-forge
```

### Step 2: Register in Settings

Add to your `.claude/settings.json`:

```json
{
  "enabledPlugins": {
    "design-forge@local": true
  }
}
```

### Step 3: Configure Environment

Set your Stitch API key:

```bash
export STITCH_API_KEY="your_key_here"
```

Or add to `.zshrc` / `.bashrc`:

```bash
echo 'export STITCH_API_KEY="your_key_here"' >> ~/.zshrc
```

## Commands

| Command | Description |
|---------|-------------|
| `/forge` | Complete 9-phase design-to-code workflow |
| `/design-system` | Create design system with tokens |
| `/stitch` | Generate visual designs with Stitch |
| `/convert` | Convert designs to React components |
| `/sync` | Sync with Cloudflare backend |
| `/audit` | Quality and accessibility audit |

## Agents

| Agent | Role |
|-------|------|
| `design-director` | Orchestrates complete workflow |
| `cloudflare-architect` | Backend integration specialist |
| `react-engineer` | Component implementation |
| `quality-guardian` | QA & accessibility enforcer |
| `arkived-integrator` | Arkived project integration |

## Skills

| Skill | Purpose |
|-------|---------|
| `forge-orchestrator` | Main 9-phase workflow |
| `forge-design-system` | Design system creation |
| `forge-stitch-master` | Visual design generation |
| `forge-react-generator` | React code generation |
| `forge-quality-auditor` | QA & accessibility |
| `forge-cloudflare-integrator` | Backend integration |
| `forge-arkived-bridge` | Arkived integration |

## Workflow

```
User: "Create a dashboard"
    ↓
[Auto-trigger] /forge
    ↓
PHASE 1: DISCOVERY (brainstorming)
PHASE 2: DESIGN SYSTEM (forge-design-system)
PHASE 3: VARIATIONS (design-lab)
PHASE 4: STITCH PREVIEW (forge-stitch-master)
PHASE 5: ANIMATION (interaction-design)
PHASE 6: QUALITY GATE (forge-quality-auditor)
PHASE 7: REACT CONVERSION (forge-react-generator)
PHASE 8: CLOUDFLARE INTEGRATION (forge-cloudflare-integrator)
PHASE 9: ARKIVED INTEGRATION (forge-arkived-bridge)
    ↓
✅ Production-ready full-stack application
```

## 9-Phase Details

### Phase 1: Discovery
- Interview user for requirements
- Define problem, audience, style
- Store context in `.design-forge/{project}/context.md`

### Phase 2: Design System
- Generate color palette, typography
- Create spacing scale
- Output: `design-system/MASTER.md`

### Phase 3: Variations
- Generate 5 design variants (A-E)
- Create `__design_lab` route
- User selects preferred variant

### Phase 4: Stitch Preview
- Generate visual mockups
- Download assets to `queue/`
- Iterate based on feedback

### Phase 5: Animation
- Add microinteractions
- Apply 12 principles
- Create animation variants

### Phase 6: Quality Gate
- WCAG 2.1 AA audit
- Baseline-ui compliance
- Fix issues before proceeding

### Phase 7: React Conversion
- Convert designs to components
- TypeScript + Tailwind
- Generate component library

### Phase 8: Cloudflare Integration
- Set up Workers project
- Configure CORS, auth
- Create API routes

### Phase 9: Arkived Integration (Optional)
- Detect Arkived project
- Apply Arkived patterns
- Sync with existing code

## Project Structure

```
.design-forge/{project}/
├── context.md              # Phase 1 output
├── design-system/
│   └── MASTER.md          # Phase 2 output
├── lab/                    # Phase 3 output
├── queue/                  # Phase 4 output
│   ├── {screen}.html
│   ├── {screen}.png
│   └── metadata.json
├── animations/             # Phase 5 output
├── src/                    # Phase 7 output
│   ├── components/
│   ├── hooks/
│   └── lib/
└── worker/                 # Phase 8 output
    ├── src/
    └── wrangler.toml
```

## Arkived Integration

When working on Arkived projects, the plugin automatically:

1. **Detects** Arkived project context
2. **Applies** Arkived design tokens (paper-cream, stamp-red, etc.)
3. **Uses** existing Arkived components
4. **Follows** Arkived API conventions
5. **Respects** Arkived project structure

## Global Skills Integration

The plugin coordinates with these global skills (auto-detected):

- `brainstorming` - Requirements gathering
- `design-lab` - Design variations
- `interaction-design` - Motion design
- `12-principles-of-animation` - Animation quality

## Auto-Triggers

The plugin automatically triggers on:
- "Create a landing page"
- "Design a dashboard"
- "Build a website"
- "Redesign the homepage"
- "Make an app"
- "Create UI for..."

## Configuration

### Hooks

Hooks run automatically:
- `PreToolUse` - Validate UI before writing
- `PostToolUse` - Quality check after writing
- `UserPromptSubmit` - Auto-trigger /forge on design intent

### MCP Servers

Stitch MCP for visual generation:
```json
{
  "mcpServers": {
    "stitch": {
      "command": "npx",
      "args": ["@_davideast/stitch-mcp", "proxy"],
      "env": { "STITCH_API_KEY": "${STITCH_API_KEY}" }
    }
  }
}
```

## Quality Standards

Enforces:
- **WCAG 2.1 AA**: 4.5:1 contrast, keyboard nav, ARIA
- **Baseline-UI**: Tailwind defaults, accessible primitives
- **TypeScript**: Strict mode, no implicit any
- **React Best Practices**: Composition, memoization, hooks
- **Cloudflare Patterns**: CORS, auth, D1 integration

## Troubleshooting

### Plugin Not Loading
1. Check `enabledPlugins` includes `design-forge@local`
2. Verify plugin is in `~/.claude/plugins/design-forge/`
3. Restart Claude Code

### Commands Not Appearing
1. Run `claude skills list` to verify skills loaded
2. Check commands are in `commands/` directory
3. Verify YAML frontmatter syntax

### Stitch Not Working
1. Verify `STITCH_API_KEY` is set
2. Check MCP server configuration
3. Run `/mcp` to verify Stitch is connected

### Arkived Integration Not Working
1. Ensure project has `CLAUDE.md` with Arkived references
2. Check Arkived plugin is enabled
3. Verify project structure matches Arkived conventions

## Requirements

- Claude Code with plugin support
- Node.js 18+
- Stitch API key (for visual generation)
- Cloudflare account (for backend)

## License

MIT

## Version History

### v2.0.0
- Complete rebuild with self-contained skills
- Added Cloudflare integration
- Added Arkived bridge
- 7 skills, 6 commands, 5 agents
- No external dependencies

### v1.0.0
- Initial release
- Basic design-to-code workflow
- External skill dependencies
