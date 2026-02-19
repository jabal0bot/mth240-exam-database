# DesignForge Plugin - Settings Update

To enable the DesignForge plugin, add the following to your `.claude/settings.json`:

## Option 1: Add to existing enabledPlugins

If you already have an `enabledPlugins` section, add this line:

```json
"design-forge@local": true
```

Example:
```json
{
  "enabledPlugins": {
    "compound-engineering@local": true,
    "design-forge@local": true,
    "frontend-design@claude-plugins-official": true
  }
}
```

## Option 2: Full Settings Addition

If you don't have `enabledPlugins`, add the entire section:

```json
{
  "enabledPlugins": {
    "design-forge@local": true
  }
}
```

## Location

Your settings file should be at:
- Project-specific: `/Users/muadhsambul/conductor/workspaces/exam-prep-platform/paris/.claude/settings.json`
- Global: `~/.claude/settings.json`

## After Adding

1. Save the settings file
2. Restart Claude Code
3. Test with: `/forge --help`

## Verify Installation

Run these commands to verify:
```bash
# Check plugin is recognized
claude skills list | grep design-forge

# Check commands are available
/help | grep forge
```
