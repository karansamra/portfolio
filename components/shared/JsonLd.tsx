import { SITE_URL, absoluteUrl, site, socialLinks } from "@/lib/site";
import { getExpertise } from "@/lib/profile";

function JsonLd({ data }: { data: Record<string, unknown> }) {
  // `<` is escaped so content can never terminate the script element.
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

const PERSON_ID = `${SITE_URL}/#person`;

/** Job-title style keywords only (the rest of `site.keywords` are skills and places). */
const OCCUPATIONS = site.keywords.filter((k) => /developer|architect|lead|engineer|consultant|mentor|head of/i.test(k));

// "Amritsar, Punjab, India" → postal address for local-search relevance.
const [locality, region, country] = site.location.split(",").map((s) => s.trim());
const address = locality
  ? { "@type": "PostalAddress", addressLocality: locality, ...(region ? { addressRegion: region } : {}), ...(country ? { addressCountry: country } : {}) }
  : null;

export function PersonSchema() {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "Person",
        "@id": PERSON_ID,
        name: site.name,
        jobTitle: site.title,
        // Other roles people search for (from `keywords` in site.json).
        hasOccupation: OCCUPATIONS.map((name) => ({ "@type": "Occupation", name })),
        ...(address ? { address } : {}),
        description: site.description,
        url: SITE_URL,
        ...(site.email ? { email: site.email } : {}),
        ...(site.photo ? { image: absoluteUrl(site.photo) } : {}),
        sameAs: socialLinks.map((l) => l.url),
        knowsAbout: getExpertise().flatMap((g) => g.items),
      }}
    />
  );
}

export function WebSiteSchema() {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: `${site.name} — ${site.title}`,
        description: site.description,
        inLanguage: site.locale.replace("_", "-"),
        publisher: { "@id": PERSON_ID },
      }}
    />
  );
}

interface BlogPostSchemaProps {
  title: string;
  description: string;
  slug: string;
  tags: string[];
  datePublished: string;
  dateModified: string;
  image?: string;
}

export function BlogPostSchema({ title, description, slug, tags, datePublished, dateModified, image }: BlogPostSchemaProps) {
  const url = absoluteUrl(`/blogs/${slug}/`);
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        "@id": url,
        mainEntityOfPage: url,
        headline: title,
        description,
        url,
        keywords: tags.join(", "),
        datePublished,
        dateModified,
        image: absoluteUrl(image || site.defaultOgImage),
        author: { "@id": PERSON_ID },
        publisher: { "@id": PERSON_ID },
      }}
    />
  );
}

interface ProjectSchemaProps {
  title: string;
  description: string;
  slug: string;
  tags: string[];
  year?: number;
  image?: string;
}

export function ProjectSchema({ title, description, slug, tags, year, image }: ProjectSchemaProps) {
  const url = absoluteUrl(`/projects/${slug}/`);
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "CreativeWork",
        "@id": url,
        name: title,
        description,
        url,
        keywords: tags.join(", "),
        ...(year ? { dateCreated: String(year) } : {}),
        image: absoluteUrl(image || site.defaultOgImage),
        author: { "@id": PERSON_ID },
        creator: { "@id": PERSON_ID },
      }}
    />
  );
}

export function BreadcrumbListSchema({ items }: { items: { name: string; url: string }[] }) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items.map((item, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: item.name,
          item: absoluteUrl(item.url),
        })),
      }}
    />
  );
}
