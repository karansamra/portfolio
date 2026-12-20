#!/usr/bin/env node
/**
 * Generates the default assets derived from content/profile/site.json:
 *   - public/og-default.png        1200×630 social-sharing image: name + title, plus the portrait (`site.photo`) when set
 *   - public/resume/resume.pdf     one-page placeholder PDF — only if none exists; a real resume is never overwritten
 *
 * Re-run after editing content/profile/site.json or the portrait:   npm run assets -- --force
 * Replace public/resume/resume.pdf with your real resume at any time (it is a plain static file).
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const FORCE = process.argv.includes("--force");
const site = JSON.parse(fs.readFileSync(path.join(ROOT, "content/profile/site.json"), "utf-8"));
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// ---- OG image ----------------------------------------------------------------
const ogPath = path.join(ROOT, "public", "og-default.png");
if (FORCE || !fs.existsSync(ogPath)) {
  const { default: sharp } = await import("sharp");
  const host = (() => {
    try {
      return new URL(site.url).host;
    } catch {
      return "";
    }
  })();

  // Wrap the title into lines of at most ~24 characters.
  const titleLines = [];
  for (const word of site.title.split(" ")) {
    const last = titleLines[titleLines.length - 1];
    if (last !== undefined && `${last} ${word}`.length <= 24) titleLines[titleLines.length - 1] = `${last} ${word}`;
    else titleLines.push(word);
  }

  // With a portrait configured it is placed on the right as a rounded 4:5 frame.
  const photoFile = site.photo ? path.join(ROOT, "public", site.photo) : "";
  const hasPhoto = Boolean(photoFile) && fs.existsSync(photoFile);
  const PHOTO = { x: 800, y: 75, w: 320, h: 400 };
  const nameSize = hasPhoto ? 60 : 76;
  const nameWidth = Math.min(hasPhoto ? 640 : 1040, Math.round(site.name.length * nameSize * 0.56));
  const rule = 360 + titleLines.length * 46 + 10;

  const frame = hasPhoto
    ? `<rect x="${PHOTO.x - 6}" y="${PHOTO.y - 6}" width="${PHOTO.w + 12}" height="${PHOTO.h + 12}" rx="34" fill="url(#ac)"/>`
    : "";
  const titleSvg = titleLines
    .map((l, i) => `<text x="80" y="${360 + i * 46}" font-family="Arial, Helvetica, sans-serif" font-size="34" fill="#93c5fd">${esc(l)}</text>`)
    .join("\n  ");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0a0f1e"/><stop offset="1" stop-color="#172554"/></linearGradient>
    <linearGradient id="ac" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3b82f6"/><stop offset="1" stop-color="#22c55e"/></linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <circle cx="1020" cy="140" r="260" fill="#3b82f6" opacity="0.12"/>
  <circle cx="180" cy="560" r="220" fill="#22c55e" opacity="0.08"/>
  ${frame}
  <rect x="80" y="80" width="72" height="72" rx="18" fill="url(#ac)"/>
  <text x="116" y="128" font-family="Arial, Helvetica, sans-serif" font-size="32" font-weight="700" fill="#fff" text-anchor="middle">${esc(site.initials)}</text>
  <text x="80" y="300" font-family="Arial, Helvetica, sans-serif" font-size="${nameSize}" font-weight="700" fill="#fff" textLength="${nameWidth}" lengthAdjust="spacingAndGlyphs">${esc(site.name)}</text>
  ${titleSvg}
  <rect x="80" y="${rule}" width="160" height="6" rx="3" fill="url(#ac)"/>
  <text x="80" y="556" font-family="Arial, Helvetica, sans-serif" font-size="28" fill="#94a3b8">${esc(host)}</text>
</svg>`;

  const layers = [];
  if (hasPhoto) {
    const mask = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${PHOTO.w}" height="${PHOTO.h}"><rect width="${PHOTO.w}" height="${PHOTO.h}" rx="28" fill="#fff"/></svg>`,
    );
    const portrait = await sharp(photoFile)
      .resize(PHOTO.w, PHOTO.h, { fit: "cover", position: "top" })
      .composite([{ input: mask, blend: "dest-in" }])
      .png()
      .toBuffer();
    layers.push({ input: portrait, left: PHOTO.x, top: PHOTO.y });
  }
  await sharp(Buffer.from(svg)).composite(layers).png({ compressionLevel: 9 }).toFile(ogPath);
  console.log("wrote public/og-default.png");
}

// ---- Placeholder resume PDF (hand-written, dependency-free) ------------------------
const pdfPath = path.join(ROOT, "public", "resume", "resume.pdf");
// Never overwrite a real resume — `--force` only regenerates the OG image.
if (!fs.existsSync(pdfPath)) {
  fs.mkdirSync(path.dirname(pdfPath), { recursive: true });
  const pdfEsc = (s) => s.replace(/[\\()]/g, "\\$&").replace(/[^\x20-\x7e]/g, "?");
  const lines = [
    [22, 760, site.name],
    [13, 736, site.title],
    [11, 700, "PLACEHOLDER RESUME"],
    [11, 676, "Replace this file with your real resume:"],
    [11, 660, "  public/resume/resume.pdf"],
    [10, 620, "It is served as a plain static asset and linked from the /resume/ page."],
  ];
  const stream = lines.map(([size, y, text]) => `BT /F1 ${size} Tf 56 ${y} Td (${pdfEsc(text)}) Tj ET`).join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream`,
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [];
  objects.forEach((body, i) => {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xref = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const o of offsets) pdf += `${String(o).padStart(10, "0")} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  fs.writeFileSync(pdfPath, pdf, "latin1");
  console.log("wrote public/resume/resume.pdf");
}
