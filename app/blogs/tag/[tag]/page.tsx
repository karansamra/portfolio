import { notFound } from "next/navigation";
import type { Metadata } from "next";
import TaxonomyPage from "@/components/blog/TaxonomyPage";
import { getTags, getPostsByTag } from "@/lib/blog";
import { buildMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return getTags().map((t) => ({ tag: t.slug }));
}

type Props = { params: Promise<{ tag: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tag } = await params;
  const name = getTags().find((t) => t.slug === tag)?.name;
  if (!name) return {};
  return buildMetadata({
    title: `#${name} — Articles`,
    description: `Articles tagged ${name} by ${site.name}.`,
    path: `/blogs/tag/${tag}/`,
  });
}

export default async function TagPage({ params }: Props) {
  const { tag } = await params;
  const name = getTags().find((t) => t.slug === tag)?.name;
  if (!name) notFound();
  return <TaxonomyPage kind="Tag" name={name} slug={tag} posts={getPostsByTag(tag)} />;
}
