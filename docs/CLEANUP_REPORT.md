# Phase 1 — Repository Audit & Cleanup Report

Snapshot of the repository **before** simplification (commit `912dd60`).
Kept as a historical record of what was removed and why.

## 1. What the repo was

A Next.js 16 / React 19 / Tailwind 4 portfolio for a *different* individual
(an Azure solution architect), deployed to **Azure App Service** as a
`standalone` Node server. 277 tracked files, ~30 routes, 24 admin API routes.

## 2. Static-export blockers

| Blocker | Where | Resolution |
|---|---|---|
| `output: "standalone"` | `next.config.ts` | → `output: "export"`, `trailingSlash: true` |
| `headers()` in config (CSP, HSTS…) | `next.config.ts` | Not supported by export → `public/_headers` (Cloudflare Pages + Netlify) |
| `middleware.ts` (NextAuth on `/admin`) | root | Deleted |
| 24 `app/api/admin/**` route handlers, `/api/chat`, `/api/advisor*`, `/api/pageview`, `/api/auth` | `app/api` | Deleted |
| `revalidate = 60` (ISR) on pages | most pages | Removed; fully static |
| `dynamicParams`-style runtime MDX file reads from `/home/data/content` | `lib/content-dir.ts`, `content-sync-once.ts` | Deleted; content read from repo at build time |
| `next/image` default optimizer | ~12 components | `images.unoptimized: true`; build-time responsive variants instead |
| `app/blog/images/[...path]/route.ts` (runtime image proxy) | | Deleted |
| `app/feed.xml/route.ts`, `sitemap.ts`, `robots.ts` | | Kept; made `force-static` |
| `PageViewTracker` → `/api/pageview`, App Insights | layout | Deleted |
| `app/loading.tsx`, `app/admin/loading.tsx` | | Meaningless in static export; deleted |

## 3. Azure / server-only integrations

| Integration | Files | Decision |
|---|---|---|
| Azure Blob Storage (image upload + remote images + CSP) | `lib/azure-storage.ts`, `api/admin/upload` | Remove |
| Azure AI Foundry / Azure OpenAI (AI Writer, image gen, grounding, RAG) | `lib/ai/*`, `api/admin/ai-writer/*`, `types/foundry.ts` | Remove |
| Architecture Advisor (+quiz) backend and UI | `app/advisor`, `api/advisor*`, `components/advisor`, `lib/advisor`, `lib/ai/advisor-*` | Remove |
| RAG chatbot (`ChatBubble` → `/api/chat` → Foundry agent) | `components/chat`, `api/chat`, `lib/ai/rag-pipeline.ts`, `scripts/build-portfolio-rag.mjs` | **Remove** — needs paid Azure OpenAI + a live server. Replaced by client-side search (see below) |
| Application Insights | `lib/appinsights.ts`, `AppInsightsProvider`, `PageViewTracker` | Remove |
| Kudu content sync / Azure content dir | `scripts/sync-content.mjs`, `pull-live-content.mjs`, `lib/content-dir.ts`, `api/admin/sync-content` | Remove |
| Azure deploy workflow | `.github/workflows/deploy.yml`, `scripts/ship.mjs`, `watch-deploy.mjs`, `verify-*.mjs` | Remove |
| File-based analytics store | `lib/analytics-store.ts` | Remove |

## 4. Admin / auth / CMS

`app/admin/**` (≈40 pages), `components/admin/**` (≈40 components), `auth.ts`,
`middleware.ts`, `next-auth`, `api/auth`, `lib/admin*.ts`, `lib/api-schemas.ts`
(Zod, admin-only), `@uiw/react-md-editor`, `recharts` (admin charts only).
No public page depends on any of it. → **Remove all.**

## 5. Public features not in the requested scope

`/advisor`, `/architecture` (52 KB diagram of the old Azure infra), `/tech-radar`,
`/decisions` (ADR gallery), `/talks`, `/events` (+ `react-simple-maps`,
`public/geo/*.json`, `mammoth` import script), `/community`, `/social`,
Certifications grid. → Removed. Certifications become an optional list on
`/resume` (data in `content/profile/education.json`).

## 6. Components worth retaining (visual identity)

