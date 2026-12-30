import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "./logo";
import { CookieSettingsButton } from "./cookie-consent";
import type { SitePath } from "./primitives";
import { trackEvent } from "@/lib/analytics";
import { siteConfig } from "@/lib/seo";
import { SERVICES } from "@/lib/site";

const linkClass =
  "inline-flex min-h-10 items-center py-1 text-ink-foreground/85 underline-offset-4 transition-colors duration-200 hover:text-[var(--brand-blue-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-blue-soft)]";

type FooterLink = { label: string; to: SitePath; hash?: string };

const COLUMNS: readonly { title: string; links: readonly FooterLink[] }[] = [
  {
    title: "Company",
    links: [
      { label: "Home", to: "/" },
      { label: "Services", to: "/", hash: "what-we-do" },
      { label: "Contact", to: "/contact" },
    ],
  },
  { title: "Services", links: SERVICES.map(({ short, to }) => ({ label: short, to })) },
  {
    title: "Explore",
    links: [
      { label: "Interactive Demo", to: "/demo" },
      { label: "Guides", to: "/guides" },
      { label: "Free Trial", to: "/free-trial" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", to: "/privacy-policy" },
      { label: "Terms", to: "/terms" },
    ],
  },
];

const SOCIAL = [
  { label: "Instagram", href: siteConfig.social.instagram },
  { label: "Facebook", href: siteConfig.social.facebook },
] as const;

export function SiteFooter() {
  return (
    <footer className="bg-frame text-ink-foreground">
      <div className="page-container pt-10 pb-6 sm:pt-16 sm:pb-8">
        <div className="grid gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,3.1fr)]">
          <div>
            <Link
              to="/"
              aria-label="OperantScale home"
              className="inline-block rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-blue-soft)]"
            >
              <Logo className="-mt-4 -ml-3 h-16 brightness-0 invert" />
            </Link>
            <p className="max-w-[17rem] text-[0.9375rem] leading-relaxed text-pretty text-ink-muted">
              Websites and business systems for auto detailing businesses.
            </p>
          </div>

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-5 gap-y-7 text-[0.9375rem] md:grid-cols-4"
          >
            {COLUMNS.map(({ title, links }) => (
              <div key={title}>
                <h2 className="text-[0.9375rem] font-medium text-ink-foreground">{title}</h2>
                <ul className="mt-2">
                  {links.map(({ label, to, hash }) => (
                    <li key={label}>
                      <Link to={to} {...(hash ? { hash } : {})} className={linkClass}>
                        {label}
                      </Link>
                    </li>
                  ))}
                  {title === "Legal" && (
                    <li>
                      <CookieSettingsButton className={linkClass} />
                    </li>
                  )}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-8 flex flex-col gap-1 border-t border-ink-border pt-4 text-[0.875rem] text-ink-muted sm:mt-12 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} OperantScale</p>
          <ul className="flex flex-wrap items-center gap-x-6">
            <li>
              <a
                href={`mailto:${siteConfig.email}`}
                onClick={() => trackEvent("email_click", { location: "footer" })}
                className={linkClass}
              >
                {siteConfig.email}
              </a>
            </li>
            {SOCIAL.map(({ label, href }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${linkClass} gap-1.5`}
                >
                  {label}
                  <ArrowUpRight aria-hidden="true" className="size-3.5" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
