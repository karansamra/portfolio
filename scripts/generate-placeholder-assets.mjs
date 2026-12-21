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

  // With a portrait configured it stands frameless on the right (like the home-page hero), anchored to the
  // bottom edge of the card over a soft blue glow. A cut-out (transparent PNG) portrait works best.
  const photoFile = site.photo ? path.join(ROOT, "public", site.photo) : "";
  const hasPhoto = Boolean(photoFile) && fs.existsSync(photoFile);
  const PHOTO = { x: 690, y: 64, w: 480 };
  const nameSize = hasPhoto ? 60 : 76;
  const nameWidth = Math.min(hasPhoto ? 640 : 1040, Math.round(site.name.length * nameSize * 0.56));
  const rule = 360 + titleLines.length * 46 + 10;

  const glow = hasPhoto
    ? `<circle cx="${PHOTO.x + PHOTO.w / 2}" cy="300" r="340" fill="url(#glow)"/>`
    : `<circle cx="1020" cy="140" r="260" fill="#3b82f6" opacity="0.12"/>`;
  // Credentials under the accent rule: years of experience (from experience.json) and the degree.
  const years = (() => {
    try {
      const exp = JSON.parse(fs.readFileSync(path.join(ROOT, "content/profile/experience.json"), "utf-8"));
      const first = Math.min(...exp.map((e) => Date.UTC(+e.startDate.slice(0, 4), +e.startDate.slice(5, 7) - 1, 1)));
      return Math.floor((Date.now() - first) / (365.25 * 24 * 3600 * 1000));
    } catch {
      return 0;
    }
  })();
  const creds = hasPhoto && years > 0
    ? `<text x="80" y="${rule + 52}" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="700" fill="#e2e8f0">${years}+ Years of Excellence</text>
  <text x="80" y="${rule + 88}" font-family="Arial, Helvetica, sans-serif" font-size="24" fill="#cbd5e1">B.Tech, Information Technology</text>`
    : "";
  const titleSvg = titleLines
    .map((l, i) => `<text x="80" y="${360 + i * 46}" font-family="Arial, Helvetica, sans-serif" font-size="34" fill="#93c5fd">${esc(l)}</text>`)
    .join("\n  ");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0a0f1e"/><stop offset="1" stop-color="#172554"/></linearGradient>
    <radialGradient id="glow"><stop offset="0" stop-color="#3b82f6" stop-opacity="0.38"/><stop offset="0.6" stop-color="#3b82f6" stop-opacity="0.10"/><stop offset="1" stop-color="#3b82f6" stop-opacity="0"/></radialGradient>
    <linearGradient id="ac" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3b82f6"/><stop offset="1" stop-color="#22c55e"/></linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <circle cx="180" cy="560" r="220" fill="#22c55e" opacity="0.08"/>
  ${glow}
  <text x="80" y="300" font-family="Arial, Helvetica, sans-serif" font-size="${nameSize}" font-weight="700" fill="#fff" textLength="${nameWidth}" lengthAdjust="spacingAndGlyphs">${esc(site.name)}</text>
  ${titleSvg}
  <rect x="80" y="${rule}" width="160" height="6" rx="3" fill="url(#ac)"/>
  ${creds}
  <text x="80" y="${hasPhoto ? 600 : 556}" font-family="Arial, Helvetica, sans-serif" font-size="${hasPhoto ? 22 : 28}" fill="#94a3b8">${esc(host)}</text>
</svg>`;

  const layers = [];
  if (hasPhoto) {
    const resized = await sharp(photoFile).resize({ width: PHOTO.w }).png().toBuffer();
    const { height } = await sharp(resized).metadata();
    const visible = Math.min(height, 630 - PHOTO.y); // cropped by the bottom edge of the card
    const portrait = await sharp(resized)
      .extract({ left: 0, top: 0, width: PHOTO.w, height: visible })
      .png()
      .toBuffer();
    layers.push({ input: portrait, left: PHOTO.x, top: PHOTO.y });
  }
  await sharp(Buffer.from(svg)).composite(layers).png({ compressionLevel: 9, palette: true, quality: 92, effort: 10, dither: 1 }).toFile(ogPath); // palette keeps it well under WhatsApp's ~300 KB preview limit
  console.log("wrote public/og-default.png");

  // Favicon and iOS home-screen icon from assets-src/brand/favicon-source.png (navy hands + gear, transparent).
  // Placed on a white tile so it stays visible on both light and dark browser tabs. Next.js serves app/icon.png
  // and app/apple-icon.png automatically.
  const faviconSrc = path.join(ROOT, "assets-src", "brand", "favicon-source.png");
  if (fs.existsSync(faviconSrc)) {
    const tile = async (size, radius, padding) => {
      const pad = Math.round(size * padding);
      const glyph = await sharp(faviconSrc).resize(size - pad * 2, size - pad * 2, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
      const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${Math.round(size * radius)}" fill="#fff"/></svg>`);
      return sharp(bg).composite([{ input: glyph, left: pad, top: pad }]).png().toBuffer();
    };
    fs.rmSync(path.join(ROOT, "app", "icon.svg"), { force: true }); // superseded by icon.png
    fs.writeFileSync(path.join(ROOT, "app", "icon.png"), await tile(256, 0.2, 0.12));
    fs.writeFileSync(path.join(ROOT, "app", "apple-icon.png"), await tile(180, 0, 0.14));
    console.log("wrote app/icon.png and app/apple-icon.png");
  }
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
