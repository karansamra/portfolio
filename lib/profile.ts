import { cache } from "react";
import { readJson } from "./content";
import { getAllPosts } from "./blog";
import { getAllProjects } from "./projects";
import type { ExperienceEntry } from "@/components/resume/TimelineCard";

export interface TitledText {
  title: string;
  body: string;
}

export interface Stat {
  value: string;
  label: string;
}

export interface AboutContent {
  hero: {
    eyebrow: string;
    headlinePrefix: string;
    rotatingPhrases: string[];
    /** Supports `**bold**`. */
    valueProp: string;
  };
  intro: string;
  background: string[];
  philosophy: TitledText[];
  consultingApproach: TitledText[];
  knownFor: string[];
  highlights: Stat[];
  careerHighlights: { title: string; description: string }[];
}

export interface ExpertiseGroup {
  name: string;
  icon: string;
  items: string[];
}

export interface EducationContent {
  education: { institution: string; degree: string; field: string; period: string }[];
  certifications: {
    name: string;
    issuer: string;
    /** Omit when unknown. */
    year?: number;
    /** Public verification link (optional). */
    url?: string;
    /** Optional certificate image (public path) shown as a thumbnail. */
    image?: string;
    imageWidth?: number;
    imageHeight?: number;
  }[];
}

/**
 * `about.json` highlights may use `{projects}` / `{articles}` tokens that are replaced with
 * live counts, so the numbers never go stale.
 */
export const getAbout = cache((): AboutContent => {
  const about = readJson<AboutContent>("profile/about.json");
  const counts: Record<string, string> = {
    "{projects}": String(getAllProjects().length),
    "{articles}": String(getAllPosts().length),
  };
  return {
    ...about,
    highlights: about.highlights.map((h) => ({ ...h, value: counts[h.value] ?? h.value })),
  };
});

export interface Testimonial {
  name: string;
  role: string;
  /** Relationship and source, e.g. "Client · Recommendation on LinkedIn, February 2021". */
  context: string;
  /** One string per paragraph. */
  quote: string[];
}

export const getTestimonials = (): Testimonial[] => readJson<Testimonial[]>("profile/testimonials.json");
export const getExpertise = (): ExpertiseGroup[] => readJson<ExpertiseGroup[]>("profile/expertise.json");
export const getExperience = (): ExperienceEntry[] => readJson<ExperienceEntry[]>("profile/experience.json");
export const getEducation = (): EducationContent => readJson<EducationContent>("profile/education.json");
