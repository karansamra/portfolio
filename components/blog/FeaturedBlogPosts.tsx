"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import BlogCard from "./BlogCard";
import { SectionHeader } from "@/components/shared/SectionHeader";
import type { BlogPostMeta } from "@/lib/blog";

interface FeaturedBlogPostsProps {
  posts: BlogPostMeta[];
}

export default function FeaturedBlogPosts({ posts }: FeaturedBlogPostsProps) {
  if (posts.length === 0) return null;

  return (
    <section id="blogs" aria-labelledby="blogs-heading" className="py-24 section-padding">
      <div className="section-container">
        <SectionHeader
          id="blogs-heading"
          eyebrow="Insights"
          title="Latest Articles"
          description="Writing on software architecture, system design, cloud, AI and technical leadership."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post, i) => (
            <motion.article
              key={post.slug}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.55, delay: i * 0.1 }}
            >
              <BlogCard post={post} />
            </motion.article>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/blogs/"
            className="group inline-flex items-center gap-2 px-6 py-3 border border-slate-300 dark:border-slate-700 hover:border-brand-500 dark:hover:border-brand-500 text-slate-700 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 font-semibold rounded-xl text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            View All Articles
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
