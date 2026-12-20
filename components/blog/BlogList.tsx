"use client";

import { useState, useMemo, useId } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X } from "lucide-react";
import BlogCard from "./BlogCard";
import type { BlogPostMeta } from "@/lib/blog";

interface BlogListProps {
  /** Metadata only — article bodies are never sent to the browser for the listing. */
  posts: BlogPostMeta[];
}

/** Client-side search + category filter over the (already statically rendered) post list. */
export default function BlogList({ posts }: BlogListProps) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const searchId = useId();

  const categories = useMemo(() => ["All", ...Array.from(new Set(posts.flatMap((p) => p.category))).sort()], [posts]);

  const filtered = useMemo(() => {
    const terms = search.toLowerCase().split(/\s+/).filter(Boolean);
    return posts.filter((p) => {
      if (activeCategory !== "All" && !p.category.includes(activeCategory)) return false;
      if (terms.length === 0) return true;
      const haystack = [p.title, p.description, ...p.tags, ...p.category].join(" ").toLowerCase();
      return terms.every((t) => haystack.includes(t));
    });
  }, [posts, activeCategory, search]);

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-8">
        <div className="relative w-full sm:w-72">
          <label htmlFor={searchId} className="sr-only">
            Search articles
          </label>
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" aria-hidden="true" />
          <input
            id={searchId}
            type="search"
            placeholder="Search articles…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-9 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent [&::-webkit-search-cancel-button]:hidden"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {categories.length > 2 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                aria-pressed={activeCategory === cat}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                  activeCategory === cat
                    ? "bg-brand-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      <p className="text-sm text-slate-500 dark:text-slate-400 mb-6" role="status" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? "article" : "articles"}
        {activeCategory !== "All" && ` in ${activeCategory}`}
      </p>

      <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout" initial={false}>
          {filtered.map((post, i) => (
            <motion.li
              key={post.slug}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3, delay: Math.min(i, 6) * 0.04 }}
            >
              <BlogCard post={post} priority={i === 0} headingLevel="h2" />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      {filtered.length === 0 && (
        <p className="text-center py-16 text-slate-500 dark:text-slate-400">No articles found. Try a different search or category.</p>
      )}
    </div>
  );
}
