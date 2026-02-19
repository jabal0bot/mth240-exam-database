#!/bin/bash

# DesignForge Plugin Installation Script
# Usage: ./install.sh [install_path]

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}=== DesignForge Plugin Installer ===${NC}"
echo ""

# Determine installation path
if [ -z "$1" ]; then
    INSTALL_PATH="$HOME/.claude/plugins/design-forge"
    echo -e "Installing to: ${YELLOW}$INSTALL_PATH${NC}"
else
    INSTALL_PATH="$1"
    echo -e "Installing to: ${YELLOW}$INSTALL_PATH${NC}"
fi

# Get script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
PLUGIN_SOURCE="$SCRIPT_DIR/design-forge-v2"

# Check source exists
if [ ! -d "$PLUGIN_SOURCE" ]; then
    echo -e "${RED}Error: Plugin source not found at $PLUGIN_SOURCE${NC}"
    echo "Make sure you're running this script from the design-forge-plugin directory"
    exit 1
fi

# Backup existing installation
if [ -d "$INSTALL_PATH" ]; then
    BACKUP_PATH="${INSTALL_PATH}.backup.$(date +%Y%m%d_%H%M%S)"
    echo -e "${YELLOW}Existing installation found. Backing up to:${NC} $BACKUP_PATH"
    mv "$INSTALL_PATH" "$BACKUP_PATH"
fi

# Create parent directory if needed
mkdir -p "$(dirname "$INSTALL_PATH")"

# Copy plugin files
echo -e "${BLUE}Copying plugin files...${NC}"
cp -r "$PLUGIN_SOURCE" "$INSTALL_PATH"

# Verify installation
echo -e "${BLUE}Verifying installation...${NC}"
if [ -f "$INSTALL_PATH/.claude-plugin/plugin.json" ]; then
    PLUGIN_NAME=$(cat "$INSTALL_PATH/.claude-plugin/plugin.json" | grep '"name"' | cut -d'"' -f4)
    echo -e "${GREEN}✓ Plugin manifest found: $PLUGIN_NAME${NC}"
else
    echo -e "${RED}✗ Plugin manifest not found${NC}"
    exit 1
fi

# Count components
SKILL_COUNT=$(find "$INSTALL_PATH/skills" -name "SKILL.md" | wc -l)
COMMAND_COUNT=$(find "$INSTALL_PATH/commands" -name "*.md" | wc -l)
AGENT_COUNT=$(find "$INSTALL_PATH/agents" -name "*.md" | wc -l)

echo -e "${GREEN}✓ Skills installed: $SKILL_COUNT${NC}"
echo -e "${GREEN}✓ Commands installed: $COMMAND_COUNT${NC}"
echo -e "${GREEN}✓ Agents installed: $AGENT_COUNT${NC}"

# Check for settings file
echo ""
echo -e "${BLUE}=== Settings Configuration ===${NC}"

PROJECT_SETTINGS="$SCRIPT_DIR/../.claude/settings.json"
GLOBAL_SETTINGS="$HOME/.claude/settings.json"

if [ -f "$PROJECT_SETTINGS" ]; then
    echo -e "Project settings found at: ${YELLOW}$PROJECT_SETTINGS${NC}"
    SETTINGS_FILE="$PROJECT_SETTINGS"
elif [ -f "$GLOBAL_SETTINGS" ]; then
    echo -e "Global settings found at: ${YELLOW}$GLOBAL_SETTINGS${NC}"
    SETTINGS_FILE="$GLOBAL_SETTINGS"
else
    echo -e "${YELLOW}No settings file found. You'll need to manually add the plugin to your settings.${NC}"
    SETTINGS_FILE=""
fi

# Update settings if found
if [ -n "$SETTINGS_FILE" ]; then
    echo -e "${BLUE}Updating settings file...${NC}"

    # Check if enabledPlugins exists
    if grep -q '"enabledPlugins"' "$SETTINGS_FILE"; then
        # Check if design-forge already enabled
        if grep -q '"design-forge@local"' "$SETTINGS_FILE"; then
            echo -e "${YELLOW}design-forge@local already in enabledPlugins${NC}"
        else
            # Add design-forge to enabledPlugins
            # This is a simple approach - might need manual adjustment
            echo -e "${YELLOW}Please manually add design-forge@local to your enabledPlugins${NC}"
            echo "Add this line to your enabledPlugins section:"
            echo -e "${GREEN}\"design-forge@local\": true${NC}"
        fi
    else
        echo -e "${YELLOW}No enabledPlugins section found in settings${NC}"
        echo "Add this to your settings.json:"
        echo -e "${GREEN}\"enabledPlugins\": {${NC}"
        echo -e "${GREEN}  \"design-forge@local\": true${NC}"
        echo -e "${GREEN}}${NC}"
    fi
fi

# Environment check
echo ""
echo -e "${BLUE}=== Environment Configuration ===${NC}"

if [ -z "$STITCH_API_KEY" ]; then
    echo -e "${YELLOW}⚠ STITCH_API_KEY not set${NC}"
    echo "Set it with: export STITCH_API_KEY=your_key_here"
    echo "Add to your shell profile for persistence:"
    echo -e "${GREEN}echo 'export STITCH_API_KEY=\"your_key_here\"' >> ~/.zshrc${NC}"
else
    echo -e "${GREEN}✓ STITCH_API_KEY is set${NC}"
fi

# Summary
echo ""
echo -e "${BLUE}=== Installation Summary ===${NC}"
echo -e "${GREEN}✓ DesignForge plugin installed successfully!${NC}"
echo ""
echo "Installation path: $INSTALL_PATH"
echo ""
echo "Next steps:"
echo "1. Add to your .claude/settings.json:"
echo -e "   ${GREEN}\"design-forge@local\": true${NC}"
echo "2. Restart Claude Code"
echo "3. Test with: /forge --help"
echo ""
echo "Available commands:"
echo "  /forge         - Complete design-to-code workflow"
echo "  /design-system - Create design system"
echo "  /stitch        - Generate visual designs"
echo "  /convert       - Convert to React"
echo "  /sync          - Backend integration"
echo "  /audit         - Quality audit"
echo ""
echo -e "${GREEN}Happy designing! 🎨${NC}"
