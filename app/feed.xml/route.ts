import { Feed } from "feed";
import { getAllPosts } from "@/lib/blog";
import { SITE_URL, absoluteUrl, site } from "@/lib/site";

// Rendered once at build time → `out/feed.xml`.
export const dynamic = "force-static";

export function GET() {
  const feed = new Feed({
    title: `${site.name} — Blogs & Insights`,
    description: site.description,
    id: SITE_URL,
    link: SITE_URL,
    language: site.locale.split("_")[0],
    copyright: `© ${new Date().getFullYear()} ${site.name}`,
    author: { name: site.name, link: SITE_URL },
    feedLinks: { rss2: absoluteUrl("/feed.xml") },
  });

  for (const post of getAllPosts()) {
    const link = absoluteUrl(`/blogs/${post.slug}/`);
    feed.addItem({
      title: post.title,
      id: link,
      link,
      description: post.description,
      date: new Date(post.updated ?? post.date),
      published: new Date(post.date),
      author: [{ name: site.name, link: SITE_URL }],
      category: [...post.category, ...post.tags].map((name) => ({ name })),
      ...(post.coverImage ? { image: absoluteUrl(post.coverImage) } : {}),
    });
  }

  return new Response(feed.rss2(), { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
