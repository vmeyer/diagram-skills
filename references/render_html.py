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
