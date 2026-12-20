import { notFound } from "next/navigation";
import type { Metadata } from "next";
import TaxonomyPage from "@/components/blog/TaxonomyPage";
import { getCategories, getPostsByCategory } from "@/lib/blog";
import { buildMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return getCategories().map((c) => ({ category: c.slug }));
}

type Props = { params: Promise<{ category: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const name = getCategories().find((c) => c.slug === category)?.name;
  if (!name) return {};
  return buildMetadata({
    title: `${name} — Articles`,
    description: `Articles on ${name} by ${site.name}.`,
    path: `/blogs/category/${category}/`,
  });
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  const name = getCategories().find((c) => c.slug === category)?.name;
  if (!name) notFound();
  return <TaxonomyPage kind="Category" name={name} slug={category} posts={getPostsByCategory(category)} />;
}
