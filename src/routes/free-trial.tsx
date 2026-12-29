import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import type { CSSProperties, ReactNode } from "react";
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
import { Breadcrumbs, ButtonLink, ClosingCta, StepNumber } from "@/components/site/primitives";
import { serviceSchemas } from "@/components/site/service-page";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import {
  BookingShot,
  CrmShot,
  LandingPageShot,
  TrialDemo,
  TrialHeroVisual,
} from "@/components/site/trial-visuals";
import { TRIAL_CTA, TRIAL_FAQS, TRIAL_SERVICES } from "@/lib/free-trial";
import { pageHead } from "@/lib/seo";
import { TRIAL_LIMITS, submitTrialApplication, trialSchema } from "@/lib/trial.functions";
import { useRevealState } from "@/lib/use-reveal-state";
import { useSiteForm } from "@/lib/use-site-form";
import { cn } from "@/lib/utils";

/*
 * The 7-day free trial and its application form: the offer, the three parts, the demo, the steps,
 * who it suits, the form, questions. The offer is exactly three deliverables; see lib/free-trial.ts.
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
  "Trial begins when your setup is ready",
] as const;

const STEPS = [
  {
    title: "Apply",
    body: "Share your business details so we can understand your brand, services and requirements.",
  },
  {
    title: "We Build",
    body: "We prepare your landing page, booking system and basic CRM around your business.",
  },
  {
    title: "Try It Free",
    body: "Once the setup is ready, explore your system for seven days.",
  },
] as const;

const SITUATIONS = [
  "Most of your enquiries arrive through social media.",
  "Customers have to message you to ask about services or appointments.",
  "You want a professional website for your business.",
  "Bookings and customer details are hard to keep track of.",
  "You want a simpler way to manage appointment requests.",
] as const;

function FreeTrialPage() {
  return (
    <>
      <SiteHeader />
      {/* This page sets its text and buttons in the deepest brand navy. */}
      <main id="main" className="pt-[4.5rem] text-foreground [--foreground:var(--frame)]">
        <Hero />
        <Included />
        <Demo />
        <Steps />
        <Situations />
        <Apply />
        <section id="faq" aria-labelledby="faq-title" className="scroll-mt-20">
          <div className={cn(band, "grid gap-7 lg:grid-cols-12 lg:gap-12")}>
            <h2 id="faq-title" className="max-w-[14ch] type-section lg:col-span-4">
              Questions about the free trial
            </h2>
            <div className="lg:col-span-8">
              <FaqList faqs={TRIAL_FAQS} />
            </div>
          </div>
        </section>
        <div className="border-t border-border">
          <ClosingCta
            trial
            hash="apply"
            location="trial_closing"
            title="Give Your Detailing Business a Better Online Setup."
            body="Your landing page, booking system and basic CRM, built for your business and available to try free for seven days."
          />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

function Hero() {
  return (
    <section
      aria-labelledby="page-title"
      className="page-container pt-8 pb-[calc(var(--section-space)*0.8)] sm:pt-10"
    >
      <Breadcrumbs current="7-Day Free Trial" />
      <div className="mt-6 grid gap-x-12 lg:mt-9 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="hero-rise inline-flex min-h-8 items-center rounded-full bg-accent px-3.5 text-[0.875rem] font-medium text-accent-foreground">
            7 Days Free
          </p>
          <h1
            id="page-title"
            className="hero-rise mt-4 max-w-[17ch] text-[clamp(2.125rem,4.3vw,3.625rem)] leading-[1.06] font-semibold tracking-[-0.028em] text-balance lg:mt-5"
            style={rise(60)}
          >
            A Better Online Setup for Your Detailing Business.
          </h1>
        </div>
        <div className="lg:col-span-5">
          <p className="hero-rise lede mt-4 max-w-[34rem] text-pretty lg:mt-0" style={rise(130)}>
            Get a professional landing page, online booking system, and basic CRM, built around your
            detailing business.
          </p>
          <div
            className="hero-rise mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap"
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
        </div>
      </div>
      <ul
        className="hero-rise mt-7 flex flex-col gap-y-1.5 text-[0.9375rem] text-muted-foreground sm:flex-row sm:flex-wrap sm:gap-x-4 lg:mt-10"
        style={rise(260)}
      >
        {TERMS.map((term) => (
          <li
            key={term}
            className="sm:not-first:border-l sm:not-first:border-border sm:not-first:pl-4"
          >
            {term}
          </li>
        ))}
      </ul>
      <div className="hero-rise mt-7 lg:mt-6" style={rise(300)}>
        <TrialHeroVisual />
      </div>
    </section>
  );
}

