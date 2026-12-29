import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { Logo } from "./logo";
import { CookieSettingsButton } from "./cookie-consent";
import type { SitePath } from "./primitives";
import { trackEvent } from "@/lib/analytics";
import { siteConfig } from "@/lib/seo";
import { SERVICES } from "@/lib/site";

const linkClass =
  "inline-flex min-h-10 items-center py-1 text-ink-foreground/85 underline-offset-4 transition-colors duration-200 hover:text-[var(--brand-blue-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-blue-soft)]";

type FooterLink = { label: string; to: SitePath; hash: string };

const COMPANY: readonly FooterLink[] = [
  { label: "Home", to: "/", hash: "" },
  { label: "Services", to: "/", hash: "what-we-do" },
  { label: "How It Works", to: "/", hash: "how-it-works" },
  { label: "FAQ", to: "/", hash: "faq" },
  { label: "Contact", to: "/contact", hash: "" },
];

const EXPLORE: readonly FooterLink[] = [
  { label: "7-Day Free Trial", to: "/free-trial", hash: "" },
  { label: "Interactive Demo", to: "/demo", hash: "" },
  { label: "Booking Demo", to: "/demo/booking", hash: "" },
  { label: "CRM Demo", to: "/demo/crm", hash: "" },
  { label: "Guides", to: "/guides", hash: "" },
];

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="text-[0.9375rem] font-medium text-ink-foreground">{title}</h2>
      <ul className="mt-2">{children}</ul>
    </div>
  );
}

function Links({ items }: { items: readonly FooterLink[] }) {
  return items.map(({ label, to, hash }) => (
    <li key={label}>
      <Link to={to} hash={hash} className={linkClass}>
        {label}
      </Link>
    </li>
  ));
}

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

          {/* Phones: short lists on the left, long labels on the right. */}
          <nav
            aria-label="Footer"
            className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-x-5 gap-y-7 text-[0.875rem] sm:text-[0.9375rem] md:grid-cols-[1fr_1.5fr_1.2fr_auto]"
          >
            <Column title="Company">
              <Links items={COMPANY} />
            </Column>
            <Column title="Services">
              <Links items={SERVICES} />
            </Column>
            <Column title="Explore">
              <Links items={EXPLORE} />
            </Column>
            <Column title="Get in touch">
              <li>
                <a
                  href={`mailto:${siteConfig.email}`}
                  onClick={() => trackEvent("email_click", { location: "footer" })}
                  className={`${linkClass} [overflow-wrap:anywhere]`}
                >
                  {/* On narrow columns the address breaks after the @, not inside a word. */}
                  <span>
                    {siteConfig.email.split("@")[0]}@<wbr />
                    {siteConfig.email.split("@")[1]}
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={siteConfig.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${linkClass} gap-1.5`}
                >
                  Instagram
                  <ArrowUpRight aria-hidden="true" className="size-3.5" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            </Column>
          </nav>
        </div>

        <div className="mt-8 flex flex-col gap-1 border-t border-ink-border pt-4 text-[0.875rem] text-ink-muted sm:mt-12 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} OperantScale</p>
          <div className="flex flex-wrap items-center gap-x-6">
            <Link to="/privacy-policy" className={linkClass}>
              Privacy Policy
            </Link>
            <Link to="/terms" className={linkClass}>
              Terms and Conditions
            </Link>
            <CookieSettingsButton className={linkClass} />
          </div>
        </div>
      </div>
    </footer>
  );
}
