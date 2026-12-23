"use client";

import { useCallback, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

export default function CodeBlock({ children, className, style, ...props }: React.ComponentProps<"pre">) {
  // Shiki (build-time highlighting) puts its own class and a theme background on the <pre>.
  // Keep the site's block background so every code block looks the same, and keep Shiki's text colour.
  const { backgroundColor: _themeBackground, ...themeStyle } = style ?? {};
  void _themeBackground;
  const preRef = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    const text = preRef.current?.textContent ?? "";
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, []);

  return (
    <div className="relative group my-6">
      <pre
        ref={preRef}
        className={cn(
          "bg-slate-900 dark:bg-slate-950 rounded-xl overflow-x-auto p-0 [&>code:not([class*=language-])]:block [&>code:not([class*=language-])]:bg-transparent! [&>code:not([class*=language-])]:text-slate-100! [&>code:not([class*=language-])]:p-6! [&>code:not([class*=language-])]:rounded-none! [&>code:not([class*=language-])]:text-sm [&>code:not([class*=language-])]:leading-relaxed",
          className,
        )}
        style={themeStyle}
        {...props}
      >
        {children}
      </pre>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={copied ? "Copied" : "Copy code"}
        className="absolute top-3 right-3 p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all duration-200 border border-slate-700"
      >
        {copied ? (
          <Check className="w-4 h-4 text-green-400" />
        ) : (
          <Copy className="w-4 h-4" />
        )}
      </button>
    </div>
  );
}
