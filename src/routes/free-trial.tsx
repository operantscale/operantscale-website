import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, Minus, Plus } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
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
import {
  Breadcrumbs,
  ButtonLink,
  InlineLink,
  SectionHeading,
  StepNumber,
  TextLink,
} from "@/components/site/primitives";
import { serviceSchemas } from "@/components/site/service-page";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { TrialSteps } from "@/components/site/trial";
import { TrialPreview } from "@/components/site/trial-visuals";
import {
  TRIAL_CTA,
  TRIAL_DELIVERABLES,
  TRIAL_EXCLUDED,
  TRIAL_FAQS,
  TRIAL_SERVICES,
} from "@/lib/free-trial";
import { pageHead } from "@/lib/seo";
import { BOOKING_METHODS, INTERESTS, isInterest, syncInterests, type InterestId } from "@/lib/site";
import { TRIAL_LIMITS, submitTrialApplication, trialSchema } from "@/lib/trial.functions";
import { useRevealState } from "@/lib/use-reveal-state";
import { useSiteForm } from "@/lib/use-site-form";
import { cn } from "@/lib/utils";

/*
 * The 7-day free trial and the site's only application form. Order: the offer with one product
 * preview, what is and isn't included, the steps, the form, questions, the demo. The offer is
 * exactly three deliverables; see lib/free-trial.ts. Links may name a service to preselect in the
 * form: /free-trial?interest=local-seo#apply.
 */

const PATH = "/free-trial";
const DESCRIPTION =
  "Try a professional landing page, online booking and a basic CRM, set up for your detailing business. Free for 7 days, no payment details needed.";

