import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Breadcrumbs, ClosingCta, buttonClass } from "@/components/site/primitives";
import { Sandbox } from "@/components/site/sandbox";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { getBreadcrumbSchema, jsonLd, pageHead } from "@/lib/seo";
import { LIVE_DEMO_URL } from "@/lib/site";

export const Route = createFileRoute("/demo")({
  head: () => ({
    ...pageHead({
      title: "Booking and CRM Demo for Detailers | OperantScale",
      description:
        "Explore an example detailing website, its booking form and the shop dashboard behind it. A reference build with demo data, not a client project.",
      path: "/demo",
    }),
    scripts: [jsonLd(getBreadcrumbSchema([{ name: "Demo", path: "/demo" }]))],
  }),
  component: DemoPage,
});

function DemoPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="pt-[4.5rem]">
        <div className="page-container pt-10 pb-[var(--section-space)] sm:pt-14">
          <Breadcrumbs current="Demo" />
          <h1 className="mt-6 max-w-[24ch] type-page">
            Explore a detailing business website and booking system.
          </h1>
          <p className="lede mt-5 max-w-[40rem]">
            See how customers request a service and how the shop manages their enquiries and
            appointments.
          </p>
          <section id="demos" aria-label="Interactive demo" className="mt-10 scroll-mt-24">
            <Sandbox />
          </section>

          {/* shortcut: opens the older deployed booking app; use its /demo page once that is live. */}
          <section aria-labelledby="live-title" className="mt-16 max-w-[40rem]">
            <h2 id="live-title" className="type-title">
              Run the full booking app
            </h2>
            <p className="mt-3 text-muted-foreground">
              This opens the running reference app. It saves what you type to a demo database, so
              use made-up details. Its business name, prices, ratings and reviews are invented.
            </p>
            <a
              href={LIVE_DEMO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClass("secondary", false, "mt-5")}
            >
              Open the live booking app
              <ArrowUpRight aria-hidden="true" className="size-4" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </section>
        </div>
        <ClosingCta location="demo_final" showDemo={false} />
      </main>
      <SiteFooter />
    </>
  );
}
