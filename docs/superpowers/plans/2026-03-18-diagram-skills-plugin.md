# `diagram-skills` Plugin Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restructure the excalidraw-diagram-skill repo into a Claude Code plugin with two skills (excalidraw-diagram + html-diagram), shared palette, and standardized output paths.

**Architecture:** Plugin with `.claude-plugin/plugin.json` manifest, shared `references/` at root for palette and renderers, skill-specific content under `skills/<name>/`. Both skills produce HTML/Excalidraw + PNG output into `diagrams/<thema>/<format>/`.

**Tech Stack:** Claude Code Plugin System, Excalidraw, HTML/CSS, Python (Playwright for rendering)

**Spec:** `docs/superpowers/specs/2026-03-18-diagram-skills-plugin-design.md`

---

## File Structure

### Create
- `.claude-plugin/plugin.json` — Plugin manifest
- `skills/excalidraw-diagram/SKILL.md` — Moved + updated from root `SKILL.md`
- `skills/excalidraw-diagram/references/element-templates.md` — Moved from `references/`
- `skills/excalidraw-diagram/references/json-schema.md` — Moved from `references/`
- `skills/html-diagram/SKILL.md` — New HTML diagram skill
- `references/render_html.py` — New HTML→PNG renderer

### Modify
- `references/color-palette.md` — No changes needed (already updated)
- `references/render_excalidraw.py` — Update setup instructions in error messages
- `references/render_template.html` — No changes needed
- `references/pyproject.toml` — No changes needed
- `README.md` — Complete rewrite for plugin
- `.gitignore` — Add `diagrams/` and test artifacts

### Delete
- `SKILL.md` (root) — Moved to `skills/excalidraw-diagram/`
- `dreisaeulen-modell.excalidraw` — Test artifact
- `dreisaeulen-modell.png` — Test artifact
- `dreisaeulen-modell.html` — Test artifact
- `dreisaeulen-html.png` — Test artifact
- `.playwright-mcp/` — Test artifact
- `.claude/` — Session artifact

---

### Task 1: Cleanup test artifacts

**Files:**
- Delete: `dreisaeulen-modell.excalidraw`, `dreisaeulen-modell.png`, `dreisaeulen-modell.html`, `dreisaeulen-html.png`, `.playwright-mcp/`, `.claude/`

- [ ] **Step 1: Remove test artifacts**

```bash
cd /Users/volkermeyer/claudecustomizing/plugins/excalidraw-diagram-skill
rm -f dreisaeulen-modell.excalidraw dreisaeulen-modell.png dreisaeulen-modell.html dreisaeulen-html.png
rm -rf .playwright-mcp .claude
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "chore: remove test artifacts from brainstorming session"
```

---

### Task 2: Create plugin manifest

**Files:**
- Create: `.claude-plugin/plugin.json`

- [ ] **Step 1: Create `.claude-plugin/` directory**

```bash
mkdir -p .claude-plugin
```

- [ ] **Step 2: Write `plugin.json`**

Create `.claude-plugin/plugin.json`:

```json
{
  "name": "diagram-skills",
  "description": "Create beautiful dark-mode diagrams as Excalidraw JSON or HTML/CSS. Visual argument diagrams with hand-drawn aesthetics, automatic PNG rendering, and shared brand palette.",
  "version": "1.0.0",
  "author": {
    "name": "Volker Meyer"
  }
}
```

- [ ] **Step 3: Commit**

```bash
git add .claude-plugin/plugin.json
git commit -m "feat: add plugin manifest for diagram-skills"
```

---

### Task 3: Move excalidraw skill files to plugin structure

**Files:**
- Create: `skills/excalidraw-diagram/SKILL.md` (moved from root)
- Create: `skills/excalidraw-diagram/references/element-templates.md` (moved from `references/`)
- Create: `skills/excalidraw-diagram/references/json-schema.md` (moved from `references/`)
- Delete: `SKILL.md` (root)
- Delete: `references/element-templates.md`
- Delete: `references/json-schema.md`

- [ ] **Step 1: Create skill directories**