export const Route = createFileRoute("/free-trial")({
  // An unknown value is set to undefined, not left out: the router would keep the raw one.
  validateSearch: (search: Record<string, unknown>): { interest?: InterestId | undefined } => ({
    interest: isInterest(search["interest"]) ? search["interest"] : undefined,
  }),
  head: () => ({
    ...pageHead({
      title: "Free Website, Booking & CRM Trial for Detailers | OperantScale",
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

function FreeTrialPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="pt-[4.5rem]">
        <Hero />
        <Included />
        <TrialSteps />
        <Apply />
        <section
          id="faq"
          aria-labelledby="faq-title"
          className="scroll-mt-20 border-t border-border"
        >
          <div className={cn(band, "grid gap-7 lg:grid-cols-12 lg:gap-12")}>
            <h2 id="faq-title" className="max-w-[16ch] type-section lg:col-span-4">
              Questions about the trial
            </h2>
            <div className="lg:col-span-8">
              <FaqList faqs={TRIAL_FAQS} numbered={false} />
            </div>
          </div>
        </section>
        <DemoInvitation />
      </main>
      <SiteFooter />
    </>
  );
}

function Hero() {
  const { interest } = Route.useSearch();
  return (
    <section
      id="demo"
      aria-labelledby="page-title"
      className="page-container pt-6 pb-[calc(var(--section-space)*0.8)] sm:pt-8"
    >
      <Breadcrumbs current="7-Day Free Trial" />
      <div className="mx-auto mt-9 flex max-w-[46rem] flex-col items-center text-center sm:mt-12">
        <h1 id="page-title" className="hero-rise type-hero">
          Try your landing page, booking and CRM free for seven days.
        </h1>
        <p className="hero-rise lede mt-5 max-w-[36rem] text-pretty" style={rise(80)}>
          We set up a landing page, online booking and a basic CRM around your detailing business.
          You use them for a week, then decide.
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
            {...(interest ? { interest } : {})}
            track={{ name: "free_trial", location: "trial_hero" }}
          >
            {TRIAL_CTA}
          </ButtonLink>
          <ButtonLink
            to="/demo"
            variant="secondary"
            track={{ name: "start_demo", location: "trial_hero" }}
          >
            Explore the interactive demo
          </ButtonLink>
        </div>
        <p
          className="hero-rise mt-5 text-[0.9375rem] text-balance text-muted-foreground"
          style={rise(210)}
        >
          No payment details needed. Your seven days begin when your setup is ready.
        </p>
      </div>
      <figure className="hero-rise mx-auto mt-10 max-w-[68rem] sm:mt-14" style={rise(260)}>
        <TrialPreview />
        <figcaption className="mx-auto mt-4 max-w-[40rem] text-center text-[0.875rem] text-balance text-muted-foreground">
          Example screens with demo data. Your trial uses your own services, details and branding.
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
        <SectionHeading id="included-title" title="What's included in the free trial" />
        <ul className="mt-8 grid gap-y-9 md:grid-cols-3 md:gap-x-8 lg:mt-12 lg:gap-x-14">
          {TRIAL_DELIVERABLES.map(({ name, summary, points }, index) => (
            <li
              key={name}
              className="fade-item border-t border-foreground pt-5"
              style={d(60 + index * 60)}
            >
              <h3 className="type-title">{name}</h3>
              <p className="mt-3 text-pretty text-muted-foreground">{summary}</p>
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
        <div className="mt-10 grid gap-x-12 gap-y-4 rounded-2xl border border-border bg-background p-5 sm:p-7 lg:mt-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h3 className="text-[1.1875rem] font-medium tracking-[-0.012em]">
              Not included in the trial
            </h3>
            <p className="mt-2 text-[0.9375rem] text-pretty text-muted-foreground">
              These are separate services with their own scope. Tell us in the application if you'd
              like to discuss one, or see{" "}
              <InlineLink to="/" hash="what-we-do">
                our services
              </InlineLink>
              .
            </p>
          </div>
          <ul className="grid gap-x-8 gap-y-2 text-[0.9375rem] sm:grid-cols-2 lg:col-span-7 lg:self-center">
            {TRIAL_EXCLUDED.map((item) => (
              <li key={item} className="flex gap-2.5">
                <Minus
                  aria-hidden="true"
                  className="mt-[0.3em] size-4 shrink-0 text-muted-foreground"
                />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function DemoInvitation() {
  return (
    <section aria-labelledby="demo-title" className="border-t border-border bg-card">
      <div
        className={cn(
          band,
          "flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-12",
        )}
      >
        <div>
          <h2 id="demo-title" className="type-title">
            Want to try something right now?
          </h2>
          <p className="mt-2 max-w-[42rem] text-pretty text-muted-foreground">
            Send a booking in the interactive demo and watch it arrive in the CRM. No account
            needed. The demo shows more than the basic CRM in the trial.
          </p>
        </div>
        <TextLink
          to="/demo"
          className="min-h-11 shrink-0"
          track={{ name: "start_demo", location: "trial_demo" }}
        >
          Open the booking and CRM demo
        </TextLink>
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
  location: "Business location or service area",
  interests: "Interested in anything beyond the trial?",
  phone: "Phone or WhatsApp",
  website: "Current website",
  social: "Instagram or Facebook page",
  services: "Your main detailing services",
  bookingMethod: "How do customers contact or book you now?",
  message: "Additional information",
};

type Service = (typeof TRIAL_SERVICES)[number];
type Values = Record<Exclude<keyof typeof FIELD_LABELS, "services" | "interests">, string> & {
  services: Service[];
  interests: InterestId[];
};

const EMPTY: Values = {
  fullName: "",
  businessName: "",
  workEmail: "",
  location: "",
  interests: [],
  phone: "",
  website: "",
  social: "",
  services: [],
  bookingMethod: "",
  message: "",
};

const INTEREST_IDS = INTERESTS.map(({ id }) => id);
const interestLabel = (id: InterestId) => INTERESTS.find((item) => item.id === id)?.label ?? id;

/** Behind "Add more details", so the form opens with four fields and one choice. */
const EXTRA: readonly string[] = [
  "phone",
  "website",
  "social",
  "services",
  "bookingMethod",
  "message",
];

const NEXT_STEPS = [
  "We read your application and email you.",
  "If we go ahead, you share your services, logo and photos.",
  "We tell you when your setup is ready. Your seven days begin then.",
] as const;

function Apply() {
  const { interest } = Route.useSearch();
  return (
    <section
      id="apply"
      aria-labelledby="apply-title"
      className="scroll-mt-16 border-t border-border bg-surface"
    >
      <div className={cn(band, "grid gap-8 lg:grid-cols-12 lg:gap-14")}>
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <h2 id="apply-title" className="type-section">
              {interest ? "Tell us about your business" : "Apply for your free trial"}
            </h2>
            <p className="lede mt-4 max-w-[30rem] text-pretty">
              {interest && interest !== "not-sure" ? (
                <>
                  You're asking about{" "}
                  <span className="font-medium text-foreground">{interestLabel(interest)}</span>.
                  We'll reply about that, and the free trial is open to you too.
                </>
              ) : (
                "Four details are enough to start. No payment details, and no obligation to continue."
              )}
            </p>
            <h3 className="mt-8 font-medium max-lg:hidden">What happens after you apply</h3>
            <ol className="mt-3 max-w-[28rem] border-t border-border text-[0.9375rem] text-muted-foreground max-lg:hidden">
              {NEXT_STEPS.map((step, index) => (
                <li key={step} className="flex gap-4 border-b border-border py-3.5">
                  <span aria-hidden="true" className="w-3 shrink-0 font-medium text-accent">
                    <StepNumber value={index + 1} />
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </div>
        <div className="lg:col-span-7">
          <TrialForm />
        </div>
      </div>
    </section>
  );
}

function TrialForm() {
  const submit = useServerFn(submitTrialApplication);
  const { interest } = Route.useSearch();
  const form = useSiteForm<Values>({
    formName: FORM_NAME,
    service: interest,
    initial: interest ? { ...EMPTY, interests: [interest] } : EMPTY,
    labels: FIELD_LABELS,
    schema: trialSchema,
    send: (values, spam) => submit({ data: { ...values, ...spam } }),
  });
  const { values, setValues, status } = form;

  // The page stays mounted when only the address changes (Back, or a link to it from here).
  const linked = useRef(interest);
  useEffect(() => {
    const before = linked.current;
    if (before === interest) return;
    linked.current = interest;
    setValues((current) => ({
      ...current,
      interests: syncInterests(current.interests, before, interest),
    }));
  }, [interest, setValues]);

  const [more, setMore] = useState(false);
  const extraError = form.summary.some((name) => EXTRA.includes(name));

  if (status === "sent") {
    return (
      <SentCard title="Your application has been received.">
        <p>
          Next, we review your details and contact you to agree what your setup needs.{" "}
          {form.confirmationSent ? "A short confirmation is on its way to " : "We'll write to "}
          <span className="font-medium break-words text-foreground">{values.workEmail.trim()}</span>
          .
        </p>
        <p className="border-l-2 border-accent pl-4 text-foreground">
          Your seven days haven't started. They begin when your setup is ready to use.
        </p>
        <TextLink
          to="/demo"
          className="min-h-11"
          track={{ name: "start_demo", location: "trial_success" }}
        >
          Explore the interactive demo while you wait
        </TextLink>
      </SentCard>
    );
  }

  const input = cn(controlClass, "h-12");
  const address = { autoCapitalize: "off", spellCheck: false } as const;

  return (
    <form {...form.formProps} aria-labelledby="apply-title" className={cardClass}>
      <RequiredNote className="mt-0" />
      <ErrorSummary form={form} />

      <div className="mt-5 grid gap-x-4 gap-y-5 sm:grid-cols-2 lg:max-xl:grid-cols-1">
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
          hint="A personal address is fine if you use it for work."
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
        <Field
          form={form}
          name="location"
          required
          hint="Such as Leeds, UK, or the towns you cover."
        >
          {(props) => <input {...props} type="text" autoComplete="off" className={input} />}
        </Field>
      </div>

      <div className="mt-7 border-t border-border pt-6">
        <ChipGroup
          name="interests"
          label={FIELD_LABELS.interests}
          options={INTEREST_IDS}
          labelOf={interestLabel}
          value={values.interests}
          error={form.errors.interests}
          onChange={(interests) => form.update("interests", interests)}
        />
        <p className="mt-3 text-[0.875rem] text-pretty text-muted-foreground">
          These are separate from the free trial. Choosing one lets us discuss it with you; it
          doesn't commit you to anything.
        </p>
      </div>

      <details
        // A field with an error is never left behind a closed section.
        open={more || extraError}
        onToggle={(event) => setMore(event.currentTarget.open)}
        className="group/more mt-6 border-y border-border open:pb-7"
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
          <Field form={form} name="phone" hint="With your country code, such as +44.">
            {(props) => (
              <input {...props} type="tel" inputMode="tel" autoComplete="tel" className={input} />
            )}
          </Field>
          <Field form={form} name="website" hint="Leave empty if you don't have one.">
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
            name="social"
            hint="A link or a handle like @mydetailing."
            className="sm:col-span-2"
          >
            {(props) => (
              <input
                {...props}
                {...address}
                type="text"
                inputMode="url"
                autoComplete="off"
                className={input}
              />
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
          <Field form={form} name="bookingMethod" className="sm:col-span-2">
            {(props) => (
              <select {...props} className={input}>
                <option value="">Choose one</option>
                {BOOKING_METHODS.map((method) => (
                  <option key={method}>{method}</option>
                ))}
              </select>
            )}
          </Field>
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
        label="Send your application"
        privacy="By applying, you agree that we may use these details to review your application, contact you about it and prepare your setup."
      />
    </form>
  );
}
