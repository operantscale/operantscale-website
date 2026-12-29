import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, PanelsTopLeft } from "lucide-react";
import type { CSSProperties } from "react";
import { DemoBadge } from "@/components/site/demos";
import { FaqList } from "@/components/site/faq-list";
import {
  ErrorSummary,
  Field,
  FormFailure,
  Honeypot,
  RequiredNote,
  SentCard,
  SubmitRow,
  cardClass,
  controlClass,
} from "@/components/site/form";
import {
  BookingPreview,
  CrmPreview,
  WebsitePreview,
} from "@/components/site/home/service-previews";
import { Breadcrumbs, ButtonLink, StepNumber, TextLink } from "@/components/site/primitives";
import { ServiceSection, serviceSchemas } from "@/components/site/service-page";
import { TrialExample, TrialHeroVisual } from "@/components/site/service-visuals";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { TRIAL_ICONS } from "@/components/site/trial";
import { TRIAL_CTA, TRIAL_DELIVERABLES, TRIAL_FAQS } from "@/lib/free-trial";
import { pageHead } from "@/lib/seo";
import { TRIAL_LIMITS, submitTrialApplication, trialSchema } from "@/lib/trial.functions";
import { useRevealState } from "@/lib/use-reveal-state";
import { useSiteForm } from "@/lib/use-site-form";
import { cn } from "@/lib/utils";

/*
 * The 7-day free trial and its application form. The offer is exactly three deliverables; its
 * scope, names and FAQ live in lib/free-trial.ts.
 */

const PATH = "/free-trial";
const DESCRIPTION =
  "Try a professional landing page, online booking system and basic CRM for your detailing business, free for 7 days. The trial starts when your setup is ready.";

export const Route = createFileRoute("/free-trial")({
  head: () => ({
    ...pageHead({
      title: "Free Website & Booking System Trial for Detailers | OperantScale",
      description: DESCRIPTION,
      path: PATH,
    }),
    scripts: serviceSchemas({
      path: PATH,
      name: "7-Day Free Trial for Auto Detailing Businesses",
      serviceType: "Landing page, online booking and basic CRM setup",
      description: DESCRIPTION,
      crumb: "7-Day Free Trial",
      faqs: TRIAL_FAQS,
    }),
  }),
  component: FreeTrialPage,
});

const rise = (ms: number) => ({ animationDelay: `${ms}ms` }) as CSSProperties;
const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;
const band = "page-container py-[calc(var(--section-space)*0.8)]";

/** What each deliverable covers, in the order of TRIAL_DELIVERABLES. */
const INCLUDED = [
  {
    Preview: WebsitePreview,
    points: [
      "Headline, services, about and benefits",
      "Gallery of your work, when you have photos",
      "Testimonials, only when you supply genuine ones",
      "FAQ, contact details and a booking button",
    ],
  },
  {
    Preview: BookingPreview,
    points: [
      "Customers explore and select a service",
      "Vehicle and customer details in one form",
      "Preferred date and time, based on your availability",
      "A clear confirmation that the request was received",
    ],
  },
  {
    Preview: () => <CrmPreview quotes={false} />,
    points: [
      "Customer records and contact details",
      "Bookings with service, date and time",
      "A status for every booking",
      "Simple enough to use from day one",
    ],
  },
] as const;

const STEPS = [
  {
    title: "Apply",
    body: "Tell us about your detailing business and share the information needed for your setup.",
  },
  {
    title: "We Build",
    body: "We create your landing page, configure the booking experience, and set up your basic CRM.",
  },
  {
    title: "Try It Free",
    body: "Once the setup is ready, explore your new system for seven days.",
  },
] as const;

const GOOD_FIT = [
  "Bookings come in through calls, texts and direct messages",
  "Customers often ask what you offer before they can book",
  "Customer and booking details sit in several different places",
] as const;

function FreeTrialPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="pt-[4.5rem]">
        <Hero />
        <Included />
        <HowItWorks />
        <Preview />
        <ServiceSection id="who-its-for" title="Built for auto detailing businesses.">
          <p>
            The trial is for any detailing business that wants customers to see its services clearly
            and request a booking online. You don't need an existing website to apply.
          </p>
          <p className="font-medium text-foreground">It's a good fit if:</p>
          <ul className="grid gap-3">
            {GOOD_FIT.map((point) => (
              <CheckItem key={point}>{point}</CheckItem>
            ))}
          </ul>
        </ServiceSection>
        <section
          id="faq"
          aria-labelledby="faq-title"
          className="scroll-mt-20 border-t border-border"
        >
          <div className={cn(band, "grid gap-7 lg:grid-cols-12 lg:gap-12")}>
            <h2 id="faq-title" className="max-w-[14ch] type-section lg:col-span-5">
              Questions about the free trial
            </h2>
            <div className="lg:col-span-7">
              <FaqList faqs={TRIAL_FAQS} />
            </div>
          </div>
        </section>
        <Apply />
      </main>
      <SiteFooter />
    </>
  );
}