```bash
mkdir -p skills/excalidraw-diagram/references
```

- [ ] **Step 2: Move files**

```bash
mv SKILL.md skills/excalidraw-diagram/SKILL.md
mv references/element-templates.md skills/excalidraw-diagram/references/element-templates.md
mv references/json-schema.md skills/excalidraw-diagram/references/json-schema.md
```

- [ ] **Step 3: Update paths in `skills/excalidraw-diagram/SKILL.md`**

Replace all path references:
- `references/color-palette.md` → `../../references/color-palette.md`
- `references/element-templates.md` → `references/element-templates.md` (stays relative, now skill-local)
- `references/json-schema.md` → `references/json-schema.md` (stays relative, now skill-local)
- Render command: `cd .claude/skills/excalidraw-diagram/references` → `cd <plugin-root>/references` (use generic path)
- Setup command: same update

Also update the output path instructions. Add a section at the top of the workflow:

```markdown
## Output Convention

Always save generated diagrams to:
```
diagrams/<thema>/excalidraw/<thema>.excalidraw
diagrams/<thema>/excalidraw/<thema>.png
```
Where `<thema>` is derived from the user's request in kebab-case.
Create the directory structure if it doesn't exist.
Always generate both the `.excalidraw` file AND the `.png` render.
```

- [ ] **Step 4: Verify no broken references remain**

```bash
grep -n "references/" skills/excalidraw-diagram/SKILL.md | head -20
```

Check that color-palette points to `../../references/`, element-templates and json-schema point to `references/` (skill-local), and render commands point to `../../references/`.

- [ ] **Step 5: Commit**

```bash
git add skills/excalidraw-diagram/
git rm SKILL.md
git rm references/element-templates.md references/json-schema.md
git commit -m "refactor: move excalidraw skill into plugin structure"
```

---

### Task 4: Update render_excalidraw.py error messages

**Files:**
- Modify: `references/render_excalidraw.py`

- [ ] **Step 1: Update setup instructions in error messages**

Replace the two occurrences of `.claude/skills/excalidraw-diagram/references` in error messages with a generic path:

```python
# Line ~84: ImportError message
print("Run: cd <plugin-root>/references && uv sync && uv run playwright install chromium", file=sys.stderr)

# Line ~132: Chromium not installed message
print("Run: cd <plugin-root>/references && uv run playwright install chromium", file=sys.stderr)
```

Also update the module docstring (lines 4-9) to reflect new paths:

```python
"""Render Excalidraw JSON to PNG using Playwright + headless Chromium.

Usage:
    cd <plugin-root>/references
    uv run python render_excalidraw.py <path-to-file.excalidraw> [--output path.png] [--scale 2] [--width 1920]

First-time setup:
    cd <plugin-root>/references
    uv sync
    uv run playwright install chromium
"""
```

- [ ] **Step 2: Commit**

```bash
git add references/render_excalidraw.py
git commit -m "fix: update path references in render_excalidraw.py"
```

---

### Task 5: Create `render_html.py`

**Files:**
- Create: `references/render_html.py`

- [ ] **Step 1: Write `render_html.py`**

Create `references/render_html.py`:

