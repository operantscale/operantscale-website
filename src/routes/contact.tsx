import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpRight, Check, LoaderCircle } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from "react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { ArrowDot, Breadcrumbs, TextLink, buttonClass } from "@/components/site/primitives";
import {
  discoverySchema,
  submitDiscoveryRequest,
  SUBMISSION_MESSAGES,
} from "@/lib/discovery.functions";
import { trackEvent } from "@/lib/analytics";
import { getBreadcrumbSchema, jsonLd, pageHead, siteConfig } from "@/lib/seo";
import {
  CALENDAR_URL,
  BUSINESS_TYPES,
  CONTACT_TOPICS,
  isContactTopic,
  type ContactTopic,
} from "@/lib/site";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/contact")({
  validateSearch: (search: Record<string, unknown>): { topic?: ContactTopic } =>
    isContactTopic(search["topic"]) ? { topic: search["topic"] } : {},
  head: () => ({
    ...pageHead({
      title: "Contact OperantScale | Let's Talk About Your Detailing Business",
      description:
        "Tell us how your detailing business runs and what you want to improve: your website, online booking, follow-ups or marketing. We reply to every message by email.",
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

type FieldName =
  | "fullName"
  | "workEmail"
  | "businessName"
  | "profile"
  | "businessType"
  | "helpTopic"
  | "additionalContext";
type TextField = Exclude<FieldName, "helpTopic" | "businessType">;
type Values = Record<TextField, string> & {
  businessType: "" | (typeof BUSINESS_TYPES)[number];
  helpTopic: ContactTopic[];
};
type Errors = Partial<Record<FieldName, string>>;

const FIELD_ORDER: FieldName[] = [
  "fullName",
  "workEmail",
  "businessName",
  "profile",
  "businessType",
  "helpTopic",
  "additionalContext",
];

const FIELD_LABELS: Record<FieldName, string> = {
  fullName: "Full name",
  workEmail: "Email address",
  businessName: "Business name",
  profile: "Website or Instagram",
  businessType: "How do you work?",
  helpTopic: "What would you like help with?",
  additionalContext: "Additional details",
};

function validate(values: Values) {
  const result = discoverySchema.safeParse({ ...values, elapsedMs: 0 });
  const errors: Errors = {};
  if (!result.success) {
    for (const issue of result.error.issues) {
      const key = issue.path[0] as FieldName;
      if (FIELD_LABELS[key] && !errors[key]) errors[key] = issue.message;
    }
  }
  return { result, errors };
}

const KNOWN_MESSAGES = new Set<string>(Object.values(SUBMISSION_MESSAGES));

const NEXT_STEPS = [
  ["We read your message", "Every enquiry is read by a person, not sorted by a bot."],
  [
    "We reply by email",
    "If it makes sense to talk, we'll suggest a short call at a time that suits you.",
  ],
  [
    "You get an honest recommendation",
    "If it's a fit, a written scope follows. If it isn't, we'll say so.",
  ],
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
      <h1 id="contact-title" className="hero-rise mt-6 max-w-[14ch] type-page" style={rise(80)}>
        Let's talk about your detailing business.
      </h1>
      <p className="hero-rise lede mt-6 max-w-[30rem]" style={rise(160)}>
        Tell us how customers book you today. We'll get back to you by email to discuss the next
        steps.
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
      <ol className="mt-4 space-y-4">
        {NEXT_STEPS.map(([title, body], index) => (
          <li
            key={title}
            className="hero-rise grid grid-cols-[1.5rem_1fr] gap-x-3"
            style={rise(280 + index * 70)}
          >
            <span
              aria-hidden="true"
              className="mt-0.5 flex size-5 items-center justify-center rounded-full bg-accent text-accent-foreground"
            >
              <Check className="size-3" strokeWidth={3} />
            </span>
            <div>
              <p className="font-medium">{title}</p>
              <p className="mt-0.5 text-[0.9375rem] leading-relaxed text-muted-foreground">
                {body}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <p
        className="hero-rise mt-10 border-t border-border pt-6 text-[0.9375rem] text-muted-foreground"
        style={rise(500)}
      >
        Rather write directly? Email{" "}
        <a
          href={`mailto:${siteConfig.email}`}
          onClick={() => trackEvent("email_click", { location: "contact_aside" })}
          className={linkClass}
        >
          {siteConfig.email}
        </a>{" "}
        or message{" "}
        <a
          href={siteConfig.social.instagram}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            trackEvent("cta_click", { cta_name: "instagram", location: "contact_aside" })
          }
          className={linkClass}
        >
          @operantscale
          <ArrowUpRight aria-hidden="true" className="size-3.5" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
        . Prefer a call?{" "}
        <a
          href={`mailto:${siteConfig.email}?subject=Call%20request`}
          onClick={() => trackEvent("email_click", { location: "contact_call" })}
          className={linkClass}
        >
          Ask for one by email
        </a>
        .
        {CALENDAR_URL && (
          <>
            {" "}
            Or{" "}
            <a href={CALENDAR_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>
              pick a time
            </a>
            .
          </>
        )}
      </p>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Form                                                                */
/* ------------------------------------------------------------------ */

const controlClass =
  "block w-full scroll-mt-32 rounded-[0.625rem] border border-[#e3e8ee] bg-[#f5f7fa] px-4 text-base text-foreground transition-[border-color,box-shadow,background-color] duration-[var(--dur-micro)] ease-[var(--ease-standard)] placeholder:text-muted-foreground hover:border-[#cfd7e1] focus:border-accent focus:bg-white focus:shadow-[0_0_0_4px_rgb(0_102_255/0.12)] focus:outline-none aria-[invalid=true]:border-destructive aria-[invalid=true]:bg-white aria-[invalid=true]:focus:shadow-[0_0_0_4px_rgb(180_35_24/0.12)]";

/** Shared card around the form and its sent state. */
const cardClass =
  "rounded-[1.25rem] border border-border bg-card p-6 shadow-[0_1px_0_rgb(255_255_255/0.9)_inset,0_24px_48px_-32px_rgb(11_37_69/0.25)] sm:p-10";

const MESSAGE_MAX = 2000;

function EnquiryForm({ initialTopic }: { initialTopic: ContactTopic | "" }) {
  const submit = useServerFn(submitDiscoveryRequest);
  const [values, setValues] = useState<Values>({
    fullName: "",
    workEmail: "",
    businessName: "",
    profile: "",
    businessType: "",
    helpTopic: initialTopic ? [initialTopic] : [],
    additionalContext: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [showSummary, setShowSummary] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "failed" | "sent">("idle");
  const [failure, setFailure] = useState("");
  const [confirmationSent, setConfirmationSent] = useState(false);

  const honeypot = useRef<HTMLInputElement>(null);
  const shownAt = useRef(0);
  const started = useRef(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    shownAt.current = Date.now();
  }, []);

  // Arriving from a solution link (?topic=...) after the form has mounted.
  useEffect(() => {
    if (initialTopic)
      setValues((current) =>
        current.helpTopic.includes(initialTopic)
          ? current
          : { ...current, helpTopic: [...current.helpTopic, initialTopic] },
      );
  }, [initialTopic]);

  useEffect(() => {
    if (status === "sent") successRef.current?.focus();
  }, [status]);

  const onFocus = () => {
    if (started.current) return;
    started.current = true;
    trackEvent("form_start", { form_name: FORM_NAME });
  };

  const update = (name: FieldName, value: Values[FieldName]) => {
    const next = { ...values, [name]: value };
    setValues(next);
    // Once a field shows an error, re-check it as the visitor types so it clears when fixed.
    if (errors[name]) setErrors((current) => ({ ...current, [name]: validate(next).errors[name] }));
  };

  const onBlur = (name: TextField) => {
    // Empty required fields are flagged on submit, not while tabbing through.
    if (!values[name].trim() && !errors[name]) return;
    setErrors((current) => ({ ...current, [name]: validate(values).errors[name] }));
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "sending") return;

    const { result, errors: found } = validate(values);
    setErrors(found);
    if (!result.success) {
      setShowSummary(true);
      // Wait for the summary to render, then move focus to it.
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }

    setShowSummary(false);
    setFailure("");
    setStatus("sending");
    trackEvent("form_submit", { form_name: FORM_NAME });

    try {
      const response = await submit({
        data: {
          ...values,
          company_url_confirm: honeypot.current?.value ?? "",
          elapsedMs: Math.max(0, Date.now() - shownAt.current),
        },
      });
      if (!response?.ok) throw new Error(SUBMISSION_MESSAGES.generic);
      // The server saved the enquiry. It also answers ok to a filled honeypot, which is no lead.
      if (!honeypot.current?.value) trackEvent("generate_lead", { form_name: FORM_NAME });
      if (response.emailDeliverySucceeded) {
        // Primary GA4 key event. No personal data is sent.
        trackEvent("form_success", { form_name: FORM_NAME });
      }
      setConfirmationSent(response.emailDeliverySucceeded);
      setStatus("sent");
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      setFailure(KNOWN_MESSAGES.has(message) ? message : SUBMISSION_MESSAGES.generic);
      setStatus("failed");
    }
  };

  if (status === "sent") {
    const firstName = values.fullName.trim().split(/\s+/)[0];
    return (
      <div role="status" className={cardClass}>
        <span
          aria-hidden="true"
          className="sent-pop flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-[0_0_0_8px_rgb(0_102_255/0.12)]"
        >
          <Check className="size-5" strokeWidth={2.5} />
        </span>
        <h2
          ref={successRef}
          tabIndex={-1}
          className="hero-rise mt-7 max-w-[22ch] type-title focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          style={rise(120)}
        >
          Thanks{firstName ? `, ${firstName}` : ""}. Your message is with us.
        </h2>
        <p className="hero-rise lede mt-4 max-w-[34rem]" style={rise(200)}>
          We'll reply by email to{" "}
          <span className="font-medium text-foreground">{values.workEmail.trim()}</span>. If it
          makes sense to talk, we'll suggest a short call.
          {confirmationSent && " A short confirmation is on its way to your inbox now."}
        </p>
        <div className="hero-rise mt-8 border-t border-border pt-6" style={rise(280)}>
          <TextLink to="/">Back to the homepage</TextLink>
        </div>
      </div>
    );
  }

  const errorList = FIELD_ORDER.filter((name) => errors[name]);
  const sending = status === "sending";

  return (
    <form
      onSubmit={onSubmit}
      onFocusCapture={onFocus}
      noValidate
      aria-labelledby="enquiry-form-title"
      className={cardClass}
    >
      <h2
        id="enquiry-form-title"
        className="text-[1.5rem] leading-tight font-medium tracking-[-0.018em]"
      >
        Tell us how we can help
      </h2>

      {showSummary && errorList.length > 0 && (
        <div
          ref={summaryRef}
          tabIndex={-1}
          role="alert"
          aria-labelledby="error-summary-title"
          className="hero-rise mt-6 scroll-mt-32 rounded-xl border border-destructive/40 bg-[#fdf3f2] p-4 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:p-5"
        >
          <p id="error-summary-title" className="font-medium text-destructive">
            {errorList.length === 1
              ? "Please check one field before sending."
              : `Please check ${errorList.length} fields before sending.`}
          </p>
          <ul className="mt-2 space-y-1 text-[0.9375rem]">
            {errorList.map((name) => (
              <li key={name}>
                <a
                  href={`#${name}`}
                  onClick={(event) => {
                    event.preventDefault();
                    document.getElementById(name)?.focus();
                  }}
                  className="underline underline-offset-[0.25em] hover:text-destructive"
                >
                  {FIELD_LABELS[name]}: {errors[name]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-8 grid gap-x-4 gap-y-5 sm:grid-cols-2">
        <Field name="fullName" required error={errors.fullName}>
          {(props) => (
            <input
              {...props}
              type="text"
              autoComplete="name"
              placeholder="Alex Morgan"
              value={values.fullName}
              onChange={(e) => update("fullName", e.target.value)}
              onBlur={() => onBlur("fullName")}
              className={cn(controlClass, "h-12")}
            />
          )}
        </Field>

        <Field name="workEmail" required error={errors.workEmail}>
          {(props) => (
            <input
              {...props}
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="off"
              spellCheck={false}
              placeholder="you@yourbusiness.com"
              value={values.workEmail}
              onChange={(e) => update("workEmail", e.target.value)}
              onBlur={() => onBlur("workEmail")}
              className={cn(controlClass, "h-12")}
            />
          )}
        </Field>

        <Field name="businessName" error={errors.businessName}>
          {(props) => (
            <input
              {...props}
              type="text"
              autoComplete="organization"
              placeholder="Morgan Mobile Detailing"
              value={values.businessName}
              onChange={(e) => update("businessName", e.target.value)}
              onBlur={() => onBlur("businessName")}
              className={cn(controlClass, "h-12")}
            />
          )}
        </Field>

        <Field name="profile" error={errors.profile}>
          {(props) => (
            <input
              {...props}
              type="text"
              inputMode="url"
              autoComplete="url"
              autoCapitalize="off"
              spellCheck={false}
              placeholder="yoursite.com or @handle"
              value={values.profile}
              onChange={(e) => update("profile", e.target.value)}
              onBlur={() => onBlur("profile")}
              className={cn(controlClass, "h-12")}
            />
          )}
        </Field>
      </div>

      <div className="mt-8 grid gap-y-6 border-t border-border/70 pt-8">
        <fieldset className="min-w-0">
          <legend className="mb-3 text-[0.9375rem] font-medium text-foreground">
            {FIELD_LABELS.businessType}{" "}
            <span className="font-normal text-muted-foreground">Optional.</span>
          </legend>
          <div className="flex flex-wrap gap-x-6 gap-y-1">
            {BUSINESS_TYPES.map((type) => (
              <label key={type} className="flex min-h-11 cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  name="businessType"
                  value={type}
                  checked={values.businessType === type}
                  onChange={() => update("businessType", type)}
                  className="size-4 accent-[var(--brand-blue)]"
                />
                {type}
              </label>
            ))}
          </div>
        </fieldset>

        <TopicPicker
          value={values.helpTopic}
          error={errors.helpTopic}
          onToggle={(topic) =>
            update(
              "helpTopic",
              values.helpTopic.includes(topic)
                ? values.helpTopic.filter((t) => t !== topic)
                : [...values.helpTopic, topic],
            )
          }
        />

        <Field
          name="additionalContext"
          error={errors.additionalContext}
          aside={
            values.additionalContext.length > 0 && (
              <span
                aria-hidden="true"
                className={cn(
                  "text-xs text-muted-foreground tabular-nums",
                  values.additionalContext.length > MESSAGE_MAX && "font-medium text-destructive",
                )}
              >
                {values.additionalContext.length.toLocaleString("en")} /{" "}
                {MESSAGE_MAX.toLocaleString("en")}
              </span>
            )
          }
        >
          {(props) => (
            <textarea
              {...props}
              rows={5}
              placeholder="A few lines on your business, what's working and what you'd like to improve."
              value={values.additionalContext}
              onChange={(e) => update("additionalContext", e.target.value)}
              onBlur={() => onBlur("additionalContext")}
              className={cn(controlClass, "min-h-36 resize-y py-3 leading-relaxed")}
            />
          )}
        </Field>
      </div>

      {/* Honeypot: invisible to people and skipped by keyboard and screen readers. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="company_url_confirm">Leave this field empty</label>
        <input
          ref={honeypot}
          id="company_url_confirm"
          name="company_url_confirm"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          defaultValue=""
        />
      </div>

      {status === "failed" && (
        <div
          role="alert"
          className="hero-rise mt-8 rounded-xl border border-destructive/40 bg-[#fdf3f2] p-4 sm:p-5"
        >
          <p className="font-medium text-destructive">{failure}</p>
          <p className="mt-1 text-[0.9375rem] text-muted-foreground">
            Your details are still here, so you can send again. Or email us at{" "}
            <a
              href={`mailto:${siteConfig.email}`}
              onClick={() => trackEvent("email_click", { location: "contact_form_error" })}
              className="font-medium text-foreground underline underline-offset-[0.25em]"
            >
              {siteConfig.email}
            </a>
            .
          </p>
        </div>
      )}

      <div className="mt-8 border-t border-border pt-7">
        <button
          type="submit"
          disabled={sending}
          aria-busy={sending}
          className={buttonClass(
            "primary",
            true,
            "w-full justify-between disabled:cursor-wait disabled:opacity-80 sm:w-auto sm:justify-center",
          )}
        >
          {sending ? "Sending…" : status === "failed" ? "Try again" : "Send Message"}
          {sending ? (
            <span
              aria-hidden="true"
              className="inline-flex size-9 items-center justify-center rounded-full bg-accent text-accent-foreground"
            >
              <LoaderCircle className="size-4 animate-spin" />
            </span>
          ) : (
            <ArrowDot />
          )}
        </button>
      </div>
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
        {FIELD_LABELS.helpTopic}{" "}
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

/* ------------------------------------------------------------------ */
/* Field                                                               */
/* ------------------------------------------------------------------ */

type ControlProps = {
  id: string;
  name: string;
  required?: boolean;
  "aria-required"?: boolean;
  "aria-invalid": boolean;
  "aria-describedby"?: string;
};

function Field({
  name,
  required = false,
  error,
  className,
  aside,
  children,
}: {
  name: FieldName;
  required?: boolean;
  error?: string | undefined;
  className?: string;
  /** Shown under the control on the right, e.g. a character count. */
  aside?: ReactNode;
  children: (props: ControlProps) => ReactNode;
}) {
  const describedBy = error ? `${name}-error` : undefined;
  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={name} className="mb-2 block text-[0.9375rem] font-medium text-foreground">
        {FIELD_LABELS[name]}
        {required && (
          <span aria-hidden="true" className="ml-0.5 text-accent">
            *
          </span>
        )}
      </label>
      {children({
        id: name,
        name,
        ...(required ? { "aria-required": true } : {}),
        "aria-invalid": Boolean(error),
        ...(describedBy ? { "aria-describedby": describedBy } : {}),
      })}
      {(error || aside) && (
        <div className="mt-2 flex items-start justify-between gap-3">
          {error && (
            <p id={`${name}-error`} className="text-sm font-medium text-destructive">
              {error}
            </p>
          )}
          {aside && <div className="ml-auto shrink-0">{aside}</div>}
        </div>
      )}
    </div>
  );
}
