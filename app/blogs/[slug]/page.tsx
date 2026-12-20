import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, Calendar, Clock, ExternalLink, UserRound } from "lucide-react";
import BlogCard from "@/components/blog/BlogCard";
import ResponsiveImage from "@/components/shared/ResponsiveImage";
import ScrollProgress from "@/components/shared/ScrollProgress";
import TableOfContents from "@/components/shared/TableOfContents";
import ShareButtons from "@/components/shared/ShareButtons";
import { Badge, badgeVariantFor } from "@/components/shared/Badge";
import { BlogPostSchema, BreadcrumbListSchema } from "@/components/shared/JsonLd";
import { getAllPosts, getPost, getRelatedPosts, getAdjacentPosts } from "@/lib/blog";
import { extractHeadings } from "@/lib/content";
import { renderMdx } from "@/lib/mdx";
import { buildMetadata } from "@/lib/metadata";
import { absoluteUrl, site } from "@/lib/site";
import { formatDate, slugify } from "@/lib/utils";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return buildMetadata({
    title: post.title,
    description: post.description,
    path: `/blogs/${slug}/`,
    image: post.coverImage,
    imageAlt: post.coverAlt ?? post.title,
    type: "article",
    publishedTime: post.date,
    modifiedTime: post.updated ?? post.date,
    tags: post.tags,
  });
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const content = await renderMdx(post.content);
  const headings = extractHeadings(post.content);
  const related = getRelatedPosts(slug, 3);
  const { newer, older } = getAdjacentPosts(slug);
  const url = absoluteUrl(`/blogs/${slug}/`);

  const navCard =
    "group flex items-center gap-3 p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl hover:border-brand-300 dark:hover:border-brand-700 hover:shadow-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500";

  return (
    <>
      <ScrollProgress />
      <BlogPostSchema
        title={post.title}
        description={post.description}
        slug={post.slug}
        tags={post.tags}
        datePublished={post.date}
        dateModified={post.updated ?? post.date}
        image={post.coverImage}
      />
      <BreadcrumbListSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Blogs", url: "/blogs/" },
          { name: post.title, url: `/blogs/${post.slug}/` },
        ]}
      />

      <div className="pt-12 pb-16 section-padding">
        <div className="max-w-7xl mx-auto">
          <div className="xl:grid xl:grid-cols-[1fr_220px] xl:gap-12">
            <div className="max-w-3xl">
              <Link
                href="/blogs/"
                className="inline-flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors mb-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Back to Blogs
              </Link>

              <header className="mb-12">
                <div className="flex flex-wrap gap-2 mb-4">
                  {post.category.map((cat) => (
                    <Link key={cat} href={`/blogs/category/${slugify(cat)}/`} className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
                      <Badge variant={badgeVariantFor(cat)}>{cat}</Badge>
                    </Link>
                  ))}
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white leading-tight mb-4">{post.title}</h1>
                <p className="text-xl text-slate-600 dark:text-slate-400 leading-relaxed mb-6">{post.description}</p>

                <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-slate-600 dark:text-slate-400 pb-8 border-b border-slate-200 dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <Link href="/about/" className="flex items-center gap-2 hover:text-brand-600 dark:hover:text-brand-400">
                      <UserRound className="w-4 h-4" aria-hidden="true" />
                      <span>{site.name}</span>
                    </Link>
                    <span className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" aria-hidden="true" />
                      <time dateTime={post.date}>{formatDate(post.date)}</time>
                    </span>
                    {post.updated && post.updated !== post.date && (
                      <span>
                        Updated <time dateTime={post.updated}>{formatDate(post.updated)}</time>
                      </span>
                    )}
                    <span className="flex items-center gap-2">
                      <Clock className="w-4 h-4" aria-hidden="true" />
                      {post.readingMinutes} min read
                    </span>
                    {post.externalUrl && (
                      <a
                        href={post.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-brand-600 dark:text-brand-400 hover:underline"
                      >
                        <ExternalLink className="w-4 h-4" aria-hidden="true" />
                        Originally on {post.externalSource || "an external site"}
                      </a>
                    )}
                  </div>
                  <ShareButtons title={post.title} url={url} />
                </div>

                {post.coverImage && (
                  <div className="mt-8 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800">
                    <ResponsiveImage
                      src={post.coverImage}
                      alt={post.coverAlt ?? ""}
                      width={1280}
                      height={720}
                      priority
                      sizes="(max-width: 768px) 100vw, 768px"
                      className="w-full"
                    />
                  </div>
                )}
              </header>

              <article aria-label={post.title}>{content}</article>

              {post.tags.length > 0 && (
                <ul className="mt-10 flex flex-wrap gap-2" aria-label="Tags">
                  {post.tags.map((tag) => (
                    <li key={tag}>
                      <Link
                        href={`/blogs/tag/${slugify(tag)}/`}
                        className="inline-flex px-3 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-950/50 hover:text-brand-700 dark:hover:text-brand-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                      >
                        #{tag}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <p className="text-sm text-slate-600 dark:text-slate-400">Enjoyed this article?</p>
                <ShareButtons title={post.title} url={url} />
              </div>

              {(newer || older) && (
                <nav aria-label="More articles" className="mt-10 pt-8 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {older ? (
                    <Link href={`/blogs/${older.slug}/`} className={navCard}>
                      <ArrowLeft className="w-5 h-5 text-slate-500 group-hover:text-brand-500 group-hover:-translate-x-1 transition-all" aria-hidden="true" />
                      <span className="min-w-0">
                        <span className="block text-xs text-slate-500 dark:text-slate-400 mb-0.5">Previous</span>
                        <span className="block font-medium text-slate-900 dark:text-white text-sm truncate">{older.title}</span>
                      </span>
                    </Link>
                  ) : (
                    <div />
                  )}
                  {newer ? (
                    <Link href={`/blogs/${newer.slug}/`} className={`${navCard} justify-end text-right`}>
                      <span className="min-w-0">
                        <span className="block text-xs text-slate-500 dark:text-slate-400 mb-0.5">Next</span>
                        <span className="block font-medium text-slate-900 dark:text-white text-sm truncate">{newer.title}</span>
                      </span>
                      <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-brand-500 group-hover:translate-x-1 transition-all" aria-hidden="true" />
                    </Link>
                  ) : (
                    <div />
                  )}
                </nav>
              )}

              {related.length > 0 && (
                <section aria-labelledby="related-heading" className="mt-12">
                  <h2 id="related-heading" className="text-xl font-bold text-slate-900 dark:text-white mb-6">
                    Related articles
                  </h2>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {related.slice(0, 2).map((rp) => (
                      <li key={rp.slug}>
                        <BlogCard post={rp} />
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <div className="mt-12 p-8 bg-gradient-to-r from-brand-50 to-accent-50 dark:from-brand-950/30 dark:to-accent-950/30 border border-brand-200/50 dark:border-brand-800/50 rounded-2xl text-center">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Want to discuss this topic?</h2>
                <p className="text-slate-600 dark:text-slate-400 text-sm mb-5">I&apos;d love to hear how it applies to your team and systems.</p>
                <div className="flex flex-wrap gap-3 justify-center">
                  <Link
                    href="/connect/"
                    className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl text-sm transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
                  >
                    Get in Touch
                  </Link>
                  <Link
                    href="/blogs/"
                    className="px-5 py-2.5 border border-slate-300 dark:border-slate-700 hover:border-brand-500 text-slate-700 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 font-semibold rounded-xl text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  >
                    More Articles
                  </Link>
                </div>
              </div>
            </div>

            <TableOfContents headings={headings} />
          </div>
        </div>
      </div>
    </>
  );
}
