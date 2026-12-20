"use client";

import { useCallback, useState } from "react";
import { LinkIcon, Check } from "lucide-react";
import SocialIcon from "./SocialIcon";

interface ShareButtonsProps {
  title: string;
  /** Absolute canonical URL of the page being shared. */
  url: string;
}

const buttonClass =
  "p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-950/30 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500";

export default function ShareButtons({ title, url }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    navigator.clipboard
      .writeText(url)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {
        /* clipboard unavailable (insecure context) — the share links above still work */
      });
  }, [url]);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  return (
    <div className="flex items-center gap-1" role="group" aria-label="Share this page">
      <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">Share</span>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on LinkedIn"
        className={buttonClass}
      >
        <SocialIcon id="linkedin" className="w-4 h-4" />
      </a>
      <a
        href={`https://x.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on X"
        className={buttonClass}
      >
        <SocialIcon id="x" className="w-4 h-4" />
      </a>
      <button type="button" onClick={handleCopy} aria-label={copied ? "Link copied" : "Copy link"} className={buttonClass}>
        {copied ? <Check className="w-4 h-4 text-green-500" aria-hidden="true" /> : <LinkIcon className="w-4 h-4" aria-hidden="true" />}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? "Link copied to clipboard" : ""}
      </span>
    </div>
  );
}
