import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { Breadcrumbs, ClosingCta, InlineLink } from "@/components/site/primitives";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { GUIDES, formatGuideDate } from "@/lib/guides";
import { getBreadcrumbSchema, jsonLd, pageHead } from "@/lib/seo";

const PATH = "/guides";
const DESCRIPTION =
  "Practical guides for auto detailing business owners: what to put on your website, how to follow up on quotes and how to set up a Google Business Profile.";

export const Route = createFileRoute("/guides/")({
  head: () => ({
    ...pageHead({
      title: "Guides for Auto Detailing Businesses | OperantScale",
      description: DESCRIPTION,
      path: PATH,
    }),
    scripts: [jsonLd(getBreadcrumbSchema([{ name: "Guides", path: PATH }]))],
  }),
  component: GuidesPage,
});

function GuidesPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="pt-[4.5rem]">
        <section aria-labelledby="page-title" className="page-container pt-8 sm:pt-12">
          <Breadcrumbs current="Guides" />
          <div className="mt-7 lg:mt-10">
            <h1 id="page-title" className="max-w-[20ch] type-page">
              Guides for auto detailing businesses
            </h1>
            <p className="lede mt-5 max-w-[38rem] text-pretty">
              Written for owners who want to improve their website, quotes and Google presence, with
              or without our help.
            </p>
          </div>
          <ul className="mt-10 grid gap-4 md:grid-cols-3 lg:mt-14 lg:gap-6">
            {GUIDES.map(({ path, title, topic, description, covers, updated }) => (
              <li
                key={path}
                className="group relative flex flex-col rounded-2xl border border-border bg-card p-5 transition-colors duration-200 focus-within:border-accent hover:border-accent sm:p-7"
              >
                <p className="text-[0.875rem] font-medium text-accent">{topic}</p>
                <h2 className="mt-3 text-[1.375rem] leading-[1.2] font-medium tracking-[-0.018em] text-balance">
                  {/* The link covers the card, so all of it can be clicked. */}
                  <Link
                    to={path}
                    className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring"
                  >
                    {title}
                  </Link>
                </h2>
                <p className="mt-3 text-pretty text-muted-foreground">{description}</p>
                <ul className="mt-5 mb-6 space-y-1.5 border-t border-border pt-4 text-[0.9375rem]">
                  {covers.map((item) => (
                    <li key={item} className="flex gap-2.5">
                      <Check
                        aria-hidden="true"
                        strokeWidth={2.5}
                        className="mt-[0.3em] size-4 shrink-0 text-accent"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
                <p className="mt-auto flex items-center justify-between gap-4 text-[0.875rem] text-muted-foreground">
                  <span>
                    Updated <time dateTime={updated}>{formatGuideDate(updated)}</time>
                  </span>
                  <ArrowRight
                    aria-hidden="true"
                    className="size-5 text-accent transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
                  />
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-8 max-w-[44rem] text-pretty text-muted-foreground">
            Prefer to have it set up for you? See{" "}
            <InlineLink to="/services/website-design-for-detailers">website design</InlineLink>,{" "}
            <InlineLink to="/services/booking-and-follow-up-for-detailers">
              booking and CRM setup
            </InlineLink>
            ,{" "}
            <InlineLink to="/services/customer-follow-up-for-detailers">
              quote follow-ups
            </InlineLink>{" "}
            or <InlineLink to="/services/google-visibility-for-detailers">local SEO</InlineLink>.
          </p>
        </section>
        <ClosingCta
          title="Rather try it than read about it?"
          body="Get a landing page, online booking and a basic CRM set up for your business, free for seven days."
          location="guides_final"
        />
      </main>
      <SiteFooter />
    </>
  );
}
