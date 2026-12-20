import Picture from "@/components/shared/Picture";
import { cn } from "@/lib/utils";
import type { ProjectMeta } from "@/lib/projects";

interface ProjectThumbProps {
  project: Pick<ProjectMeta, "title" | "coverImage" | "coverSources">;
  /** `sizes` hint for the responsive `<picture>`. */
  sizes: string;
  priority?: boolean;
  /**
   * `fill` (default): the screenshot covers a 16:9 box (cropped at the edges) — compact cards.
   * `framed`: the whole screenshot is shown inside a small browser frame on a tinted panel — never cropped.
   */
  variant?: "fill" | "framed";
  className?: string;
}

/** Brand name shown on the placeholder: the part of the title before the em dash ("Aithentic — …" → "Aithentic"). */
const shortName = (title: string) => title.split(/\s[—–-]\s/)[0] ?? title;

/**
 * Project screenshot with a graceful fallback. The image is decorative — the project title is always
 * present next to it — so it has an empty `alt`.
 */
export default function ProjectThumb({ project, sizes, priority = false, variant = "fill", className }: ProjectThumbProps) {
  const panel = "bg-gradient-to-br from-brand-500/15 to-accent-500/15 dark:from-brand-900/40 dark:to-accent-900/30";

  if (!project.coverImage) {
    return (
      <div className={cn("relative overflow-hidden flex items-center justify-center p-6", panel, variant === "fill" ? "aspect-video" : "min-h-[14rem]", className)} aria-hidden="true">
        <span className="text-3xl sm:text-4xl font-bold gradient-text text-center leading-tight opacity-60">{shortName(project.title)}</span>
      </div>
    );
  }

  if (variant === "framed") {
    return (
      <div className={cn("relative flex items-center justify-center p-5 sm:p-8", panel, className)}>
        <div className="w-full overflow-hidden rounded-lg bg-white dark:bg-slate-900 shadow-lg shadow-slate-900/15 dark:shadow-black/40 ring-1 ring-slate-900/10 dark:ring-white/10">
          <div className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 dark:bg-slate-800" aria-hidden="true">
            <span className="w-2 h-2 rounded-full bg-red-400/80" />
            <span className="w-2 h-2 rounded-full bg-amber-400/80" />
            <span className="w-2 h-2 rounded-full bg-green-400/80" />
          </div>
          <Picture
            src={project.coverImage}
            sources={project.coverSources}
            alt=""
            width={1600}
            height={864}
            sizes={sizes}
            priority={priority}
            className="w-full h-auto transition-transform duration-500 group-hover:scale-[1.02]"
          />
        </div>
      </div>
    );
  }

  return (
    <div className={cn("relative overflow-hidden", panel, className ?? "aspect-video")}>
      <Picture
        src={project.coverImage}
        sources={project.coverSources}
        alt=""
        width={1600}
        height={864}
        sizes={sizes}
        priority={priority}
        className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
      />
    </div>
  );
}
