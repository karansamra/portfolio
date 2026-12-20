import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import BlogCard from "./BlogCard";
import PageHeader from "@/components/shared/PageHeader";
import { BreadcrumbListSchema } from "@/components/shared/JsonLd";
import type { BlogPostMeta } from "@/lib/blog";

interface TaxonomyPageProps {
  kind: "Category" | "Tag";
  name: string;
  slug: string;
  posts: BlogPostMeta[];
}

/** Listing for `/blogs/category/[slug]/` and `/blogs/tag/[slug]/`. */
export default function TaxonomyPage({ kind, name, slug, posts }: TaxonomyPageProps) {
  const path = `/blogs/${kind.toLowerCase()}/${slug}/`;
  return (
    <>
      <BreadcrumbListSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Blogs", url: "/blogs/" },
          { name: `${kind}: ${name}`, url: path },
        ]}
      />
      <div className="pt-16 pb-16 section-padding">
        <div className="section-container">
          <Link
            href="/blogs/"
            className="inline-flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors mb-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            All articles
          </Link>
          <PageHeader
            eyebrow={kind}
            title={kind === "Tag" ? `#${name}` : name}
            description={`${posts.length} ${posts.length === 1 ? "article" : "articles"}`}
          />
          <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <li key={post.slug}>
                <BlogCard post={post} headingLevel="h2" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
