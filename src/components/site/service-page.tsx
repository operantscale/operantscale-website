import { Check, Minus, type LucideIcon } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { DemoBadge } from "@/components/site/demos";
import { FaqList, type Faq } from "@/components/site/faq-list";
import {
  Breadcrumbs,
  ButtonLink,
  ClosingCta,
  Eyebrow,
  StepNumber,
  type SitePath,
} from "@/components/site/primitives";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { ORGANIZATION_ID, getBreadcrumbSchema, getCanonicalUrl, jsonLd } from "@/lib/seo";
import type { InterestId, ServicePath } from "@/lib/site";
import { useRevealState } from "@/lib/use-reveal-state";
import { cn } from "@/lib/utils";

/*
 * The one layout behind every /services/* page: hero, the problem and the outcomes, what's
 * included, a visual example, how it works, limits, FAQ and one closing CTA. Each route only
 * supplies its words and visuals. The buttons open the application form with the service chosen.
 */

const rise = (ms: number) => ({ animationDelay: `${ms}ms` }) as CSSProperties;
const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/** Service, BreadcrumbList and FAQPage JSON-LD for a service page; text must match the page. */
export function serviceSchemas({
  path,
  name,
  serviceType,
  description,
  crumb,
  faqs,
}: {
  path: string;
  name: string;
  serviceType: string;
  description: string;
  crumb: string;
  faqs: readonly Faq[];
}) {
  const url = getCanonicalUrl(path);
  return [
    jsonLd({
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": `${url}#service`,
      name,
      serviceType,
      description,
      url,
      provider: { "@id": ORGANIZATION_ID },
      audience: { "@type": "BusinessAudience", audienceType: "Auto detailing businesses" },
    }),
    jsonLd(getBreadcrumbSchema([{ name: crumb, path }])),
    jsonLd({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    }),
  ];
}

type Included = {
  /** Set where the footer or a homepage card links straight to this item. */
  id?: string;
  Icon: LucideIcon;
  title: string;
  /** May hold an InlineLink to a related page. */
  body: ReactNode;
};

const band = "page-container py-[calc(var(--section-space)*0.8)]";

/** A text section between the fixed bands: heading on the left, content on the right on desktop. */
export function ServiceSection({
  id,
  title,
  tinted = false,
  children,
}: {
  id: string;
  title: string;
  /** White band, to set it apart from plain neighbours. */
  tinted?: boolean;
  children: ReactNode;
}) {
  const reveal = useRevealState<HTMLDivElement>(0.1);
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn("scroll-mt-20 border-t border-border", tinted && "bg-card")}
    >
      <div
        ref={reveal.ref}
        data-reveal={reveal.state}
        className={cn(band, "grid gap-6 lg:grid-cols-12 lg:gap-12")}
      >
        <h2
          id={`${id}-title`}
          className="fade-item max-w-[18ch] type-section lg:col-span-5"
          style={d(0)}
        >
          {title}
        </h2>
        <div
          className="fade-item space-y-5 leading-relaxed text-pretty text-muted-foreground lg:col-span-7"
          style={d(80)}
        >
          {children}
        </div>
      </div>
    </section>
  );
}

/**
 * Three columns from 640px. On phones each row stacks: its label, then the two answers side by
 * side. The roles keep it a table for screen readers when CSS changes the display type.
 */
