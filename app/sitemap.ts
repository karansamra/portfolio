import type { MetadataRoute } from "next";
import { getAllPosts, getCategories, getTags } from "@/lib/blog";
import { getAllProjects } from "@/lib/projects";
import { absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts();
  const projects = getAllProjects();
  const newestPost = posts[0]?.updated ?? posts[0]?.date;
  const now = new Date();

  return [
    { url: absoluteUrl("/"), lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/about/"), lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/blogs/"), lastModified: newestPost ? new Date(newestPost) : now, changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/projects/"), lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/resume/"), lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: absoluteUrl("/connect/"), lastModified: now, changeFrequency: "yearly", priority: 0.7 },
    ...posts.map((p) => ({
      url: absoluteUrl(`/blogs/${p.slug}/`),
      lastModified: new Date(p.updated ?? p.date),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...projects.map((p) => ({
      url: absoluteUrl(`/projects/${p.slug}/`),
      lastModified: p.year ? new Date(Date.UTC(p.year, 11, 31)) : now,
      changeFrequency: "yearly" as const,
      priority: 0.7,
    })),
    ...getCategories().map((c) => ({
      url: absoluteUrl(`/blogs/category/${c.slug}/`),
      lastModified: newestPost ? new Date(newestPost) : now,
      changeFrequency: "weekly" as const,
      priority: 0.4,
    })),
    ...getTags().map((t) => ({
      url: absoluteUrl(`/blogs/tag/${t.slug}/`),
      lastModified: newestPost ? new Date(newestPost) : now,
      changeFrequency: "weekly" as const,
      priority: 0.3,
    })),
  ];
}
