import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import {
  ArrowDot,
  Breadcrumbs,
  buttonClass,
  ClosingCta,
  StepNumber,
} from "@/components/site/primitives";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { trackEvent } from "@/lib/analytics";
import { RETENTION_HOURS } from "@/lib/demo/model";
import { getBreadcrumbSchema, jsonLd, pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

/* Entry to the integrated demo: one card per application. */
export const Route = createFileRoute("/demo/")({
  head: () => ({
    ...pageHead({
      title: "Booking and CRM Demo for Detailers | OperantScale",
      description:
        "Try a detailing booking system and the CRM behind it. Send a sample booking, then manage it as the shop. Demo data, no account needed.",
      path: "/demo",
    }),
    scripts: [jsonLd(getBreadcrumbSchema([{ name: "Demo", path: "/demo" }]))],
  }),
  component: DemoPage,
});

const EXPERIENCES = [
  {
    to: "/demo/booking",
    title: "Booking System",
    side: "What your customer sees",
    points: [
      "Vehicle selection",
      "Service selection",
      "Add-ons",
      "Appointment preferences",
      "Customer information",
      "Booking confirmation",
    ],
    cta: "Explore Booking System",
  },
  {
    to: "/demo/crm",
    title: "CRM & Business Dashboard",
    side: "What you see",
    points: [
      "What needs your attention",
      "Booking requests",
      "Quotes",
      "Calendar",
      "Customer records",
      "Tasks and reminders",
    ],
    cta: "Explore CRM",
  },
] as const;

const FLOW = [
  "Send a sample booking as a customer.",
  "Open the CRM and find it waiting as a new request.",
  "Quote it, confirm the time and watch the calendar and tasks change.",
];

function DemoPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="pt-[4.5rem]">
        <div className="page-container pt-10 pb-[calc(var(--section-space)*0.6)] sm:pt-14">
          <Breadcrumbs current="Demo" />
          <h1 className="mt-6 max-w-[22ch] type-page">
            Explore the systems behind better detailing operations.
          </h1>
          <p className="lede mt-5 max-w-[42rem] text-pretty">
            Experience how a detailing business can capture booking requests, organise customers and
            manage its daily workflow in one connected system.
          </p>

          <ul className="mt-9 grid gap-5 sm:mt-12 lg:grid-cols-2 lg:gap-6">
            {EXPERIENCES.map(({ to, title, side, points, cta }, index) => {
              const dark = index === 1;
              return (
                <li key={to}>
                  <Link
                    to={to}
                    onClick={() =>
                      trackEvent("cta_click", { cta_name: to.slice(1), location: "demo_entry" })
                    }
                    className={cn(
                      "group flex h-full flex-col overflow-hidden rounded-[1.25rem] border transition-[border-color,box-shadow] duration-300 hover:shadow-[0_24px_50px_-30px_rgb(5_22_42/0.5)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:rounded-[1.75rem]",
                      dark
                        ? "border-frame bg-frame text-ink-foreground"
                        : "border-border bg-card hover:border-accent/50",
                    )}
                  >
                    <span className="flex flex-1 flex-col items-start px-5 py-6 sm:p-9">
                      <span
                        className={cn(
                          "block text-[0.9375rem]",
                          dark ? "text-ink-muted" : "text-muted-foreground",
                        )}
                      >
                        {side}
                      </span>
                      <h2 className="mt-1 type-title">{title}</h2>
                      <span className="mt-5 grid w-full grid-cols-2 gap-x-4 gap-y-2.5 text-[0.9375rem] leading-snug">
                        {points.map((point) => (
                          <span key={point} className="flex gap-2">
                            <Check
                              aria-hidden="true"
                              className={cn(
                                "mt-0.5 size-4 shrink-0",
                                dark ? "text-ink-accent" : "text-accent",
                              )}
                            />
                            {point}
                          </span>
                        ))}
                      </span>
                      <span
                        className={cn(
                          buttonClass(dark ? "accent" : "primary", true),
                          "mt-8 max-sm:flex max-sm:w-full max-sm:justify-between",
                        )}
                      >
                        {cta}
                        <ArrowDot inverse={dark} />
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <section
            aria-labelledby="flow-title"
            className="mt-12 grid gap-6 border-t border-border pt-9 sm:mt-16 lg:grid-cols-12 lg:gap-12"
          >
            <div className="lg:col-span-5">
              <h2 id="flow-title" className="type-title">
                Two sides, one set of records.
              </h2>
              <p className="mt-3 max-w-[30rem] text-pretty text-muted-foreground">
                No account needed. Your demo is private to your browser, filled with sample records,
                and deleted after {RETENTION_HOURS} hours. No messages are sent and no payments are
                taken.
              </p>
            </div>
            <ol className="lg:col-span-7">
              {FLOW.map((step, index) => (
                <li
                  key={step}
                  className="flex gap-4 border-b border-border py-4 first:pt-0 last:border-b-0"
                >
                  <span aria-hidden="true" className="w-5 shrink-0 font-medium text-accent">
                    <StepNumber value={index + 1} />
                  </span>
                  {step}
                </li>
              ))}
              <li className="list-none pt-1 pl-9">
                <Link
                  to="/demo/booking"
                  className="arrow-link inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-medium underline decoration-border underline-offset-[0.3em] hover:decoration-foreground"
                >
                  Start with a sample booking
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </li>
            </ol>
          </section>
        </div>
        <ClosingCta
          trial
          title="Want a setup like this for your own business?"
          body="The free trial gives you a landing page, an online booking system and a basic CRM built around your services. It is simpler than this demo, and it's yours to try for seven days."
          location="demo_final"
          showDemo={false}
        />
      </main>
      <SiteFooter />
    </>
  );
}
