import { cache } from "react";
import {
  readMdxCollection,
  toIsoDate,
  toStringArray,
  toStr,
  readingTimeMinutes,
  type MdxEntry,
} from "./content";
import { getImageSources, type ImageSources } from "./images";
import { slugify } from "./utils";

export interface BlogPostMeta {
  slug: string;
  title: string;
  description: string;
  /** ISO date `YYYY-MM-DD`. */
  date: string;
  updated?: string;
  category: string[];
  tags: string[];
  coverImage?: string;
  coverAlt?: string;
  /** Build-time AVIF/WebP variants of `coverImage` (see `npm run images`). */
  coverSources?: ImageSources;
  featured: boolean;
  readingMinutes: number;
  externalUrl?: string;
  externalSource?: string;
}

export interface BlogPost extends BlogPostMeta {
  /** MDX body. Never pass this to a client component. */
  content: string;
}

export interface Taxonomy {
  name: string;
  slug: string;
  count: number;
}

function toPost(entry: MdxEntry): BlogPost | null {
  const d = entry.data;
  if (d.status === "draft") return null;
  return {
    slug: entry.slug,
    title: toStr(d.title) || entry.slug,
    description: toStr(d.description),
    date: toIsoDate(d.date),
    updated: d.updated ? toIsoDate(d.updated) : undefined,
    category: toStringArray(d.category),
    tags: toStringArray(d.tags),
    coverImage: toStr(d.coverImage) || undefined,
    coverAlt: toStr(d.coverAlt) || undefined,
    coverSources: toStr(d.coverImage) ? getImageSources(toStr(d.coverImage)) : undefined,
    featured: d.featured === true,
    readingMinutes: readingTimeMinutes(entry.body),
    externalUrl: toStr(d.externalUrl) || undefined,
    externalSource: toStr(d.externalSource) || undefined,
    content: entry.body,
  };
}

/** All published posts, newest first. */
export const getAllPosts = cache((): BlogPost[] =>
  readMdxCollection("blogs")
    .map(toPost)
    .filter((p): p is BlogPost => p !== null)
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug)),
);

/** Same as `getAllPosts` but without the article bodies — safe to hand to client components. */
export function getAllPostMetas(): BlogPostMeta[] {
  return getAllPosts().map(toMeta);
}

export function toMeta(post: BlogPost): BlogPostMeta {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { content, ...meta } = post;
  return meta;
}

export function getPost(slug: string): BlogPost | null {
  return getAllPosts().find((p) => p.slug === slug) ?? null;
}

export function getFeaturedPosts(limit = 3): BlogPostMeta[] {
  const all = getAllPostMetas();
  const featured = all.filter((p) => p.featured);
  // Top up with the newest posts so the home page never shows an empty section.
  const rest = all.filter((p) => !p.featured);
  return [...featured, ...rest].slice(0, limit);
}

/** Related by shared categories (weight 3) and tags (weight 2); falls back to newest posts. */
export function getRelatedPosts(slug: string, limit = 3): BlogPostMeta[] {
  const all = getAllPosts();
  const current = all.find((p) => p.slug === slug);
  if (!current) return [];
  const score = (p: BlogPost) =>
    p.category.filter((c) => current.category.includes(c)).length * 3 +
    p.tags.filter((t) => current.tags.includes(t)).length * 2;
  const others = all.filter((p) => p.slug !== slug);
  const related = others.filter((p) => score(p) > 0).sort((a, b) => score(b) - score(a) || b.date.localeCompare(a.date));
  const fill = others.filter((p) => score(p) === 0);
  return [...related, ...fill].slice(0, limit).map(toMeta);
}

/** Previous = older, next = newer (list is newest-first). */
export function getAdjacentPosts(slug: string): { newer: BlogPostMeta | null; older: BlogPostMeta | null } {
  const all = getAllPosts();
  const i = all.findIndex((p) => p.slug === slug);
  return {
    newer: i > 0 ? toMeta(all[i - 1]) : null,
    older: i >= 0 && i < all.length - 1 ? toMeta(all[i + 1]) : null,
  };
}

function collect(names: string[][]): Taxonomy[] {
  const map = new Map<string, Taxonomy>();
  for (const name of names.flat()) {
    const slug = slugify(name);
    if (!slug) continue;
    const existing = map.get(slug);
    if (existing) existing.count += 1;
    else map.set(slug, { name, slug, count: 1 });
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export const getCategories = (): Taxonomy[] => collect(getAllPosts().map((p) => p.category));
export const getTags = (): Taxonomy[] => collect(getAllPosts().map((p) => p.tags));

export const getPostsByCategory = (slug: string): BlogPostMeta[] =>
  getAllPostMetas().filter((p) => p.category.some((c) => slugify(c) === slug));

export const getPostsByTag = (slug: string): BlogPostMeta[] =>
  getAllPostMetas().filter((p) => p.tags.some((t) => slugify(t) === slug));
