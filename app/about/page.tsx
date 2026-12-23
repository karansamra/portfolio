import About from "@/components/sections/About";
import PrincipleList from "@/components/sections/PrincipleList";
import Expertise from "@/components/sections/Expertise";
import CallToAction from "@/components/sections/CallToAction";
import ResponsiveImage from "@/components/shared/ResponsiveImage";
import { BreadcrumbListSchema } from "@/components/shared/JsonLd";
import Testimonials from "@/components/sections/Testimonials";
import { getAbout, getExpertise, getTestimonials } from "@/lib/profile";
import { yearsOfExperience } from "@/lib/profile-stats";
import { buildMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

export const metadata = buildMetadata({
  title: "About — Full Stack Developer, Solution Architect & Mentor",
  description: `About ${site.name}, ${site.title}. 16+ years as developer, team lead and Head of Engineering: system design, React, Node.js and AWS.`,
  path: "/about/",
  type: "profile",
});

export default function AboutPage() {
  const about = getAbout();
  const expertise = getExpertise();

  return (
    <>
      <BreadcrumbListSchema
        items={[
          { name: "Home", url: "/" },
          { name: "About", url: "/about/" },
        ]}
      />
      <About
        headingLevel="h1"
        intro={about.intro}
        paragraphs={about.background}
        knownFor={about.knownFor}
        facts={[
          { label: "Location", value: site.location },
          { label: "Experience", value: `${yearsOfExperience()}+ years` },
          { label: "Role", value: site.title },
        ]}
        photo={
          site.photoAbout || site.photo ? (
            <ResponsiveImage
              src={site.photoAbout || site.photo}
              alt={site.photoAlt}
              width={320}
              height={400}
              priority
              sizes="160px"
              className="w-full h-full object-cover object-top"
            />
          ) : undefined
        }
      />
      <PrincipleList
        id="philosophy"
        eyebrow="Philosophy"
        title="How I think about architecture"
        description="The principles that guide the decisions I make and the advice I give."
        items={about.philosophy}
        tinted
      />
      <Expertise groups={expertise} />
      <PrincipleList
        id="approach"
        eyebrow="Consulting"
        title="How I work with teams"
        description="A simple, transparent engagement model that leaves your team stronger."
        items={about.consultingApproach}
        numbered
      />
      <Testimonials items={getTestimonials()} tinted />
      <CallToAction availability={site.availability} />
    </>
  );
}
