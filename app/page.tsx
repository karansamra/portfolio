import type { Metadata } from "next";
import Hero from "@/components/sections/Hero";
import CredibilityBar from "@/components/sections/CredibilityBar";
import About from "@/components/sections/About";
import Expertise from "@/components/sections/Expertise";
import CallToAction from "@/components/sections/CallToAction";
import FeaturedProjects from "@/components/projects/FeaturedProjects";
import FeaturedBlogPosts from "@/components/blog/FeaturedBlogPosts";
import ResponsiveImage from "@/components/shared/ResponsiveImage";
import Testimonials from "@/components/sections/Testimonials";
import { getAbout, getExpertise, getTestimonials } from "@/lib/profile";
import { yearsOfExperience } from "@/lib/profile-stats";
import { getFeaturedPosts, getAllPosts } from "@/lib/blog";
import { getFeaturedProjects } from "@/lib/projects";
import { buildMetadata } from "@/lib/metadata";
import { site, siteTitle, socialLinks } from "@/lib/site";

export const metadata: Metadata = {
  ...buildMetadata({ title: siteTitle, description: site.description, path: "/" }),
  title: { absolute: siteTitle },
};

export default function HomePage() {
  const about = getAbout();
  const expertise = getExpertise();
  const years = yearsOfExperience();
  const links = socialLinks.map(({ id, label, url }) => ({ id, label, url }));

  const photo = site.photo ? (
    <ResponsiveImage
      src={site.photo}
      alt={site.photoAlt}
      width={1280}
      height={1946}
      priority
      sizes="(max-width: 640px) 256px, (max-width: 1280px) 320px, 416px"
      className="w-full h-auto"
    />
  ) : undefined;

  return (
    <>
      <Hero
        eyebrow={about.hero.eyebrow}
        headlinePrefix={about.hero.headlinePrefix}
        phrases={about.hero.rotatingPhrases}
        valueProp={about.hero.valueProp}
        name={site.name}
        title={site.title}
        email={site.email}
        bookingUrl={site.bookingUrl}
        links={links}
        photo={photo}
      />
      <CredibilityBar stats={about.highlights} domains={expertise.map((g) => g.name)} />
      <About
        intro={about.intro}
        knownFor={about.knownFor}
        moreHref="/about/"
        facts={[
          { label: "Location", value: site.location },
          { label: "Experience", value: `${years}+ years` },
          { label: "Focus", value: expertise.slice(0, 2).map((g) => g.name).join(" · ") },
          { label: "Writing", value: `${getAllPosts().length} articles` },
        ]}
      />
      <Expertise groups={expertise} />
      <FeaturedProjects projects={getFeaturedProjects(3)} />
      <Testimonials items={getTestimonials()} tinted />
      <FeaturedBlogPosts posts={getFeaturedPosts(3)} />
      <CallToAction availability={site.availability} />
    </>
  );
}
