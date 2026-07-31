# Vendored Excalidraw (offline rendering)

`excalidraw.bundle.mjs` and `excalidraw-assets/` are **generated artifacts**,
committed so the renderer needs no network (no esm.sh / CDN) at runtime.

Regenerate after bumping the Excalidraw version:

    cd ../vendor-src && npm install && node build-vendor.mjs

Pinned: @excalidraw/excalidraw 0.18.1, esbuild 0.28.1.
