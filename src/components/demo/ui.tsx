/*
 * Building blocks for the demo application. They only work inside .demo-app, which sets the
 * colours, radius and text size they use (see styles.css).
 */
import { Link } from "@tanstack/react-router";
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronLeft,
  LoaderCircle,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  type ButtonHTMLAttributes,
  type ComponentProps,
  type ReactNode,
} from "react";
import { dismissToast, useDemoState } from "@/lib/demo/client";
import type { Tone } from "@/lib/demo/views";
import { cn } from "@/lib/utils";

/* ---------- Buttons ---------- */

type Variant = "primary" | "secondary" | "ghost" | "danger";
const VARIANTS: Record<Variant, string> = {
  primary: "bg-accent text-white hover:bg-accent-hover",
  secondary: "border border-border bg-card hover:border-input hover:bg-secondary",
  ghost: "text-muted-foreground hover:bg-secondary hover:text-foreground",
  danger: "bg-danger text-white hover:bg-danger-ink",
};

export const demoButton = (variant: Variant = "primary", className?: string) =>
  cn(
    "press inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 text-[0.875rem] font-medium whitespace-nowrap disabled:pointer-events-none disabled:opacity-55 pointer-fine:min-h-10",
    VARIANTS[variant],
    className,
  );

export function Button({
  variant,
  pending = false,
  className,
  children,
  disabled,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; pending?: boolean }) {
  return (
    <button
      type="button"
      {...rest}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      className={demoButton(variant, className)}
    >
      {pending && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
      {children}
    </button>
  );
}

export function IconButton({
  label,
  icon: Icon,
  className,
  ...rest
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label"> & {
  label: string;
  icon: LucideIcon;
}) {
  return (
    <button
      type="button"
      {...rest}
      aria-label={label}
      title={label}
      className={cn(
        "press inline-grid size-11 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-40 pointer-fine:size-10",
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-[1.125rem]" />
    </button>
  );
}

/* ---------- Surfaces ---------- */

export function Card({ className, ...rest }: ComponentProps<"section">) {
  return (
    <section
      {...rest}
      className={cn(
        "min-w-0 rounded-xl border border-border bg-card shadow-[var(--card-shadow)]",
        className,
      )}
    />
  );
}

/** A card with a heading row and an optional action on the right. */
export function Panel({
  title,
  action,
  children,
  className,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const id = useId();
  return (
    <Card aria-labelledby={id} className={className}>
      <div className="flex min-h-14 items-center justify-between gap-3 border-b border-line px-4 py-2 sm:px-5">
        <h2 id={id} className="text-[0.9375rem] font-medium">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </Card>
  );
}

/** A panel that starts closed, for history and details that are rarely needed. */
export function Fold({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <details className="group">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-2 sm:px-5 [&::-webkit-details-marker]:hidden">
          <h2 className="text-[0.9375rem] font-medium">{title}</h2>
          <ChevronDown
            aria-hidden="true"
            className="size-4 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
          />
        </summary>
        <div className="border-t border-line">{children}</div>
      </details>
    </Card>
  );
}

export function PageTitle({
  title,
  intro,
  back,
  actions,
}: {
  title: ReactNode;
  intro?: ReactNode;
  back?: { to: "/demo/crm/bookings" | "/demo/crm/customers" | "/demo/crm/quotes"; label: string };
  actions?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="min-w-0">
        {back && (
          <Link
            to={back.to}
            className="mb-1 -ml-1 inline-flex min-h-11 pointer-fine:min-h-9 items-center gap-1 rounded-md pr-2 text-[0.8125rem] text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft aria-hidden="true" className="size-4" />
            {back.label}
          </Link>
        )}
        <h1 className="text-[1.375rem] leading-tight font-semibold sm:text-[1.5rem]">{title}</h1>
        {intro && <p className="mt-1 max-w-[60ch] text-muted-foreground">{intro}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Empty({
  icon: Icon,
  title,
  children,
  action,
}: {
  icon: LucideIcon;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-6 py-10 text-center">
      <span
        aria-hidden="true"
        className="grid size-10 place-items-center rounded-lg bg-secondary text-muted-foreground"
      >
        <Icon className="size-5" />
      </span>
      <p className="mt-3 font-medium">{title}</p>
      {children && <p className="mt-1 max-w-[42ch] text-muted-foreground">{children}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

const TONES: Record<Tone, string> = {
  neutral: "bg-secondary text-foreground [--dot:var(--muted-foreground)]",
  info: "bg-info-soft text-info-ink [--dot:var(--info)]",
  warning: "bg-warning-soft text-warning-ink [--dot:var(--warning)]",
  success: "bg-success-soft text-success-ink [--dot:var(--success)]",
  danger: "bg-danger-soft text-danger-ink [--dot:var(--danger)]",
};
/** Always carries its word, so the colour is never the only sign. */
export function Badge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex h-fit shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.75rem] font-medium whitespace-nowrap transition-colors duration-200",
        TONES[tone],
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-[var(--dot)]" />
      {children}
    </span>
  );
}

export function Facts({
  items,
  className,
}: {
  /** Term and value; a third "wide" gives a long value the whole row. */
  items: readonly (readonly [string, ReactNode, "wide"?])[];
  className?: string;
}) {
  return (
    <dl className={cn("grid grid-cols-2 gap-x-6 gap-y-4", className)}>
      {items.map(([term, value, wide]) => (
        <div key={term} className={cn("min-w-0", wide && "col-span-full")}>
          <dt className="text-[0.8125rem] text-muted-foreground">{term}</dt>
          <dd className="mt-0.5 break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------- Forms ---------- */

export const inputClass =
  "block w-full min-h-11 rounded-md border border-input bg-card px-3 text-base text-foreground transition-colors duration-200 placeholder:text-muted-foreground hover:border-muted-foreground aria-invalid:border-danger pointer-fine:min-h-10 pointer-fine:text-[0.875rem]";

type ControlProps = {
  id: string;
  "aria-invalid": true | undefined;
  "aria-describedby": string | undefined;
};
/** Label, hint and error around one control, wired up for screen readers. */
export function Field({
  label,
  hint,
  error,
  optional = false,
  className,
  children,
}: {
  label: string;
  hint?: string | undefined;
  error?: string | undefined;
  optional?: boolean;
  className?: string;
  children: (props: ControlProps) => ReactNode;
}) {
  const id = useId();
  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={id} className="mb-1.5 block text-[0.875rem] font-medium">
        {label}
        {optional && <span className="font-normal text-muted-foreground"> (optional)</span>}
      </label>
      {children({
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": error || hint ? `${id}-note` : undefined,
      })}
      {(error || hint) && (
        <p
          id={`${id}-note`}
          className={cn(
            "mt-1.5 text-[0.8125rem]",
            error ? "flex gap-1.5 text-danger-ink" : "text-muted-foreground",
          )}
        >
          {error && <AlertCircle aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />}
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

export function Switch({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4">
      <span>
        <span className="block font-medium">{label}</span>
        {hint && <span className="block text-[0.8125rem] text-muted-foreground">{hint}</span>}
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className="relative h-6 w-10 shrink-0 rounded-full bg-[#8796a9] transition-colors duration-200 peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring after:absolute after:top-1 after:left-1 after:size-4 after:rounded-full after:bg-white after:transition-transform after:duration-200 peer-checked:after:translate-x-4"
      />
    </label>
  );
}

export const segmentGroup = "inline-flex rounded-md bg-[#e4eaf3] p-1";
export const segment = (on: boolean) =>
  cn(
    "inline-flex min-h-11 items-center rounded-[0.375rem] px-3 text-[0.8125rem] font-medium whitespace-nowrap transition-[background-color,color,box-shadow] duration-200 pointer-fine:min-h-8",
    on
      ? "bg-card shadow-[0_1px_3px_rgb(5_22_42/0.14)]"
      : "text-muted-foreground hover:text-foreground",
  );

/** A few choices side by side; one is always on. */
export function Segments<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className={segmentGroup}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={segment(option.value === value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function Problem({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="demo-in flex gap-2 rounded-md bg-danger-soft px-3.5 py-3 text-danger-ink"
    >
      <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

/* ---------- Dialog ---------- */

/** A native modal dialog: focus stays inside, Escape closes it and focus returns afterwards. */
export function Dialog({
  title,
  intro,
  onClose,
  children,
  footer,
  wide = false,
}: {
  title: string;
  intro?: ReactNode;
  onClose: () => void;
  children?: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement;
    dialog?.showModal();
    // React's autoFocus runs before the dialog is open, when nothing in it can take focus.
    dialog?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    document.documentElement.style.overflow = "hidden";
    return () => {
      dialog?.close();
      document.documentElement.style.overflow = "";
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-title`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
      className="demo-dialog max-sm:mb-0"
    >
      <div
        className={cn(
          "flex max-h-[min(92dvh,52rem)] w-screen flex-col overflow-hidden rounded-t-2xl bg-card shadow-[0_24px_60px_-20px_rgb(5_22_42/0.5)] sm:w-[calc(100vw-3rem)] sm:rounded-2xl",
          wide ? "sm:max-w-[44rem]" : "sm:max-w-[30rem]",
        )}
      >
        <div className="flex items-start justify-between gap-4 px-5 pt-4 pb-3">
          <div className="pt-2">
            <h2 id={`${id}-title`} className="text-[1.0625rem] leading-snug font-semibold">
              {title}
            </h2>
            {intro && <div className="mt-1 text-muted-foreground">{intro}</div>}
          </div>
          <IconButton label="Close" icon={X} onClick={onClose} className="-mr-2" />
        </div>
        {children && <div className="min-h-0 overflow-y-auto px-5 pt-1 pb-5">{children}</div>}
        {footer && (
          <div className="flex flex-col-reverse gap-2 border-t border-line px-5 py-3.5 sm:flex-row sm:justify-end">
            {footer}
          </div>
        )}
      </div>
    </dialog>
  );
}

/* ---------- Feedback ---------- */

export function Toasts() {
  const { toasts } = useDemoState();
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-24 z-[60] flex flex-col items-center gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:items-end"
    >
      {toasts.map(({ id, text, bad }) => (
        <div
          key={id}
          className="demo-in pointer-events-auto flex max-w-[26rem] items-start gap-2.5 rounded-lg bg-frame py-2 pr-1.5 pl-4 text-white shadow-[0_16px_36px_-14px_rgb(5_22_42/0.6)]"
        >
          {bad ? (
            <AlertCircle aria-hidden="true" className="mt-2.5 size-4 shrink-0 text-[#ff9d9d]" />
          ) : (
            <Check aria-hidden="true" className="mt-2.5 size-4 shrink-0 text-[#6fdc9a]" />
          )}
          <p className="py-2">{text}</p>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => dismissToast(id)}
            className="grid size-9 shrink-0 place-items-center rounded-md text-white/70 hover:bg-white/10 hover:text-white"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("demo-skeleton", className)} />;
}
