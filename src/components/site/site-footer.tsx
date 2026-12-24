import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "./logo";
import { CookieSettingsButton } from "./cookie-consent";
import { trackEvent } from "@/lib/analytics";
import { siteConfig } from "@/lib/seo";
import { NAV_LINKS, SOLUTION_AREAS } from "@/lib/site";

const linkClass =
  "link-draw inline-flex min-h-11 items-center text-ink-foreground/90 hover:text-ink-foreground";

export function SiteFooter() {
  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="page-container pt-16 pb-10 sm:pt-20">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-12">
          <div className="sm:col-span-2 lg:col-span-4">
            <Link to="/" aria-label="OperantScale home" className="inline-block">
              <Logo className="-ml-3 h-16 brightness-0 invert" />
            </Link>
            <p className="mt-5 max-w-[26rem] text-[0.9375rem] leading-7 text-ink-muted">
              Websites, booking systems, automation and marketing for automotive detailing
              businesses. We work remotely with detailers in different countries.
            </p>
          </div>

          <nav aria-label="Footer" className="lg:col-span-2">
            <p className="tech-label text-ink-muted">Company</p>
            <ul className="mt-2 text-[0.9375rem]">
              {NAV_LINKS.map((item) => (
                <li key={item.label}>
                  <Link to={item.to} hash={item.hash} className={linkClass}>
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/contact" className={linkClass}>
                  Contact
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="Solutions" className="lg:col-span-3">
            <p className="tech-label text-ink-muted">Solutions</p>
            <ul className="mt-2 text-[0.9375rem]">
              {SOLUTION_AREAS.map((area) => (
                <li key={area.id}>
                  <Link to={area.servicePath} className={linkClass}>
                    {area.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-3">
            <p className="tech-label text-ink-muted">Get in touch</p>
            <ul className="mt-2 text-[0.9375rem]">
              <li>
                <a
                  href={`mailto:${siteConfig.email}`}
                  onClick={() => trackEvent("email_click", { location: "footer" })}
                  className={`${linkClass} break-all`}
                >
                  {siteConfig.email}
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
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-ink-border pt-6 text-sm text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} OperantScale. All rights reserved.</p>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Link to="/privacy-policy" className={linkClass}>
              Privacy Policy
            </Link>
            <Link to="/terms" className={linkClass}>
              Terms of Use
            </Link>
            <CookieSettingsButton className="link-draw min-h-11 text-left hover:text-ink-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-blue-soft)]" />
          </div>
        </div>
      </div>
    </footer>
  );
}
