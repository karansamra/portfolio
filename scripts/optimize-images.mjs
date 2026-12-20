#!/usr/bin/env node
/**
 * Build-time image optimisation (static export has no runtime image optimizer).
 *
 * For every JPG/PNG under `public/images/` this writes responsive AVIF + WebP variants:
 *     photo.jpg  →  photo-640.avif, photo-640.webp, photo-1280.avif, photo-1280.webp
 * `components/shared/ResponsiveImage` and the blog cards pick them up automatically via <picture>.
 * Variants are git-ignored and regenerated on every `npm run build` (prebuild hook); existing
 * up-to-date files are skipped, so repeat runs are fast.
 *
 * Usage: npm run images [-- --force]
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = path.join(process.cwd(), "public", "images");
const WIDTHS = [640, 1280]; // keep in sync with lib/images.ts
const FORCE = process.argv.includes("--force");

let sharp;
try {
  ({ default: sharp } = await import("sharp"));
} catch {
  console.warn("[images] `sharp` is not available — skipping optimisation (images are served as-is).");
  process.exit(0);
}

function* walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (/\.(jpe?g|png)$/i.test(entry.name)) yield full;
  }
}

if (!fs.existsSync(ROOT)) process.exit(0);

let written = 0;
let skipped = 0;

for (const file of walk(ROOT)) {
  const { dir, name } = path.parse(file);
  const sourceTime = fs.statSync(file).mtimeMs;
  const { width = 0 } = await sharp(file).metadata();
  const widths = WIDTHS.filter((w) => w <= width);
  if (widths.length === 0) continue; // already smaller than the smallest variant

  for (const w of widths) {
    for (const [ext, encode] of [
      ["avif", (img) => img.avif({ quality: 55, effort: 4 })],
      ["webp", (img) => img.webp({ quality: 78 })],
    ]) {
      const out = path.join(dir, `${name}-${w}.${ext}`);
      if (!FORCE && fs.existsSync(out) && fs.statSync(out).mtimeMs >= sourceTime) {
        skipped++;
        continue;
      }
      await encode(sharp(file).resize({ width: w, withoutEnlargement: true })).toFile(out);
      written++;
    }
  }
  const kb = Math.round(fs.statSync(file).size / 1024);
  if (kb > 500) console.warn(`[images] ${path.relative(process.cwd(), file)} is ${kb} KB — consider exporting a smaller original.`);
}

console.log(`[images] ${written} variant(s) written, ${skipped} up to date.`);
