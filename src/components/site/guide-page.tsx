import type { ReactNode } from "react";
import {
  Breadcrumbs,
  ClosingCta,
  Eyebrow,
  ExternalLink,
  TextLink,
  type SitePath,
} from "@/components/site/primitives";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { GUIDES, formatGuideDate, type Guide } from "@/lib/guides";
import type { InterestId } from "@/lib/site";

/*
 * The one layout behind every /guides/* page: a short answer first, a list of sections, the
 * sections in one reading column, sources, related guides and the shared closing CTA.
 */

/** List rows with a bold lead, as on the service pages. */
export function LeadList({ items }: { items: readonly { title: string; body: ReactNode }[] }) {
  return (
    <ul className="border-t border-border">
      {items.map(({ title, body }) => (
        <li key={title} className="border-b border-border py-4">
          <strong className="font-medium text-foreground">{title}</strong> {body}
        </li>
      ))}
    </ul>
  );
}

export type GuideSection = { id: string; title: string; body: ReactNode };

export function GuidePage({
  guide,
  answer,
  sections,
  sources = [],
  service,
  closing,
}: {
  guide: Guide;
  /** The direct answer, shown before anything else. */
  answer: ReactNode;
  sections: readonly GuideSection[];
  sources?: readonly { label: string; href: string }[];
  /** The service this guide belongs to. */
  service: { label: string; to: SitePath; body: string };
  closing: { title: string; body: string; cta: string; interest: InterestId; location: string };
}) {
  // About 70 characters to a line, in the main text colour: guides are for reading.
  const column =
    "max-w-[42rem] space-y-5 text-[1.0625rem] leading-[1.7] text-pretty text-foreground/85";
  const heading = "type-section !text-[clamp(1.5rem,2.4vw,2rem)] text-foreground";
  return (
    <>
      <SiteHeader />
      <main id="main" className="pt-[4.5rem]">
        <article className="page-container pt-8 sm:pt-12">
          <Breadcrumbs current={guide.crumb} parent={{ label: "Guides", to: "/guides" }} />
          <header className="mt-7 lg:mt-10">
            <Eyebrow>{guide.topic}</Eyebrow>
            <h1 className="mt-4 max-w-[20ch] text-[clamp(2.125rem,3.7vw,3.25rem)] leading-[1.08] font-semibold tracking-[-0.026em] text-balance">
              {guide.title}
            </h1>
            <p className="mt-4 text-[0.9375rem] text-muted-foreground">
              By OperantScale. Updated{" "}
              <time dateTime={guide.updated}>{formatGuideDate(guide.updated)}</time>
            </p>
          </header>

          <div className="mt-8 grid gap-x-12 gap-y-10 lg:mt-12 lg:grid-cols-[minmax(0,44rem)_minmax(0,1fr)] lg:gap-x-20">
            <div className="min-w-0">
              <section
                aria-labelledby="short-answer"
                className="rounded-xl border border-border border-l-[3px] border-l-accent bg-card p-5 sm:p-7"
              >
                <h2 id="short-answer" className="text-[0.9375rem] font-medium text-accent">
                  The short answer
                </h2>
                <p className="mt-2 text-[1.125rem] leading-relaxed text-pretty">{answer}</p>
              </section>
            </div>
            <nav aria-label="In this guide" className="lg:row-span-2">
              <div className="lg:sticky lg:top-28">
                <h2 className="font-medium">In this guide</h2>
                <ol className="mt-2 border-t border-border">
                  {sections.map(({ id, title }) => (
                    <li key={id} className="border-b border-border">
                      <a
                        href={`#${id}`}
                        className="flex min-h-11 items-center rounded-sm py-2 text-[0.9375rem] text-muted-foreground transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        {title}
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            </nav>
            <div className="min-w-0 space-y-12 sm:space-y-16">
              {sections.map(({ id, title, body }) => (
                <section key={id} id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28">
                  <h2 id={`${id}-title`} className={heading}>
                    {title}
                  </h2>
                  <div className={`${column} mt-5`}>{body}</div>
                </section>
              ))}
              {sources.length > 0 && (
                <section aria-labelledby="sources-title">
                  <h2 id="sources-title" className="font-medium">
                    Sources
                  </h2>
                  <ul className="mt-3 space-y-2 text-[0.9375rem] text-muted-foreground">
                    {sources.map(({ label, href }) => (
                      <li key={href}>
                        <ExternalLink href={href}>{label}</ExternalLink>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          </div>
        </article>

        <aside
          aria-labelledby="next-title"
          className="mt-[calc(var(--section-space)*0.8)] border-t border-border bg-card"
        >
          <div className="page-container grid gap-10 py-[calc(var(--section-space)*0.6)] lg:grid-cols-2 lg:gap-12">
            <div>
              <h2 id="next-title" className="text-[1.375rem] font-medium tracking-[-0.015em]">
                Would you rather have this set up for you?
              </h2>
              <p className="mt-2 max-w-[34rem] text-pretty text-muted-foreground">{service.body}</p>
              <TextLink to={service.to} className="mt-2 min-h-11">
                {service.label}
              </TextLink>
            </div>
            <div>
              <h2 className="text-[1.375rem] font-medium tracking-[-0.015em]">More guides</h2>
              <ul className="mt-2">
                {GUIDES.filter(({ path }) => path !== guide.path).map(({ path, title }) => (
                  <li key={path}>
                    <TextLink to={path} className="min-h-11">
                      {title}
                    </TextLink>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>

        <ClosingCta
          title={closing.title}
          body={closing.body}
          cta={closing.cta}
          interest={closing.interest}
          showDemo={false}
          location={closing.location}
        />
      </main>
      <SiteFooter />
    </>
  );
}
