# Color Palette & Brand Style

**This is the single source of truth for all colors and brand-specific styles.** To customize diagrams for your own brand, edit this file — everything else in the skill is universal.

**Theme: Dark Mode with Orange-Red accents.**

---

## Shape Colors (Semantic)

Colors encode meaning, not decoration. Each semantic purpose has a fill/stroke pair. On a dark canvas, fills are deep/muted and strokes are bright for contrast.

| Semantic Purpose | Fill | Stroke |
|------------------|------|--------|
| Primary/Neutral | `#2a2a2a` | `#ffffff` |
| Secondary | `#333333` | `#cccccc` |
| Tertiary | `#3d3d3d` | `#999999` |
| Start/Foundation | `#1e3a5f` | `#60a5fa` |
| Process/Action | `#4a2800` | `#f97316` |
| Highlight/Accent | `#4a3800` | `#fbbf24` |
| End/Success | `#14532d` | `#22c55e` |
| Decision | `#4a1500` | `#ef4444` |
| Warning/Reset | `#4a0000` | `#f87171` |
| AI/LLM | `#3b1f7a` | `#a78bfa` |
| Inactive/Disabled | `#2a2a2a` | `#666666` (use dashed stroke) |
| Error | `#4a0000` | `#f87171` |

**Rule**: On dark backgrounds, use deep muted fills with bright strokes for contrast. The stroke carries the color identity, the fill provides subtle depth. Primary accent progression: Blue → Orange → Amber/Gold.

---

## Text Colors (Hierarchy)

Use color on free-floating text to create visual hierarchy without containers. All text must be legible on the dark canvas.

| Level | Color | Use For |
|-------|-------|---------|
| Title | `#ffffff` | Section headings, major labels |
| Subtitle | `#e5e5e5` | Subheadings, secondary labels |
| Body/Detail | `#a3a3a3` | Descriptions, annotations, metadata |
| On dark fills | `#ffffff` | Text inside dark-colored shapes |
| On accent fills | `#ffffff` | Text inside colored shapes |

---

## Evidence Artifact Colors

Used for code snippets, data examples, and other concrete evidence inside technical diagrams.

| Artifact | Background | Text Color |
|----------|-----------|------------|
| Code snippet | `#1e293b` | Syntax-colored (language-appropriate) |
| JSON/data example | `#1e293b` | `#22c55e` (green) |

---

## Default Stroke & Line Colors

| Element | Color |
|---------|-------|
| Arrows | `#ffffff` (or match source element's stroke for colored connections) |
| Structural lines (dividers, trees, timelines) | `#ffffff` or muted `#888888` |
| Dashed dividers | `#666666` |
| Marker dots (fill + stroke) | `#f97316` (orange) or `#60a5fa` (blue) |

---

## Background

| Property | Value |
|----------|-------|
| Canvas background | `#1e1e1e` |
