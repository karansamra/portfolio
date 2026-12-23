import { Award, Download, GraduationCap, MapPin, Mail, Sparkles, Wrench } from "lucide-react";
import CareerTimeline from "@/components/resume/CareerTimeline";
import PageHeader from "@/components/shared/PageHeader";
import ResponsiveImage from "@/components/shared/ResponsiveImage";
import SocialIcon from "@/components/shared/SocialIcon";
import { Badge } from "@/components/shared/Badge";
import { BreadcrumbListSchema } from "@/components/shared/JsonLd";
import { getAbout, getEducation, getExperience, getExpertise } from "@/lib/profile";
import { buildMetadata } from "@/lib/metadata";
import { site, socialLinks } from "@/lib/site";

export const metadata = buildMetadata({
  title: "Resume — Experienced Software Developer & Lead Developer",
  description: `Resume of ${site.name}, software architect and former Head of Engineering: 16+ years in React, Node.js and AWS, plus education and certifications.`,
  path: "/resume/",
  type: "profile",
});

const card = "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm";
const sectionHeading = "text-lg font-semibold text-slate-900 dark:text-white mb-6 flex items-center gap-2";

export default function ResumePage() {
  const about = getAbout();
  const { education, certifications } = getEducation();
  const expertise = getExpertise();

  return (
    <>
      <BreadcrumbListSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Resume", url: "/resume/" },
        ]}
      />
      <div className="pt-16 pb-16 section-padding">
        <div className="section-container max-w-4xl">
          <PageHeader eyebrow="Resume" title={site.name} description={site.title}>
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 mt-5 text-sm text-slate-600 dark:text-slate-400">
              {site.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                  {site.location}
                </span>
              )}
              {site.email && (
                <a href={`mailto:${site.email}`} className="inline-flex items-center gap-1.5 hover:text-brand-600 dark:hover:text-brand-400">
                  <Mail className="w-4 h-4" aria-hidden="true" />
                  {site.email}
                </a>
              )}
              {socialLinks.map((l) => (
                <a key={l.id} href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-brand-600 dark:hover:text-brand-400">
                  <SocialIcon id={l.id} className="w-4 h-4" />
                  {l.label}
                </a>
              ))}
            </div>
            {site.resumePdf && (
              <a
                href={site.resumePdf}
                download
                className="inline-flex items-center gap-2 mt-8 px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl transition-all duration-200 shadow-sm hover:shadow-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Download PDF
              </a>
            )}
          </PageHeader>

          {/* Summary */}
          <section aria-labelledby="summary-heading" className="mb-12">
            <h2 id="summary-heading" className={sectionHeading}>
              Professional summary
            </h2>
            <div className={card}>
              <p className="body-md">{about.intro}</p>
            </div>
          </section>

          {/* Career highlights */}
          {about.careerHighlights.length > 0 && (
            <section aria-labelledby="highlights-heading" className="mb-12">
              <h2 id="highlights-heading" className={sectionHeading}>
                <Sparkles className="w-5 h-5 text-brand-600 dark:text-brand-400" aria-hidden="true" />
                Career highlights
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {about.careerHighlights.map((h, i) => (
                  <li key={i} className={card}>
                    <h3 className="font-semibold text-slate-900 dark:text-white text-sm mb-2">{h.title}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{h.description}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Professional experience (interactive timeline) */}
          <CareerTimeline experience={getExperience()} />

          {/* Technical expertise */}
          <section aria-labelledby="expertise-heading" className="mb-12">
            <h2 id="expertise-heading" className={sectionHeading}>
              <Wrench className="w-5 h-5 text-brand-600 dark:text-brand-400" aria-hidden="true" />
              Technical expertise
            </h2>
            <div className={`${card} space-y-5`}>
              {expertise.map((g) => (
                <div key={g.name}>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">{g.name}</h3>
                  <ul className="flex flex-wrap gap-2">
                    {g.items.map((item) => (
                      <li key={item}>
                        <Badge>{item}</Badge>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* Education */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <section aria-labelledby="education-heading">
              <h2 id="education-heading" className={sectionHeading}>
                <GraduationCap className="w-5 h-5 text-brand-600 dark:text-brand-400" aria-hidden="true" />
                Education
              </h2>
              <ul className="space-y-4">
                {education.map((e) => (
                  <li key={e.institution} className={card}>
                    <h3 className="font-semibold text-slate-900 dark:text-white text-sm">{e.degree}</h3>
                    <p className="text-sm text-brand-600 dark:text-brand-400">{e.institution}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                      {e.field} · {e.period}
                    </p>
                  </li>
                ))}
              </ul>
            </section>

            {certifications.length > 0 && (
              <section aria-labelledby="certifications-heading">
                <h2 id="certifications-heading" className={sectionHeading}>
                  <Award className="w-5 h-5 text-brand-600 dark:text-brand-400" aria-hidden="true" />
                  Certifications
                </h2>
                <ul className="space-y-4">
                  {certifications.map((c) => (
                    <li key={c.name} className={`${card} flex items-start gap-4`}>
                      {c.image && c.imageWidth && c.imageHeight && (
                        <a
                          href={c.image}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block w-24 flex-shrink-0 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700 hover:border-brand-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                        >
                          <ResponsiveImage
                            src={c.image}
                            alt={`${c.name} certificate from ${c.issuer}`}
                            width={c.imageWidth}
                            height={c.imageHeight}
                            sizes="96px"
                            className="w-full h-auto"
                          />
                          <span className="sr-only">View certificate image (opens in a new tab)</span>
                        </a>
                      )}
                      <div className="min-w-0">
                        <h3 className="font-semibold text-slate-900 dark:text-white text-sm">
                          {c.url ? (
                            <a href={c.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                              {c.name}
                              <span className="sr-only"> (verify, opens in a new tab)</span>
                            </a>
                          ) : (
                            c.name
                          )}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                          {c.issuer}
                          {c.year ? ` · ${c.year}` : ""}
                        </p>
                        {c.url && (
                          <p className="text-xs text-brand-600 dark:text-brand-400 mt-1">Verifiable credential</p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
