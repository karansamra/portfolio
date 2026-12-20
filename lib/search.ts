/**
 * Client + server safe search primitives (no `fs`).
 *
 * The site ships a static `/search-index.json` (built by `lib/search-index.ts`).
 * The command palette downloads it lazily and ranks entries with `searchEntries`.
 *
 * Extension point: an AI assistant can later reuse the same index as its
 * knowledge base (e.g. in-browser embeddings, or an optional edge function)
 * without any change to how content is authored.
 */

export type SearchEntryType = "page" | "blog" | "project" | "profile";

export interface SearchEntry {
  type: SearchEntryType;
  title: string;
  description: string;
  url: string;
  tags: string[];
  /** Plain-text excerpt of the body (headings + first part of the content). */
  excerpt: string;
}

export const SEARCH_TYPE_LABEL: Record<SearchEntryType, string> = {
  page: "Page",
  blog: "Article",
  project: "Project",
  profile: "Profile",
};

const tokenize = (q: string) =>
  q
    .toLowerCase()
    .split(/[^\p{L}\p{N}.+#]+/u)
    .filter((t) => t.length > 0);

function fieldScore(field: string, token: string, weight: number): number {
  const idx = field.indexOf(token);
  if (idx === -1) return 0;
  // Word-start matches rank higher than mid-word matches.
  const atWordStart = idx === 0 || /[^\p{L}\p{N}]/u.test(field[idx - 1]);
  return atWordStart ? weight * 2 : weight;
}

/** Ranks entries for a query. Every query token must match somewhere (AND semantics). */
export function searchEntries(index: SearchEntry[], query: string, limit = 8): SearchEntry[] {
  const tokens = tokenize(query);
  if (tokens.length === 0) return [];

  const scored: { entry: SearchEntry; score: number }[] = [];
  for (const entry of index) {
    const title = entry.title.toLowerCase();
    const tags = entry.tags.join(" ").toLowerCase();
    const description = entry.description.toLowerCase();
    const excerpt = entry.excerpt.toLowerCase();

    let total = 0;
    let matchedAll = true;
    for (const token of tokens) {
      const s =
        fieldScore(title, token, 6) +
        fieldScore(tags, token, 4) +
        fieldScore(description, token, 2) +
        fieldScore(excerpt, token, 1);
      if (s === 0) {
        matchedAll = false;
        break;
      }
      total += s;
    }
    if (matchedAll) scored.push({ entry, score: total });
  }

  return scored
    .sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title))
    .slice(0, limit)
    .map((s) => s.entry);
}
