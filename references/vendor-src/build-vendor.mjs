// Regenerates ../vendor/excalidraw.bundle.mjs and ../vendor/excalidraw-assets/.
// Run: cd references/vendor-src && npm install && node build-vendor.mjs
import { build } from "esbuild";
import { cp, rm, mkdir, readdir, readFile, writeFile, stat } from "node:fs/promises";
import { dirname, resolve, relative } from "node:path";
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
//
// IMPORTANT: the replacement MUST be a valid hierarchical ("can-be-a-base")
// URL. ExcalidrawFontFace.createUrls builds `new URL(relativeFontPath,
// ASSETS_FALLBACK_URL)` EAGERLY for every font at registration time — this
// runs unconditionally on module init, before EXCALIDRAW_ASSET_PATH is even
// consulted. An opaque/cannot-be-a-base URL (e.g. `about:blank#...`) makes
// that `new URL(...)` throw a TypeError, which crashes exportToSvg entirely.
// `file:///...` is a valid hierarchical base that still contains none of
// esm.sh/unpkg/jsdelivr/cdn/http(s), and — if it were ever actually reached —
// fails closed (a file:// fetch from a browser page is refused) rather than
// making a network request.
const FALLBACK_BASE = "file:///excalidraw-offline-no-cdn/";
{
  const src = await readFile(bundleOut, "utf8");
  const patched = src.replaceAll("https://esm.sh/", FALLBACK_BASE);
  if (patched === src) {
    throw new Error(
      "Expected to find and neutralize the esm.sh fallback URL in the bundle; " +
        "the Excalidraw source may have changed — re-check build-vendor.mjs.",
    );
  }
  await writeFile(bundleOut, patched);
}

// Self-test: assert the neutralized fallback base is actually a valid,
// resolvable URL base, so a future edit of FALLBACK_BASE (or a change in how
// Excalidraw builds the fallback URL) can never again ship a cannot-be-a-base
// URL undetected. This is exactly the class of bug found in review round 2.
{
  const probeBase = `${FALLBACK_BASE}@excalidraw/excalidraw@0.18.1/dist/prod/`;
  try {
    // eslint-disable-next-line no-new
    new URL("fonts/probe.woff2", probeBase);
  } catch (err) {
    throw new Error(
      `FALLBACK_BASE produces a cannot-be-a-base URL (new URL('fonts/probe.woff2', '${probeBase}') threw: ${err.message}). ` +
        "This would crash exportToSvg at module init — pick a valid hierarchical URL for FALLBACK_BASE.",
    );
  }
}

// Excalidraw 0.18 loads fonts at export time via window.EXCALIDRAW_ASSET_PATH
// (runtime fetch, not static import), so also vendor the shipped font assets.
//
// IMPORTANT: only copy the *data* Excalidraw fetches relative to
// EXCALIDRAW_ASSET_PATH — fonts/ (required), plus locales/ and data/ if the
// installed version ships them. Do NOT copy the top-level library code files
// (index.js, index.css, chunk-*.js, *.map): those are already inlined into
// excalidraw.bundle.mjs above, are never fetched via the asset path, and (as
// discovered in review) one of them — chunk-K2UTITRG.js — carries the same
// literal esm.sh fallback URL string that we neutralize in the bundle. Copying
// only the data subdirectories avoids shipping that string a second time and
// keeps the committed assets to just what's actually requested at render time.
const pkgDistProd = resolve(here, "node_modules/@excalidraw/excalidraw/dist/prod");
await rm(assetsOut, { recursive: true, force: true });
await mkdir(assetsOut, { recursive: true });

const dataSubdirs = ["fonts", "locales", "data"];
let copiedAny = false;
for (const sub of dataSubdirs) {
  const src = resolve(pkgDistProd, sub);
  const exists = await stat(src).then((s) => s.isDirectory()).catch(() => false);
  if (!exists) {
    if (sub === "fonts") {
      throw new Error(`Expected ${src} to exist (fonts are required) — re-check the dist layout.`);
    }
    continue;
  }
  await cp(src, resolve(assetsOut, sub), { recursive: true });
  copiedAny = true;
}
if (!copiedAny) {
  throw new Error("No asset subdirectories were copied — re-check dist/prod layout.");
}

// Mechanical guard: after the bundle patch and asset copy, scan the ENTIRE
// ../vendor/ tree (bundle + all copied assets) for any remaining external-host
// URL. Fail the build loudly if one is found, instead of relying solely on the
// single bundle-string replace above — this catches the same class of issue
// (a library file with a hardcoded CDN URL) wherever it might reappear,
// including in files this script doesn't explicitly know about yet.
const EXTERNAL_URL_RE = /https?:\/\/(esm\.sh|unpkg|jsdelivr|cdn)/i;
async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = resolve(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else files.push(full);
  }
  return files;
}
const allFiles = await walk(outDir);
const offenders = [];
for (const file of allFiles) {
  // Only inspect text-ish files; skip binary assets (fonts) for speed/safety.
  if (/\.(woff2?|ttf|png|jpg|jpeg|gif)$/i.test(file)) continue;
  const contents = await readFile(file, "utf8").catch(() => "");
  if (EXTERNAL_URL_RE.test(contents)) offenders.push(relative(outDir, file));
}
if (offenders.length > 0) {
  throw new Error(
    `Found external-host URL references in committed vendor files, build aborted:\n` +
      offenders.map((f) => `  - ${f}`).join("\n"),
  );
}

console.log("Vendored:", await readdir(outDir));
