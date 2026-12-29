import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import type { CSSProperties } from "react";
import { FaqList } from "@/components/site/faq-list";
import {
  ChipGroup,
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
import { Breadcrumbs, ButtonLink, StepNumber } from "@/components/site/primitives";
import { serviceSchemas } from "@/components/site/service-page";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import {
  BookingShot,
  CrmShot,
  TrialHeroVisual,
  TrialShowcase,
  WebsiteShot,
} from "@/components/site/trial-visuals";
import { TRIAL_CTA, TRIAL_FAQS, TRIAL_SERVICES } from "@/lib/free-trial";
import { pageHead } from "@/lib/seo";
import { TRIAL_LIMITS, submitTrialApplication, trialSchema } from "@/lib/trial.functions";
import { useRevealState } from "@/lib/use-reveal-state";
import { useSiteForm } from "@/lib/use-site-form";
import { cn } from "@/lib/utils";

/*
 * The 7-day free trial and its application form: six sections, from the offer to its
 * questions. The offer is exactly three deliverables; see lib/free-trial.ts.
 */

const PATH = "/free-trial";
const DESCRIPTION =
  "Get a professional detailing business landing page, online booking system and basic CRM. Apply for the OperantScale 7-day free trial.";

export const Route = createFileRoute("/free-trial")({
  head: () => ({
    ...pageHead({
      title: "7-Day Free Trial for Detailers | OperantScale",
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

const TERMS = [
  "No payment during the trial",
  "No credit card required",
  "Your seven days begin once your setup is ready",
] as const;

const DELIVERABLES = [
  {
    name: "Your Business Website",
    title: "A Website That Represents Your Business.",
    body: "A professional multi-section landing page showcasing your services, business information, work and contact details.",
    points: [
      "Sections tailored to your business",
      "Service information",
      "Your branding throughout",
      "Booking and contact buttons",
    ],
  },
  {
    name: "Online Booking",
    title: "Let Customers Request Appointments Online.",
    body: "A straightforward way to explore your services, provide vehicle details and ask for an appointment.",
    points: [
      "Service selection",
      "Vehicle information",
      "Customer information",
      "Preferred date and time",
      "Booking request submission",
    ],
  },
  {
    name: "Basic CRM",
    title: "Keep Your Customers and Bookings Organized.",
    body: "Manage customer information, appointment requests and booking statuses from one simple dashboard.",
    points: [
      "Customer records",
      "Booking management",
      "Appointment information",
      "Booking statuses",
    ],
  },
] as const;

const STEPS = [
  {
    title: "Apply",
    body: "Share your name, business details and the best way to contact you.",
  },
  {
    title: "We Build",
    body: "We prepare your landing page, online booking system and basic CRM around your business.",
  },
  {
    title: "Try It Free",
    body: "Once everything is ready, explore and use your new setup for seven days.",
  },
] as const;

function FreeTrialPage() {
  return (
    <>
      <SiteHeader />
      {/* This page sets its text and buttons in the deepest brand navy. */}
      <main id="main" className="pt-[4.5rem] text-foreground [--foreground:var(--frame)]">
        <Hero />
        <Included />
        <Showcase />
        <Steps />
        <Apply />
        <section id="faq" aria-labelledby="faq-title" className="scroll-mt-20">
          <div className={cn(band, "grid gap-7 lg:grid-cols-12 lg:gap-12")}>
            <h2 id="faq-title" className="max-w-[16ch] type-section lg:col-span-4">
              Questions About the Free Trial?
            </h2>
            <div className="lg:col-span-8">
              <FaqList faqs={TRIAL_FAQS} />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

function Hero() {
  return (
    <section
      aria-labelledby="page-title"
      className="page-container pt-6 pb-[calc(var(--section-space)*0.8)] sm:pt-8"
    >
      <Breadcrumbs current="7-Day Free Trial" />
      <div className="mt-6 grid gap-x-12 gap-y-9 lg:mt-8 lg:grid-cols-12 lg:items-center xl:gap-x-16">
        <div className="lg:col-span-5">
          <p className="hero-rise inline-flex min-h-8 items-center rounded-full bg-accent px-3.5 text-[0.875rem] font-medium text-accent-foreground">
            7-Day Free Trial
          </p>
          <h1
            id="page-title"
            className="hero-rise mt-4 max-w-[17ch] text-[clamp(2.125rem,3.7vw,3.25rem)] leading-[1.06] font-semibold tracking-[-0.028em] text-balance lg:mt-5"
            style={rise(60)}
          >
            A Better Online Setup for Your Detailing Business.
          </h1>
          <p className="hero-rise lede mt-4 max-w-[32rem] text-pretty lg:mt-5" style={rise(130)}>
            Get a professional landing page, online booking system, and basic CRM, built around your
            detailing business.
          </p>
          <div
            className="hero-rise mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:mt-7"
            style={rise(200)}
          >
            <ButtonLink
              to={PATH}
              hash="apply"
              arrow
              className="justify-between sm:justify-center"
              track={{ name: "free_trial", location: "trial_hero" }}
            >
              {TRIAL_CTA}
            </ButtonLink>
            <ButtonLink
              to="/demo"
              variant="secondary"
              track={{ name: "start_demo", location: "trial_hero" }}
            >
              Explore the Demo
            </ButtonLink>
          </div>
          <ul
            className="hero-rise mt-6 space-y-1.5 text-[0.9375rem] text-muted-foreground lg:mt-7"
            style={rise(260)}
          >
            {TERMS.map((term) => (
              <li key={term}>{term}</li>
            ))}
          </ul>
        </div>
        <div className="hero-rise min-w-0 lg:col-span-7" style={rise(300)}>
          <TrialHeroVisual />
        </div>
      </div>
    </section>
  );
}

function DeliverableText({ index }: { index: 0 | 1 | 2 }) {
  const { name, title, body, points } = DELIVERABLES[index];
  return (
    <>
      <p className="flex gap-2.5 text-[0.9375rem] font-medium text-accent">
        <span aria-hidden="true" className="tabular-nums">
          <StepNumber value={`0${index + 1}`} />
        </span>
        {name}
      </p>
      <h3 className="mt-2.5 text-[1.375rem] leading-[1.2] font-medium tracking-[-0.018em] text-balance sm:text-[1.5rem]">
        {title}
      </h3>
      <p className="mt-2.5 max-w-[34rem] text-pretty text-muted-foreground">{body}</p>
      <ul className="mt-4 space-y-1.5 text-[0.9375rem]">
        {points.map((point) => (
          <li key={point} className="flex gap-3">
            <span aria-hidden="true" className="mt-[0.7em] h-px w-3 shrink-0 bg-accent" />
            {point}
          </li>
        ))}
      </ul>
    </>
  );
}

const panel = "fade-item overflow-clip rounded-2xl border border-border bg-background";

/**
 * The website is the large panel. The other two sit beside it on wide screens and under it on
 * tablets, with their screens running off the edge.
 */
function Included() {
  const reveal = useRevealState<HTMLDivElement>(0.05);
  return (
    <section
      id="whats-included"
      aria-labelledby="included-title"
      className="scroll-mt-16 border-t border-border bg-card"
    >
      <div ref={reveal.ref} data-reveal={reveal.state} className={band}>
        <div className="fade-item" style={d(0)}>
          <h2 id="included-title" className="type-section">
            {/* Breaks between the two sentences when it needs two lines. */}
            <span className="inline-block">Three Things.</span>{" "}
            <span className="inline-block">One Complete Setup.</span>
          </h2>
          <p className="lede mt-4 max-w-[42rem] text-pretty">
            Everything needed to give your detailing business a professional online presence and a
            simpler way to manage appointment requests.
          </p>
        </div>
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:mt-11 lg:gap-5 xl:grid-rows-2">
          <article
            className={cn(
              panel,
              "md:max-xl:col-span-2 md:max-xl:grid md:max-xl:grid-cols-2 xl:row-span-2 xl:flex xl:flex-col",
            )}
            style={d(80)}
          >
            <div className="p-6 sm:p-8">
              <DeliverableText index={0} />
            </div>
            <div className="relative grow bg-frame md:min-h-64">
              <WebsiteShot />
            </div>
          </article>
          {([1, 2] as const).map((index) => (
            <article
              key={index}
              className={cn(panel, "flex flex-col xl:grid xl:grid-cols-[minmax(0,1fr)_17rem]")}
              style={d(80 + index * 60)}
            >
              <div className="p-6 sm:p-8 xl:pr-4">
                <DeliverableText index={index} />
              </div>
              {/* Takes no height of its own, so the screen is cut at the panel's edge. */}
              <div className="mt-auto h-56 overflow-clip md:h-64 px-6 pt-1 xl:mt-0 xl:h-auto xl:pt-8 xl:pr-8 xl:pl-0 xl:[contain:size]">
                {index === 1 ? <BookingShot /> : <CrmShot />}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Showcase() {
  const reveal = useRevealState<HTMLDivElement>(0.05);
  return (
    <section
      id="demo"
      aria-labelledby="demo-title"
      className="scroll-mt-16 overflow-x-clip bg-frame text-ink-foreground"
    >
      <div ref={reveal.ref} data-reveal={reveal.state} className={band}>
        <h2 id="demo-title" className="fade-item type-section" style={d(0)}>
          See How Your New Setup Works.
        </h2>
        <div className="fade-item mt-6 lg:mt-8" style={d(100)}>
          <TrialShowcase />
        </div>
        <div className="mt-9 flex flex-col gap-5 lg:mt-12 lg:flex-row lg:items-center lg:gap-10">
          <ButtonLink
            to="/demo"
            variant="accent"
            arrow
            className="shrink-0 justify-between sm:self-start lg:self-auto"
            track={{ name: "start_demo", location: "trial_demo" }}
          >
            Explore Interactive Demo
          </ButtonLink>
          <p className="max-w-[46rem] text-[0.9375rem] text-pretty text-ink-muted">
            The interactive demo showcases a broader reference build. Your seven-day free trial
            includes the landing page, online booking system and basic CRM described on this page.
          </p>
        </div>
      </div>
    </section>
  );
}

function Steps() {
  const reveal = useRevealState<HTMLDivElement>(0.15);
  return (
    <section id="how-it-works" aria-labelledby="steps-title" className="scroll-mt-20">
      <div ref={reveal.ref} data-reveal={reveal.state} className={band}>
        <h2 id="steps-title" className="fade-item type-section" style={d(0)}>
          From Application to Your Own Setup.
        </h2>
        <ol className="mt-8 grid gap-y-7 md:grid-cols-3 md:gap-x-6 lg:mt-11 lg:gap-x-10">
          {STEPS.map(({ title, body }, index) => (
            <li key={title} className="fade-item" style={d(80 + index * 90)}>
              {/* The rule turns blue where the seven days start. */}
              <span
                aria-hidden="true"
                className={cn(
                  "block h-1 rounded-full",
                  index === STEPS.length - 1 ? "bg-accent" : "bg-border",
                )}
              />
              <h3 className="mt-5 flex items-baseline gap-3 type-title">
                <span aria-hidden="true" className="text-accent tabular-nums">
                  <StepNumber value={`0${index + 1}`} />
                </span>
                {title}
              </h3>
              <p className="mt-2 max-w-[26rem] text-pretty text-muted-foreground">{body}</p>
            </li>
          ))}
        </ol>
        <p
          className="fade-item mt-8 max-w-[46rem] text-[0.9375rem] text-pretty text-muted-foreground lg:mt-10"
          style={d(380)}
        >
          Before we build, we'll ask for your business information, service details and branding,
          such as your logo and photos of your work. That time doesn't count towards your seven
          days.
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
  workEmail: "Best email address",
  website: "Website or social profile",
  phone: "Phone or WhatsApp",
  services: "Services you offer",
  message: "Anything else we should know?",
};

type Service = (typeof TRIAL_SERVICES)[number];
type Values = Record<Exclude<keyof typeof FIELD_LABELS, "services">, string> & {
  services: Service[];
};

const EMPTY: Values = {
  fullName: "",
  businessName: "",
  workEmail: "",
  website: "",
  phone: "",
  services: [],
  message: "",
};

const NEXT = [
  "We review your application.",
  "We contact you about the next steps.",
  "If we go ahead, we collect your business details and start building.",
] as const;

function Apply() {
  return (
    <section
      id="apply"
      aria-labelledby="apply-title"
      className="scroll-mt-16 border-y border-border bg-surface"
    >
      {/* On phones the form comes straight after the introduction, before what happens next. */}
      <div
        className={cn(
          band,
          "grid gap-x-12 gap-y-7 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-y-9",
        )}
      >
        <div className="lg:col-span-5">
          <h2 id="apply-title" className="max-w-[14ch] type-section">
            Let's Get Your Business Set Up.
          </h2>
          <p className="lede mt-4 max-w-[30rem] text-pretty">
            Tell us a little about your detailing business. We'll review your application and
            contact you about the next steps.
          </p>
        </div>
        <div className="min-w-0 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
          <TrialForm />
        </div>
        <div className="max-w-[30rem] lg:col-span-5">
          <h3 className="text-[1.125rem] font-medium">What happens next</h3>
          <ol className="mt-3 border-t border-border">
            {NEXT.map((step, index) => (
              <li key={step} className="flex gap-4 border-b border-border py-3.5 text-pretty">
                <span aria-hidden="true" className="w-2.5 shrink-0 font-medium text-accent">
                  <StepNumber value={index + 1} />
                </span>
                {step}
              </li>
            ))}
          </ol>
          <p className="mt-5 text-pretty text-muted-foreground">
            The trial is free for seven days, with no payment or credit card. You can send your logo
            and photos later.
          </p>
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
      <SentCard title="Your Application Has Been Received.">
        <p>Thanks for your interest in the OperantScale 7-day free trial.</p>
        <p>
          We'll review your business details and contact you about the next steps.{" "}
          {form.confirmationSent ? "A short confirmation is on its way to " : "We'll write to "}
          <span className="font-medium break-words text-foreground">{values.workEmail.trim()}</span>
          .
        </p>
        <p className="border-l-2 border-accent pl-4 text-foreground">
          Your seven-day trial hasn't started yet. It begins once your setup is ready.
        </p>
      </SentCard>
    );
  }

  const input = cn(controlClass, "h-12");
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
          {(props) => <input {...props} type="text" autoComplete="name" className={input} />}
        </Field>
        <Field form={form} name="businessName" required>
          {(props) => (
            <input {...props} type="text" autoComplete="organization" className={input} />
          )}
        </Field>
        <Field
          form={form}
          name="workEmail"
          required
          hint="A personal address is fine."
          className="sm:col-span-2"
        >
          {(props) => (
            <input
              {...props}
              {...address}
              type="email"
              inputMode="email"
              autoComplete="email"
              className={input}
            />
          )}
        </Field>
      </div>

      <div className="mt-8 grid gap-y-6 border-t border-border/70 pt-8">
        <Field
          form={form}
          name="website"
          optional
          hint="A link to your website, Instagram or Facebook page."
        >
          {(props) => (
            <input
              {...props}
              {...address}
              type="text"
              inputMode="url"
              autoComplete="url"
              className={input}
            />
          )}
        </Field>
        <Field
          form={form}
          name="phone"
          optional
          hint="Include your country code, such as +1 or +44."
        >
          {(props) => (
            <input {...props} type="tel" inputMode="tel" autoComplete="tel" className={input} />
          )}
        </Field>
        <ChipGroup
          name="services"
          optional
          label={FIELD_LABELS.services}
          options={TRIAL_SERVICES}
          value={values.services}
          error={form.errors.services}
          onChange={(services) => form.update("services", services)}
        />
        <Field form={form} name="message" optional max={TRIAL_LIMITS.message}>
          {(props) => (
            <textarea
              {...props}
              rows={3}
              className={cn(controlClass, "min-h-28 resize-y py-3 leading-relaxed")}
            />
          )}
        </Field>
      </div>

      <Honeypot inputRef={form.honeypotRef} />
      {status === "failed" && <FormFailure message={form.failure} location="trial_form_error" />}
      <SubmitRow
        status={status}
        label={TRIAL_CTA}
        privacy="By applying, you agree that we may use these details to review your application, contact you about it and prepare your setup. Applying doesn't start your seven days."
      />
    </form>
  );
}
