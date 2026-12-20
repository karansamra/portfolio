/**
 * Low-level, build-time content readers (Node `fs`).
 * Everything here runs during `next build` only — nothing is shipped to the browser.
 */
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import GithubSlugger from "github-slugger";

const CONTENT_ROOT = path.join(process.cwd(), "content");

export interface MdxEntry {
  /** File name without extension. */
  slug: string;
  data: Record<string, unknown>;
  /** Markdown / MDX body without front-matter. */
  body: string;
}

const stripBom = (s: string) => s.replace(/^\uFEFF/, "");

/** Read every `*.mdx` / `*.md` file in `content/<dir>` (files starting with `_` are ignored). */
export function readMdxCollection(dir: string): MdxEntry[] {
  const folder = path.join(CONTENT_ROOT, dir);
  if (!fs.existsSync(folder)) return [];
  return fs
    .readdirSync(folder)
    .filter((f) => /\.mdx?$/.test(f) && !f.startsWith("_"))
    .map((file) => {
      const { data, content } = matter(stripBom(fs.readFileSync(path.join(folder, file), "utf-8")));
      return { slug: file.replace(/\.mdx?$/, ""), data, body: content };
    });
}

export function readMdxEntry(dir: string, slug: string): MdxEntry | null {
  return readMdxCollection(dir).find((e) => e.slug === slug) ?? null;
}

// ---------------------------------------------------------------------------
// Front-matter coercion helpers
// ---------------------------------------------------------------------------

/** YAML turns unquoted dates into `Date` objects — normalise everything to `YYYY-MM-DD`. */
export function toIsoDate(value: unknown, fallback = "1970-01-01"): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString().slice(0, 10);
  if (typeof value === "string" && value.trim()) return value.trim().slice(0, 10);
  return fallback;
}

export function toStringArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((v): v is string => typeof v === "string" && v.trim() !== "");
  if (typeof value === "string" && value.trim()) return [value.trim()];
  return [];
}

export const toStr = (value: unknown): string => (typeof value === "string" ? value : "");

/** Rough plain-text version of markdown/MDX, used for reading time and the search index. */
export function toPlainText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`|~-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export interface Heading {
  id: string;
  text: string;
  level: 2 | 3;
}

/**
 * `h2`/`h3` headings of a markdown document with the same ids `rehype-slug` generates
 * (both use github-slugger), so the table of contents can be rendered on the server.
 */
export function extractHeadings(markdown: string): Heading[] {
  const slugger = new GithubSlugger();
  const headings: Heading[] = [];
  let inFence = false;
  for (const line of markdown.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const m = /^(#{2,3})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!m) continue;
    const text = m[2]
      .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/<[^>]+>/g, "")
      .replace(/[*_`]/g, "")
      .trim();
    headings.push({ id: slugger.slug(text), text, level: m[1].length === 2 ? 2 : 3 });
  }
  return headings;
}

export function readingTimeMinutes(markdown: string): number {
  const words = markdown.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}

// ---------------------------------------------------------------------------
// JSON
// ---------------------------------------------------------------------------

export function readJson<T>(relativePath: string): T {
  return JSON.parse(stripBom(fs.readFileSync(path.join(CONTENT_ROOT, relativePath), "utf-8"))) as T;
}
