---
name: Markdown Editor
description: This skill should be used when the user asks to "create a markdown file", "edit markdown", "open markdown editor", "use markdown.new", or wants to write markdown in an external editor. Opens markdown files in dillinger.io for easy editing with live preview.
version: 1.0.0
---

# Markdown Editor Skill

Open markdown files in an online editor (dillinger.io) for easy editing with live preview.

## When to Use

- User wants to create a new markdown file in an external editor
- User wants to edit existing markdown in a WYSIWYG editor
- User mentions "markdown.new" or similar services
- User wants a live preview while writing markdown

## How to Use

### Creating New Markdown

When the user wants to create markdown in an external editor:

1. Open browser to: `https://dillinger.io/`
2. Let user edit with live preview
3. When done, copy content and save to file

### Editing Existing Markdown

When the user wants to edit an existing markdown file:

1. Read the file content
2. Open browser to: `https://dillinger.io/`
3. Paste content into the editor
4. Let user make edits with live preview
5. When done, copy updated content and save back to file

## Browser Commands

Use Playwright MCP to open and interact with the editor:

```bash
# Navigate to dillinger.io
mcp__plugin_playwright_playwright__browser_navigate
url: https://dillinger.io/
```

## Workflow

1. **New File**: Open dillinger.io → User edits → Copy result → Save to specified path
2. **Edit File**: Read file → Open dillinger.io → Paste content → User edits → Save back

## Alternative Services

If dillinger.io is unavailable, use these alternatives:
- https://stackedit.io/app#
- https://hackmd.io/
- https://jbt.github.io/markdown-editor/

## Web Research with markdown.new

**CRITICAL RULE**: When the user asks you to research something and you need to fetch content from a URL, **ALWAYS prepend `markdown.new/` before the URL**.

**Pattern**: `markdown.new/URL`

**Example**:
- User asks: "Research what's on https://x.com/jumperz/status/2020305891430428767"
- You fetch: `markdown.new/https://x.com/jumperz/status/2020305891430428767`

**Applies to**:
- Any URL the user asks you to visit/read
- Links found during research that you need to fetch
- Any web content you need to convert to markdown for analysis

**DO NOT** visit URLs directly - always use the `markdown.new/` prefix to convert them to readable markdown first.

## Notes

- dillinger.io provides live preview, export to multiple formats
- No account required
- Content is stored in browser localStorage (not server)
- User must copy final content when done editing
