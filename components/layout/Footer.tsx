import Link from "next/link";
import { Mail, Rss } from "lucide-react";
import SocialIcon from "@/components/shared/SocialIcon";
import { navLinks, site, socialLinks } from "@/lib/site";

export default function Footer() {
  const year = new Date().getFullYear();
  const linkClass =
    "text-sm hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded";

  return (
    <footer className="bg-slate-950 text-slate-400 mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-16 grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div
                aria-hidden="true"
                className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white font-bold"
              >
                {site.initials}
              </div>
              <div>
                <p className="font-semibold text-white">{site.name}</p>
                <p className="text-xs text-slate-400">{site.title}</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed max-w-sm mb-6">{site.tagline}</p>
            <ul className="flex items-center gap-2">
              {socialLinks.map(({ id, label, url }) => (
                <li key={id}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="block p-2 rounded-lg bg-slate-900 hover:bg-slate-800 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  >
                    <SocialIcon id={id} className="w-4 h-4" />
                  </a>
                </li>
              ))}
              {site.email && (
                <li>
                  <a
                    href={`mailto:${site.email}`}
                    aria-label="Email"
                    className="block p-2 rounded-lg bg-slate-900 hover:bg-slate-800 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  >
                    <Mail className="w-4 h-4" aria-hidden="true" />
                  </a>
                </li>
              )}
            </ul>
          </div>

          {/* Navigate */}
          <nav aria-label="Footer navigation">
            <h2 className="text-sm font-semibold text-white mb-4">Navigate</h2>
            <ul className="space-y-3">
              {navLinks.map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} className={linkClass}>
                    {label}
                  </Link>
                </li>
              ))}
              <li>
                <a href="/feed.xml" className={`${linkClass} inline-flex items-center gap-1.5`}>
                  <Rss className="w-3.5 h-3.5" aria-hidden="true" />
                  RSS feed
                </a>
              </li>
            </ul>
          </nav>

          {/* Connect */}
          <div>
            <h2 className="text-sm font-semibold text-white mb-4">Connect</h2>
            <ul className="space-y-3">
              {socialLinks.map(({ id, label, url }) => (
                <li key={id}>
                  <a href={url} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    {label}
                  </a>
                </li>
              ))}
              {site.email && (
                <li>
                  <a href={`mailto:${site.email}`} className={linkClass}>
                    Email
                  </a>
                </li>
              )}
              {site.bookingUrl && (
                <li>
                  <a href={site.bookingUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    Book a call
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="py-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <p>
            © {year} {site.name}. All rights reserved.
          </p>
          <p>Built with Next.js · Statically hosted</p>
        </div>
      </div>
    </footer>
  );
}