| Component | Notes |
|---|---|
| `globals.css` design tokens (brand/accent, mesh gradients, glass, gradient text, noise overlay) | Kept as-is, minus unused keyframes |
| `Hero` (parallax blobs, rotating headline, staggered entrance) | Kept; text/links/photo now data-driven |
| `Navigation` (glass header, mobile drawer w/ focus trap, theme toggle, ⌘K) | Kept; dropdown groups collapsed to a flat 5-item menu |
| `CredibilityBar` (animated counters), `Skills`, `About`, `Contact`, `Footer` | Kept; data-driven |
| `CareerTimeline` + `TimelineCard` + `StatCounter` | Kept (used on `/resume`) |
| `BlogGrid`, `ProjectsGrid` (filter + AnimatePresence) | Kept; fixed to receive only metadata |
| `CommandPalette` (cmdk) | Kept; now the site-wide search, backed by a generated static index |
| `ScrollProgress`, `TableOfContents`, `ShareButtons`, `CodeBlock`, `Badge`, `SectionHeader`, `ImageWithShimmer` | Kept |
| `template.tsx` page transition | Kept, converted from a client Framer component to a CSS animation (no JS, no hidden-until-hydrate content) |

## 7. Defects found while auditing

1. **Identity leakage** — name, e-mail, phone-less contact, LinkedIn/GitHub/X, booking link, headshot (1.5 MB PNG + 300 KB JPG), `resume.pdf`, `og-image.png`, hard-coded in `layout.tsx`, `Hero`, `Footer`, `Navigation`, `JsonLd`, `CommandPalette`, `feed`, `LICENSE`. → All replaced with placeholders sourced from `content/profile/*`.
2. `BlogGrid` (client component) received full `BlogPost` objects → every article body was serialized into the page payload. → Metadata-only type.
3. Root layout computed a search index from *all* content and serialized it into **every** page. → Index is now a static JSON fetched lazily on first palette open.
4. `TableOfContents` assigned heading `id`s client-side → deep links/anchors don't exist without JS. → `rehype-slug` at build time; headings extracted server-side.
5. Whole page wrapped in `motion.div initial={{opacity:0}}` (`template.tsx`) → content invisible until hydration (LCP/SEO risk).
6. Theme bootstrap used `next/script beforeInteractive` (extra loader); `@radix-ui/react-dialog` imported without being declared; `legacy-peer-deps=true` masking peer conflicts.
7. `PersonSchema` hard-coded address/skills; `WebSiteSchema` advertised a `SearchAction` to `/projects?q=` that doesn't exist.
8. `lib/content-dir.ts` switched behaviour on `WEBSITE_SITE_NAME` env var — runtime branch tied to Azure.
9. Duplicate utilities: five near-identical "newest-first" sorters/JSON readers in `lib/content.ts`; `lib/mdx.ts` (`parseMDX`) unused; two MDX compile paths.
10. `.gitignore` references RAG artefacts, Azure zips, `.data/` etc. that no longer exist.

## 8. Dependency verdict

**Remove:** `@ai-sdk/azure`, `@ai-sdk/react`, `ai`, `@azure/ai-projects`, `@azure/identity`, `@azure/storage-blob`,
`@microsoft/applicationinsights-web`, `next-auth`, `@uiw/react-md-editor`, `recharts`, `react-simple-maps`,
`react-markdown`, `zod`, `@next/mdx`, `@mdx-js/loader`, `@mdx-js/react`, `mammoth`, `@playwright/test`.

**Keep:** `next`, `react`, `react-dom`, `framer-motion`, `lucide-react`, `cmdk`, `next-mdx-remote`, `remark-gfm`,
`gray-matter`, `clsx`, `tailwind-merge`, `geist`, `feed`, Tailwind 4 toolchain, ESLint, TypeScript.

**Add (small, justified):** `rehype-slug` (anchors at build time), `@radix-ui/react-dialog` (was an undeclared transitive import),
`sharp` (dev; build-time WebP/AVIF generation).

## 9. Chatbot decision

The existing assistant requires Azure OpenAI/AI Foundry (paid) and a running server → **not retained**.
Replacement: a generated static `search-index.json` (titles, summaries, tags, headings, body excerpt) searched
client-side by the command palette. `lib/search.ts` isolates index-building so an AI assistant can later be layered on
the same index (e.g. in-browser embeddings or an optional edge function) without touching content.
