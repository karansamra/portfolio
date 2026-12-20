#!/usr/bin/env node
/**
 * Post-build portability fix for the static export.
 *
 * Next.js client-side navigation prefetches per-segment payloads from flat URLs such as
 *     /about/__next.about.__PAGE__.txt
 * On some platforms (observed on Windows builds) the export writes those files into nested folders
 *     /about/__next.about/__PAGE__.txt
 * which makes every prefetch 404 (harmless but noisy — navigation falls back to a full page load).
 * This script copies nested files to the flat name the client requests. It is a no-op when the
 * export is already flat (e.g. Linux CI on Cloudflare Pages / Netlify).
 */
import fs from "node:fs";
import path from "node:path";

const OUT = path.join(process.cwd(), "out");
if (!fs.existsSync(OUT)) process.exit(0);

let copied = 0;

function* filesIn(dir, prefix = "") {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) yield* filesIn(path.join(dir, e.name), `${prefix}${e.name}.`);
    else yield { full: path.join(dir, e.name), flatName: `${prefix}${e.name}` };
  }
}

function visit(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    const full = path.join(dir, e.name);
    if (e.name.startsWith("__next.")) {
      for (const f of filesIn(full, `${e.name}.`)) {
        const target = path.join(dir, f.flatName);
        if (!fs.existsSync(target)) {
          fs.copyFileSync(f.full, target);
          copied++;
        }
      }
    } else if (e.name !== "_next") {
      visit(full);
    }
  }
}

visit(OUT);
console.log(`[export] flattened ${copied} segment payload file(s).`);