export function ComparisonTable({
  caption,
  columns,
  rows,
}: {
  /** Read by screen readers only. */
  caption: string;
  columns: readonly [string, string];
  rows: readonly { aspect: string; first: string; second: string }[];
}) {
  const row = "border-b border-border max-sm:grid max-sm:grid-cols-2 max-sm:gap-x-4 max-sm:py-3";
  const cell = "align-top sm:py-3.5 sm:pr-5";
  return (
    <table role="table" className="w-full border-t border-border text-left text-[0.9375rem]">
      <caption className="sr-only">{caption}</caption>
      <thead role="rowgroup" className="max-sm:block">
        <tr role="row" className={row}>
          <th role="columnheader" scope="col" className="sm:w-1/5 max-sm:sr-only">
            <span className="sr-only">What to compare</span>
          </th>
          <th role="columnheader" scope="col" className={`${cell} font-medium text-foreground`}>
            {columns[0]}
          </th>
          <th role="columnheader" scope="col" className={`${cell} font-medium text-foreground`}>
            {columns[1]}
          </th>
        </tr>
      </thead>
      <tbody role="rowgroup" className="max-sm:block">
        {rows.map(({ aspect, first, second }) => (
          <tr key={aspect} role="row" className={row}>
            <th
              role="rowheader"
              scope="row"
              className={`${cell} font-medium text-foreground max-sm:col-span-2 max-sm:pb-1`}
            >
              {aspect}
            </th>
            <td role="cell" className={cell}>
              {first}
            </td>
            <td role="cell" className={cell}>
              {second}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function ServicePage({
  crumb,
  eyebrow,
  title,
  intro,
  cta,
  secondary,
  interest,
  location,
  visual,
  problem,
  includedTitle = "What's included",
  includedIntro = "The exact scope is agreed in writing before paid work begins.",
  included,
  beforeExample,
  example,
  afterExample,
  steps,
  limits,
  faqTitle,
  faqs,
  closing,
}: {
  crumb: string;
  eyebrow: string;
  title: string;
  intro: string;
  /** Main button, used in the hero and the closing CTA. */
  cta: string;
  secondary: { label: string; to: SitePath | ServicePath; hash?: string };
  /** Preselected in the application form, and reported with the button clicks. */
  interest: InterestId;
  location: string;
  visual: ReactNode;
  /** The problem in a sentence or two, then what changes for the business. */
  problem: { title: string; body: ReactNode; outcomes: readonly string[] };
  includedTitle?: string;
  includedIntro?: string;
  included: readonly Included[];
  /** Extra ServiceSection bands around the example, for pages with more to explain. */
  beforeExample?: ReactNode;
  afterExample?: ReactNode;
  example: { title: string; body: ReactNode; visual: ReactNode };
  /** How the service runs, from the first look to the handover. */
  steps: { title: string; note?: ReactNode; items: readonly { title: string; body: string }[] };
  /** What is not included or not promised, and how the free trial relates to this service. */
  limits: { title?: string; items: readonly string[]; note?: ReactNode };
  faqTitle: string;
  faqs: readonly Faq[];
  closing: { title: string; body: string };
}) {
  const items = useRevealState<HTMLDivElement>(0.15);
  const shown = useRevealState<HTMLDivElement>(0.1);
  return (
    <>
      <SiteHeader />
      <main id="main" className="pt-[4.5rem]">
        <section
          aria-labelledby="page-title"
          className="page-container pt-8 pb-[calc(var(--section-space)*0.8)] sm:pt-12"
        >
          <Breadcrumbs current={crumb} />
          <div className="mt-7 grid gap-9 lg:mt-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-14">
            <div>
              <div className="hero-rise">
                <Eyebrow>{eyebrow}</Eyebrow>
              </div>
              <h1
                id="page-title"
                className="hero-rise mt-4 text-[clamp(2.125rem,3.7vw,3.25rem)] leading-[1.08] font-semibold tracking-[-0.026em] text-balance"
                style={rise(60)}
              >
                {title}
              </h1>
              <p className="hero-rise lede mt-5 max-w-[34rem] text-pretty" style={rise(130)}>
                {intro}
              </p>
              <div
                className="hero-rise mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap"
                style={rise(200)}
              >
                <ButtonLink
                  to="/free-trial"
                  interest={interest}
                  hash="apply"
                  arrow
                  className="justify-between sm:justify-center"
                  track={{ name: "service_application", location: `${location}_hero` }}
                >
                  {cta}
                </ButtonLink>
                <ButtonLink
                  to={secondary.to}
                  {...(secondary.hash ? { hash: secondary.hash } : {})}
                  variant="secondary"
                  track={{ name: "service_secondary", location: `${location}_hero` }}
                >
                  {secondary.label}
                </ButtonLink>
              </div>
            </div>
            <div className="hero-rise min-w-0" style={rise(240)}>
              {visual}
            </div>
          </div>
        </section>

        <section
          id="why-it-matters"
          aria-labelledby="problem-title"
          className="border-t border-border"
        >
          <div className={cn(band, "grid gap-6 lg:grid-cols-12 lg:gap-12")}>
            <div className="lg:col-span-6">
              <h2 id="problem-title" className="type-section">
                {problem.title}
              </h2>
              <p className="lede mt-4 max-w-[34rem] text-pretty">{problem.body}</p>
            </div>
            <ul className="border-t border-border lg:col-span-6">
              {problem.outcomes.map((outcome) => (
                <li key={outcome} className="flex gap-3 border-b border-border py-4 font-medium">
                  <Check
                    aria-hidden="true"
                    strokeWidth={2.5}
                    className="mt-[0.25em] size-4 shrink-0 text-accent"
                  />
                  {outcome}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section
          id="whats-included"
          aria-labelledby="included-title"
          className="scroll-mt-20 border-t border-border bg-card"
        >
          <div ref={items.ref} data-reveal={items.state} className={band}>
            <h2 id="included-title" className="fade-item type-section" style={d(0)}>
              {includedTitle}
            </h2>
            <p className="fade-item mt-3 max-w-[36rem] text-muted-foreground" style={d(60)}>
              {includedIntro}
            </p>
            <ul className="mt-8 grid lg:mt-12 lg:grid-cols-3 lg:gap-10">
              {included.map(({ id, Icon, title: name, body }, index) => (
                <li
                  key={name}
                  {...(id ? { id } : {})}
                  className="fade-item grid scroll-mt-28 grid-cols-[2.5rem_1fr] gap-x-4 border-t border-border py-6 lg:block lg:pt-7 lg:pb-0"
                  style={d(100 + index * 80)}
                >
                  <span
                    aria-hidden="true"
                    className="grid size-10 place-items-center rounded-xl bg-accent/10 text-accent"
                  >
                    <Icon className="size-5" />
                  </span>
                  <div className="lg:mt-5">
                    <h3 className="text-[1.1875rem] leading-snug font-medium tracking-[-0.012em]">
                      {name}
                    </h3>
                    <p className="mt-2 max-w-[34rem] leading-relaxed text-pretty text-muted-foreground">
                      {body}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {beforeExample}

        <section
          id="example"
          aria-labelledby="example-title"
          className="scroll-mt-20 border-t border-border"
        >
          <div ref={shown.ref} data-reveal={shown.state} className={band}>
            <div className="fade-item" style={d(0)}>
              <DemoBadge />
              <h2 id="example-title" className="mt-4 max-w-[24ch] type-section">
                {example.title}
              </h2>
              <p className="lede mt-4 max-w-[38rem] text-pretty">{example.body}</p>
            </div>
            <div className="fade-item mt-8 lg:mt-11" style={d(120)}>
              {example.visual}
            </div>
          </div>
        </section>

        {afterExample}

        <section
          id="how-we-work"
          aria-labelledby="steps-title"
          className="scroll-mt-20 border-t border-border bg-card"
        >
          <div className={band}>
            <h2 id="steps-title" className="type-section">
              {steps.title}
            </h2>
            <ol className="mt-8 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4">
              {steps.items.map(({ title: name, body }, index) => (
                <li key={name} className="border-t border-foreground pt-4">
                  <span aria-hidden="true" className="font-medium text-accent tabular-nums">
                    <StepNumber value={index + 1} />
                  </span>
                  <h3 className="mt-1.5 text-[1.1875rem] leading-snug font-medium tracking-[-0.012em]">
                    {name}
                  </h3>
                  <p className="mt-2 text-pretty text-muted-foreground">{body}</p>
                </li>
              ))}
            </ol>
            {steps.note && (
              <p className="mt-8 max-w-[44rem] text-pretty text-muted-foreground">{steps.note}</p>
            )}
          </div>
        </section>

        <ServiceSection id="limits" title={limits.title ?? "What isn't included?"}>
          <ul className="border-t border-border">
            {limits.items.map((item) => (
              <li key={item} className="flex gap-3 border-b border-border py-4">
                <Minus aria-hidden="true" className="mt-[0.35em] size-4 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
          {limits.note && <p>{limits.note}</p>}
        </ServiceSection>

        <section
          id="faq"
          aria-labelledby="faq-title"
          className="scroll-mt-20 border-t border-border"
        >
          <div
            className={`${band} grid gap-7 !pb-[calc(var(--section-space)*0.3)] lg:grid-cols-12 lg:gap-12`}
          >
            <h2 id="faq-title" className="max-w-[14ch] type-section lg:col-span-5">
              {faqTitle}
            </h2>
            <div className="lg:col-span-7">
              <FaqList faqs={faqs} />
            </div>
          </div>
        </section>

        <ClosingCta
          title={closing.title}
          body={closing.body}
          cta={cta}
          interest={interest}
          showDemo={false}
          location={`${location}_final`}
        />
      </main>
      <SiteFooter />
    </>
  );
}
