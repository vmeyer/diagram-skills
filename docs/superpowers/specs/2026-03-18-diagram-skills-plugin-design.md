# Design: `diagram-skills` Plugin

> Status: Draft
> Datum: 2026-03-18
> Autor: Volker Meyer

## Zusammenfassung

Umbau des bestehenden `excalidraw-diagram-skill` Repos zu einem vollwertigen Claude Code Plugin mit zwei Skills:

1. **excalidraw-diagram** — Excalidraw JSON-Diagramme (bestehend, wird umstrukturiert)
2. **html-diagram** — HTML/CSS-Diagramme (neu)

Beide Skills teilen sich eine Farbpalette und erzeugen immer ein PNG als Nebenprodukt.

## Plugin-Struktur

```
diagram-skills/                          # Plugin root (= Repo root)
├── .claude-plugin/
│   └── plugin.json                      # Plugin-Manifest
├── references/                          # Geteilte Ressourcen
│   ├── color-palette.md                 # Eine Farbpalette, beide Skills
│   ├── render_excalidraw.py             # Excalidraw → PNG (bestehend)
│   ├── render_html.py                   # HTML → PNG (neu)
│   ├── render_template.html             # Excalidraw SVG-Export Template
│   └── pyproject.toml                   # Python deps (playwright)
├── skills/
│   ├── excalidraw-diagram/
│   │   ├── SKILL.md                     # Design-Methodik + Workflow
│   │   └── references/
│   │       ├── element-templates.md     # Excalidraw JSON-Templates
│   │       └── json-schema.md           # Excalidraw JSON-Schema
│   └── html-diagram/
│       └── SKILL.md                     # HTML-Design-Methodik + Workflow
├── README.md
└── .gitignore
```

### Warum diese Aufteilung?

- **`references/` auf Plugin-Ebene**: Farbpalette, Renderer und Dependencies werden von beiden Skills genutzt. Eine Farbänderung wirkt auf beide Diagrammtypen.
- **`skills/*/references/`**: Skill-spezifische Dateien die nur ein Skill braucht (JSON-Schema nur für Excalidraw).
- **Kein `references/` im `html-diagram/`-Skill**: Der HTML-Skill braucht keine eigenen Referenzdateien — er nutzt die geteilte Palette und CSS-Wissen.

## Plugin-Manifest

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

Skills werden automatisch erkannt als:
- `/diagram-skills:excalidraw-diagram`
- `/diagram-skills:html-diagram`

## Output-Konvention

Beide Skills legen ihre Artefakte in einer standardisierten Ordnerstruktur im Projektverzeichnis ab:

```
<project-root>/
└── diagrams/
    └── <thema>/
        ├── html/
        │   ├── <thema>.html
        │   └── <thema>.png
        └── excalidraw/
            ├── <thema>.excalidraw
            └── <thema>.png
```

- `<thema>` wird aus dem User-Prompt abgeleitet (z.B. "dreisaeulen-modell", "auth-flow", "system-architektur")
- kebab-case für Datei- und Ordnernamen
- Beide Skills erzeugen **immer** ein PNG

## Skill 1: excalidraw-diagram

### Änderungen gegenüber aktuellem Stand

- **SKILL.md** wird von Repo-Root nach `skills/excalidraw-diagram/SKILL.md` verschoben
- **Pfade in SKILL.md** werden angepasst: Palette → `../../references/color-palette.md`, eigene Referenzen → `references/`
- **Render-Befehl** angepasst auf neuen Pfad: `cd <plugin-root>/references && uv run python render_excalidraw.py ...`
- **Output-Pfad**: Diagramm wird in `diagrams/<thema>/excalidraw/` abgelegt
- **Immer beides erzeugen**: `.excalidraw` + `.png`

### Inhalt bleibt gleich

Die Design-Methodik (argue not display, isomorphism test, visual patterns, evidence artifacts, render & validate loop) bleibt unverändert.

