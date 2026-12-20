"use client";

import { motion } from "framer-motion";
import { SectionHeader } from "@/components/shared/SectionHeader";

interface PrincipleListProps {
  id: string;
  eyebrow: string;
  title: string;
  description?: string;
  items: { title: string; body: string }[];
  /** Show 01, 02, … step numbers (used for the consulting approach). */
  numbered?: boolean;
  tinted?: boolean;
}

export default function PrincipleList({ id, eyebrow, title, description, items, numbered = false, tinted = false }: PrincipleListProps) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className={`py-20 section-padding ${tinted ? "bg-slate-50 dark:bg-slate-900/30" : ""}`}>
      <div className="section-container">
        <SectionHeader id={`${id}-heading`} eyebrow={eyebrow} title={title} description={description} />
        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 list-none">
          {items.map((item, i) => (
            <motion.li
              key={item.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: i * 0.08 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm hover:border-brand-300 dark:hover:border-brand-700 hover:shadow-md transition-all duration-300"
            >
              {numbered && (
                <p className="text-3xl font-bold gradient-text mb-3" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </p>
              )}
              <h3 className="font-semibold text-slate-900 dark:text-white mb-2">{item.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.body}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
