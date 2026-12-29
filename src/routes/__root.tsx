import {
  Outlet,
  Link,
  createRootRoute,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { ArrowRight } from "lucide-react";

import appCss from "../styles.css?url";
import {
  analyticsUrl,
  cameFromInstagram,
  disableGoogleAnalytics,
  enableGoogleAnalytics,
  trackEvent,
  trackEventOnce,
  trackPageView,
} from "@/lib/analytics";
import { onConsentChange, readConsent, type AnalyticsConsent } from "@/lib/consent";
import {
  defaultPageDescription,
  defaultPageTitle,
  getCanonicalUrl,
  getOrganizationSchema,
  getShareImageMeta,
  siteConfig,
} from "@/lib/seo";
import { ButtonLink, buttonClass, type SitePath } from "@/components/site/primitives";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { CookieConsent } from "@/components/site/cookie-consent";

const RECOVERY_LINKS: { to: SitePath; hash?: string; label: string; note: string }[] = [
  { to: "/", label: "Home", note: "Start from the top." },
  {
    to: "/",
    hash: "what-we-do",
    label: "What we do",
    note: "Websites, booking, CRM and follow-ups for detailers.",
  },
  { to: "/", hash: "how-it-works", label: "How it works", note: "How a project runs." },
  { to: "/contact", label: "Contact", note: "Tell us about your business." },
];

function RecoveryPage({
  title,
  body,
  actions,
}: {
  title: string;
  body: string;
  actions: ReactNode;
}) {
  return (
    <>
      <SiteHeader />
      <main id="main" className="pt-[4.5rem]">
        <section className="page-container section-space grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h1 className="display-lg">{title}</h1>
            <p className="lede mt-6 max-w-[34rem] text-muted-foreground">{body}</p>
            <div className="mt-10 flex flex-wrap gap-3">{actions}</div>
          </div>
          <nav aria-label="Helpful pages" className="lg:col-span-5 lg:col-start-8">
            <ul className="border-t border-border">
              {RECOVERY_LINKS.map((link) => (
                <li key={link.label} className="border-b border-border">
                  <Link
                    to={link.to}
                    {...(link.hash ? { hash: link.hash } : {})}
                    className="group flex min-h-16 items-center justify-between gap-6 py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <span>
                      <span className="block font-medium">{link.label}</span>
                      <span className="block text-sm text-muted-foreground">{link.note}</span>
                    </span>
                    <ArrowRight
                      aria-hidden="true"
                      className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

function NotFoundComponent() {
  return (
    <RecoveryPage
      title="This page isn't here."
      body="The link may be old or mistyped. The pages listed here will get you where you were going."
      actions={
        <>
          <ButtonLink to="/" track={{ name: "not_found_home", location: "not_found" }} arrow>
            Back to home
          </ButtonLink>
          <ButtonLink
            to="/contact"
            variant="secondary"
            track={{ name: "lets_talk", location: "not_found" }}
          >
            Request a Booking Audit
          </ButtonLink>
        </>
      }
    />
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  return (
    <RecoveryPage
      title="This page didn't load."
      body="Something went wrong on our end. Try again. If it keeps happening, the pages listed here still work."
      actions={
        <>
          <button
            type="button"
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className={buttonClass("primary")}
          >
            Try again
          </button>
          <ButtonLink to="/" variant="secondary">
            Back to home
          </ButtonLink>
        </>
      }
    />
  );
}

const NOT_FOUND_TITLE = "Page not found | OperantScale";

export const Route = createRootRoute({
  // With no route below the root, this request is a 404: give it its own title and keep it
  // out of search indexes. Every real page sets its own title in its route head.
  head: ({ matches }) => {
    const notFound = matches.length <= 1 || matches.some((m) => m.status === "notFound");
    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { name: "theme-color", content: "#FAF9F7" },
        { title: notFound ? NOT_FOUND_TITLE : defaultPageTitle },
        { name: "description", content: defaultPageDescription },
        {
          name: "robots",
          content: notFound ? "noindex,follow" : "index,follow,max-image-preview:large",
        },
        { property: "og:site_name", content: siteConfig.companyName },
        { property: "og:title", content: defaultPageTitle },
        { property: "og:description", content: defaultPageDescription },
        { property: "og:type", content: "website" },
        { property: "og:url", content: getCanonicalUrl("/") },
        ...getShareImageMeta(),
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: defaultPageTitle },
        { name: "twitter:description", content: defaultPageDescription },
      ],
      links: [
        { rel: "stylesheet", href: appCss },
        {
          rel: "preload",
          href: "/fonts/general-sans-300.woff2",
          as: "font",
          type: "font/woff2",
          crossOrigin: "anonymous",
        },
        {
          rel: "preload",
          href: "/fonts/general-sans-400.woff2",
          as: "font",
          type: "font/woff2",
          crossOrigin: "anonymous",
        },
        {
          rel: "preload",
          href: "/fonts/general-sans-500.woff2",
          as: "font",
          type: "font/woff2",
          crossOrigin: "anonymous",
        },
        {
          rel: "preload",
          href: "/fonts/general-sans-600.woff2",
          as: "font",
          type: "font/woff2",
          crossOrigin: "anonymous",
        },
        { rel: "icon", href: "/favicon/favicon.svg", type: "image/svg+xml" },
        { rel: "icon", href: "/favicon/favicon-96x96.png", type: "image/png", sizes: "96x96" },
        { rel: "icon", href: "/favicon/favicon.ico", type: "image/x-icon" },
        { rel: "apple-touch-icon", href: "/favicon/apple-touch-icon.png", sizes: "180x180" },
        { rel: "manifest", href: "/favicon/site.webmanifest" },
      ],
      scripts: [
        // Google Analytics is not loaded here. It loads only after the visitor
        // accepts analytics cookies (see CookieConsent and lib/analytics.ts).
        {
          type: "application/ld+json",
          children: JSON.stringify(getOrganizationSchema()),
        },
      ],
    };
  },

  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

const cleanAddress = <T extends { url: string }>(event: T): T => ({
  ...event,
  url: analyticsUrl(event.url),
});

function RootComponent() {
  return (
    <>
      <AnalyticsTracker />
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
      <Analytics beforeSend={cleanAddress} />
      <SpeedInsights beforeSend={cleanAddress} />
      <CookieConsent />
    </>
  );
}

function AnalyticsTracker() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [consent, setConsent] = useState<AnalyticsConsent | null>(null);

  // Apply the stored choice on load and follow later changes (accept, reject, withdraw).
  useEffect(() => {
    const apply = (value: AnalyticsConsent | null) => {
      if (value === "granted") enableGoogleAnalytics();
      else if (value === "denied") disableGoogleAnalytics();
      setConsent(value);
    };
    apply(readConsent());
    return onConsentChange(apply);
  }, []);

  // Page views go out only with consent; accepting sends the current page.
  useEffect(() => {
    if (consent !== "granted") return;
    const trackedPageView = trackPageView(pathname);
    if (trackedPageView && pathname === "/contact") trackEvent("contact_page_view");
    if (!/^\/demo(\/|$)/.test(pathname)) return;
    if (cameFromInstagram()) trackEventOnce("instagram_demo_open");
    if (pathname.startsWith("/demo/booking")) trackEventOnce("demo_opened", { area: "booking" });
    if (pathname.startsWith("/demo/crm")) {
      trackEventOnce("demo_opened", { area: "crm" });
      trackEventOnce("demo_crm_opened");
    }
  }, [pathname, consent]);

  useEffect(() => {
    const trackLinkedInClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const link = target.closest<HTMLAnchorElement>('a[href*="linkedin.com"]');
      if (link) trackEvent("linkedin_click", { location: "external_link" });
    };

    document.addEventListener("click", trackLinkedInClick);
    return () => document.removeEventListener("click", trackLinkedInClick);
  }, []);

  return null;
}
