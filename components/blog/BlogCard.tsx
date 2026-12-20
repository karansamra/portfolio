import Link from "next/link";
import { ArrowRight, Calendar, Clock, ExternalLink } from "lucide-react";
import Picture from "@/components/shared/Picture";
import { Badge, badgeVariantFor } from "@/components/shared/Badge";
import { formatDate } from "@/lib/utils";
import type { BlogPostMeta } from "@/lib/blog";

interface BlogCardProps {
  post: BlogPostMeta;
  /** First card on a page: load its cover eagerly. */
  priority?: boolean;
  /** Use `h2` where the card list directly follows the page `<h1>`; keeps the heading hierarchy unbroken. */
  headingLevel?: "h2" | "h3";
}

/** Card used on the home page, blog listing, taxonomy pages and "related articles". */
export default function BlogCard({ post, priority = false, headingLevel = "h3" }: BlogCardProps) {
  const Heading = headingLevel;
  return (
    <Link
      href={`/blogs/${post.slug}/`}
      className={`group block h-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:border-brand-300 dark:hover:border-brand-700 hover:shadow-lg transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500${post.featured ? " gradient-border" : ""}`}
    >
      <div className="aspect-video bg-gradient-to-br from-brand-500/10 to-accent-500/10 dark:from-brand-900/30 dark:to-accent-900/30 relative overflow-hidden">
        {post.coverImage ? (
          <Picture
            src={post.coverImage}
            sources={post.coverSources}
            alt={post.coverAlt ?? ""}
            width={1280}
            height={720}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            priority={priority}
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center" aria-hidden="true">
            <span className="text-4xl font-bold gradient-text opacity-30">{post.title.charAt(0)}</span>
          </div>
        )}
        {post.externalUrl && (
          <span className="absolute top-3 right-3 flex items-center gap-1 px-2 py-1 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300">
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
            External
          </span>
        )}
      </div>

      <div className="p-5">
        <div className="flex flex-wrap gap-1.5 mb-3">
          {post.category.map((cat) => (
            <Badge key={cat} variant={badgeVariantFor(cat)}>
              {cat}
            </Badge>
          ))}
        </div>

        <Heading className="font-bold text-slate-900 dark:text-white mb-2 line-clamp-2 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
          {post.title}
        </Heading>
        <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-3 mb-4">{post.description}</p>

        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" aria-hidden="true" />
              <time dateTime={post.date}>{formatDate(post.date)}</time>
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" aria-hidden="true" />
              {post.readingMinutes} min read
            </span>
          </div>
          <ArrowRight className="w-4 h-4 text-brand-500 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" aria-hidden="true" />
        </div>
      </div>
    </Link>
  );
}
