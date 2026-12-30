import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Breadcrumbs, ButtonLink, ExternalLink } from "@/components/site/primitives";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { trackEvent } from "@/lib/analytics";
import { TRIAL_CTA } from "@/lib/free-trial";
import {
  ORGANIZATION_ID,
  WEBSITE_ID,
  getBreadcrumbSchema,
  getCanonicalUrl,
  jsonLd,
  pageHead,
  siteConfig,
} from "@/lib/seo";
import { CALENDAR_URL } from "@/lib/site";

/*
 * Contact details only. The site has one form, the application on /free-trial; do not add
 * another one here.
 */

const PATH = "/contact";
const TITLE = "Contact OperantScale";
const DESCRIPTION =
  "Contact OperantScale by email or Instagram, or apply for the 7-day free trial for auto detailing businesses.";

export const Route = createFileRoute("/contact")({
  head: () => ({
    ...pageHead({
      title: `${TITLE} | Digital Services for Detailers`,
      description: DESCRIPTION,
      path: PATH,
    }),
    scripts: [
      jsonLd({
        "@context": "https://schema.org",
        "@type": "ContactPage",
        "@id": `${getCanonicalUrl(PATH)}#webpage`,
        url: getCanonicalUrl(PATH),
        name: TITLE,
        description: DESCRIPTION,
        inLanguage: "en",
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": ORGANIZATION_ID },
      }),
      jsonLd(getBreadcrumbSchema([{ name: "Contact", path: PATH }])),
    ],
  }),
  component: ContactPage,
});

function Row({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid gap-x-6 gap-y-1.5 border-b border-border py-6 sm:grid-cols-[9rem_1fr]">
      <dt className="font-medium">{title}</dt>
      <dd className="min-w-0 text-muted-foreground">{children}</dd>
    </div>
  );
}

function ContactPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="pt-[4.5rem]">
        <section
          aria-labelledby="page-title"
          className="page-container pt-8 pb-[var(--section-space)] sm:pt-12"
        >
          <Breadcrumbs current="Contact" />
          <div className="mt-7 grid gap-10 lg:mt-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-7">
              <h1 id="page-title" className="type-page">
                Contact OperantScale
              </h1>
              <p className="lede mt-5 max-w-[34rem] text-pretty">
                Have a question about our services, the free trial or a project we're working on?
                Write to us directly.
              </p>
              <dl className="mt-8 border-t border-border lg:mt-10">
                <Row title="Email">
                  <a
                    href={`mailto:${siteConfig.email}`}
                    onClick={() => trackEvent("email_click", { location: "contact_page" })}
                    className="text-[1.125rem] font-medium break-words text-foreground underline decoration-border underline-offset-[0.3em] transition-colors hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {siteConfig.email}
                  </a>
                  <p className="mt-1.5 text-[0.9375rem]">
                    We read every message and reply by email.
                  </p>
                </Row>
                <Row title="Social">
                  <span className="flex flex-wrap gap-x-6 gap-y-1">
                    <ExternalLink href={siteConfig.social.instagram}>
                      OperantScale on Instagram
                    </ExternalLink>
                    <ExternalLink href={siteConfig.social.facebook}>
                      OperantScale on Facebook
                    </ExternalLink>
                  </span>
                </Row>
                {CALENDAR_URL && (
                  <Row title="Call">
                    <ExternalLink href={CALENDAR_URL}>Pick a time to talk</ExternalLink>
                  </Row>
                )}
              </dl>
            </div>
            <aside
              aria-labelledby="apply-title"
              className="rounded-[1.25rem] border border-border bg-card p-6 sm:p-8 lg:col-span-5 lg:self-start"
            >
              <h2 id="apply-title" className="type-title">
                Want to improve your website or bookings?
              </h2>
              <p className="mt-3 text-pretty text-muted-foreground">
                Use the free trial application. It asks for what we need to help, and you can tell
                us there if you're interested in local SEO, follow-ups or another service.
              </p>
              <ButtonLink
                to="/free-trial"
                hash="apply"
                arrow
                className="mt-6 w-full justify-between"
                track={{ name: "free_trial", location: "contact_page" }}
              >
                {TRIAL_CTA}
              </ButtonLink>
              <p className="mt-3 text-[0.875rem] text-muted-foreground">
                No payment details needed. Applying doesn't commit you to anything.
              </p>
            </aside>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
