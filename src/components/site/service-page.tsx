import { Plus } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { Breadcrumbs } from "@/components/site/primitives";
import { useRevealState } from "@/lib/use-reveal-state";
import { ORGANIZATION_ID, getBreadcrumbSchema, getCanonicalUrl, jsonLd } from "@/lib/seo";

/*
 * Building blocks shared by the /services/* pages, so every service page has the same
 * structure, type scale and markup. All content renders in the server HTML; reveals only
 * apply when JS runs and motion is allowed (see useRevealState).
 */

export type Faq = { readonly question: string; readonly answer: string };
export type TitledText = { readonly title: string; readonly body: string };

const rise = (ms: number) => ({ animationDelay: `${ms}ms` }) as CSSProperties;
const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

const h2Class = "type-section";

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

/** Breadcrumb, eyebrow and H1 on the left; intro and actions on the right. */
export function ServiceHero({
  crumb,
  eyebrow,
  title,
  intro,
  actions,
}: {
  crumb: string;
  eyebrow: string;
  title: string;
  intro: ReactNode;
  actions: ReactNode;
}) {
  return (
    <section
      aria-labelledby="page-title"
      className="page-container pt-10 pb-[var(--section-space)] sm:pt-14 lg:pt-20"
    >
      <div className="hero-rise">
        <Breadcrumbs current={crumb} />
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
        <div className="lg:col-span-7">
          <p className="hero-rise eyebrow" style={rise(40)}>
            {eyebrow}
          </p>
          <h1 id="page-title" className="hero-rise mt-5 max-w-[18ch] type-page" style={rise(80)}>
            {title}
          </h1>
        </div>
        <div className="lg:col-span-5">
          <p className="hero-rise lede" style={rise(160)}>
            {intro}
          </p>
          <div className="hero-rise mt-8 flex flex-wrap gap-3" style={rise(240)}>
            {actions}
          </div>
        </div>
      </div>
    </section>
  );
}

/** A full-width band with a top rule. */
export function Section({
  labelledBy,
  id,
  children,
}: {
  labelledBy: string;
  id?: string;
  children: ReactNode;
}) {
  return (
    <section
      {...(id ? { id } : {})}
      aria-labelledby={labelledBy}
      className="scroll-mt-20 border-t border-border"
    >
      <div className="page-container py-[var(--section-space)]">{children}</div>
    </section>
  );
}

/** Eyebrow, H2 and optional intro, revealed together. */
export function SectionHeader({
  id,
  eyebrow,
  title,
  intro,
}: {
  id: string;
  eyebrow: string;
  title: string;
  intro?: ReactNode;
}) {
  const reveal = useRevealState<HTMLDivElement>();
  return (
    <div
      ref={reveal.ref}
      data-reveal={reveal.state}
      className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12"
    >
      <div className="lg:col-span-7">
        <p className="fade-item eyebrow" style={d(0)}>
          {eyebrow}
        </p>
        <h2 id={id} className={`fade-item mt-5 max-w-[22ch] ${h2Class}`} style={d(100)}>
          {title}
        </h2>
      </div>
      {intro && (
        <p className="fade-item lede lg:col-span-5" style={d(200)}>
          {intro}
        </p>
      )}
    </div>
  );
}

/** Bordered cards in one row on desktop (problems, reasons). */
export function CardGrid({ items }: { items: readonly TitledText[] }) {
  return (
    <ul className="mt-12 grid gap-px overflow-hidden rounded-[1rem] border border-border bg-border md:mt-16 md:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <li key={item.title} className="bg-background p-6 sm:p-8">
          <h3 className="text-[1.125rem] font-medium tracking-[-0.01em]">{item.title}</h3>
          <p className="mt-3 leading-relaxed text-muted-foreground">{item.body}</p>
        </li>
      ))}
    </ul>
  );
}