## Skill 2: html-diagram (neu)

### Kernprinzipien

- **Gleiche Design-Philosophie** wie Excalidraw: "Diagrams should argue, not display"
- **Dark-Mode-first**: Dunkler Hintergrund, helle Akzente (aus geteilter Palette)
- **Hand-drawn Font**: `Caveat` (Google Fonts) als Default für den handschriftlichen Look
- **CSS-basiertes Layout**: Flexbox/Grid statt absolute Positionierung — responsive, wartbar
- **Eigenständige HTML-Datei**: Keine Build-Tools, keine Dependencies, eine Datei die im Browser läuft
- **Farben aus geteilter Palette**: Alle Farben kommen aus `../../references/color-palette.md`

### Output

- Erzeugt immer: `<thema>.html` + `<thema>.png`
- HTML-Datei ist eigenständig (inline CSS, Google Fonts Import)
- PNG wird via Playwright-Screenshot im Render-Loop erzeugt

### Render & Validate Loop

1. HTML-Datei generieren
2. `render_html.py` aufrufen → öffnet HTML in Playwright, macht Screenshot → PNG
3. PNG anschauen (Read Tool)
4. Layout-Probleme fixen
5. Wiederholen bis es passt
6. Beide Dateien (HTML + finales PNG) in `diagrams/<thema>/html/` ablegen

### Design-Patterns in der SKILL.md

Die HTML-SKILL.md wird folgende Patterns abdecken:
- Pillar/Column Layouts (wie unser Dreisäulen-Beispiel)
- Timeline/Flow Layouts (horizontal/vertikal)
- Hub-and-Spoke / Radial Layouts
- Comparison/Side-by-Side
- Card-basierte Layouts mit visueller Hierarchie
- SVG-Inline-Arrows für Verbindungen zwischen Elementen

## Neues Script: `render_html.py`

Simples Playwright-Script:

```python
# Nimmt HTML-Datei als Input
# Öffnet in headless Chromium
# Wartet auf Font-Loading
# Screenshot → PNG (neben der HTML-Datei oder custom Output-Pfad)
```

Argumente: `render_html.py <input.html> [--output path.png] [--width 1920] [--scale 2]`

Nutzt denselben `pyproject.toml` wie der Excalidraw-Renderer (playwright ist schon drin).

## Migration: Was passiert mit bestehenden Dateien

| Aktuell (Repo-Root) | Neu (Plugin-Struktur) |
|---|---|
| `SKILL.md` | `skills/excalidraw-diagram/SKILL.md` |
| `references/color-palette.md` | `references/color-palette.md` (bleibt) |
| `references/element-templates.md` | `skills/excalidraw-diagram/references/element-templates.md` |
| `references/json-schema.md` | `skills/excalidraw-diagram/references/json-schema.md` |
| `references/render_excalidraw.py` | `references/render_excalidraw.py` (bleibt) |
| `references/render_template.html` | `references/render_template.html` (bleibt) |
| `references/pyproject.toml` | `references/pyproject.toml` (bleibt) |
| `README.md` | `README.md` (wird aktualisiert) |
| — (neu) | `.claude-plugin/plugin.json` |
| — (neu) | `skills/html-diagram/SKILL.md` |
| — (neu) | `references/render_html.py` |

## Cleanup

Folgende Dateien werden entfernt (Test-Artefakte aus der aktuellen Session):
- `dreisaeulen-modell.excalidraw`
- `dreisaeulen-modell.png`
- `dreisaeulen-modell.html`
- `dreisaeulen-html.png`
- `.playwright-mcp/` Verzeichnis

## Offene Punkte

- **README.md** muss komplett neu geschrieben werden (Plugin-Beschreibung, Installation, beide Skills)
- **HTML-SKILL.md** Inhalt muss ausgearbeitet werden (Design-Patterns, CSS-Templates, Workflow-Anleitung)
- **Marketplace-Submission** ist ein separater Schritt nach Fertigstellung