function Part({
  number,
  name,
  title,
  children,
}: {
  number: number;
  name: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <>
      <p className="flex gap-2.5 text-[0.9375rem] font-medium text-accent">
        <span aria-hidden="true" className="tabular-nums">
          <StepNumber value={`0${number}`} />
        </span>
        {name}
      </p>
      <h3 className="mt-3 type-title text-balance">{title}</h3>
      <p className="mt-3 max-w-[34rem] text-pretty text-muted-foreground">{children}</p>
    </>
  );
}

function Included() {
  const reveal = useRevealState<HTMLDivElement>(0.05);
  return (
    <section
      id="whats-included"
      aria-labelledby="included-title"
      className="scroll-mt-20 border-t border-border bg-card"
    >
      <div ref={reveal.ref} data-reveal={reveal.state} className={band}>
        <div className="fade-item grid gap-x-12 gap-y-4 lg:grid-cols-12 lg:items-end" style={d(0)}>
          <h2 id="included-title" className="max-w-[20ch] type-section lg:col-span-7">
            Everything You Need to Get Your Business Online.
          </h2>
          <p className="lede text-pretty max-lg:max-w-[38rem] lg:col-span-5">
            A professional online presence, an easier way for customers to request appointments, and
            one simple place to manage your bookings.
          </p>
        </div>

        <div className="mt-9 border-t border-border lg:mt-14">
          <div
            className="fade-item grid gap-x-12 gap-y-7 py-9 lg:grid-cols-12 lg:items-center lg:py-14"
            style={d(80)}
          >
            <div className="lg:col-span-4">
              <Part
                number={1}
                name="Professional Landing Page"
                title="A Website That Represents Your Business."
              >
                One complete page with the sections your business needs: your services, your work,
                about you, common questions, contact details and a clear way to book.
              </Part>
            </div>
            <div className="min-w-0 lg:col-span-8">
              <LandingPageShot />
            </div>
          </div>
          <div className="grid border-t border-border md:grid-cols-2">
            <div className="fade-item min-w-0 py-9 md:pr-6 lg:py-14 lg:pr-10" style={d(120)}>
              <BookingShot />
              <div className="mt-6">
                <Part
                  number={2}
                  name="Online Booking System"
                  title="Let Customers Request Appointments Online."
                >
                  Customers choose a service, add their vehicle and contact details, and ask for a
                  date and time. They see straight away that you've received it.
                </Part>
              </div>
            </div>
            <div
              className="fade-item min-w-0 border-border py-9 max-md:border-t md:border-l md:pl-6 lg:py-14 lg:pl-10"
              style={d(160)}
            >
              <CrmShot />
              <div className="mt-6">
                <Part
                  number={3}
                  name="Basic CRM"
                  title="Keep Your Customers and Bookings Organized."
                >
                  Manage customer details, booking requests and appointment dates in one place, with
                  a clear status on every booking.
                </Part>
              </div>
            </div>
          </div>
        </div>
        <p className="border-t border-border pt-6 text-[0.9375rem] text-pretty text-muted-foreground">
          The trial is these three things. SEO, Google Business Profile work, marketing and advanced
          automation are separate services.
        </p>
      </div>
    </section>
  );
}

