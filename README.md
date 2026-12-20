# Personal Portfolio — Static Next.js Site

A lightweight, fast, fully **statically exported** portfolio for a software architect / technology consultant.
Content lives in the repository (MDX + JSON), the build produces plain HTML/CSS/JS in `out/`, and it deploys for free
to **Cloudflare Pages** or **Netlify** — no database, no admin panel, no auth, no server.

> Profile, experience, expertise, education and projects are filled in from the owner's résumé. Still placeholders:
> the site URL (`your-domain.example`), the three `sample-*` blog posts, the photo and the OG image. See
> [Replacing the placeholder content](#replacing-the-placeholder-content).

## Contents

- [Stack](#stack)
- [Quick start](#quick-start)
- [Commands](#commands)
- [Project structure](#project-structure)
- [Authoring content](#authoring-content)
- [Replacing the placeholder content](#replacing-the-placeholder-content)
- [How it works](#how-it-works)
- [Deploying](#deploying)
- [Performance, accessibility & SEO](#performance-accessibility--seo)
- [Dependencies](#dependencies)
- [Limitations](#limitations)

## Stack

Next.js 16 (App Router, `output: "export"`) · React 19 · TypeScript (strict) · Tailwind CSS v4 · Framer Motion ·
MDX via `next-mdx-remote` · `cmdk` (search palette) · `sharp` (build-time image optimisation).

## Quick start

Requires **Node.js ≥ 20.9**.

```bash
npm install
npm run dev          # http://localhost:3000  (hot reload)
```

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Development server on `localhost:3000` |
| `npm run build` | Optimises images, then produces the static site in **`out/`** (`prebuild` → `next build` → `postbuild`) |
| `npm run preview` | Serves `out/` at `http://localhost:4173` — exactly what the host will serve |
| `npm run verify` | Checks the export: required files, per-page metadata, one `<h1>` per page, every internal link/asset resolves, sitemap URLs exist |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run check` | typecheck + lint + build + verify (what CI runs) |
| `npm run images` | Generate AVIF/WebP variants for images in `public/images/` (also runs automatically before `build`) |
| `npm run assets` | Regenerate the placeholder `public/og-default.png` (and a placeholder resume PDF if missing). Add `-- --force` to overwrite |

**Local production test**

```bash
npm run build
npm run verify
npm run preview      # open http://localhost:4173
```

## Project structure

```
app/                      Routes (App Router) — all statically rendered
  page.tsx                Home
  about/ blogs/ projects/ resume/ connect/
  blogs/[slug]/           Article pages          blogs/category/[category]/  blogs/tag/[tag]/
  projects/[slug]/        Case-study pages
  search-index.json/      Build-time search index (route handler, force-static)
  sitemap.ts robots.ts feed.xml/   SEO files, generated at build time
components/
  layout/ sections/ blog/ projects/ resume/ shared/ animations/
content/                  ← everything you edit (no code changes needed)
  profile/                site.json, about.json, experience.json, expertise.json, education.json, social-links.json
  blogs/                  *.mdx
  projects/               *.mdx
lib/                      Content loaders & helpers (blog, projects, profile, search, metadata, images, site)
public/
  images/                 Your images (JPG/PNG are optimised at build time)
  resume/resume.pdf       Downloadable resume (replace this file)
  og-default.png          Default social-sharing image (1200×630)
  _headers                Security headers + cache rules (Cloudflare Pages & Netlify)
scripts/                  optimize-images, verify-export, flatten-segment-files, generate-placeholder-assets
docs/CLEANUP_REPORT.md    What was removed from the original project and why
```

## Authoring content

### Blog posts — `content/blogs/<slug>.mdx`

```mdx
---
title: "Designing Event-Driven Systems"
description: "One or two sentences — used for SEO and cards."
date: "2026-03-12"          # ISO date
updated: "2026-04-01"       # optional
category: ["Software Architecture"]
tags: ["Events", "Kafka"]
featured: false             # shows on the home page
status: published           # "draft" hides it everywhere
coverImage: "/images/blogs/event-driven.jpg"   # optional
---

Markdown / MDX here. Headings (`##`, `###`) become the table of contents.
```

The filename is the URL (`/blogs/<slug>/`). Reading time, category pages, tag pages, related articles, RSS, sitemap
entries and the search index are all generated automatically.

### Projects / case studies — `content/projects/<slug>.mdx`

Front-matter: `title, summary, year, role, client, timeline, category[], tags[], techStack[], featured, status,
githubUrl, liveUrl, coverImage, metrics[{label,value}], outcomes[]` (`year` is optional; `order` sets the position
after `featured`). The body is free-form MDX — add architecture, implementation and challenges sections (and
`<Figure>` diagrams) to any project to turn it into a full case study.

### Images and diagrams in MDX

```mdx
<Figure src="/images/projects/diagram.png" alt="Describe the diagram" width={1600} height={900} caption="Optional" />
```

`width`/`height` prevent layout shift. JPG/PNG files in `public/images/` get `-640`/`-1280` AVIF + WebP variants at build
time and are served through `<picture>`. SVGs are used as-is. Keep originals under ~500 KB (the script warns).

### Profile pages — `content/profile/*.json`

| File | Drives |
|---|---|
| `site.json` | Name, title, tagline, description, **site URL**, email, availability, booking URL, photo, résumé path, default OG image |
| `about.json` | Hero copy + rotating phrases, intro, background, philosophy, consulting approach, "known for", highlights, career highlights (`{projects}` / `{articles}` tokens are replaced by live counts) |
| `experience.json` | Resume timeline |
| `expertise.json` | Specialisation groups (home, about, resume) |
| `education.json` | Education and certifications |
| `social-links.json` | Footer, hero, connect page, JSON-LD `sameAs`. Entries with an empty `url` are hidden |

## Replacing the placeholder content

1. `content/profile/site.json` — name, title, **`url`** (your production domain), email, location, availability.
2. `content/profile/social-links.json` — real URLs (remove or blank any you don't use).
3. `about.json`, `experience.json`, `expertise.json`, `education.json` — your story.
4. Delete `content/blogs/sample-*.mdx` once you have your own articles.
5. Add a headshot to `public/images/` and set `photo` / `photoAlt` in `site.json` (optional — the layout works without one).
6. Replace `public/resume/resume.pdf` with your résumé.
7. Run `npm run assets -- --force` to regenerate `public/og-default.png` with your name, or drop in your own 1200×630 image.
8. Optionally set `NEXT_PUBLIC_SITE_URL` in the host's environment instead of editing `site.json` (see `.env.example`).
9. Replace `LICENSE` copyright if you change the licence.

## How it works

- **Static export.** `next.config.ts` sets `output: "export"`, `trailingSlash: true` (every route becomes
  `route/index.html`, which both hosts serve without rewrites) and `images.unoptimized` (there is no image server).
  All routes use `generateStaticParams` with `dynamicParams = false`; unknown URLs get `404.html`.
- **Content pipeline.** `lib/*.ts` read MDX/JSON from `content/` at build time (`gray-matter` + `next-mdx-remote/rsc`).
  Components never touch the filesystem at runtime. Headings get ids from `rehype-slug`; the table of contents uses the
  same slugger, so it is rendered on the server.
- **Search / assistant.** `/search-index.json` is generated at build time (pages, articles, projects, profile entries).
  The command palette (**Ctrl/⌘ + K**, or the search button) lazy-loads it on first open and ranks results in the
  browser (`lib/search.ts`). No API, no database, no third-party service. The index builder
  (`lib/search-index.ts`) is the single extension point for a future AI assistant: embed the same entries and answer
  client-side or through an optional edge function.
- **Animations.** Framer Motion drives parallax, scroll reveals, the timeline and the palette. Anything visible on first
  paint (hero text, navigation, page transitions) uses CSS animations so content never waits for hydration.
  `MotionConfig reducedMotion="user"` plus a CSS media query honour *prefers-reduced-motion*.
- **Contact.** The form composes a `mailto:` link — there is no backend. For a hosted form later, point it at a free
  service (e.g. Formspree, Netlify Forms) without changing anything else.
- **Headers.** `public/_headers` (CSP, HSTS-friendly security headers, immutable caching for hashed assets) is honoured by
  both Cloudflare Pages and Netlify. `next.config` `headers()` cannot be used with `output: "export"`.

## Deploying

The build is host-agnostic: **build command `npm run build`, output directory `out`, Node ≥ 20.9.**
Set your real domain in `content/profile/site.json` (`url`) or `NEXT_PUBLIC_SITE_URL` *before* the production build — it
feeds canonical URLs, Open Graph tags, the sitemap, RSS and structured data.

### Cloudflare Pages

Dashboard (Git integration):

1. *Workers & Pages → Create → Pages → Connect to Git*, choose the repository.
2. Framework preset **None** (or Next.js — Static HTML Export). Build command `npm run build`, build output directory `out`.
3. Environment variable `NODE_VERSION` = `20` (or `22`). Optional: `NEXT_PUBLIC_SITE_URL`.

CLI (direct upload):

```bash
npm run build
npx wrangler pages deploy out --project-name <your-project>
```

### Netlify

`netlify.toml` is included (build command, publish dir `out`, Node 20). Either connect the Git repository in the
dashboard, or deploy from the CLI:

```bash
npm run build
npx netlify-cli deploy --dir=out --prod
```

### Any other static host

Upload the contents of `out/`. Requirements: serve `404.html` for unknown paths, and (optionally) apply the headers in
`public/_headers` using the host's own mechanism.

## Performance, accessibility & SEO

Measured with Lighthouse 12 against the built site served by `npm run preview` (placeholder content):

| Run | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| Desktop, all page types (home, about, blogs, category, tag, article, projects, project, resume, connect) | 98–100 | 100 | 100 | 100 |
| Mobile emulation, DevTools throttling (home, article) | 90–92 | 100 | 100 | 100 |

These are lab results for the placeholder content on a local machine — **targets, not guarantees**; re-run them against
your deployed site with real images and copy. Notable measures: server components and static HTML for all content,
no UI library beyond Radix Dialog (lazy-loaded with the palette), AVIF/WebP `<picture>` with intrinsic sizes,
system mono font + a single self-hosted variable sans font, CSS-first entrance animations, no third-party scripts.

SEO: per-page title/description/canonical/Open Graph/Twitter metadata, JSON-LD (`Person`, `WebSite`, `BlogPosting`,
`CreativeWork`, `BreadcrumbList`), `sitemap.xml`, `robots.txt`, RSS (`/feed.xml`), one `<h1>` per page, and every page is
fully readable without JavaScript.

## Dependencies

**Runtime:** `next`, `react`, `react-dom`, `framer-motion`, `lucide-react`, `cmdk`, `@radix-ui/react-dialog`,
`next-mdx-remote`, `remark-gfm`, `rehype-slug`, `github-slugger`, `gray-matter`, `feed`, `geist`, `clsx`, `tailwind-merge`.

**Dev/build:** `typescript`, `eslint` + `eslint-config-next`, `tailwindcss` + `@tailwindcss/postcss`, `sharp`
(image variants), `serve` (local preview), `@types/*`.

**Removed from the original project** (see [`docs/CLEANUP_REPORT.md`](docs/CLEANUP_REPORT.md)): `next-auth`, `@azure/*`
(`ai-projects`, `identity`, `storage-blob`), `@ai-sdk/*`, `ai`, `@microsoft/applicationinsights-web`,
`@uiw/react-md-editor`, `recharts`, `react-simple-maps`, `react-markdown`, `zod`, `@next/mdx`, `@mdx-js/*`, `mammoth`,
`@playwright/test` — plus the admin panel, auth, content-management API routes, Azure infrastructure/deployment scripts,
the AI writer, architecture advisor and RAG chatbot.

## Limitations

- **Contact form** opens the visitor's mail client (`mailto:`); there is no server-side submission.
- **Search** is keyword-based (token match with weighting), not semantic; the AI-assistant hook is documented but not built.
- **Content changes require a rebuild** (a Git push triggers one on both hosts). There is no CMS by design.
- **Images:** only JPG/PNG are auto-optimised; use `<Figure>` (or the cover-image fields) so dimensions are known.
  Cover images referenced by raw Markdown `![]()` are not responsive.
- **No syntax highlighting** in code blocks (kept dependency-free); add `rehype-pretty-code`/Shiki in `lib/mdx.tsx` if wanted.
- **CSP** allows `'unsafe-inline'` scripts/styles because a static export cannot use per-request nonces
  (Next.js inlines its bootstrap scripts, and the theme script runs before paint).
- **Windows builds:** Next 16 writes per-segment prefetch files into nested folders; `postbuild` flattens them so client
  navigation prefetching works. It is a no-op when the export is already flat.
- Draft posts (`status: draft`) are excluded from everything, including the search index and sitemap.

## License

MIT — see [LICENSE](LICENSE). **The copyright line currently names the original author; update it to your own name.**
# portfolio
