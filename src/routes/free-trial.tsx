import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, Plus } from "lucide-react";
import { useState, type CSSProperties } from "react";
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
import { Breadcrumbs, ButtonLink } from "@/components/site/primitives";
import { serviceSchemas } from "@/components/site/service-page";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { TrialPreview } from "@/components/site/trial-visuals";
import { TRIAL_CTA, TRIAL_FAQS, TRIAL_SERVICES } from "@/lib/free-trial";
import { pageHead } from "@/lib/seo";
import { TRIAL_LIMITS, submitTrialApplication, trialSchema } from "@/lib/trial.functions";
import { useRevealState } from "@/lib/use-reveal-state";
import { useSiteForm } from "@/lib/use-site-form";
import { cn } from "@/lib/utils";

/*
 * The 7-day free trial and its application form: the offer with one product
 * preview, what's included, the steps, the application and questions. The offer is exactly three deliverables; see lib/free-trial.ts.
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

const DELIVERABLES = [
  {
    name: "Your Business Website",
    body: "A professional multi-section landing page with your services, business information, work and contact details.",
    points: ["Your branding throughout", "Service information", "Booking and contact buttons"],
  },
  {
    name: "Online Booking",
    body: "A straightforward way for customers to explore your services and ask for an appointment.",
    points: ["Service selection", "Customer and vehicle details", "Preferred date and time"],
  },
  {
    name: "Basic CRM",
    body: "One simple dashboard for your customers, their appointment requests and booking statuses.",
    points: ["Customer records", "Appointment information", "Booking management"],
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
        <Steps />
        <Apply />
        <section id="faq" aria-labelledby="faq-title" className="scroll-mt-20">
          <div className={cn(band, "grid gap-7 lg:grid-cols-12 lg:gap-12")}>
            <h2 id="faq-title" className="max-w-[16ch] type-section lg:col-span-4">
              Questions About the Free Trial?
            </h2>
            <div className="lg:col-span-8">
              <FaqList faqs={TRIAL_FAQS} numbered={false} />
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
      id="demo"
      aria-labelledby="page-title"
      className="page-container pt-6 pb-[calc(var(--section-space)*0.8)] sm:pt-8"
    >
      <Breadcrumbs current="7-Day Free Trial" />
      <div className="mx-auto mt-9 flex max-w-[46rem] flex-col items-center text-center sm:mt-12">
        <h1
          id="page-title"
          className="hero-rise text-[clamp(2.125rem,5vw,3.75rem)] leading-[1.05] font-semibold tracking-[-0.03em] text-balance"
        >
          A Better Online Setup for Your Detailing Business.
        </h1>
        <p className="hero-rise lede mt-5 max-w-[36rem] text-pretty" style={rise(80)}>
          Get a professional landing page, online booking system, and basic CRM, built around your
          detailing business.{" "}
          <span className="font-medium text-foreground">Free for seven days.</span>
        </p>
        <div
          className="hero-rise mt-7 flex w-full flex-col gap-3 sm:w-auto sm:flex-row"
          style={rise(150)}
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
        <p
          className="hero-rise mt-5 text-[0.9375rem] text-balance text-muted-foreground"
          style={rise(210)}
        >
          No payment or credit card. Your seven days begin once your setup is ready.
        </p>
      </div>
      <figure className="hero-rise mx-auto mt-10 max-w-[68rem] sm:mt-14" style={rise(260)}>
        <TrialPreview />
        <figcaption className="mx-auto mt-4 max-w-[40rem] text-center text-[0.875rem] text-balance text-muted-foreground">
          Example screens with demo data. The interactive demo is a broader build than the three
          parts included in your trial.
        </figcaption>
      </figure>
    </section>
  );
}

/** Words only: the preview above has already shown each part. */
function Included() {
  const reveal = useRevealState<HTMLDivElement>(0.1);
  return (
    <section
      id="whats-included"
      aria-labelledby="included-title"
      className="scroll-mt-16 border-t border-border bg-card"
    >
      <div ref={reveal.ref} data-reveal={reveal.state} className={band}>
        <h2 id="included-title" className="fade-item type-section" style={d(0)}>
          {/* Breaks between the two sentences when it needs two lines. */}
          <span className="inline-block">Three Things.</span>{" "}
          <span className="inline-block">One Complete Setup.</span>
        </h2>
        <ul className="mt-8 grid gap-y-9 md:grid-cols-3 md:gap-x-8 lg:mt-12 lg:gap-x-14">
          {DELIVERABLES.map(({ name, body, points }, index) => (
            <li
              key={name}
              className="fade-item border-t border-foreground pt-5"
              style={d(60 + index * 60)}
            >
              <h3 className="text-[1.375rem] leading-tight font-medium tracking-[-0.018em] lg:text-[1.5rem]">
                {name}
              </h3>
              <p className="mt-3 text-pretty text-muted-foreground">{body}</p>
              <ul className="mt-5 space-y-2 text-[0.9375rem]">
                {points.map((point) => (
                  <li key={point} className="flex gap-2.5">
                    <Check
                      aria-hidden="true"
                      strokeWidth={2.5}
                      className="mt-[0.3em] size-4 shrink-0 text-accent"
                    />
                    {point}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const DAYS = [1, 2, 3, 4, 5, 6, 7] as const;

/** The track shows when the seven days start: after the setup is built, not on application. */
function Steps() {
  const reveal = useRevealState<HTMLDivElement>(0.2);
  const title = "mt-5 type-title";
  const text = "mt-2 max-w-[28rem] text-pretty text-ink-muted";
  return (
    <section
      id="how-it-works"
      aria-labelledby="steps-title"
      className="scroll-mt-16 bg-frame text-ink-foreground"
    >
      <div ref={reveal.ref} data-reveal={reveal.state} className={band}>
        <h2 id="steps-title" className="fade-item type-section" style={d(0)}>
          From Application to Your Own Setup.
        </h2>
        <ol className="mt-9 grid gap-x-1.5 gap-y-10 lg:mt-14 lg:grid-cols-[3fr_4fr_7fr]">
          <li className="fade-item lg:pr-8" style={d(80)}>
            <span aria-hidden="true" className="block h-2 rounded-full bg-ink-border" />
            <h3 className={title}>Apply</h3>
            <p className={text}>Share your name, business details and the best way to reach you.</p>
          </li>
          <li className="fade-item lg:pr-8" style={d(180)}>
            <span aria-hidden="true" className="block h-2 rounded-full bg-ink-border" />
            <h3 className={title}>We Build</h3>
            <p className={text}>
              We ask for your services, logo and photos, then prepare your setup. This time doesn't
              count towards your seven days.
            </p>
          </li>
          <li className="fade-item" style={d(280)}>
            <span aria-hidden="true" className="grid grid-cols-7 gap-1.5">
              {DAYS.map((day) => (
                <span key={day} className="h-2 rounded-full bg-accent" />
              ))}
            </span>
            <h3 className={title}>Try It Free for Seven Days</h3>
            <p className={text}>
              Your seven days begin when everything is ready. Explore and use your website, booking
              system and CRM.
            </p>
          </li>
        </ol>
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

/** Behind "Add more details", so the form opens with three fields. */
const EXTRA: readonly string[] = ["website", "phone", "services", "message"];

function Apply() {
  return (
    <section id="apply" aria-labelledby="apply-title" className="scroll-mt-16 bg-surface">
      <div className={band}>
        <div className="mx-auto max-w-[44rem]">
          <h2 id="apply-title" className="type-section sm:text-center">
            Let's Get Your Business Set Up.
          </h2>
          <p className="lede mx-auto mt-4 max-w-[34rem] text-pretty sm:text-center">
            Tell us a little about your detailing business. We'll review your application and
            contact you about the next steps.
          </p>
          <div className="mt-8 lg:mt-10">
            <TrialForm />
          </div>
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
  const [more, setMore] = useState(false);
  const extraError = form.summary.some((name) => EXTRA.includes(name));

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
    <form {...form.formProps} aria-labelledby="apply-title" className={cardClass}>
      <RequiredNote className="mt-0" />
      <ErrorSummary form={form} />

      <div className="mt-5 grid gap-x-4 gap-y-5 sm:grid-cols-2">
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

      <details
        // A field with an error is never left behind a closed section.
        open={more || extraError}
        onToggle={(event) => setMore(event.currentTarget.open)}
        className="group/more mt-7 -mb-4 border-t border-border open:mb-0"
      >
        <summary
          onClick={(event) => {
            // Stays open while it holds an error, so the error is never hidden.
            if (extraError) event.preventDefault();
          }}
          className="flex min-h-14 cursor-pointer list-none items-center gap-3 rounded-sm py-3 font-medium transition-colors duration-200 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden"
        >
          <span className="min-w-0 flex-1">
            Add more details{" "}
            <span className="ml-1 font-normal whitespace-nowrap text-muted-foreground">
              Optional
            </span>
          </span>
          <Plus
            aria-hidden="true"
            className="size-5 shrink-0 text-accent transition-transform duration-[var(--dur-base)] group-open/more:rotate-45"
          />
        </summary>
        <div className="grid gap-x-4 gap-y-6 pt-3 sm:grid-cols-2">
          <Field form={form} name="website" hint="Or your Instagram or Facebook page.">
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
          <Field form={form} name="phone" hint="With your country code, such as +44.">
            {(props) => (
              <input {...props} type="tel" inputMode="tel" autoComplete="tel" className={input} />
            )}
          </Field>
          <div className="sm:col-span-2">
            <ChipGroup
              name="services"
              label={FIELD_LABELS.services}
              options={TRIAL_SERVICES}
              value={values.services}
              error={form.errors.services}
              onChange={(services) => form.update("services", services)}
            />
          </div>
          <Field form={form} name="message" max={TRIAL_LIMITS.message} className="sm:col-span-2">
            {(props) => (
              <textarea
                {...props}
                rows={3}
                className={cn(controlClass, "min-h-28 resize-y py-3 leading-relaxed")}
              />
            )}
          </Field>
        </div>
      </details>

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
