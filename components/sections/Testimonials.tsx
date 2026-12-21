"use client";

import { motion } from "framer-motion";
import { Quote } from "lucide-react";
import { SectionHeader } from "@/components/shared/SectionHeader";
import type { Testimonial } from "@/lib/profile";

interface TestimonialsProps {
  items: Testimonial[];
  /** Tinted background, to alternate with neighbouring sections. */
  tinted?: boolean;
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

export default function Testimonials({ items, tinted = false }: TestimonialsProps) {
  if (items.length === 0) return null;

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className={`py-24 section-padding ${tinted ? "bg-slate-50 dark:bg-slate-900/30" : ""}`}
    >
      <div className="section-container">
        <SectionHeader
          id="testimonials-heading"
          eyebrow="Testimonials"
          title="What people say"
          description="Recommendations from clients and colleagues I have worked with."
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {items.map((t, i) => (
            <motion.figure
              key={t.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm"
            >
              <Quote className="w-8 h-8 text-brand-500/40 mb-4" aria-hidden="true" />
              <blockquote className="space-y-4 text-slate-700 dark:text-slate-300 leading-relaxed text-[0.95rem] flex-1">
                {t.quote.map((p, j) => (
                  <p key={j}>{p}</p>
                ))}
              </blockquote>
              <figcaption className="flex items-center gap-3 mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
                <span
                  aria-hidden="true"
                  className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-brand-50 dark:bg-brand-950/50 text-sm font-semibold text-brand-700 dark:text-brand-300"
                >
                  {initials(t.name)}
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold text-slate-900 dark:text-white text-sm">{t.name}</span>
                  <span className="block text-xs text-slate-600 dark:text-slate-400">{t.role}</span>
                  <span className="block text-xs text-slate-500 dark:text-slate-500 mt-0.5">{t.context}</span>
                </span>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
