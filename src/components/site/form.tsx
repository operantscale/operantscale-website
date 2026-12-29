import { Link } from "@tanstack/react-router";
import { Check, LoaderCircle } from "lucide-react";
import { useEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from "react";
import { ArrowDot, TextLink, buttonClass } from "@/components/site/primitives";
import { trackEvent } from "@/lib/analytics";
import { siteConfig } from "@/lib/seo";
import { cn } from "@/lib/utils";

/*
 * The parts of an enquiry form: card, fields, error summary, failed and sent states. State comes
 * from useSiteForm(); each form keeps its own fields and words.
 */

const rise = (ms: number) => ({ animationDelay: `${ms}ms` }) as CSSProperties;

export const controlClass =
  "block w-full scroll-mt-32 rounded-[0.625rem] border border-[#e3e8ee] bg-[#f5f7fa] px-4 text-base text-foreground transition-[border-color,box-shadow,background-color] duration-[var(--dur-micro)] ease-[var(--ease-standard)] placeholder:text-muted-foreground hover:border-[#cfd7e1] focus:border-accent focus:bg-white focus:shadow-[0_0_0_4px_rgb(0_102_255/0.12)] focus:outline-none aria-[invalid=true]:border-destructive aria-[invalid=true]:bg-white aria-[invalid=true]:focus:shadow-[0_0_0_4px_rgb(180_35_24/0.12)]";

/** Shared card around the form and its sent state. */
export const cardClass =
  "rounded-[1.25rem] border border-border bg-card p-6 shadow-[0_1px_0_rgb(255_255_255/0.9)_inset,0_24px_48px_-32px_rgb(11_37_69/0.25)] sm:p-10";

type ControlProps = {
  id: string;
  name: string;
  value: string;
  onChange: (event: { target: { value: string } }) => void;
  onBlur: () => void;
  "aria-required"?: boolean;
  "aria-invalid": boolean;
  "aria-describedby"?: string;
};

/** What a field needs from useSiteForm(). `Name` is a field that holds one line or block of text. */
type FieldForm<Name extends string> = {
  values: Record<Name, string>;
  errors: Partial<Record<Name, string | undefined>>;
  labels: Record<Name, string>;
  update: (name: Name, value: string) => void;
  onBlur: (name: Name) => void;
};

export function Field<Name extends string>({
  form,
  name,
  required = false,
  optional = false,
  max,
  hint,
  className,
  children,
}: {
  form: FieldForm<Name>;
  name: Name;
  required?: boolean;
  /** Says "Optional" beside the label. */
  optional?: boolean;
  /** Shows a character count against this limit once something is typed. */
  max?: number;
  /** One short line of help between the label and the control. */
  hint?: string;
  className?: string;
  children: (props: ControlProps) => ReactNode;
}) {
  const error = form.errors[name];
  const { length } = form.values[name];
  const counted = max !== undefined && length > 0;
  const describedBy = [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(" ");
  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={name} className="mb-2 block text-[0.9375rem] font-medium text-foreground">
        {form.labels[name]}
        {required && (
          <span aria-hidden="true" className="ml-0.5 text-accent">
            *
          </span>
        )}
        {optional && <OptionalTag />}
      </label>
      {hint && (
        <p id={`${name}-hint`} className="-mt-1 mb-2 text-[0.875rem] text-muted-foreground">
          {hint}
        </p>
      )}
      {children({
        id: name,
        name,
        value: form.values[name],
        onChange: (event) => form.update(name, event.target.value),
        onBlur: () => form.onBlur(name),
        ...(required ? { "aria-required": true } : {}),
        "aria-invalid": Boolean(error),
        ...(describedBy ? { "aria-describedby": describedBy } : {}),
      })}
      {(error || counted) && (
        <div className="mt-2 flex items-start justify-between gap-3">
          {error && (
            <p id={`${name}-error`} className="text-sm font-medium text-destructive">
              {error}
            </p>
          )}
          {counted && (
            <span
              aria-hidden="true"
              className={cn(
                "ml-auto shrink-0 text-xs text-muted-foreground tabular-nums",
                length > max && "font-medium text-destructive",
              )}
            >
              {length.toLocaleString("en")} / {max.toLocaleString("en")}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

function OptionalTag() {
  return <span className="ml-2 font-normal text-muted-foreground">Optional</span>;
}

/**
 * Native checkboxes styled as chips, for a question with several answers. The group has a real
 * legend, and the first chip carries the id the error summary links to.
 */
export function ChipGroup<Option extends string>({
  name,
  label,
  options,
  value,
  error,
  required = false,
  optional = false,
  onChange,
}: {
  name: string;
  label: string;
  options: readonly Option[];
  value: readonly Option[];
  error?: string | undefined;
  required?: boolean;
  optional?: boolean;
  onChange: (value: Option[]) => void;
}) {
  return (
    <fieldset className="min-w-0" {...(error ? { "aria-describedby": `${name}-error` } : {})}>
      <legend className="mb-3 text-[0.9375rem] font-medium text-foreground">
        {label}
        {required && (
          <>
            <span aria-hidden="true" className="ml-0.5 text-accent">
              *
            </span>
            <span className="sr-only"> (required)</span>
          </>
        )}{" "}
        {optional ? (
          <OptionalTag />
        ) : (
          <span className="font-normal text-muted-foreground">Choose all that apply.</span>
        )}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option, index) => (
          <label key={option} className="relative">
            <input
              type="checkbox"
              name={name}
              value={option}
              checked={value.includes(option)}
              onChange={() =>
                onChange(
                  value.includes(option)
                    ? value.filter((chosen) => chosen !== option)
                    : [...value, option],
                )
              }
              {...(index === 0 ? { id: name } : {})}
              className="peer sr-only scroll-mt-32"
            />
            <span className="press inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[#e3e8ee] bg-[#f5f7fa] px-4 text-[0.9375rem] text-foreground transition-colors duration-[var(--dur-micro)] select-none hover:border-[#cfd7e1] peer-checked:border-foreground peer-checked:bg-foreground peer-checked:text-background peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring peer-checked:[&>svg]:block">
              <Check
                aria-hidden="true"
                className="-ml-1 hidden size-3.5 text-[var(--brand-blue-soft)]"
                strokeWidth={3}
              />
              {option}
            </span>
          </label>
        ))}
      </div>
      {error && (
        <p id={`${name}-error`} className="mt-2 text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </fieldset>
  );
}

export function RequiredNote() {
  return (
    <p className="mt-2 text-[0.875rem] text-muted-foreground">
      Fields marked <span className="text-accent">*</span> are required.
    </p>
  );
}

export function ErrorSummary<Name extends string>({
  form,
}: {
  form: {
    summary: Name[];
    summaryRef: RefObject<HTMLDivElement | null>;
    labels: Record<Name, string>;
    errors: Partial<Record<Name, string | undefined>>;
  };
}) {
  const { summary, summaryRef, labels, errors } = form;
  if (summary.length === 0) return null;
  return (
    <div
      ref={summaryRef}
      tabIndex={-1}
      role="alert"
      aria-labelledby="error-summary-title"
      className="hero-rise mt-6 scroll-mt-32 rounded-xl border border-destructive/40 bg-[#fdf3f2] p-4 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:p-5"
    >
      <p id="error-summary-title" className="font-medium text-destructive">
        {summary.length === 1
          ? "Please check one field before sending."
          : `Please check ${summary.length} fields before sending.`}
      </p>
      <ul className="mt-2 space-y-1 text-[0.9375rem]">
        {summary.map((name) => (
          <li key={name}>
            <a
              href={`#${name}`}
              onClick={(event) => {
                event.preventDefault();
                document.getElementById(name)?.focus();
              }}
              className="underline underline-offset-[0.25em] hover:text-destructive"
            >
              {labels[name]}: {errors[name]}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Honeypot: invisible to people and skipped by keyboard and screen readers. */
export function Honeypot({ inputRef }: { inputRef: RefObject<HTMLInputElement | null> }) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label htmlFor="company_url_confirm">Leave this field empty</label>
      <input
        ref={inputRef}
        id="company_url_confirm"
        name="company_url_confirm"
        type="text"
        tabIndex={-1}
        autoComplete="off"
        defaultValue=""
      />
    </div>
  );
}

/** Shown when sending failed. The visitor's answers stay in the form. */
export function FormFailure({ message, location }: { message: string; location: string }) {
  return (
    <div
      role="alert"
      className="hero-rise mt-8 rounded-xl border border-destructive/40 bg-[#fdf3f2] p-4 sm:p-5"
    >
      <p className="font-medium text-destructive">{message}</p>
      <p className="mt-1 text-[0.9375rem] text-muted-foreground">
        Your details are still here, so you can send again. Or email us at{" "}
        <a
          href={`mailto:${siteConfig.email}`}
          onClick={() => trackEvent("email_click", { location: location })}
          className="font-medium text-foreground underline underline-offset-[0.25em]"
        >
          {siteConfig.email}
        </a>
        .
      </p>
    </div>
  );
}

export function SubmitRow({
  status,
  label,
  privacy,
}: {
  status: "idle" | "sending" | "failed" | "sent";
  label: string;
  /** One sentence on what the details are used for, before the Privacy Policy link. */
  privacy: string;
}) {
  const sending = status === "sending";
  return (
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
        {sending ? "Sending…" : status === "failed" ? "Try again" : label}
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
      <p className="mt-4 text-[0.875rem] text-pretty text-muted-foreground">
        {privacy} See our{" "}
        <Link
          to="/privacy-policy"
          className="text-foreground underline underline-offset-[0.25em] hover:text-accent"
        >
          Privacy Policy
        </Link>
        .
      </p>
    </div>
  );
}

/** Replaces the form once the server has saved it, and takes the focus. */
export function SentCard({ title, children }: { title: string; children: ReactNode }) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => titleRef.current?.focus(), []);
  return (
    <div role="status" className={cardClass}>
      <span
        aria-hidden="true"
        className="sent-pop flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-[0_0_0_8px_rgb(0_102_255/0.12)]"
      >
        <Check className="size-5" strokeWidth={2.5} />
      </span>
      <h2
        ref={titleRef}
        tabIndex={-1}
        className="hero-rise mt-7 max-w-[22ch] type-title focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        style={rise(120)}
      >
        {title}
      </h2>
      <div className="hero-rise lede mt-4 max-w-[34rem] space-y-3" style={rise(200)}>
        {children}
      </div>
      <div className="hero-rise mt-8 border-t border-border pt-6" style={rise(280)}>
        <TextLink to="/">Back to the homepage</TextLink>
      </div>
    </div>
  );
}
