// Regenerates ../vendor/excalidraw.bundle.mjs and ../vendor/excalidraw-assets/.
// Run: cd references/vendor-src && npm install && node build-vendor.mjs
import { build } from "esbuild";
import { cp, rm, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(here, "../vendor");
const assetsOut = resolve(outDir, "excalidraw-assets");
const bundleOut = resolve(outDir, "excalidraw.bundle.mjs");

await mkdir(outDir, { recursive: true });

await build({
  entryPoints: [resolve(here, "entry.mjs")],
  bundle: true,
  format: "esm",
  platform: "browser",
  minify: true,
  outfile: bundleOut,
  define: { "process.env.NODE_ENV": '"production"', "process.env.IS_PREACT": '"false"' },
  loader: { ".woff2": "dataurl", ".woff": "dataurl", ".ttf": "dataurl", ".css": "empty", ".png": "dataurl", ".svg": "dataurl" },
});

// Excalidraw's font loader hardcodes an esm.sh URL as a last-resort fallback,
// tried only if EXCALIDRAW_ASSET_PATH resolution fails (see ExcalidrawFontFace
// .ASSETS_FALLBACK_URL). Our render template always sets EXCALIDRAW_ASSET_PATH,
// so this path is dead code for us — but the string still ships in the bundle.
// Neutralize it so the artifact has zero embedded external-host references,
// with no risk of an accidental network fallback if EXCALIDRAW_ASSET_PATH is
// ever left unset.
{
  const src = await readFile(bundleOut, "utf8");
  const patched = src.replaceAll(
    "https://esm.sh/",
    "about:blank#offline-render-no-cdn-fallback/",
  );
  if (patched === src) {
    throw new Error(
      "Expected to find and neutralize the esm.sh fallback URL in the bundle; " +
        "the Excalidraw source may have changed — re-check build-vendor.mjs.",
    );
  }
  await writeFile(bundleOut, patched);
}

// Excalidraw 0.18 loads fonts at export time via window.EXCALIDRAW_ASSET_PATH
// (runtime fetch, not static import), so also vendor the shipped font assets.
const pkgDist = resolve(here, "node_modules/@excalidraw/excalidraw/dist");
// Locate the fonts directory the package ships (path confirmed in Step 4).
await rm(assetsOut, { recursive: true, force: true });
await mkdir(assetsOut, { recursive: true });
await cp(resolve(pkgDist, "prod"), assetsOut, { recursive: true });

console.log("Vendored:", await readdir(outDir));
