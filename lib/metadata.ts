import type { Metadata } from "next";
import { absoluteUrl, site, siteTitle } from "./site";

interface PageMetadataOptions {
  /** Page title (the root layout appends the site name through `title.template`). */
  title: string;
  description: string;
  /** Site path such as `/blogs/` — used for the canonical and `og:url`. */
  path: string;
  /** Path or absolute URL of a social image. Falls back to `site.defaultOgImage`. */
  image?: string;
  imageAlt?: string;
  type?: "website" | "article" | "profile";
  publishedTime?: string;
  modifiedTime?: string;
  tags?: string[];
  /** Exclude from search engines. */
  noIndex?: boolean;
}

/**
 * Single place that assembles canonical URL, Open Graph and Twitter/X card metadata,
 * so every page is consistent.
 */
export function buildMetadata({
  title,
  description,
  path,
  image,
  imageAlt,
  type = "website",
  publishedTime,
  modifiedTime,
  tags,
  noIndex,
}: PageMetadataOptions): Metadata {
  const url = absoluteUrl(path);
  const ogImage = absoluteUrl(image || site.defaultOgImage);
  const fullTitle = `${title} | ${site.name}`;
  const images = [{ url: ogImage, width: 1200, height: 630, alt: imageAlt || title }];

  return {
    title,
    description,
    alternates: { canonical: url },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      type,
      url,
      siteName: siteTitle,
      title: fullTitle,
      description,
      locale: site.locale,
      images,
      ...(type === "article"
        ? { publishedTime, modifiedTime, tags, authors: [site.name] }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [ogImage],
      ...(site.twitterHandle ? { creator: site.twitterHandle } : {}),
    },
  };
}