```python
"""Render HTML file to PNG using Playwright + headless Chromium.

Usage:
    cd <plugin-root>/references
    uv run python render_html.py <path-to-file.html> [--output path.png] [--scale 2] [--width 1920]

First-time setup:
    cd <plugin-root>/references
    uv sync
    uv run playwright install chromium
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path


def render(
    html_path: Path,
    output_path: Path | None = None,
    scale: int = 2,
    max_width: int = 1920,
) -> Path:
    """Render an HTML file to PNG. Returns the output PNG path."""
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print("ERROR: playwright not installed.", file=sys.stderr)
        print("Run: cd <plugin-root>/references && uv sync && uv run playwright install chromium", file=sys.stderr)
        sys.exit(1)

    if output_path is None:
        output_path = html_path.with_suffix(".png")

    html_url = html_path.resolve().as_uri()

    with sync_playwright() as p:
        try:
            browser = p.chromium.launch(headless=True)
        except Exception as e:
            if "Executable doesn't exist" in str(e) or "browserType.launch" in str(e):
                print("ERROR: Chromium not installed for Playwright.", file=sys.stderr)
                print("Run: cd <plugin-root>/references && uv run playwright install chromium", file=sys.stderr)
                sys.exit(1)
            raise

        page = browser.new_page(
            viewport={"width": max_width, "height": 1080},
            device_scale_factor=scale,
        )

        page.goto(html_url, wait_until="networkidle")

        # Wait for fonts to load
        page.wait_for_function(
            "document.fonts.ready.then(() => true)",
            timeout=15000,
        )

        # Small delay for final render
        page.wait_for_timeout(500)

        # Screenshot full page
        page.screenshot(path=str(output_path), full_page=True)
        browser.close()

    return output_path


def main() -> None:
    parser = argparse.ArgumentParser(description="Render HTML to PNG")
    parser.add_argument("input", type=Path, help="Path to HTML file")
    parser.add_argument("--output", "-o", type=Path, default=None, help="Output PNG path (default: same name with .png)")
    parser.add_argument("--scale", "-s", type=int, default=2, help="Device scale factor (default: 2)")
    parser.add_argument("--width", "-w", type=int, default=1920, help="Max viewport width (default: 1920)")
    args = parser.parse_args()

    if not args.input.exists():
        print(f"ERROR: File not found: {args.input}", file=sys.stderr)
        sys.exit(1)

    png_path = render(args.input, args.output, args.scale, args.width)
    print(str(png_path))


if __name__ == "__main__":
    main()
```

- [ ] **Step 2: Test that the script runs**

```bash
cd /Users/volkermeyer/claudecustomizing/plugins/excalidraw-diagram-skill/references
uv run python render_html.py --help
```

Expected: Help text with arguments list.

- [ ] **Step 3: Commit**

```bash
git add references/render_html.py
git commit -m "feat: add HTML-to-PNG renderer using Playwright"
```

---

### Task 6: Create html-diagram SKILL.md

**Files:**
- Create: `skills/html-diagram/SKILL.md`

- [ ] **Step 1: Create skill directory**

```bash
mkdir -p skills/html-diagram
```

- [ ] **Step 2: Write `skills/html-diagram/SKILL.md`**

Create the file with the following content. This is the core of the new skill — the design methodology for HTML/CSS diagrams. It mirrors the excalidraw skill's philosophy but uses HTML/CSS as the medium.

