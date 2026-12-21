import Link from "next/link";
import { Rss } from "lucide-react";
import BlogList from "@/components/blog/BlogList";
import PageHeader from "@/components/shared/PageHeader";
import { BreadcrumbListSchema } from "@/components/shared/JsonLd";
import { getAllPostMetas, getTags } from "@/lib/blog";
import { buildMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

export const metadata = buildMetadata({
  title: "Blogs & Insights",
  description: `Articles by ${site.name} on software architecture, system design, REST APIs, Node.js, React, scalable backends and technical leadership.`,
  path: "/blogs/",
});

export default function BlogsPage() {
  const posts = getAllPostMetas();
  const tags = getTags().slice(0, 12);

  return (
    <>
      <BreadcrumbListSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Blogs", url: "/blogs/" },
        ]}
      />
      <div className="pt-16 pb-16 section-padding">
        <div className="section-container">
          <PageHeader
            eyebrow="Blogs & Insights"
            title="Thoughts on architecture, systems & technology"
            description="Practical writing on software architecture, system design, cloud and leading engineering teams."
          >
            <a
              href="/feed.xml"
              className="inline-flex items-center gap-1.5 mt-5 text-sm text-slate-600 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded"
            >
              <Rss className="w-4 h-4" aria-hidden="true" />
              Subscribe via RSS
            </a>
          </PageHeader>

          <BlogList posts={posts} />

          {tags.length > 0 && (
            <nav aria-label="Browse by tag" className="mt-16 pt-8 border-t border-slate-200 dark:border-slate-800">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Browse by tag</h2>
              <ul className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <li key={tag.slug}>
                    <Link
                      href={`/blogs/tag/${tag.slug}/`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-950/50 hover:text-brand-700 dark:hover:text-brand-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                    >
                      #{tag.name}
                      <span className="text-slate-500 dark:text-slate-400">{tag.count}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </div>
    </>
  );
}
