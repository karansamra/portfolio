"use client";

import { Command } from "cmdk";
import { DialogTitle, DialogDescription } from "@radix-ui/react-dialog";
import { useRouter } from "next/navigation";
import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Search,
  FileText,
  FolderKanban,
  User,
  Sun,
  Moon,
  Download,
  ExternalLink,
  CalendarDays,
  ArrowRight,
  File,
} from "lucide-react";
import SocialIcon from "./SocialIcon";
import { cn } from "@/lib/utils";
import { navLinks } from "@/lib/site";
import { searchEntries, SEARCH_TYPE_LABEL, type SearchEntry, type SearchEntryType } from "@/lib/search";

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  links: { id: string; label: string; url: string }[];
  bookingUrl: string;
  resumePdf: string;
}

const TYPE_ICONS: Record<SearchEntryType, React.ComponentType<{ className?: string }>> = {
  page: File,
  blog: FileText,
  project: FolderKanban,
  profile: User,
};

const ITEM_CLASS =
  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm cursor-pointer text-slate-700 dark:text-slate-300 data-[selected=true]:bg-brand-50 dark:data-[selected=true]:bg-slate-800 data-[selected=true]:text-brand-700 dark:data-[selected=true]:text-white transition-colors";

const GROUP_CLASS =
  "[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-slate-500 dark:[&_[cmdk-group-heading]]:text-slate-400";

type IndexState = { status: "idle" | "loading" | "error" } | { status: "ready"; entries: SearchEntry[] };

/**
 * Site-wide search. Downloads the static `/search-index.json` once (first open) and ranks entries
 * in the browser — no server, no API, no database.
 */
