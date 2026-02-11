# Compound Engineering Plugin - Codex Compatibility

This plugin is compatible with **Codex** (OpenAI's coding agent) and other AI coding tools.

## Installation for Codex

### Option 1: Direct Clone

```bash
git clone https://github.com/clawdbotinstaller/compound-engineering-plugin.git ~/.codex/plugins/compound-engineering
```

### Option 2: Using the Conversion CLI

```bash
# Install the conversion tool
npm install -g @every-env/compound-plugin

# Convert and install to Codex format
compound-plugin install compound-engineering --to codex
```

## Command Mapping

All commands use the `/arkived:` prefix for namespacing:

| Command | Description |
|---------|-------------|
| `/arkived:brainstorm` | Explore requirements before planning |
| `/arkived:plan` | Create implementation plans |
| `/arkived:deepen-plan` | Enhance plans with research |
| `/arkived:work` | Execute plans with subagents |
| `/arkived:review` | Multi-agent code review |
| `/arkived:compound` | Document learnings to memory |
| `/arkived:insights` | Usage report + knowledge capture |
| `/arkived:test-browser` | Browser testing |
| `/arkived:feature-video` | Record feature walkthroughs |
| `/arkived:resolve-todos` | Resolve TODOs in parallel |
| `/arkived:lfg` | Full autonomous workflow |
| `/arkived:slfg` | Swarm-enabled workflow |

## Available Agents

Agents are invoked with `@agentname`:

- `@design-reviewer` - UI/UX consistency
- `@performance-guardian` - Performance optimization
- `@code-simplifier` - Code quality
- `@mass-change` - Bulk operations
- `@latex-validator` - Math content validation
- `@docs-maintainer` - Documentation updates
- `@skill-router` - Task classification
- `@arkived-orchestrator` - Complex orchestration

## Workflow

The standard compound engineering workflow:

```
Plan → Work → Review → Compound → Repeat
```

1. **Plan** (`/arkived:plan`) - Create detailed implementation plans
2. **Work** (`/arkived:work`) - Execute with parallel subagents
3. **Review** (`/arkived:review`) - Multi-agent code review
4. **Compound** (`/arkived:compound`) - Capture learnings

## Configuration

### Environment Variables

```bash
# Optional: Set your OpenAI API key for enhanced agent capabilities
export OPENAI_API_KEY=sk-...

# Optional: Set Context7 MCP for documentation lookup
export CONTEXT7_MCP_URL=https://mcp.context7.com/mcp
```

### Project Setup

Create a `.claude/` directory in your project root:

```
your-project/
├── .claude/
│   ├── memory/          # Persistent knowledge storage
│   │   ├── patterns/    # Reusable code patterns
│   │   ├── learnings/   # Project learnings
│   │   └── decisions/   # Architecture decisions
│   └── settings.json    # Plugin configuration
├── src/
└── ...
```

## Usage Examples

### Planning a Feature

```bash
# Start with brainstorming (if requirements are unclear)
codex /arkived:brainstorm "User authentication system"

# Create a plan
codex /arkived:plan "Build OAuth2 authentication with Google and GitHub"

# Deepen the plan with research
codex /arkived:deepen-plan docs/plans/2026-02-11-auth-plan.md
```

### Implementing

```bash
# Execute the plan
codex /arkived:work docs/plans/2026-02-11-auth-plan.md
```

### Reviewing

```bash
# Code review after implementation
codex /arkived:review

# Browser testing
codex /arkived:test-browser

# Resolve any TODOs
codex /arkived:resolve-todos
```

### Documenting

```bash
# Capture learnings
codex /arkived:compound "OAuth2 implementation patterns"

# Run insights (auto-triggers at 5% context)
codex /arkived:insights
```

## Full Autonomous Workflow

Use `/arkived:lfg` for complete hands-off execution:

```bash
codex /arkived:lfg "Build a React component library with Storybook"
```

This runs the entire workflow: brainstorm → plan → deepen → work → review → test → video.

## Troubleshooting

### Commands Not Found

Ensure the plugin is properly installed:

```bash
# Verify installation
ls ~/.codex/plugins/compound-engineering/commands/

# Should show: brainstorm.md, plan.md, work.md, etc.
```

### Agents Not Responding

Check agent configuration:

```bash
# List available agents
ls ~/.codex/plugins/compound-engineering/agents/
```

### Memory Not Persisting

Ensure `.claude/memory/` directory exists and is writable:

```bash
mkdir -p .claude/memory/{patterns,learnings,decisions}
```

## Support

- **Issues**: https://github.com/clawdbotinstaller/compound-engineering-plugin/issues
- **Documentation**: https://github.com/clawdbotinstaller/compound-engineering-plugin/blob/main/README.md
- **Examples**: See `examples/` directory in this repo

## License

MIT - See LICENSE file for details
