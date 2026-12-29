import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Breadcrumbs, ClosingCta } from "@/components/site/primitives";
import { Eyebrow } from "@/components/site/service-page";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { GUIDES } from "@/lib/guides";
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
            <Eyebrow>Guides</Eyebrow>
            <h1
              id="page-title"
              className="mt-4 max-w-[20ch] text-[clamp(2.125rem,3.7vw,3.25rem)] leading-[1.08] font-semibold tracking-[-0.026em] text-balance"
            >
              Practical guides for auto detailing businesses.
            </h1>
            <p className="lede mt-5 max-w-[38rem] text-pretty">
              Written for owners who want to improve their website, quotes and Google presence, with
              or without our help.
            </p>
          </div>
          <ul className="mt-10 border-t border-border lg:mt-14">
            {GUIDES.map(({ path, title, description }) => (
              <li key={path} className="border-b border-border">
                <Link
                  to={path}
                  className="group grid gap-x-12 gap-y-2 rounded-sm py-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:py-8 lg:grid-cols-12"
                >
                  <h2 className="text-[1.375rem] leading-snug font-medium tracking-[-0.015em] transition-colors duration-200 group-hover:text-accent lg:col-span-5">
                    {title}
                  </h2>
                  <p className="max-w-[38rem] leading-relaxed text-pretty text-muted-foreground lg:col-span-6">
                    {description}
                  </p>
                  <ArrowRight
                    aria-hidden="true"
                    className="size-5 text-accent max-lg:hidden lg:justify-self-end"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <ClosingCta location="guides_final" />
      </main>
      <SiteFooter />
    </>
  );
}