function CheckItem({ children }: { children: string }) {
  return (
    <li className="flex gap-2.5">
      <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-accent" />
      <span>{children}</span>
    </li>
  );
}

function ApplyButton({ location }: { location: string }) {
  return (
    <ButtonLink
      to="/free-trial"
      hash="apply"
      arrow
      className="justify-between sm:justify-center"
      track={{ name: "free_trial", location }}
    >
      {TRIAL_CTA}
    </ButtonLink>
  );
}

function Hero() {
  return (
    <section
      aria-labelledby="page-title"
      className="page-container pt-8 pb-[calc(var(--section-space)*0.8)] sm:pt-12"
    >
      <Breadcrumbs current="7-Day Free Trial" />
      <div className="mt-7 grid gap-9 lg:mt-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-14">
        <div>
          <p className="hero-rise inline-flex min-h-9 items-center rounded-full bg-accent px-4 text-[0.9375rem] font-medium text-accent-foreground">
            7 Days Free
          </p>
          <h1
            id="page-title"
            className="hero-rise mt-5 text-[clamp(2.125rem,3.7vw,3.25rem)] leading-[1.08] font-semibold tracking-[-0.026em] text-balance"
            style={rise(60)}
          >
            Your Detailing Business, Online and Ready to Take Bookings.
          </h1>
          <p className="hero-rise lede mt-5 max-w-[34rem] text-pretty" style={rise(130)}>
            Get a professional multi-section landing page, online booking system, and basic CRM,
            built for your detailing business.
          </p>
          <div
            className="hero-rise mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap"
            style={rise(200)}
          >
            <ApplyButton location="trial_hero" />
            <ButtonLink
              to="/demo"
              variant="secondary"
              track={{ name: "start_demo", location: "trial_hero" }}
            >
              Explore the Demo
            </ButtonLink>
          </div>
          <p
            className="hero-rise mt-4 text-[0.875rem] text-pretty text-muted-foreground"
            style={rise(260)}
          >
            No payment details needed. The seven days start when your setup is ready.
          </p>
        </div>
        <div className="hero-rise min-w-0" style={rise(240)}>
          <TrialHeroVisual />
        </div>
      </div>
    </section>
  );
}

function Included() {
  const reveal = useRevealState<HTMLDivElement>(0.1);
  return (
    <section
      id="whats-included"
      aria-labelledby="included-title"
      className="scroll-mt-20 border-t border-border bg-card"
    >
      <div ref={reveal.ref} data-reveal={reveal.state} className={band}>
        <h2 id="included-title" className="fade-item type-section" style={d(0)}>
          What's included
        </h2>
        <p className="fade-item lede mt-3 max-w-[36rem]" style={d(60)}>
          Three things that work together, set up around your services.
        </p>
        <ul className="mt-8 grid gap-5 lg:mt-12 lg:grid-cols-3">
          {TRIAL_DELIVERABLES.map(({ name, summary }, index) => {
            const Icon = TRIAL_ICONS[index] ?? PanelsTopLeft;
            const { points, Preview: Screen } = INCLUDED[index] ?? INCLUDED[0];
            return (
              <li
                key={name}
                className="fade-item flex min-w-0 flex-col overflow-clip rounded-[1.25rem] border border-border bg-background px-5 pt-6 sm:px-7 sm:pt-7 lg:px-5 xl:px-7"
                style={d(100 + index * 80)}
              >
                <span
                  aria-hidden="true"
                  className="grid size-10 place-items-center rounded-xl bg-accent/10 text-accent"
                >
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-5 text-[1.25rem] leading-snug font-medium tracking-[-0.012em]">
                  {name}
                </h3>
                <p className="mt-2 text-pretty text-muted-foreground">{summary}</p>
                <ul className="mt-4 mb-7 grid gap-2 text-[0.9375rem]">
                  {points.map((point) => (
                    <CheckItem key={point}>{point}</CheckItem>
                  ))}
                </ul>
                <div className="mt-auto">
                  <Screen />
                </div>
              </li>
            );
          })}
        </ul>
        <p className="mt-6 max-w-[46rem] text-[0.9375rem] text-pretty text-muted-foreground">
          SEO, Google Business Profile work, advanced automation and marketing campaigns are
          separate services and aren't part of the trial.
        </p>
      </div>
    </section>
  );
}