/** Numbered steps in a grid. `label` "Step" shows "Step 01"; without it, just "01" in blue. */
export function StepGrid({
  steps,
  label,
  columns = 4,
}: {
  steps: readonly TitledText[];
  label?: string;
  columns?: 3 | 4;
}) {
  return (
    <ol
      className={`mt-12 grid gap-x-8 md:mt-16 md:grid-cols-2 ${columns === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}
    >
      {steps.map((step, index) => {
        const number = String(index + 1).padStart(2, "0");
        return (
          <li key={step.title} className="border-t border-border py-6 lg:py-8">
            <p className={label ? "tech-label" : "tech-label text-accent"}>
              {label ? `${label} ${number}` : number}
            </p>
            <h3 className="mt-3 text-[1.125rem] font-medium tracking-[-0.01em]">{step.title}</h3>
            <p className="mt-2 leading-relaxed text-muted-foreground">{step.body}</p>
          </li>
        );
      })}
    </ol>
  );
}

/** Term and description pairs in two columns (what we set up, what a site needs). */
export function DefinitionGrid({ items }: { items: readonly TitledText[] }) {
  return (
    <dl className="mt-12 grid gap-x-12 md:mt-16 md:grid-cols-2">
      {items.map((item) => (
        <div
          key={item.title}
          className="grid gap-2 border-t border-border py-6 sm:grid-cols-[12rem_1fr] sm:gap-6"
        >
          <dt className="font-medium">{item.title}</dt>
          <dd className="leading-relaxed text-muted-foreground">{item.body}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Full-width rows: who the page is for and where they usually start. */
export function AudienceRows({ items }: { items: readonly TitledText[] }) {
  return (
    <dl className="mt-12 md:mt-16">
      {items.map((row) => (
        <div
          key={row.title}
          className="grid gap-2 border-t border-border py-6 last:border-b md:grid-cols-12 md:gap-12"
        >
          <dt className="text-[1.125rem] font-medium tracking-[-0.01em] md:col-span-5">
            {row.title}
          </dt>
          <dd className="leading-relaxed text-muted-foreground md:col-span-7">{row.body}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Illustrative scenarios. The caller's section header must say they are examples. */
export function ExampleCards({ items }: { items: readonly TitledText[] }) {
  return (
    <div className="mt-12 grid gap-6 md:mt-16 md:grid-cols-2">
      {items.map((example) => (
        <figure key={example.title} className="rounded-[1rem] border border-border p-6 sm:p-8">
          <figcaption className="tech-label">{example.title}</figcaption>
          <p className="mt-4 text-[1.0625rem] leading-relaxed">{example.body}</p>
        </figure>
      ))}
    </div>
  );
}

/** Two-column text block: heading left, paragraphs right. */
export function SplitText({
  id,
  eyebrow,
  title,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-5">
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={id} className={`mt-5 max-w-[16ch] ${h2Class}`}>
          {title}
        </h2>
      </div>
      <div className="space-y-5 text-[1.0625rem] leading-relaxed text-muted-foreground lg:col-span-7 lg:pt-12">
        {children}
      </div>
    </div>
  );
}

/** FAQ with native details/summary: answers are in the server HTML and keyboard accessible. */
export function FaqSection({ title, faqs }: { title: string; faqs: readonly Faq[] }) {
  return (
    <Section labelledBy="faq-title" id="faq">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <p className="eyebrow">FAQ</p>
          <h2 id="faq-title" className={`mt-5 max-w-[16ch] ${h2Class}`}>
            {title}
          </h2>
        </div>
        <div className="border-t border-border lg:col-span-8">
          {faqs.map((faq) => (
            <details key={faq.question} className="group/faq border-b border-border">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-6 text-[1.0625rem] leading-snug font-medium tracking-[-0.01em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring md:text-[1.1875rem] [&::-webkit-details-marker]:hidden">
                <h3>{faq.question}</h3>
                <Plus
                  aria-hidden="true"
                  className="mt-0.5 size-5 shrink-0 text-accent transition-transform duration-[var(--dur-base)] ease-[var(--ease-out)] group-open/faq:rotate-45"
                />
              </summary>
              <p className="max-w-[42rem] pb-7 leading-relaxed text-muted-foreground">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}
