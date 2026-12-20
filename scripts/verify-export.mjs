#!/usr/bin/env node
/**
 * Post-build verification of the static export in `out/`.
 *   - required files exist (404, sitemap, robots, feed, search index, _headers, resume PDF)
 *   - every page has a <title>, meta description, canonical, Open Graph tags and exactly one <h1>
 *   - every internal link / asset reference in every HTML file resolves to a file in `out/`
 *   - no server-only leftovers (localhost URLs, /api/ calls)
 * Exits non-zero on any failure.  Usage: npm run verify   (after `npm run build`)
 */
import fs from "node:fs";
import path from "node:path";

const OUT = path.join(process.cwd(), "out");
const errors = [];
const fail = (msg) => errors.push(msg);

if (!fs.existsSync(OUT)) {
  console.error("✖ `out/` not found — run `npm run build` first.");
  process.exit(1);
}

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(full);
    else yield full;
  }
}

const files = [...walk(OUT)];
const htmlFiles = files.filter((f) => f.endsWith(".html"));
const rel = (f) => path.relative(OUT, f).split(path.sep).join("/");

// --- required files -------------------------------------------------------
for (const required of ["index.html", "404.html", "sitemap.xml", "robots.txt", "feed.xml", "search-index.json", "_headers"]) {
  if (!fs.existsSync(path.join(OUT, required))) fail(`missing required file: ${required}`);
}
const siteJson = JSON.parse(fs.readFileSync(path.join(process.cwd(), "content/profile/site.json"), "utf-8"));
if (siteJson.resumePdf && !fs.existsSync(path.join(OUT, siteJson.resumePdf))) fail(`resume PDF not found: ${siteJson.resumePdf}`);

// --- link resolution ------------------------------------------------------
const exists = (urlPath) => {
  const p = path.join(OUT, decodeURIComponent(urlPath));
  if (fs.existsSync(p) && fs.statSync(p).isFile()) return true;
  if (fs.existsSync(path.join(p, "index.html"))) return true;
  return fs.existsSync(`${p}.html`);
};

const REF = /\b(?:href|src|srcSet|srcset|content)=["']([^"']+)["']/g;
let linkCount = 0;

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, "utf-8");
  const name = rel(file);

  if (name !== "404.html" && !/^_/.test(name)) {
    if (!/<title>[^<]+<\/title>/.test(html)) fail(`${name}: missing <title>`);
    if (!/<meta name="description" content="[^"]+"/.test(html)) fail(`${name}: missing meta description`);
    if (!/<link rel="canonical" href="https?:\/\//.test(html)) fail(`${name}: missing absolute canonical`);
    if (!/<meta property="og:title"/.test(html)) fail(`${name}: missing og:title`);
    if (!/<meta name="twitter:card"/.test(html)) fail(`${name}: missing twitter:card`);
    const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
    if (h1 !== 1) fail(`${name}: expected exactly one <h1>, found ${h1}`);
  }
  if (/localhost|127\.0\.0\.1/.test(html)) fail(`${name}: contains a localhost URL`);
  if (/["']\/api\//.test(html)) fail(`${name}: references /api/ (no server in a static export)`);

  for (const m of html.matchAll(REF)) {
    // srcset holds several "url descriptor" pairs
    const values = /srcset/i.test(m[0]) ? m[1].split(",").map((s) => s.trim().split(/\s+/)[0]) : [m[1]];
    for (const value of values) {
      if (!value || /^(https?:|mailto:|tel:|data:|#|javascript:)/i.test(value)) continue;
      if (/^content=/i.test(m[0]) && !value.startsWith("/")) continue; // meta content that is not a path
      const urlPath = value.split("#")[0].split("?")[0];
      if (!urlPath.startsWith("/")) continue;
      linkCount++;
      if (!exists(urlPath)) fail(`${name}: broken reference → ${value}`);
    }
  }
}

// --- sitemap URLs map to real pages ----------------------------------------
const sitemap = fs.existsSync(path.join(OUT, "sitemap.xml")) ? fs.readFileSync(path.join(OUT, "sitemap.xml"), "utf-8") : "";
for (const m of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
  const urlPath = new URL(m[1]).pathname;
  if (!exists(urlPath)) fail(`sitemap.xml: ${m[1]} has no matching page`);
}

const total = files.reduce((n, f) => n + fs.statSync(f).size, 0);
console.log(`Checked ${htmlFiles.length} HTML pages, ${linkCount} internal references, ${files.length} files (${(total / 1024 / 1024).toFixed(2)} MB).`);

if (errors.length) {
  console.error(`\n✖ ${errors.length} problem(s):`);
  for (const e of errors) console.error("  - " + e);
  process.exit(1);
}
console.log("✔ Static export verified.");
