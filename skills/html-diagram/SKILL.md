---
name: html-diagram
description: Create HTML/CSS diagram files that make visual arguments. Use when the user wants to visualize workflows, architectures, or concepts as standalone HTML files. Make sure to use this skill whenever the user mentions HTML diagrams, CSS-based visualizations, responsive diagrams, or wants a browser-viewable diagram that doesn't need Excalidraw.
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
  font-family: 'Inter', 'Segoe UI', sans-serif;
  color: <title text color from palette>;
}
code, pre, .mono {
  font-family: 'Cascadia Code', 'Fira Code', monospace;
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
6. **Font**: Inter/sans-serif for text, Cascadia Code/monospace for code?
7. **Responsive**: Flexbox/Grid based, not absolute positioning?

### Visual Validation
8. **Rendered to PNG**: Diagram has been rendered and inspected?
9. **No overflow**: Text fits, no clipping?
10. **Balanced**: Consistent spacing, no lopsided regions?
11. **Readable**: Text legible at rendered size?
