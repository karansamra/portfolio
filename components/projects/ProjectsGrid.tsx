"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ProjectCard from "./ProjectCard";
import type { ProjectMeta } from "@/lib/projects";

/** Category-filterable project grid (metadata only; project bodies stay on the server). */
export default function ProjectsGrid({ projects }: { projects: ProjectMeta[] }) {
  const categories = ["All", ...Array.from(new Set(projects.flatMap((p) => p.category)))];
  const [active, setActive] = useState("All");
  const shown = projects.filter((p) => active === "All" || p.category.includes(active));

  return (
    <div>
      {categories.length > 2 && (
        <div className="flex flex-wrap gap-2 justify-center mb-10" role="group" aria-label="Filter projects by category">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActive(cat)}
              aria-pressed={active === cat}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                active === cat
                  ? "bg-brand-600 text-white shadow-sm"
                  : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-brand-300 dark:hover:border-brand-600 hover:text-brand-600 dark:hover:text-brand-400"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((project, i) => (
            <motion.li
              key={project.slug}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3, delay: Math.min(i, 6) * 0.04 }}
            >
              <ProjectCard project={project} headingLevel="h2" />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      {shown.length === 0 && <p className="text-center py-16 text-slate-500 dark:text-slate-400">No projects in this category yet.</p>}
    </div>
  );
}