function HowItWorks() {
  const reveal = useRevealState<HTMLDivElement>(0.15);
  return (
    <section
      id="how-it-works"
      aria-labelledby="steps-title"
      className="scroll-mt-20 border-t border-border"
    >
      <div ref={reveal.ref} data-reveal={reveal.state} className={band}>
        <h2 id="steps-title" className="fade-item type-section" style={d(0)}>
          How it works
        </h2>
        <ol className="mt-8 grid gap-y-8 lg:mt-12 lg:grid-cols-3 lg:gap-x-10">
          {STEPS.map(({ title, body }, index) => {
            const free = index === STEPS.length - 1;
            return (
              <li key={title} className="fade-item" style={d(80 + index * 90)}>
                {/* The rule turns blue where the seven days start. */}
                <span
                  aria-hidden="true"
                  className={cn("block h-1 rounded-full", free ? "bg-accent" : "bg-border")}
                />
                <p
                  className={cn(
                    "mt-3 text-[0.875rem]",
                    free ? "font-medium text-accent" : "text-muted-foreground",
                  )}
                >
                  {free ? "Your seven days start here" : "Before your seven days"}
                </p>
                <h3 className="mt-5 flex items-baseline gap-3 type-title">
                  <span aria-hidden="true" className="text-accent">
                    <StepNumber value={`0${index + 1}`} />
                  </span>
                  {title}
                </h3>
                <p className="mt-2 max-w-[26rem] text-pretty text-muted-foreground">{body}</p>
              </li>
            );
          })}
        </ol>
        <p className="mt-9 max-w-[46rem] text-pretty">
          The seven-day period begins when your setup is ready, not when you send your application.
        </p>
      </div>
    </section>
  );
}