export default function CommandPaletteDialog({ open, onOpenChange, links, bookingUrl, resumePdf }: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [index, setIndex] = useState<IndexState>({ status: "idle" });
  const router = useRouter();

  // Lazy-load the search index the first time the palette is opened.
  useEffect(() => {
    if (!open || index.status !== "idle") return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIndex({ status: "loading" });
    fetch("/search-index.json")
      .then((r) => (r.ok ? (r.json() as Promise<SearchEntry[]>) : Promise.reject(new Error(String(r.status)))))
      .then((entries) => setIndex({ status: "ready", entries }))
      .catch(() => setIndex({ status: "error" }));
  }, [open, index.status]);

  // Reflect the active theme whenever the palette opens.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing with the DOM class set by the theme script
    if (open) setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
  }, [open]);

  const entries = useMemo(() => (index.status === "ready" ? index.entries : []), [index]);
  const results = useMemo(() => searchEntries(entries, query, 8), [entries, query]);
  const latest = useMemo(
    () => entries.filter((e) => e.type === "blog" || e.type === "project").slice(0, 4),
    [entries],
  );
  const searching = query.trim().length > 0;

  const close = useCallback(() => {
    onOpenChange(false);
    setQuery("");
  }, [onOpenChange]);

  const navigate = useCallback(
    (url: string) => {
      close();
      router.push(url);
    },
    [close, router],
  );

  const openExternal = useCallback(
    (url: string) => {
      close();
      window.open(url, "_blank", "noopener,noreferrer");
    },
    [close],
  );

  const toggleTheme = useCallback(() => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try {
      localStorage.setItem("theme", next);
    } catch {
      /* ignore */
    }
    document.documentElement.classList.toggle("dark", next === "dark");
    window.dispatchEvent(new CustomEvent("themechange", { detail: next }));
    close();
  }, [theme, close]);

  const renderEntry = (item: SearchEntry) => {
    const Icon = TYPE_ICONS[item.type];
    return (
      <Command.Item key={`${item.type}-${item.url}-${item.title}`} value={`${item.url}|${item.title}`} onSelect={() => navigate(item.url)} className={ITEM_CLASS}>
        <Icon className="w-4 h-4 text-slate-400 flex-shrink-0" aria-hidden="true" />
        <div className="flex-1 min-w-0">
          <span className="block truncate">{item.title}</span>
          {item.description && <span className="block text-xs text-slate-500 dark:text-slate-400 truncate">{item.description}</span>}
        </div>
        <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wide flex-shrink-0">{SEARCH_TYPE_LABEL[item.type]}</span>
      </Command.Item>
    );
  };

  return (
    <Command.Dialog
      open={open}
      onOpenChange={(next) => (next ? onOpenChange(true) : close())}
      label="Site search"
      shouldFilter={false}
      className="fixed inset-0 z-[100]"
    >
      <DialogTitle className="sr-only">Search the site</DialogTitle>
      <DialogDescription className="sr-only">Search articles, projects and pages, or run a quick action.</DialogDescription>

      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm cmdk-overlay" aria-hidden="true" />

      <div className="fixed inset-0 flex items-start justify-center pt-[15vh] px-4">
        <div className={cn("w-full max-w-lg rounded-2xl overflow-hidden cmdk-dialog", "bg-white dark:bg-slate-900", "border border-slate-200 dark:border-slate-800", "shadow-2xl")}>
          <div className="flex items-center gap-3 px-4 border-b border-slate-200 dark:border-slate-800">
            <Search className="w-4 h-4 text-slate-400 flex-shrink-0" aria-hidden="true" />
            <Command.Input
              value={query}
              onValueChange={setQuery}
              placeholder="Search articles, projects, topics…"
              className="w-full py-3 text-sm bg-transparent text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 outline-none"
            />
            <kbd className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-mono text-slate-500 bg-slate-100 dark:bg-slate-800 rounded">ESC</kbd>
          </div>

          <Command.List className="max-h-80 overflow-y-auto p-2 scroll-smooth">
            {searching ? (
              <>
                {results.length > 0 ? (
                  <Command.Group heading="Results" className={GROUP_CLASS}>
                    {results.map(renderEntry)}
                  </Command.Group>
                ) : (
                  <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400" role="status">
                    {index.status === "loading" && "Loading search index…"}
                    {index.status === "error" && "Search is unavailable right now."}
                    {index.status === "ready" && "No results found."}
                  </div>
                )}
              </>
            ) : (
              <>
                <Command.Group heading="Navigation" className={GROUP_CLASS}>
                  {navLinks.map((item) => (
                    <Command.Item key={item.href} value={`go to ${item.label}`} onSelect={() => navigate(item.href)} className={ITEM_CLASS}>
                      <ArrowRight className="w-4 h-4 text-slate-400 flex-shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </Command.Item>
                  ))}
                </Command.Group>

                {latest.length > 0 && (
                  <Command.Group heading="Latest" className={GROUP_CLASS}>
                    {latest.map(renderEntry)}
                  </Command.Group>
                )}

                <Command.Group heading="Actions" className={GROUP_CLASS}>
                  <Command.Item value="toggle theme" onSelect={toggleTheme} className={ITEM_CLASS}>
                    {theme === "dark" ? <Sun className="w-4 h-4 text-slate-400" aria-hidden="true" /> : <Moon className="w-4 h-4 text-slate-400" aria-hidden="true" />}
                    <span>Toggle Theme</span>
                    <span className="ml-auto text-xs text-slate-500">{theme === "dark" ? "→ Light" : "→ Dark"}</span>
                  </Command.Item>
                  {resumePdf && (
                    <Command.Item value="download resume" onSelect={() => navigate("/resume/")} className={ITEM_CLASS}>
                      <Download className="w-4 h-4 text-slate-400" aria-hidden="true" />
                      <span>Resume</span>
                    </Command.Item>
                  )}
                  {links.map((l) => (
                    <Command.Item key={l.id} value={`open ${l.label}`} onSelect={() => openExternal(l.url)} className={ITEM_CLASS}>
                      <SocialIcon id={l.id} className="w-4 h-4 text-slate-400" />
                      <span>Open {l.label}</span>
                      <ExternalLink className="w-3 h-3 text-slate-400 ml-auto" aria-hidden="true" />
                    </Command.Item>
                  ))}
                  {bookingUrl && (
                    <Command.Item value="book a call" onSelect={() => openExternal(bookingUrl)} className={ITEM_CLASS}>
                      <CalendarDays className="w-4 h-4 text-slate-400" aria-hidden="true" />
                      <span>Book a Call</span>
                      <ExternalLink className="w-3 h-3 text-slate-400 ml-auto" aria-hidden="true" />
                    </Command.Item>
                  )}
                </Command.Group>
              </>
            )}
          </Command.List>

          <div className="px-4 py-2 border-t border-slate-200 dark:border-slate-800 flex items-center gap-4 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1"><kbd className="px-1 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-mono text-[10px]">↑↓</kbd>navigate</span>
            <span className="flex items-center gap-1"><kbd className="px-1 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-mono text-[10px]">↵</kbd>select</span>
            <span className="flex items-center gap-1"><kbd className="px-1 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-mono text-[10px]">esc</kbd>close</span>
          </div>
        </div>
      </div>
    </Command.Dialog>
  );
}