```markdown
---
name: html-diagram
description: Create HTML/CSS diagram files that make visual arguments. Use when the user wants to visualize workflows, architectures, or concepts as standalone HTML files.
---

# HTML Diagram Creator

Generate standalone `.html` diagram files that **argue visually**, not just display information.

## When to Use HTML vs Excalidraw

| Use HTML Diagrams When... | Use Excalidraw When... |
|---|---|
| You want responsive, fluid layouts | You need precise freeform positioning |
| Text-heavy content with structure | Shape-heavy content with many arrows |
| Clean CSS-based styling | Hand-drawn sketch aesthetic |
| Opening directly in any browser | Editing in Excalidraw app later |

## Customization

**All colors and brand-specific styles live in one shared file:** `../../references/color-palette.md`. Read it before generating any diagram. Use it as the single source of truth for all color choices.

---

## Core Philosophy

**Diagrams should ARGUE, not DISPLAY.**

Same principles as the Excalidraw skill:
- **The Isomorphism Test**: Structure alone should communicate the concept
- **The Education Test**: The diagram should teach, not just label

---

## HTML Diagram Principles

### Single-File Architecture
Every diagram is ONE self-contained HTML file:
- Inline `<style>` block (no external CSS)
- Google Fonts loaded via `@import`
- Optional inline SVG for arrows/connectors
- No JavaScript required (pure CSS layouts)

### Default Styling
```css
/* Always start with these defaults — pull actual values from color-palette.md */
body {
  background: <canvas background from palette>;
  font-family: 'Caveat', cursive;
  color: <title text color from palette>;
}
```

### Typography Hierarchy
Use font size and color to create hierarchy (from color-palette.md):
- **Titles**: Large (2.5-3.5rem), title color from palette
- **Subtitles**: Medium (1.5-2rem), subtitle color from palette
- **Body/Details**: Standard (1.2-1.5rem), body/detail color from palette
- **Metadata**: Small (0.9-1.1rem), muted color from palette

### Color as Meaning
Every color choice must come from `../../references/color-palette.md`:
- Use semantic shape colors for containers (fill for background, stroke for border)
- Use text hierarchy colors for free-floating text
- Use evidence artifact colors for code/data blocks
- Do not invent new colors

---

## Layout Patterns

### Pillar/Column Layout
Side-by-side columns for parallel concepts. Use CSS Flexbox.
```css
.pillars { display: flex; gap: 20px; align-items: flex-end; }
.pillar { flex: 1; border: 2px solid; border-radius: 16px; }
```
Good for: strategies, comparisons, parallel processes.
Stepping effect: use `margin-bottom` increments to show progression.

### Timeline/Flow Layout
Sequential steps along an axis. Horizontal or vertical.
```css
.timeline { display: flex; align-items: center; gap: 40px; }
.step { position: relative; }
.connector { width: 40px; height: 2px; background: white; }
```
Good for: processes, roadmaps, sequences, histories.

### Hub-and-Spoke Layout
Central element with radiating connections. Use CSS Grid or absolute positioning.
```css
.hub-layout { display: grid; grid-template: repeat(3, 1fr) / repeat(3, 1fr); place-items: center; }
.hub { grid-area: 2 / 2; }
```
Good for: architectures, dependency maps, organizational charts.

### Card Grid Layout
Cards arranged in a responsive grid.
```css
.card-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 24px; }
```
Good for: feature overviews, team structures, catalogs.

### Comparison Layout
Two sides with clear contrast.
```css
.comparison { display: grid; grid-template-columns: 1fr auto 1fr; }
.divider { width: 2px; background: #666; }
```
Good for: before/after, pros/cons, option A vs B.

---

## Connectors and Arrows

Use inline SVG for arrows between elements:
```html
<svg class="arrow" viewBox="0 0 50 60" fill="none" stroke="#ffffff" stroke-width="2.5"
     stroke-linecap="round" stroke-linejoin="round">
  <line x1="5" y1="50" x2="40" y2="10" />
  <polyline points="30,8 40,10 38,21" />
</svg>
```

For simple connectors (horizontal/vertical lines), prefer CSS borders or pseudo-elements over SVG.

---

## Design Process

### Step 1: Assess Depth
Same as Excalidraw: Simple/Conceptual vs Comprehensive/Technical.

### Step 2: Choose Layout Pattern
Pick the pattern that mirrors the concept's behavior (same mapping as Excalidraw visual patterns).

### Step 3: Plan the Structure
Sketch the HTML structure mentally before writing:
- What are the major sections?
- Which layout pattern fits each section?
- Where do connectors/arrows go?

### Step 4: Generate HTML
Write the complete HTML file. Pull all colors from the shared palette.

### Step 5: Render & Validate (MANDATORY)
After generating the HTML, you MUST render and visually validate:

```bash
cd <plugin-root>/references && uv run python render_html.py <path-to-file.html>
```

Then use the **Read tool** on the resulting PNG to view it.

### The Render Loop
1. **Render & View** — Run render script, Read the PNG
2. **Check layout** — spacing, alignment, text sizing, overall balance
3. **Fix** — Edit the HTML/CSS
4. **Re-render** — Repeat until the diagram looks right

### Step 6: Deliver
Both files (`.html` + `.png`) are the deliverables.

---

## Output Convention

Always save generated diagrams to:
```
diagrams/<thema>/html/<thema>.html
diagrams/<thema>/html/<thema>.png
```
Where `<thema>` is derived from the user's request in kebab-case.
Create the directory structure if it doesn't exist.
Always generate both the `.html` file AND the `.png` render.

---

## Setup

If the render script hasn't been set up yet:
```bash
cd <plugin-root>/references
uv sync
uv run playwright install chromium
```

---

## Quality Checklist

### Conceptual
1. **Isomorphism**: Does visual structure mirror the concept?
2. **Argument**: Does the diagram SHOW something text alone couldn't?
3. **Variety**: Different visual patterns for different concepts?

### Technical
4. **Single file**: Self-contained HTML, no external dependencies (except Google Fonts)?
5. **Palette colors**: All colors from shared `color-palette.md`?
6. **Font**: Caveat (hand-drawn) as default?
7. **Responsive**: Flexbox/Grid based, not absolute positioning?

### Visual Validation
8. **Rendered to PNG**: Diagram has been rendered and inspected?
9. **No overflow**: Text fits, no clipping?
10. **Balanced**: Consistent spacing, no lopsided regions?
11. **Readable**: Text legible at rendered size?
```

- [ ] **Step 3: Commit**

```bash
git add skills/html-diagram/SKILL.md
git commit -m "feat: add html-diagram skill with design methodology"
```

---

### Task 7: Update .gitignore

**Files:**
- Modify: `.gitignore`

- [ ] **Step 1: Update `.gitignore`**

Replace contents of `.gitignore` with:

```
# Python
__pycache__/
*.pyc
.venv/

# Playwright
.playwright-mcp/

# Generated diagrams (project-specific, not plugin content)
diagrams/

# Test artifacts
*.png
!references/*.png

# Claude Code session
.claude/
```

- [ ] **Step 2: Commit**

```bash
git add .gitignore
git commit -m "chore: update .gitignore for plugin structure"
```

---

### Task 8: Rewrite README.md

**Files:**
- Modify: `README.md`

- [ ] **Step 1: Write new README.md**

Complete rewrite covering:
- Plugin name and description
- Both skills with usage examples
- Installation (`claude --plugin-dir ./diagram-skills` or marketplace)
- Setup (uv sync, playwright install)
- Customization (color palette)
- Output convention (`diagrams/<thema>/<format>/`)
- File structure overview

- [ ] **Step 2: Commit**

```bash
git add README.md
git commit -m "docs: rewrite README for diagram-skills plugin"
```

---

### Task 9: Test plugin locally

**Files:** None (verification only)

- [ ] **Step 1: Verify plugin structure**

```bash
cd /Users/volkermeyer/claudecustomizing/plugins/excalidraw-diagram-skill
find . -not -path './.git/*' -not -path './docs/*' -not -path './.venv/*' -not -path './__pycache__/*' | sort
```

Expected structure:
```
.
./.claude-plugin
./.claude-plugin/plugin.json
./.gitignore
./README.md
./references
./references/color-palette.md
./references/pyproject.toml
./references/render_excalidraw.py
./references/render_html.py
./references/render_template.html
./skills
./skills/excalidraw-diagram
./skills/excalidraw-diagram/SKILL.md
./skills/excalidraw-diagram/references
./skills/excalidraw-diagram/references/element-templates.md
./skills/excalidraw-diagram/references/json-schema.md
./skills/html-diagram
./skills/html-diagram/SKILL.md
```

- [ ] **Step 2: Test plugin loading**

```bash
claude --plugin-dir /Users/volkermeyer/claudecustomizing/plugins/excalidraw-diagram-skill --print-plugins 2>&1 | head -20
```

Verify `diagram-skills` appears with both skills.

- [ ] **Step 3: Test render_html.py works**

Create a minimal test HTML, render it, verify PNG output:

```bash
cd /Users/volkermeyer/claudecustomizing/plugins/excalidraw-diagram-skill/references
echo '<html><body style="background:#1e1e1e;color:white;font-size:48px;padding:80px">Test</body></html>' > /tmp/test-diagram.html
uv run python render_html.py /tmp/test-diagram.html --output /tmp/test-diagram.png
ls -la /tmp/test-diagram.png
rm /tmp/test-diagram.html /tmp/test-diagram.png
```

Expected: PNG file exists with non-zero size.

- [ ] **Step 4: Commit any final fixes**

Only if something needed fixing in the previous steps.