function Preview() {
  const reveal = useRevealState<HTMLDivElement>(0.1);
  return (
    <section
      id="preview"
      aria-labelledby="preview-title"
      className="scroll-mt-20 border-t border-border bg-card"
    >
      <div ref={reveal.ref} data-reveal={reveal.state} className={band}>
        <div className="fade-item" style={d(0)}>
          <DemoBadge />
          <h2 id="preview-title" className="mt-4 max-w-[22ch] type-section">
            See how the parts work together.
          </h2>
          <p className="lede mt-4 max-w-[40rem] text-pretty">
            Example screens with sample data. In our interactive demo you can send a booking as a
            customer, then open the dashboard and find it there. No account needed.
          </p>
        </div>
        <div className="fade-item mt-8 lg:mt-11" style={d(120)}>
          <TrialExample />
        </div>
        <div className="mt-7 flex flex-col gap-x-7 gap-y-3 sm:flex-row sm:flex-wrap sm:items-center">
          <ButtonLink
            to="/demo"
            arrow
            className="justify-between sm:justify-center"
            track={{ name: "start_demo", location: "trial_preview" }}
          >
            Explore the Demo
          </ButtonLink>
          <TextLink to="/demo/booking" className="min-h-11 self-start sm:self-auto">
            Go straight to the booking form
          </TextLink>
        </div>
        <p className="mt-5 max-w-[46rem] text-[0.9375rem] text-pretty text-muted-foreground">
          The demo also shows quotes, reminders and reports. The trial CRM is simpler: customers,
          bookings and their status.
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Application                                                         */
/* ------------------------------------------------------------------ */

const FORM_NAME = "free_trial_application"; // Reported to GA4 with every form event.

const FIELD_LABELS = {
  fullName: "Full name",
  businessName: "Business name",
  workEmail: "Business email",
  phone: "Phone / WhatsApp",
  website: "Website (optional)",
  social: "Instagram or Facebook (optional)",
  services: "Services you offer",
  about: "About your business",
  requirements: "Anything else we should know? (optional)",
};

type Values = Record<keyof typeof FIELD_LABELS, string>;

const EMPTY: Values = {
  fullName: "",
  businessName: "",
  workEmail: "",
  phone: "",
  website: "",
  social: "",
  services: "",
  about: "",
  requirements: "",
};

function Apply() {
  return (
    <section id="apply" aria-labelledby="apply-title" className="scroll-mt-16 bg-frame">
      <div className="page-container grid gap-9 py-[var(--section-space)] lg:grid-cols-12 lg:gap-12">
        <div className="text-ink-foreground lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
          <h2 id="apply-title" className="max-w-[18ch] type-section">
            Ready to Give Your Detailing Business a Better Online Setup?
          </h2>
          <p className="mt-5 max-w-[28rem] leading-relaxed text-pretty text-ink-muted">
            Get your landing page, booking system, and basic CRM set up and experience it free for
            seven days.
          </p>
          <p className="mt-6 max-w-[28rem] border-t border-ink-border pt-6 text-[0.9375rem] leading-relaxed text-pretty text-ink-muted">
            After you apply, we review your details and reply by email about the next steps. You can
            send your logo and photos then.
          </p>
        </div>
        <div className="min-w-0 lg:col-span-7">
          <TrialForm />
        </div>
      </div>
    </section>
  );
}

function TrialForm() {
  const submit = useServerFn(submitTrialApplication);
  const form = useSiteForm<Values>({
    formName: FORM_NAME,
    initial: EMPTY,
    labels: FIELD_LABELS,
    schema: trialSchema,
    send: (values, spam) => submit({ data: { ...values, ...spam } }),
  });
  const { values, status } = form;

  if (status === "sent") {
    return (
      <SentCard title="Your application has been received.">
        Thank you. We'll review the details and reply to{" "}
        <span className="font-medium text-foreground">{values.workEmail.trim()}</span> about the
        next steps. Your seven days haven't started; they begin when your setup is ready.
        {form.confirmationSent && " A short confirmation is on its way to your inbox now."}
      </SentCard>
    );
  }

  const input = cn(controlClass, "h-12");
  const area = cn(controlClass, "min-h-28 resize-y py-3 leading-relaxed");
  const address = { autoCapitalize: "off", spellCheck: false } as const;

  return (
    <form {...form.formProps} aria-labelledby="trial-form-title" className={cardClass}>
      <h3
        id="trial-form-title"
        className="text-[1.5rem] leading-tight font-medium tracking-[-0.018em]"
      >
        Free trial application
      </h3>
      <RequiredNote />
      <ErrorSummary form={form} />

      <div className="mt-6 grid gap-x-4 gap-y-5 sm:grid-cols-2">
        <Field form={form} name="fullName" required>
          {(props) => (
            <input
              {...props}
              type="text"
              autoComplete="name"
              placeholder="Your full name"
              className={input}
            />
          )}
        </Field>
        <Field form={form} name="businessName" required>
          {(props) => (
            <input
              {...props}
              type="text"
              autoComplete="organization"
              placeholder="Your detailing business"
              className={input}
            />
          )}
        </Field>
        <Field form={form} name="workEmail" required>
          {(props) => (
            <input
              {...props}
              {...address}
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@yourbusiness.com"
              className={input}
            />
          )}
        </Field>
        <Field form={form} name="phone" required>
          {(props) => (
            <input
              {...props}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+1 555 000 0000"
              className={input}
            />
          )}
        </Field>
        <Field form={form} name="website">
          {(props) => (
            <input
              {...props}
              {...address}
              type="text"
              inputMode="url"
              autoComplete="url"
              placeholder="yourwebsite.com"
              className={input}
            />
          )}
        </Field>
        <Field form={form} name="social">
          {(props) => (
            <input
              {...props}
              {...address}
              type="text"
              autoComplete="off"
              placeholder="@yourbusiness or a link"
              className={input}
            />
          )}
        </Field>
      </div>

      <div className="mt-8 grid gap-y-6 border-t border-border/70 pt-8">
        <Field form={form} name="services" required max={TRIAL_LIMITS.services}>
          {(props) => (
            <textarea
              {...props}
              rows={3}
              placeholder="For example: full details, paint correction, ceramic coating"
              className={area}
            />
          )}
        </Field>
        <Field form={form} name="about" required max={TRIAL_LIMITS.about}>
          {(props) => (
            <textarea
              {...props}
              rows={3}
              placeholder="Where you work, who your customers are and how they book today"
              className={area}
            />
          )}
        </Field>
        <Field form={form} name="requirements" max={TRIAL_LIMITS.requirements}>
          {(props) => (
            <textarea
              {...props}
              rows={3}
              placeholder="Opening hours, tools you already use or anything specific you need"
              className={area}
            />
          )}
        </Field>
      </div>

      <Honeypot inputRef={form.honeypotRef} />
      {status === "failed" && <FormFailure message={form.failure} location="trial_form_error" />}
      <SubmitRow
        status={status}
        label={TRIAL_CTA}
        privacy="By applying, you agree that we may use these details to review your application, contact you about it and prepare your setup."
      />
    </form>
  );
}
