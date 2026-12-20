import type { MDXComponents } from "mdx/types";
import CodeBlock from "./CodeBlock";
import ResponsiveImage from "./ResponsiveImage";

interface FigureProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
}

/** `<Figure src alt width height caption />` — preferred over `![]()` because dimensions prevent layout shift. */
function Figure({ src, alt, width, height, caption }: FigureProps) {
  return (
    <figure className="my-8">
      <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
        <ResponsiveImage
          src={src}
          alt={alt}
          width={width}
          height={height}
          sizes="(max-width: 768px) 100vw, 768px"
          className="w-full"
        />
      </div>
      {caption && (
        <figcaption className="text-center text-xs text-slate-500 dark:text-slate-400 mt-2">{caption}</figcaption>
      )}
    </figure>
  );
}

/** Styling for MDX content (blog posts and project write-ups). */
export const mdxComponents: MDXComponents = {
  h2: (props) => (
    <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-10 mb-4 scroll-mt-24" {...props} />
  ),
  h3: (props) => (
    <h3 className="text-xl font-semibold text-slate-900 dark:text-white mt-8 mb-3 scroll-mt-24" {...props} />
  ),
  h4: (props) => (
    <h4 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mt-6 mb-2 scroll-mt-24" {...props} />
  ),
  p: (props) => <p className="text-slate-700 dark:text-slate-300 leading-relaxed mb-4" {...props} />,
  ul: (props) => (
    <ul
      className="list-disc pl-6 space-y-2 mb-6 marker:text-brand-500 text-slate-700 dark:text-slate-300"
      {...props}
    />
  ),
  ol: (props) => (
    <ol
      className="list-decimal pl-6 space-y-2 mb-6 marker:font-semibold marker:text-brand-600 dark:marker:text-brand-400 text-slate-700 dark:text-slate-300"
      {...props}
    />
  ),
  li: (props) => <li className="leading-relaxed pl-1" {...props} />,
  strong: (props) => <strong className="font-semibold text-slate-900 dark:text-white" {...props} />,
  blockquote: (props) => (
    <blockquote
      className="border-l-4 border-brand-500 pl-6 pr-4 py-2 my-6 bg-brand-50 dark:bg-brand-950/30 rounded-r-xl [&>p]:mb-0"
      {...props}
    />
  ),
  code: ({ className, ...props }) => {
    if (className?.includes("language-")) {
      return (
        <code
          className={`block text-slate-100 p-6 overflow-x-auto text-sm font-mono leading-relaxed ${className}`}
          {...props}
        />
      );
    }
    return (
      <code
        className="bg-slate-100 dark:bg-slate-800 text-brand-700 dark:text-brand-300 px-1.5 py-0.5 rounded text-sm font-mono"
        {...props}
      />
    );
  },
  pre: CodeBlock,
  table: (props) => (
    <div className="overflow-x-auto my-8 rounded-xl border border-slate-200 dark:border-slate-800">
      <table className="w-full text-sm" {...props} />
    </div>
  ),
  thead: (props) => <thead className="bg-slate-50 dark:bg-slate-800/50" {...props} />,
  th: (props) => (
    <th
      className="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider"
      {...props}
    />
  ),
  td: (props) => (
    <td
      className="px-6 py-4 text-slate-700 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800"
      {...props}
    />
  ),
  a: ({ href, ...props }) => {
    const external = href?.startsWith("http");
    return (
      <a
        href={href}
        className="text-brand-600 dark:text-brand-400 underline underline-offset-2 hover:no-underline transition-colors"
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...props}
      />
    );
  },
  hr: () => <hr className="my-10 border-slate-200 dark:border-slate-800" />,
  img: ({ src, alt }) =>
    src ? (
      <span className="block my-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={typeof src === "string" ? src : undefined} alt={alt ?? ""} loading="lazy" decoding="async" className="w-full h-auto rounded-xl" />
        {alt && <span className="block text-center text-xs text-slate-500 dark:text-slate-400 mt-2">{alt}</span>}
      </span>
    ) : null,
  Figure: Figure as unknown as MDXComponents[string],
};
