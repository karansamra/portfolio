import Link from "next/link";
import { ArrowUpRight, TrendingUp } from "lucide-react";
import { Badge, badgeVariantFor } from "@/components/shared/Badge";
import ProjectThumb from "./ProjectThumb";
import type { ProjectMeta } from "@/lib/projects";

interface ProjectCardProps {
  project: ProjectMeta;
  /** Use `h2` where the card list directly follows the page `<h1>`; keeps the heading hierarchy unbroken. */
  headingLevel?: "h2" | "h3";
  /** Above-the-fold card: load the screenshot eagerly. */
  priority?: boolean;
}

export default function ProjectCard({ project, headingLevel = "h3", priority = false }: ProjectCardProps) {
  const Heading = headingLevel;
  const hasLive = Boolean(project.liveUrl) || project.links.length > 0;

  return (
    <Link
      href={`/projects/${project.slug}/`}
      className={`group h-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm hover:border-brand-300 dark:hover:border-brand-700 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500${project.featured ? " gradient-border" : ""}`}
    >
      <div className="relative border-b border-slate-100 dark:border-slate-800">
        <ProjectThumb project={project} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 384px" priority={priority} />
        {hasLive && (
          <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/90 dark:bg-slate-900/90 backdrop-blur px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 shadow-sm ring-1 ring-slate-200/70 dark:ring-slate-700">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-500" aria-hidden="true" />
            Live
          </span>
        )}
      </div>

      <div className="p-6 flex flex-col flex-1">
        <div className="flex flex-wrap items-center gap-1.5 mb-3">
          {project.category.map((cat) => (
            <Badge key={cat} variant={badgeVariantFor(cat)}>
              {cat}
            </Badge>
          ))}
          {project.year && <span className="ml-auto text-xs text-slate-500 dark:text-slate-400">{project.year}</span>}
        </div>

        <Heading className="font-semibold text-slate-900 dark:text-white mb-2 line-clamp-2 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
          {project.title}
        </Heading>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4 line-clamp-3">{project.summary}</p>

        {project.outcomes.length > 0 && (
          <ul className="mb-4 space-y-1">
            {project.outcomes.slice(0, 2).map((outcome) => (
              <li key={outcome} className="flex items-start gap-2 text-xs text-accent-700 dark:text-accent-400">
                <TrendingUp className="w-3 h-3 mt-0.5 flex-shrink-0" aria-hidden="true" />
                <span className="line-clamp-2">{outcome}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="flex items-center justify-between gap-3 pt-4 mt-auto border-t border-slate-100 dark:border-slate-800">
          {project.techStack.length > 0 ? (
            <ul className="flex flex-wrap gap-1.5" aria-label="Technology stack">
              {project.techStack.slice(0, 2).map((tech) => (
                <li key={tech}>
                  <Badge>{tech}</Badge>
                </li>
              ))}
              {project.techStack.length > 2 && (
                <li>
                  <Badge>+{project.techStack.length - 2}</Badge>
                </li>
              )}
            </ul>
          ) : (
            <span />
          )}
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 dark:text-brand-400 whitespace-nowrap">
            Case study
            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}
