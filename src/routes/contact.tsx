import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpRight, Check } from "lucide-react";
import { useEffect, type CSSProperties } from "react";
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
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import {
  Breadcrumbs,
  Eyebrow,
  InlineLink,
  StepNumber,
  TextLink,
} from "@/components/site/primitives";
import { discoverySchema, submitDiscoveryRequest } from "@/lib/discovery.functions";
import { trackEvent } from "@/lib/analytics";
import { getBreadcrumbSchema, jsonLd, pageHead, siteConfig } from "@/lib/seo";
import {
  BOOKING_METHODS,
  CALENDAR_URL,
  CONTACT_TOPICS,
  TRIAL_TOPIC,
  isContactTopic,
  type ContactTopic,
} from "@/lib/site";
import { useSiteForm } from "@/lib/use-site-form";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/contact")({
  validateSearch: (search: Record<string, unknown>): { topic?: ContactTopic } =>
    isContactTopic(search["topic"]) ? { topic: search["topic"] } : {},
  head: () => ({
    ...pageHead({
      title: "Contact OperantScale | Websites and Booking for Detailers",
      description:
        "Tell us about your detailing business, how customers enquire today and what you'd like to improve. We'll review your message and reply by email.",
      path: "/contact",
    }),
    scripts: [jsonLd(getBreadcrumbSchema([{ name: "Contact", path: "/contact" }]))],
  }),
  component: ContactPage,
});

/* ------------------------------------------------------------------ */
/* Form model                                                          */
/* ------------------------------------------------------------------ */

const FORM_NAME = "operational_discovery"; // GA4 key events depend on this name.

const FIELD_LABELS = {
  fullName: "Full name",
  businessName: "Business name",
  workEmail: "Email address",
  phone: "Phone / WhatsApp",
  profile: "Website or Instagram",
  helpTopic: "What would you like help with?",
  bookingMethod: "How do most customers book with you today?",
  additionalContext: "What's happening with your enquiries and bookings today?",
};

const NEXT_STEPS = [
  "We review your enquiry.",
  "We reply by email.",
  "If appropriate, we discuss the requirements and next steps.",
] as const;

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

