import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface PageHeaderProps {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  className?: string;
  children?: ReactNode;
}

/** Standard `<h1>` block for inner pages (CSS-animated, no client JS). */
export default function PageHeader({ eyebrow, title, description, className, children }: PageHeaderProps) {
  return (
    <header className={cn("text-center max-w-2xl mx-auto mb-14", className)}>
      <p className="text-sm font-semibold text-brand-600 dark:text-brand-400 uppercase tracking-widest mb-3 animate-fade-up">{eyebrow}</p>
      <h1 className="heading-lg text-slate-900 dark:text-white mb-4 animate-fade-up" style={{ animationDelay: "0.08s" }}>
        {title}
      </h1>
      {description && (
        <p className="body-lg animate-fade-up" style={{ animationDelay: "0.16s" }}>
          {description}
        </p>
      )}
      {children}
    </header>
  );
}
