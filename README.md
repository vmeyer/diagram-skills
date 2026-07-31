# diagram-skills

A Claude Code plugin with two skills for creating beautiful dark-mode diagrams that **argue visually**, not just display information.

## Skills

### excalidraw-diagram
Generate `.excalidraw` JSON files with hand-drawn aesthetics. Best for shape-heavy diagrams with arrows, freeform positioning, and the Excalidraw sketch style.

> "Create an Excalidraw diagram showing how the AG-UI protocol streams events from an AI agent to a frontend UI"

### html-diagram
Generate standalone `.html` diagram files with clean CSS layouts. Best for text-heavy content, responsive layouts, and diagrams that open directly in any browser.

> "Create an HTML diagram comparing the three-pillar model of sustainability"

## Installation

### As a Claude Code Plugin

```bash
claude plugin add /path/to/diagram-skills
```

Or clone and add directly:

```bash
git clone https://github.com/coleam00/excalidraw-diagram-skill.git diagram-skills
claude plugin add ./diagram-skills
```

## Setup

Both skills include a Playwright-based render pipeline for visual validation. Set it up once:

**Option A: Ask your agent**

> "Set up the diagram skills renderer."

**Option B: Manual**

```bash
cd <plugin-root>/references
uv sync
uv run playwright install chromium
```

The Excalidraw renderer is fully local: `references/vendor/excalidraw.bundle.mjs`
and `references/vendor/excalidraw-assets/` are vendored, so no esm.sh/CDN request
is made at render time. See `references/vendor/README.md` to regenerate them.

## Customization

All colors and brand styles live in a single file: `references/color-palette.md`. Edit it to match your brand — every diagram will follow your palette.

## Output Convention

Generated diagrams are saved to:
```
diagrams/<topic>/excalidraw/<topic>.excalidraw + .png
diagrams/<topic>/html/<topic>.html + .png
```

## File Structure

```
diagram-skills/
  .claude-plugin/
    plugin.json                         # Plugin manifest
  skills/
    excalidraw-diagram/
      SKILL.md                          # Excalidraw design methodology + workflow
      references/
        element-templates.md            # JSON templates for each element type
        json-schema.md                  # Excalidraw JSON format reference
    html-diagram/
      SKILL.md                          # HTML/CSS diagram design methodology
  references/
    color-palette.md                    # Brand colors (edit to customize)
    render_excalidraw.py                # Render .excalidraw to PNG
    render_html.py                      # Render .html to PNG
    render_template.html                # Browser template for Excalidraw rendering
    pyproject.toml                      # Python dependencies (playwright)
```