function Demo() {
  const reveal = useRevealState<HTMLDivElement>(0.05);
  return (
    <section
      id="demo"
      aria-labelledby="demo-title"
      className="scroll-mt-16 overflow-x-clip bg-frame text-ink-foreground"
    >
      <div ref={reveal.ref} data-reveal={reveal.state} className={band}>
        <div className="fade-item" style={d(0)}>
          <h2 id="demo-title" className="max-w-[20ch] type-section">
            See What Your New Setup Looks Like.
          </h2>
          <p className="mt-4 max-w-[38rem] text-[1.0625rem] leading-relaxed text-pretty text-ink-muted">
            Follow a booking from both sides: first as your customer, then as you.
          </p>
        </div>
        <div className="fade-item mt-7 lg:mt-10" style={d(100)}>
          <TrialDemo />
        </div>
        <div className="mt-9 flex flex-col gap-5 border-t border-ink-border pt-8 lg:flex-row lg:items-center lg:gap-10">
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
            The interactive demo showcases a broader reference build. Your free trial includes the
            professional landing page, online booking system and basic CRM described above.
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
        <h2 id="steps-title" className="fade-item max-w-[20ch] type-section" style={d(0)}>
          From Application to Your Own Business Setup.
        </h2>
        <ol className="mt-8 grid gap-y-8 md:grid-cols-3 md:gap-x-6 lg:mt-12 lg:gap-x-10">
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
                <h3 className="mt-4 flex items-baseline gap-3 type-title lg:mt-6">
                  <span aria-hidden="true" className="text-accent tabular-nums">
                    <StepNumber value={`0${index + 1}`} />
                  </span>
                  {title}
                </h3>
                <p className="mt-2 max-w-[26rem] text-pretty text-muted-foreground">{body}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/** The heading takes the first of six equal cells, the situations the other five. */
function Situations() {
  const reveal = useRevealState<HTMLDivElement>(0.1);
  return (
    <section
      id="who-its-for"
      aria-labelledby="who-title"
      className="scroll-mt-20 border-t border-border"
    >
      <div ref={reveal.ref} data-reveal={reveal.state} className={band}>
        <div className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-12">
          <div className="fade-item pb-7 sm:pb-9" style={d(0)}>
            <h2 id="who-title" className="type-title">
              Built Around the Way Detailing Businesses Work.
            </h2>
            <p className="mt-3 text-muted-foreground">
              The trial is a good fit if this sounds familiar.
            </p>
          </div>
          <ul className="contents">
            {SITUATIONS.map((situation, index) => (
              <li
                key={situation}
                className="fade-item border-t border-border py-5 text-[1.125rem] leading-snug text-pretty sm:pt-6 sm:pb-9 sm:text-[1.1875rem]"
                style={d(60 + index * 60)}
              >
                {situation}
              </li>
            ))}
          </ul>
        </div>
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
  website: "Website or Instagram/Facebook profile (optional)",
  phone: "Phone or WhatsApp number (optional)",
  services: "Services you offer (optional)",
  message: "Anything you'd like us to know? (optional)",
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

function Apply() {
  return (
    <section
      id="apply"
      aria-labelledby="apply-title"
      className="scroll-mt-16 border-y border-border bg-surface"
    >
      <div className={cn(band, "grid gap-7 lg:grid-cols-12 lg:gap-12")}>
        <div className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
          <h2 id="apply-title" className="max-w-[14ch] type-section">
            Let's Get Your Business Set Up.
          </h2>
          <p className="lede mt-4 max-w-[30rem] text-pretty">
            Tell us a little about your detailing business. We'll review your application and
            contact you about the next steps.
          </p>
          <p className="mt-5 max-w-[30rem] text-pretty text-muted-foreground max-lg:hidden">
            It takes a name, a business name and an email address. Your logo and photos can come
            later.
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
      <SentCard title="Your Application Has Been Received.">
        <p>Thanks for your interest in the OperantScale 7-day free trial.</p>
        <p>
          We'll review your business details and contact you with the next steps
          {form.confirmationSent ? ". A short confirmation is on its way to " : " at "}
          <span className="font-medium break-words text-foreground">{values.workEmail.trim()}</span>
          .
        </p>
        <p className="border-l-2 border-accent pl-4 text-foreground">
          Your seven-day trial has not started yet. It begins once your setup is ready.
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
              placeholder="you@example.com"
              className={input}
            />
          )}
        </Field>
      </div>

      <div className="mt-8 grid gap-y-6 border-t border-border/70 pt-8">
        <Field form={form} name="website">
          {(props) => (
            <input
              {...props}
              {...address}
              type="text"
              inputMode="url"
              autoComplete="url"
              placeholder="A link or @yourbusiness"
              className={input}
            />
          )}
        </Field>
        <Field form={form} name="phone" hint="Include your country code, such as +1 or +44.">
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
        <ChipGroup
          name="services"
          label={FIELD_LABELS.services}
          options={TRIAL_SERVICES}
          value={values.services}
          error={form.errors.services}
          onChange={(services) => form.update("services", services)}
        />
        <Field form={form} name="message" max={TRIAL_LIMITS.message}>
          {(props) => (
            <textarea
              {...props}
              rows={3}
              placeholder="For example, how customers book with you today"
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
        privacy="By applying, you agree that we may use these details to review your application, contact you about it and prepare your setup."
      />
    </form>
  );
}
