import ProjectsGrid from "@/components/projects/ProjectsGrid";
import PageHeader from "@/components/shared/PageHeader";
import { BreadcrumbListSchema } from "@/components/shared/JsonLd";
import { getAllProjectMetas } from "@/lib/projects";
import { buildMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

export const metadata = buildMetadata({
  title: "Projects & Case Studies",
  description: `Selected projects led and delivered by ${site.name} across SaaS, healthcare, AI, retail, aviation and more — with roles, technology and outcomes.`,
  path: "/projects/",
});

export default function ProjectsPage() {
  return (
    <>
      <BreadcrumbListSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Projects", url: "/projects/" },
        ]}
      />
      <div className="pt-16 pb-16 section-padding">
        <div className="section-container">
          <PageHeader
            eyebrow="Selected Work"
            title="Projects & case studies"
            description="Products I have led and delivered — the problem, my role, the technology and the outcomes."
          />
          <ProjectsGrid projects={getAllProjectMetas()} />
          <p className="mt-12 text-center text-sm text-slate-500 dark:text-slate-400">
            These projects were delivered while I was employed at a previous company. Confidential details are omitted.
          </p>
        </div>
      </div>
    </>
  );
}
