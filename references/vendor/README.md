# Vendored Excalidraw (offline rendering)

`excalidraw.bundle.mjs` and `excalidraw-assets/` are **generated artifacts**,
committed so the renderer needs no network (no esm.sh / CDN) at runtime.

Regenerate after bumping the Excalidraw version:

    cd ../vendor-src && npm install && node build-vendor.mjs

Pinned: @excalidraw/excalidraw 0.18.1, esbuild 0.28.1. `overrides` in
`vendor-src/package.json` lift transitive dependencies with known vulnerabilities
(lodash-es, nanoid, source-map-js, dompurify) to fixed versions; drop an override once
Excalidraw itself depends on a fixed version.
