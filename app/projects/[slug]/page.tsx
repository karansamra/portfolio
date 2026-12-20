import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, ExternalLink, TrendingUp } from "lucide-react";
import Picture from "@/components/shared/Picture";
import ProjectCard from "@/components/projects/ProjectCard";
import SocialIcon from "@/components/shared/SocialIcon";
import { Badge, badgeVariantFor } from "@/components/shared/Badge";
import { BreadcrumbListSchema, ProjectSchema } from "@/components/shared/JsonLd";
import { getAllProjects, getMoreProjects, getProject } from "@/lib/projects";
import { renderMdx } from "@/lib/mdx";
import { buildMetadata } from "@/lib/metadata";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllProjects().map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return buildMetadata({
    title: project.title,
    description: project.summary,
    path: `/projects/${slug}/`,
    image: project.coverImage || undefined,
    type: "article",
    tags: project.tags,
  });
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const content = await renderMdx(project.content);
  const details = [
    { label: "Role", value: project.role },
    { label: "Client", value: project.client },
    { label: "Timeline", value: project.timeline },
    { label: "Year", value: project.year ? String(project.year) : "" },
  ].filter((d) => d.value);

  // `liveUrl` is the primary "Live site" button; `links` adds named extras (e.g. several apps).
  const visitLinks = [
    ...(project.liveUrl ? [{ label: "Live site", url: project.liveUrl }] : []),
    ...project.links.filter((l) => l.url !== project.liveUrl),
  ];
  const host = visitLinks[0] ? new URL(visitLinks[0].url).host : "";
  const more = getMoreProjects(project.slug, 3);

  return (
    <>
      <ProjectSchema
        title={project.title}
        description={project.summary}
        slug={project.slug}
        tags={project.tags}
        year={project.year}
        image={project.coverImage || undefined}
      />
      <BreadcrumbListSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Projects", url: "/projects/" },
          { name: project.title, url: `/projects/${project.slug}/` },
        ]}
      />

      <div className="pt-12 pb-16 section-padding">
        <div className="max-w-6xl mx-auto">
          <Link
            href="/projects/"
            className="inline-flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors mb-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Projects
          </Link>

          <header className="mb-10 max-w-3xl">
            <div className="flex flex-wrap gap-2 mb-4">
              {project.category.map((cat) => (
                <Badge key={cat} variant={badgeVariantFor(cat)}>
                  {cat}
                </Badge>
              ))}
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white leading-tight mb-4">{project.title}</h1>
            <p className="text-xl text-slate-600 dark:text-slate-400 leading-relaxed">{project.summary}</p>

            {(project.githubUrl || visitLinks.length > 0) && (
              <div className="flex flex-wrap gap-3 mt-6">
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
                  >
                    <SocialIcon id="github" className="w-4 h-4" />
                    Source code
                  </a>
                )}
                {visitLinks.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-brand-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
                  >
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    {link.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ))}
              </div>
            )}
          </header>

          {project.coverImage && (
            <figure className="mb-10">
              <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl shadow-slate-900/10 dark:shadow-black/30">
                {/* Browser-style frame: gives a flat screenshot some context */}
                <div className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700" aria-hidden="true">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-400/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-green-400/80" />
                  {host && (
                    <span className="ml-3 flex-1 min-w-0 truncate rounded-md bg-white dark:bg-slate-900 px-3 py-1 text-xs text-slate-500 dark:text-slate-400 text-left">
                      {host}
                    </span>
                  )}
                </div>
                <Picture
                  src={project.coverImage}
                  sources={project.coverSources}
                  alt={project.coverAlt}
                  width={1600}
                  height={864}
                  priority
                  sizes="(max-width: 1152px) 100vw, 1152px"
                  className="w-full"
                />
              </div>
            </figure>
          )}

          {project.metrics.length > 0 && (
            <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-10">
              {project.metrics.map((m) => (
                <li key={m.label} className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 text-center">
                  <p className="text-3xl font-bold gradient-text">{m.value}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{m.label}</p>
                </li>
              ))}
            </ul>
          )}

          <div className="lg:grid lg:grid-cols-[1fr_280px] lg:gap-12">
            <article aria-label={project.title} className="max-w-3xl min-w-0">
              {content}
            </article>

            <aside aria-label="Project details" className="mt-12 lg:mt-0 space-y-6 lg:sticky lg:top-24 self-start">
              {details.length > 0 && (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Details</h2>
                  <dl className="space-y-3 text-sm">
                    {details.map((d) => (
                      <div key={d.label}>
                        <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">{d.label}</dt>
                        <dd className="font-medium text-slate-800 dark:text-slate-200">{d.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              {project.techStack.length > 0 && (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Technology stack</h2>
                  <ul className="flex flex-wrap gap-2">
                    {project.techStack.map((t) => (
                      <li key={t}>
                        <Badge variant="blue">{t}</Badge>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {project.outcomes.length > 0 && (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Key outcomes</h2>
                  <ul className="space-y-2">
                    {project.outcomes.map((o) => (
                      <li key={o} className="flex items-start gap-2 text-sm text-accent-700 dark:text-accent-400">
                        <TrendingUp className="w-4 h-4 mt-0.5 flex-shrink-0" aria-hidden="true" />
                        <span>{o}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          </div>

          {more.length > 0 && (
            <section aria-labelledby="more-projects-heading" className="mt-20">
              <div className="flex items-end justify-between gap-4 mb-6">
                <h2 id="more-projects-heading" className="text-2xl font-bold text-slate-900 dark:text-white">
                  More projects
                </h2>
                <Link
                  href="/projects/"
                  className="text-sm font-semibold text-brand-600 dark:text-brand-400 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded"
                >
                  View all
                </Link>
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {more.map((p) => (
                  <li key={p.slug}>
                    <ProjectCard project={p} headingLevel="h3" />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="mt-16 p-8 bg-gradient-to-r from-brand-50 to-accent-50 dark:from-brand-950/30 dark:to-accent-950/30 border border-brand-200/50 dark:border-brand-800/50 rounded-2xl text-center">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Facing a similar challenge?</h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm mb-5">Let&apos;s talk about how this approach could apply to your systems.</p>
            <Link
              href="/connect/"
              className="inline-block px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl text-sm transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
            >
              Get in Touch
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
