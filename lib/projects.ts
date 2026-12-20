import { cache } from "react";
import { readMdxCollection, toStringArray, toStr, type MdxEntry } from "./content";
import { getImageSources, type ImageSources } from "./images";

export interface ProjectMetric {
  value: string;
  label: string;
}

export interface ProjectLink {
  label: string;
  url: string;
}

export interface ProjectMeta {
  slug: string;
  title: string;
  summary: string;
  /** Optional — omitted when the year is not known/relevant. */
  year?: number;
  /** Optional manual sort position (lower first), applied after `featured`. */
  order: number;
  role: string;
  client: string;
  timeline: string;
  category: string[];
  tags: string[];
  techStack: string[];
  featured: boolean;
  githubUrl: string;
  liveUrl: string;
  /** Extra named links (several live sites, a case-study write-up, …) shown next to `liveUrl`. */
  links: ProjectLink[];
  /** Screenshot / cover (1600×864). Optimised AVIF/WebP variants are resolved at build time. */
  coverImage: string;
  coverSources?: ImageSources;
  coverAlt: string;
  metrics: ProjectMetric[];
  outcomes: string[];
}

export interface Project extends ProjectMeta {
  /** MDX body. Never pass this to a client component. */
  content: string;
}

function toMetrics(value: unknown): ProjectMetric[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((m): m is Record<string, unknown> => typeof m === "object" && m !== null)
    .map((m) => ({ value: String(m.value ?? ""), label: String(m.label ?? "") }))
    .filter((m) => m.value && m.label);
}

function toLinks(value: unknown): ProjectLink[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((l): l is Record<string, unknown> => typeof l === "object" && l !== null)
    .map((l) => ({ label: String(l.label ?? ""), url: String(l.url ?? "") }))
    .filter((l) => l.label && /^https?:\/\//.test(l.url));
}

function toProject(entry: MdxEntry): Project | null {
  const d = entry.data;
  if (d.status === "draft") return null;
  return {
    slug: entry.slug,
    title: toStr(d.title) || entry.slug,
    summary: toStr(d.summary),
    year: typeof d.year === "number" ? d.year : undefined,
    order: typeof d.order === "number" ? d.order : Number.MAX_SAFE_INTEGER,
    role: toStr(d.role),
    client: toStr(d.client),
    timeline: toStr(d.timeline),
    category: toStringArray(d.category),
    tags: toStringArray(d.tags),
    techStack: toStringArray(d.techStack),
    featured: d.featured === true,
    githubUrl: toStr(d.githubUrl),
    liveUrl: toStr(d.liveUrl),
    links: toLinks(d.links),
    coverImage: toStr(d.coverImage),
    coverSources: toStr(d.coverImage) ? getImageSources(toStr(d.coverImage)) : undefined,
    coverAlt: toStr(d.coverAlt) || `Screenshot of ${toStr(d.title) || entry.slug}`,
    metrics: toMetrics(d.metrics),
    outcomes: toStringArray(d.outcomes),
    content: entry.body,
  };
}

/** Published projects: featured first, then `order`, then newest year, then title. */
export const getAllProjects = cache((): Project[] =>
  readMdxCollection("projects")
    .map(toProject)
    .filter((p): p is Project => p !== null)
    .sort(
      (a, b) =>
        Number(b.featured) - Number(a.featured) ||
        (a.order === b.order ? 0 : a.order < b.order ? -1 : 1) ||
        (b.year ?? 0) - (a.year ?? 0) ||
        a.title.localeCompare(b.title),
    ),
);

export function toProjectMeta(project: Project): ProjectMeta {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { content, ...meta } = project;
  return meta;
}

export const getAllProjectMetas = (): ProjectMeta[] => getAllProjects().map(toProjectMeta);

export function getProject(slug: string): Project | null {
  return getAllProjects().find((p) => p.slug === slug) ?? null;
}

/** The next `limit` projects after `slug` in display order (wrapping around) — for "More projects". */
export function getMoreProjects(slug: string, limit = 3): ProjectMeta[] {
  const all = getAllProjectMetas();
  const index = all.findIndex((p) => p.slug === slug);
  if (index < 0) return all.slice(0, limit);
  const others = [...all.slice(index + 1), ...all.slice(0, index)];
  return others.slice(0, limit);
}

export function getFeaturedProjects(limit = 3): ProjectMeta[] {
  const all = getAllProjectMetas();
  const featured = all.filter((p) => p.featured);
  return (featured.length > 0 ? featured : all).slice(0, limit);
}
