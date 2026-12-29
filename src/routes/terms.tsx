import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Breadcrumbs } from "@/components/site/primitives";
import { trackEvent } from "@/lib/analytics";
import { getBreadcrumbSchema, jsonLd, pageHead, siteConfig } from "@/lib/seo";

export const Route = createFileRoute("/terms")({
  head: () => ({
    ...pageHead({
      title: "Terms of Use | OperantScale",
      description: "The terms that apply when you use the OperantScale website and its forms.",
      path: "/terms",
    }),
    scripts: [jsonLd(getBreadcrumbSchema([{ name: "Terms", path: "/terms" }]))],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="pt-[4.5rem]">
        <article className="page-container pt-10 pb-[var(--section-space)] sm:pt-14 lg:pt-20">
          <Breadcrumbs current="Terms" />
          <div className="mt-8 grid gap-10 lg:grid-cols-12">
            <header className="lg:col-span-4">
              <h1 className="display-lg">Terms of Use</h1>
              <p className="tech-label mt-4">Last updated 29 December 2026</p>
            </header>

            <div className="space-y-10 text-[1.0625rem] leading-relaxed text-muted-foreground lg:col-span-7 lg:col-start-6">
              <section>
                <h2 className="text-lg font-medium text-foreground">Use of this website</h2>
                <p className="mt-3">
                  This website describes the websites, booking, CRM and follow-up systems
                  OperantScale builds for detailing businesses. It is general information and is not
                  professional, legal or business advice.
                </p>
              </section>
              <section>
                <h2 className="text-lg font-medium text-foreground">Demonstrations and examples</h2>
                <p className="mt-3">
                  Product demonstrations on this website, including the reference builds on the Demo
                  page, use sample data. Names, vehicles and messages in them are not real
                  customers.
                </p>
              </section>
              <section>
                <h2 className="text-lg font-medium text-foreground">No guaranteed outcomes</h2>
                <p className="mt-3">
                  Descriptions of what our work can do are illustrative. Results depend on the
                  business, its market, how it operates and the scope agreed in writing. Nothing on
                  this website is a guarantee of results.
                </p>
              </section>
              <section>
                <h2 className="text-lg font-medium text-foreground">Engagements</h2>
                <p className="mt-3">
                  Sending a message or applying for the free trial through this website does not
                  create an agreement, and we review each trial application before setting anything
                  up. Any work is covered by a separate written agreement between OperantScale and
                  the client.
                </p>
              </section>
              <section>
                <h2 className="text-lg font-medium text-foreground">Contact</h2>
                <p className="mt-3">
                  Questions about these terms can be sent to{" "}
                  <a
                    href={`mailto:${siteConfig.email}`}
                    onClick={() => trackEvent("email_click", { location: "terms_page" })}
                    className="text-foreground underline underline-offset-4"
                  >
                    {siteConfig.email}
                  </a>
                  .
                </p>
              </section>
            </div>
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
