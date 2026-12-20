import Contact from "@/components/sections/Contact";
import { BreadcrumbListSchema } from "@/components/shared/JsonLd";
import { buildMetadata } from "@/lib/metadata";
import { site, socialLinks } from "@/lib/site";

export const metadata = buildMetadata({
  title: "Connect",
  description: `Get in touch with ${site.name} — consulting enquiries, architecture reviews, speaking and collaboration.`,
  path: "/connect/",
});

export default function ConnectPage() {
  return (
    <>
      <BreadcrumbListSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Connect", url: "/connect/" },
        ]}
      />
      <Contact
        email={site.email}
        phone={site.phone}
        location={site.location}
        availability={site.availability}
        bookingUrl={site.bookingUrl}
        links={socialLinks}
      />
    </>
  );
}
