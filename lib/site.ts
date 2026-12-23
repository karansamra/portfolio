import siteJson from "@/content/profile/site.json";
import socialJson from "@/content/profile/social-links.json";

export interface SiteConfig {
  name: string;
  initials: string;
  title: string;
  tagline: string;
  description: string;
  /** `<title>` of the home page (search results). Falls back to "name — title" when empty. */
  seoTitle: string;
  /** Roles/skills searchers use to find you. Used for the keywords meta tag and structured data. */
  keywords: string[];
  url: string;
  locale: string;
  location: string;
  email: string;
  phone: string;
  availability: string;
  bookingUrl: string;
  twitterHandle: string;
  /** Formal portrait: home hero, structured data, social card. Empty string = no portrait. */
  photo: string;
  /** Friendlier portrait for the About page. Falls back to `photo`. */
  photoAbout: string;
  photoAlt: string;
  resumePdf: string;
  defaultOgImage: string;
}

export interface SocialLink {
  id: string;
  label: string;
  url: string;
  description?: string;
}

export const site: SiteConfig = siteJson;
export const socialLinks: SocialLink[] = socialJson.filter((l) => l.url.trim() !== "");

/** Canonical origin without a trailing slash. `NEXT_PUBLIC_SITE_URL` (optional) overrides `site.json`. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || site.url).replace(/\/+$/, "");

/** Absolute URL for a site path. Paths get a trailing slash (matches `trailingSlash: true`) unless they are files. */
export function absoluteUrl(pathname = "/"): string {
  if (/^https?:\/\//.test(pathname)) return pathname;
  const clean = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const isFile = /\.[a-z0-9]+$/i.test(clean);
  return `${SITE_URL}${isFile || clean.endsWith("/") ? clean : `${clean}/`}`;
}

export const siteTitle = `${site.name} — ${site.title}`;

/** Title shown in search results for the home page. */
export const homeTitle = site.seoTitle || siteTitle;

/** Primary navigation (kept here so header, footer, sitemap and search stay in sync). */
export const navLinks = [
  { label: "About", href: "/about/" },
  { label: "Blogs", href: "/blogs/" },
  { label: "Projects", href: "/projects/" },
  { label: "Resume", href: "/resume/" },
  { label: "Connect", href: "/connect/" },
] as const;