function ContactPage() {
  const { topic } = Route.useSearch();

  return (
    <>
      <SiteHeader />
      <main id="main" className="pt-[4.5rem]">
        <section
          aria-labelledby="contact-title"
          className="page-container pt-10 pb-[var(--section-space)] sm:pt-14 lg:pt-20"
        >
          {/* Phones read intro, form, then next steps. Desktop puts the form in the right column. */}
          <div className="grid gap-10 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-10">
            <div className="lg:col-span-5">
              <ContactIntro />
            </div>
            <div
              className="hero-rise min-w-0 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1"
              style={rise(260)}
            >
              <EnquiryForm initialTopic={topic ?? ""} />
            </div>
            <div className="lg:col-span-5">
              <NextSteps />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

const rise = (ms: number) => ({ animationDelay: `${ms}ms` }) as CSSProperties;

const linkClass =
  "link-draw inline-flex items-center gap-1.5 font-medium text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

function ContactIntro() {
  return (
    <>
      <div className="hero-rise">
        <Breadcrumbs current="Contact" />
      </div>
      <div className="hero-rise mt-7" style={rise(40)}>
        <Eyebrow>Get in touch</Eyebrow>
      </div>
      <h1
        id="contact-title"
        className="hero-rise mt-4 max-w-[15ch] text-[clamp(2.125rem,3.9vw,3.25rem)] leading-[1.08] font-semibold tracking-[-0.026em]"
        style={rise(80)}
      >
        Let's talk about your detailing business.
      </h1>
      <p className="hero-rise lede mt-5 max-w-[30rem] text-pretty" style={rise(160)}>
        Tell us how customers find you and enquire today. In a Booking Audit, we review your current
        website, enquiry process and booking experience, then discuss practical improvements for
        your detailing business.
      </p>
      <p className="hero-rise mt-4 text-[0.9375rem]" style={rise(190)}>
        Want to try a setup first?{" "}
        <InlineLink to="/free-trial">See the 7-day free trial</InlineLink>.
      </p>
    </>
  );
}

function NextSteps() {
  return (
    <>
      <h2 className="hero-rise text-[0.9375rem] font-medium" style={rise(220)}>
        What happens next
      </h2>
      <ol className="mt-3 border-t border-border">
        {NEXT_STEPS.map((step, index) => (
          <li
            key={step}
            className="hero-rise grid grid-cols-[2rem_1fr] border-b border-border py-3.5"
            style={rise(280 + index * 70)}
          >
            <span aria-hidden="true" className="text-[0.875rem] leading-6 font-medium text-accent">
              <StepNumber value={`0${index + 1}`} />
            </span>
            {step}
          </li>
        ))}
      </ol>

      <div
        className="hero-rise mt-7 flex flex-col items-start gap-1 text-[0.9375rem]"
        style={rise(500)}
      >
        <p className="text-muted-foreground">Rather write directly?</p>
        <a
          href={`mailto:${siteConfig.email}`}
          onClick={() => trackEvent("email_click", { location: "contact_aside" })}
          className={cn(linkClass, "min-h-10")}
        >
          {siteConfig.email}
        </a>
        <a
          href={siteConfig.social.instagram}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            trackEvent("cta_click", { cta_name: "instagram", location: "contact_aside" })
          }
          className={cn(linkClass, "min-h-10")}
        >
          OperantScale on Instagram
          <ArrowUpRight aria-hidden="true" className="size-3.5" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
        {CALENDAR_URL && (
          <a
            href={CALENDAR_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(linkClass, "min-h-10")}
          >
            Pick a time
          </a>
        )}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Form                                                                */
/* ------------------------------------------------------------------ */

type Values = Record<Exclude<keyof typeof FIELD_LABELS, "helpTopic">, string> & {
  helpTopic: ContactTopic[];
};

function EnquiryForm({ initialTopic }: { initialTopic: ContactTopic | "" }) {
  const submit = useServerFn(submitDiscoveryRequest);
  const form = useSiteForm<Values>({
    formName: FORM_NAME,
    initial: {
      fullName: "",
      businessName: "",
      workEmail: "",
      phone: "",
      profile: "",
      helpTopic: initialTopic ? [initialTopic] : [],
      bookingMethod: "",
      additionalContext: "",
    },
    labels: FIELD_LABELS,
    schema: discoverySchema,
    send: (values, spam) =>
      submit({
        data: {
          ...values,
          ...spam,
          bookingMethod: BOOKING_METHODS.find((m) => m === values.bookingMethod) ?? "",
        },
      }),
  });
  const { values, setValues, status } = form;

  // Arriving from a service link (?topic=...) after the form has mounted.
  useEffect(() => {
    if (initialTopic)
      setValues((current) =>
        current.helpTopic.includes(initialTopic)
          ? current
          : { ...current, helpTopic: [...current.helpTopic, initialTopic] },
      );
  }, [initialTopic, setValues]);

  if (status === "sent") {
    const firstName = values.fullName.trim().split(/\s+/)[0];
    return (
      <SentCard title={`Thanks for reaching out${firstName ? `, ${firstName}` : ""}.`}>
        Your enquiry has been received. We'll review the details and get back to you at{" "}
        <span className="font-medium text-foreground">{values.workEmail.trim()}</span>.
        {form.confirmationSent && " A short confirmation is on its way to your inbox now."}
      </SentCard>
    );
  }

  return (
    <form {...form.formProps} aria-labelledby="enquiry-form-title" className={cardClass}>
      <h2
        id="enquiry-form-title"
        className="text-[1.5rem] leading-tight font-medium tracking-[-0.018em]"
      >
        Tell us how we can help
      </h2>
      <RequiredNote />
      <ErrorSummary form={form} />

      {values.helpTopic.includes(TRIAL_TOPIC) && (
        <div className="mt-6 rounded-xl border border-border bg-muted p-4 text-[0.9375rem] sm:p-5">
          <p>Ready to apply for the trial? The application asks for what we need to set it up.</p>
          <TextLink to="/free-trial" hash="apply" className="mt-1 min-h-11">
            Go to the free trial application
          </TextLink>
        </div>
      )}

      <div className="mt-6 grid gap-x-4 gap-y-5 sm:grid-cols-2">
        <Field form={form} name="fullName" required>
          {(props) => (
            <input
              {...props}
              type="text"
              autoComplete="name"
              placeholder="Your full name"
              className={cn(controlClass, "h-12")}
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
              className={cn(controlClass, "h-12")}
            />
          )}
        </Field>

        <Field form={form} name="workEmail" required>
          {(props) => (
            <input
              {...props}
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="off"
              spellCheck={false}
              placeholder="you@yourbusiness.com"
              className={cn(controlClass, "h-12")}
            />
          )}
        </Field>

        <Field form={form} name="phone">
          {(props) => (
            <input
              {...props}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+1 555 000 0000"
              className={cn(controlClass, "h-12")}
            />
          )}
        </Field>

        <div className="sm:col-span-2">
          <Field form={form} name="profile">
            {(props) => (
              <input
                {...props}
                type="text"
                inputMode="url"
                autoComplete="url"
                autoCapitalize="off"
                spellCheck={false}
                placeholder="yourwebsite.com or @yourbusiness"
                className={cn(controlClass, "h-12")}
              />
            )}
          </Field>
        </div>
      </div>

      <div className="mt-8 grid gap-y-6 border-t border-border/70 pt-8">
        <TopicPicker
          value={values.helpTopic}

          onToggle={(topic) =>
            form.update(
              "helpTopic",
              values.helpTopic.includes(topic)
                ? values.helpTopic.filter((t) => t !== topic)
                : [...values.helpTopic, topic],
            )
          }
        />

        <Field form={form} name="bookingMethod" className="sm:max-w-[20rem]">
          {(props) => (
            <select {...props} className={cn(controlClass, "h-12")}>
              <option value="">Choose one (optional)</option>
              {BOOKING_METHODS.map((method) => (
                <option key={method}>{method}</option>
              ))}
            </select>
          )}
        </Field>

        <Field
          form={form}
          name="additionalContext"

          max={2000}
        >
          {(props) => (
            <textarea
              {...props}
              rows={5}
              placeholder="Tell us how customers currently find you, how you handle enquiries and what you'd like to improve."
              className={cn(controlClass, "min-h-36 resize-y py-3 leading-relaxed")}
            />
          )}
        </Field>
      </div>

      <Honeypot inputRef={form.honeypotRef} />
      {status === "failed" && <FormFailure message={form.failure} location="contact_form_error" />}
      <SubmitRow
        status={status}
        label="Send Your Enquiry"
        privacy="Your details will only be used to respond to your enquiry."
      />
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Topic picker                                                        */
/* ------------------------------------------------------------------ */

/**
 * Native checkboxes styled as chips, so several topics can be picked. The group has a
 * real legend, and the first chip carries the id the error summary links to.
 */
function TopicPicker({
  value,
  error,
  onToggle,
}: {
  value: readonly ContactTopic[];
  error?: string | undefined;
  onToggle: (topic: ContactTopic) => void;
}) {
  return (
    <fieldset className="min-w-0" {...(error ? { "aria-describedby": "helpTopic-error" } : {})}>
      <legend className="mb-3 text-[0.9375rem] font-medium text-foreground">
        {FIELD_LABELS.helpTopic}
        <span aria-hidden="true" className="ml-0.5 text-accent">
          *
        </span>
        <span className="sr-only"> (required)</span>{" "}
        <span className="font-normal text-muted-foreground">Choose all that apply.</span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {CONTACT_TOPICS.map((topic, index) => (
          <label key={topic} className="relative">
            <input
              type="checkbox"
              name="helpTopic"
              value={topic}
              checked={value.includes(topic)}
              onChange={() => onToggle(topic)}
              {...(index === 0 ? { id: "helpTopic" } : {})}
              className="peer sr-only scroll-mt-32"
            />
            <span className="press inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[#e3e8ee] bg-[#f5f7fa] px-4 text-[0.9375rem] text-foreground transition-colors duration-[var(--dur-micro)] select-none hover:border-[#cfd7e1] peer-checked:border-foreground peer-checked:bg-foreground peer-checked:text-background peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring peer-checked:[&>svg]:block">
              <Check
                aria-hidden="true"
                className="-ml-1 hidden size-3.5 text-[var(--brand-blue-soft)]"
                strokeWidth={3}
              />
              {topic}
            </span>
          </label>
        ))}
      </div>
      {error && (
        <p id="helpTopic-error" className="mt-2 text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </fieldset>
  );
}
