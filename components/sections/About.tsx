"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2 } from "lucide-react";

interface AboutProps {
  intro: string;
  /** Additional paragraphs shown after the intro. */
  paragraphs?: string[];
  knownFor: string[];
  facts: { label: string; value: string }[];
  /** Optional portrait rendered on the server and passed in. */
  photo?: ReactNode;
  /** Use `h1` when this is the main heading of the page (the /about route). */
  headingLevel?: "h1" | "h2";
  /** When set, shows a "Read more" link (used on the home page teaser). */
  moreHref?: string;
}

export default function About({ intro, paragraphs = [], knownFor, facts, photo, headingLevel = "h2", moreHref }: AboutProps) {
  const Heading = headingLevel;
  const SubHeading = headingLevel === "h1" ? "h2" : "h3";

  return (
    <section id="about" aria-labelledby="about-heading" className="py-24 section-padding">
      <div className="section-container">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          {/* Left: text */}
          <motion.div
            initial={{ opacity: 0, x: -32 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.55 }}
          >
            {photo && (
              <div className="relative w-32 sm:w-40 aspect-[4/5] mb-8 rounded-2xl overflow-hidden ring-1 ring-slate-200 dark:ring-slate-700 shadow-lg">
                {photo}
              </div>
            )}
            <p className="text-sm font-semibold text-brand-600 dark:text-brand-400 uppercase tracking-widest mb-4">About</p>
            <Heading id="about-heading" className="heading-lg text-slate-900 dark:text-white mb-6">
              Engineer, architect &amp; <span className="gradient-text">technology advisor</span>
            </Heading>
            <p className="body-lg mb-6">{intro}</p>
            {paragraphs.map((para, i) => (
              <p key={i} className="body-md mb-5">
                {para}
              </p>
            ))}
            {moreHref && (
              <Link
                href={moreHref}
                className="inline-flex items-center gap-2 mt-2 text-sm font-semibold text-brand-600 dark:text-brand-400 hover:underline group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded"
              >
                More about my background
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
              </Link>
            )}
          </motion.div>

          {/* Right: what I'm known for */}
          <motion.div
            initial={{ opacity: 0, x: 32 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm"
          >
            <SubHeading className="text-lg font-semibold text-slate-900 dark:text-white mb-6">What I&apos;m known for</SubHeading>
            <ul className="space-y-4">
              {knownFor.map((item, i) => (
                <motion.li
                  key={i}
                  initial={{ opacity: 0, x: 16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.08 }}
                  className="flex gap-3 text-sm text-slate-700 dark:text-slate-300"
                >
                  <CheckCircle2 className="w-5 h-5 text-accent-500 flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{item}</span>
                </motion.li>
              ))}
            </ul>

            {facts.length > 0 && (
              <dl className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-4 text-sm">
                {facts.map((f) => (
                  <div key={f.label}>
                    <dt className="text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wide mb-1">{f.label}</dt>
                    <dd className="font-medium text-slate-800 dark:text-slate-200">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
