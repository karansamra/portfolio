import { getAllPosts } from "./blog";
import { getAllProjects } from "./projects";
import { getAbout, getExpertise, getExperience } from "./profile";
import { site, navLinks } from "./site";
import { toPlainText } from "./content";
import type { SearchEntry } from "./search";

const EXCERPT_LENGTH = 900;

/** Builds the static knowledge base used by the command palette. Runs at build time only. */
export function buildSearchIndex(): SearchEntry[] {
  const pages: SearchEntry[] = navLinks.map((l) => ({
    type: "page",
    title: l.label,
    description: `${l.label} — ${site.name}`,
    url: l.href,
    tags: [],
    excerpt: "",
  }));

  const posts: SearchEntry[] = getAllPosts().map((p) => ({
    type: "blog",
    title: p.title,
    description: p.description,
    url: `/blogs/${p.slug}/`,
    tags: [...p.category, ...p.tags],
    excerpt: toPlainText(p.content).slice(0, EXCERPT_LENGTH),
  }));

  const projects: SearchEntry[] = getAllProjects().map((p) => ({
    type: "project",
    title: p.title,
    description: p.summary,
    url: `/projects/${p.slug}/`,
    tags: [...p.category, ...p.tags, ...p.techStack],
    excerpt: toPlainText(p.content).slice(0, EXCERPT_LENGTH),
  }));

  const about = getAbout();
  const profile: SearchEntry[] = [
    {
      type: "profile",
      title: "About & consulting approach",
      description: about.intro,
      url: "/about/",
      tags: ["about", "approach", "philosophy"],
      excerpt: toPlainText(
        [...about.background, ...about.philosophy.map((x) => `${x.title}. ${x.body}`), ...about.consultingApproach.map((x) => `${x.title}. ${x.body}`)].join(" "),
      ).slice(0, EXCERPT_LENGTH * 2),
    },
    ...getExpertise().map(
      (g): SearchEntry => ({
        type: "profile",
        title: `Expertise: ${g.name}`,
        description: g.items.join(", "),
        url: "/about/#expertise",
        tags: g.items,
        excerpt: "",
      }),
    ),
    ...getExperience().map(
      (e): SearchEntry => ({
        type: "profile",
        title: `${e.role} — ${e.company}`,
        description: e.summary ?? "",
        url: "/resume/#experience",
        tags: e.technologies ?? [],
        excerpt: e.highlights.join(" "),
      }),
    ),
  ];

  return [...pages, ...posts, ...projects, ...profile];
}
