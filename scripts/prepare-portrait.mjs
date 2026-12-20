#!/usr/bin/env node
/**
 * One-off asset helper (not part of the build): takes a transparent portrait PNG straight from the
 * designer, crops it to the subject and resizes it for the web.
 *
 *   node scripts/prepare-portrait.mjs <input.png> <output.png> [--width 1280]
 *
 * Keep the full-size original in `assets-src/` (outside `public/`, so it is not deployed).
 */
import path from "node:path";
import sharp from "sharp";

const args = process.argv.slice(2);
const [input, output] = args.filter((a) => !a.startsWith("--") && !/^\d+$/.test(a));
const wi = args.indexOf("--width");
const width = wi >= 0 ? Number(args[wi + 1]) : 1280;

if (!input || !output) {
  console.error("Usage: node scripts/prepare-portrait.mjs <input.png> <output.png> [--width 1280]");
  process.exit(1);
}

const meta = await sharp(input).metadata();
if (!meta.hasAlpha) {
  console.error("The input has no alpha channel — it needs a transparent background.");
  process.exit(1);
}

const result = await sharp(input)
  .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 10 }) // crop fully-transparent margins
  .resize({ width, withoutEnlargement: true })
  .png({ compressionLevel: 9, effort: 10 })
  .toFile(output);

console.log(`${path.basename(output)}: ${result.width}x${result.height}, ${Math.round(result.size / 1024)} KB (aspect ${(result.width / result.height).toFixed(4)})`);
