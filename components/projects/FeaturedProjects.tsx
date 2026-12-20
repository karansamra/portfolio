"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Clock, UserRound } from "lucide-react";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { Badge, badgeVariantFor } from "@/components/shared/Badge";
import ProjectThumb from "./ProjectThumb";
import type { ProjectMeta } from "@/lib/projects";

export default function FeaturedProjects({ projects }: { projects: ProjectMeta[] }) {
  if (projects.length === 0) return null;

  return (
    <section id="projects" aria-labelledby="projects-heading" className="py-24 section-padding">
      <div className="section-container">
        <SectionHeader
          id="projects-heading"
          eyebrow="Selected Work"
          title="Projects & Case Studies"
          description="Products I have led and delivered — the problem, my role, the technology and the outcomes."
        />

        <div className="space-y-8">
          {projects.map((project, i) => (
            <motion.article
              key={project.slug}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.55, delay: i * 0.1 }}
            >
              <Link
                href={`/projects/${project.slug}/`}
                className="group block bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:border-brand-300 dark:hover:border-brand-700 hover:shadow-lg dark:hover:shadow-brand-950/20 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 gradient-border"
              >
                {/* Screenshot and text alternate sides on large screens for rhythm */}
                <div className={`flex flex-col ${i % 2 === 0 ? "lg:flex-row" : "lg:flex-row-reverse"}`}>
                  <div className="lg:w-[48%] lg:shrink-0 lg:flex border-b lg:border-b-0 border-slate-100 dark:border-slate-800">
                    <ProjectThumb project={project} variant="framed" sizes="(max-width: 1024px) 100vw, 540px" className="w-full" />
                  </div>

                  <div className="flex-1 p-6 sm:p-8 lg:p-10 flex flex-col">
                    <div className="flex flex-wrap gap-2 mb-4">
                      {project.category.map((cat) => (
                        <Badge key={cat} variant={badgeVariantFor(cat)}>
                          {cat}
                        </Badge>
                      ))}
                      {project.tags.slice(0, 3).map((tag) => (
                        <Badge key={tag}>{tag}</Badge>
                      ))}
                    </div>

                    <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-2 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-slate-600 dark:text-slate-400 text-sm mb-4">{project.summary}</p>

                    {(project.timeline || project.role) && (
                      <div className="flex flex-wrap gap-4 text-sm text-slate-500 dark:text-slate-400 mb-5">
                        {project.timeline && (
                          <span className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            {project.timeline}
                          </span>
                        )}
                        {project.role && (
                          <span className="flex items-center gap-1.5">
                            <UserRound className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span className="line-clamp-1">{project.role}</span>
                          </span>
                        )}
                      </div>
                    )}

                    {project.metrics.length > 0 && (
                      <ul className="grid grid-cols-3 gap-3 mb-6">
                        {project.metrics.slice(0, 3).map((metric) => (
                          <li key={metric.label} className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 text-center">
                            <p className="text-xl font-bold gradient-text">{metric.value}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-tight">{metric.label}</p>
                          </li>
                        ))}
                      </ul>
                    )}

                    <span className="mt-auto inline-flex items-center gap-2 text-brand-600 dark:text-brand-400 text-sm font-semibold group-hover:gap-3 transition-all">
                      Read case study
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </Link>
            </motion.article>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/projects/"
            className="inline-flex items-center gap-2 px-6 py-3 border border-slate-300 dark:border-slate-700 hover:border-brand-500 dark:hover:border-brand-500 text-slate-700 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 font-medium rounded-xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 group"
          >
            View All Projects
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
