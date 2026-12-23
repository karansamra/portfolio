import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import MotionProvider from "@/components/animations/MotionProvider";
import Navigation from "@/components/layout/Navigation";
import Footer from "@/components/layout/Footer";
import CommandPalette from "@/components/shared/CommandPalette";
import { PersonSchema, WebSiteSchema } from "@/components/shared/JsonLd";
import { SITE_URL, absoluteUrl, homeTitle, site, siteTitle, socialLinks } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: homeTitle, template: `%s | ${site.name}` },
  description: site.description,
  keywords: site.keywords,
  authors: [{ name: site.name, url: SITE_URL }],
  creator: site.name,
  openGraph: {
    type: "website",
    locale: site.locale,
    url: absoluteUrl("/"),
    siteName: siteTitle,
    title: siteTitle,
    description: site.description,
    images: [{ url: absoluteUrl(site.defaultOgImage), width: 1200, height: 630, alt: siteTitle }],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: site.description,
    images: [absoluteUrl(site.defaultOgImage)],
    ...(site.twitterHandle ? { creator: site.twitterHandle } : {}),
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  alternates: { types: { "application/rss+xml": absoluteUrl("/feed.xml") } },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0f1e" },
  ],
  width: "device-width",
  initialScale: 1,
};

// Runs before first paint so there is no light→dark flash. Inline on purpose (no extra request).
const themeInit = `(function(){try{var t=localStorage.getItem('theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',d)}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={GeistSans.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        {/* Without JS, scroll-reveal elements must not stay hidden. */}
        <noscript>
          <style>{`[style*="opacity:0"],[style*="opacity: 0"]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <PersonSchema />
        <WebSiteSchema />
      </head>
      <body className="min-h-screen flex flex-col antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-brand-600 focus:text-white focus:rounded-lg focus:text-sm focus:font-semibold focus:outline-none focus:ring-2 focus:ring-brand-400 focus:ring-offset-2"
        >
          Skip to main content
        </a>
        <MotionProvider>
          <Navigation name={site.name} initials={site.initials} tagline={site.title} />
          <main id="main-content" className="flex-1 pt-16">
            {children}
          </main>
          <Footer />
        </MotionProvider>
        <CommandPalette
          links={socialLinks.map(({ id, label, url }) => ({ id, label, url }))}
          bookingUrl={site.bookingUrl}
          resumePdf={site.resumePdf}
        />
      </body>
    </html>
  );
}
