"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export default function CallToAction({ availability }: { availability: string }) {
  return (
    <section aria-labelledby="cta-heading" className="py-24 section-padding">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.5 }}
        className="section-container max-w-4xl p-10 sm:p-14 text-center bg-gradient-to-r from-brand-50 to-accent-50 dark:from-brand-950/30 dark:to-accent-950/30 border border-brand-200/50 dark:border-brand-800/50 rounded-3xl"
      >
        <h2 id="cta-heading" className="heading-lg text-slate-900 dark:text-white mb-4">
          Let&apos;s talk about your <span className="gradient-text">next challenge</span>
        </h2>
        <p className="body-md max-w-xl mx-auto mb-8">
          Architecture reviews, technology strategy, hands-on delivery or a second opinion — get in touch to discuss how I can help.
        </p>
        <Link
          href="/connect/"
          className="group inline-flex items-center gap-2 px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl transition-all duration-200 shadow-sm hover:shadow-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
        >
          Get in Touch
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
        </Link>
        {availability && <p className="mt-5 text-sm text-slate-600 dark:text-slate-400">{availability}</p>}
      </motion.div>
    </section>
  );
}
