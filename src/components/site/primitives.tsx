import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { BlurWords } from "@/components/site/reveal";
import { useRevealState } from "@/lib/use-reveal-state";
import { trackEvent } from "@/lib/analytics";
import { TRIAL_CTA } from "@/lib/free-trial";
import { cn } from "@/lib/utils";
import type { GuidePath } from "@/lib/guides";
import type { ContactTopic, ServicePath } from "@/lib/site";

/* ------------------------------------------------------------------ */
/* Buttons                                                             */
/* ------------------------------------------------------------------ */

/** Every route in the site. Links are type-checked against this list. */
export type SitePath =
  | "/"
  | "/demo"
  | "/demo/booking"
  | "/demo/crm"
  | "/demo/crm/follow-ups"
  | "/free-trial"
  | "/contact"
  | "/privacy-policy"
  | "/terms"
  | "/guides"
  | ServicePath
  | GuidePath;

type ButtonVariant = "primary" | "secondary" | "accent";

const buttonBase =
  "press group/button inline-flex min-h-12 items-center justify-center gap-3 rounded-full text-[0.9375rem] font-medium focus-visible:outline-2 focus-visible:outline-offset-2";

const buttonVariants: Record<ButtonVariant, string> = {
  // Navy pill with a blue arrow dot: the one main action in a view.
  primary: "bg-foreground text-background hover:bg-[#143765] focus-visible:outline-ring",
  secondary:
    "border border-border bg-transparent text-foreground hover:border-foreground focus-visible:outline-ring",
  // Blue pill for navy panels.
  accent:
    "bg-accent text-accent-foreground hover:bg-[#0057db] focus-visible:outline-[var(--brand-blue-soft)]",
};

/** Class list for a pill button. With an arrow the right padding tightens around the dot. */
export function buttonClass(variant: ButtonVariant = "primary", arrow = false, className?: string) {
  return cn(buttonBase, buttonVariants[variant], arrow ? "pr-1.5 pl-6" : "px-6", className);
}

/** Blue circle with an arrow, used inside pill buttons. On hover the arrow swaps (see .arrow-swap). */
export function ArrowDot({
  small = false,
  inverse = false,
}: {
  small?: boolean;
  inverse?: boolean;
}) {
  const icon = small ? "size-3.5" : "size-4";
  return (
    <span
      aria-hidden="true"
      className={cn(
        "arrow-swap inline-flex shrink-0 items-center justify-center rounded-full",
        inverse ? "bg-white text-accent" : "bg-accent text-accent-foreground",
        small ? "size-7" : "size-9",
      )}
    >
      <ArrowUpRight className={icon} />
      <ArrowUpRight className={icon} />
    </span>
  );
}

/**
 * For a link to a section of the current page. The router keeps the scroll position when the
 * address doesn't change, so a second click on the same link has to scroll by itself.
 */
export function jumpAgain(event: MouseEvent, hash: string | undefined) {
  if (!hash || window.location.hash !== `#${hash}`) return;
  const target = document.getElementById(hash);
  if (!target || event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  target.scrollIntoView();
}

type ButtonLinkProps = {
  to: SitePath;
  hash?: string;
  variant?: ButtonVariant;
  children: ReactNode;
  className?: string;
  /** Analytics: name and location of this call to action. */
  track?: { name: string; location: string };
  arrow?: boolean;
  /** Preselects a topic on the contact form. Only used when `to` is "/contact". */
  topic?: ContactTopic;
};

export function ButtonLink({
  to,
  hash,
  variant = "primary",
  children,
  className,
  track,
  arrow = false,
  topic,
}: ButtonLinkProps) {
  return (
    <Link
      to={to}
      {...(hash ? { hash } : {})}
      {...(topic && to === "/contact" ? { search: { topic } } : {})}
      onClick={(event) => {
        jumpAgain(event, hash);
        if (track) trackEvent("cta_click", { cta_name: track.name, location: track.location });
      }}
      className={buttonClass(variant, arrow, className)}
    >
      {children}
      {arrow && <ArrowDot inverse={variant === "accent"} />}
    </Link>
  );
}

/** Underlined text link with a moving arrow, for secondary navigation inside content. */
export function TextLink({
  to,
  hash,
  children,
  className,
  inverse = false,
  track,
}: {
  to: SitePath;
  hash?: string;
  children: ReactNode;
  className?: string;
  inverse?: boolean;
  /** Analytics: name and location, for a link that is a call to action. */
  track?: { name: string; location: string };
}) {
  return (
    <Link
      to={to}
      {...(hash ? { hash } : {})}
      onClick={() => {
        if (track) trackEvent("cta_click", { cta_name: track.name, location: track.location });
      }}
      className={cn(
        "arrow-link inline-flex items-center gap-2 text-[0.9375rem] font-medium underline decoration-1 underline-offset-[0.3em] transition-colors",
        inverse
          ? "text-ink-foreground decoration-ink-border hover:decoration-ink-foreground"
          : "text-foreground decoration-border hover:decoration-foreground",
        className,
      )}
    >
      {children}
      <ArrowRight aria-hidden="true" className="size-4" />
    </Link>
  );
}

/** Link inside a sentence. It wraps with the text and has no arrow; use TextLink on its own line. */
export function InlineLink({ to, children }: { to: SitePath; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="rounded-sm text-foreground underline underline-offset-4 transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {children}
    </Link>
  );
}

/** InlineLink's look for a page on another website, such as a source. Opens in a new tab. */
export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="rounded-sm text-foreground underline underline-offset-4 transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/* ------------------------------------------------------------------ */
/* Page structure                                                      */
/* ------------------------------------------------------------------ */

/** Visible breadcrumb for inner pages. Pair with getBreadcrumbSchema() in the route head. */
export function Breadcrumbs({
  current,
  parent,
}: {
  current: string;
  /** The section a page sits in, between Home and the page. */
  parent?: { label: string; to: SitePath };
}) {
  return (
    <nav aria-label="Breadcrumb" className="tech-label">
      <ol className="flex items-center gap-2">
        <li>
          <Link to="/" className="hover:text-foreground">
            Home
          </Link>
        </li>
        {parent && (
          <>
            <li aria-hidden="true">/</li>
            <li>
              <Link to={parent.to} className="hover:text-foreground">
                {parent.label}
              </Link>
            </li>
          </>
        )}
        <li aria-hidden="true">/</li>
        <li aria-current="page" className="text-foreground">
          {current}
        </li>
      </ol>
    </nav>
  );
}

/** Small label with a blue line, above a heading. */
export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center gap-2.5 text-[0.6875rem] font-medium tracking-[0.07em] text-frame uppercase sm:text-[0.75rem] sm:tracking-[0.14em]">
      <span aria-hidden="true" className="h-px w-6 shrink-0 bg-accent" />
      {children}
    </p>
  );
}

/**
 * The visible number of a step in an ordered list. Drawn by CSS: the list already carries the
 * number, so as text it would be read, copied and indexed twice.
 */
export function StepNumber({ value }: { value: number | string }) {
  return <span data-n={value} className="before:content-[attr(data-n)]" />;
}

/**
 * The closing prompt used at the end of every page. Words change with the page; the design stays
 * the same. It leads to the contact form, or with `trial` to the free trial.
 */
export function ClosingCta({
  title = "Let's make it easier for customers to enquire and book.",
  body = "Show us your website, Instagram page or current booking process. We'll review your setup and discuss what could work better for your detailing business.",
  location,
  trial = false,
  hash,
  cta = trial ? TRIAL_CTA : "Request a Booking Audit",
  topic,
  showDemo = true,
}: {
  title?: string;
  body?: string;
  location: string;
  /** Links to /free-trial instead of the contact form. */
  trial?: boolean;
  /** Section to jump to, such as the form when the prompt is on the page it links to. */
  hash?: string;
  /** Button label; the default depends on `trial`. */
  cta?: string;
  /** Preselects this topic on the contact form. */
  topic?: ContactTopic;
  /** Offers the interactive demo beside the main button. */
  showDemo?: boolean;
}) {
  const reveal = useRevealState<HTMLDivElement>(0.35);
  return (
    <section
      aria-labelledby="closing-cta-title"
      className="page-container py-[calc(var(--section-space)*0.8)]"
    >
      <div
        ref={reveal.ref}
        data-reveal={reveal.state}
        className="rounded-[1.25rem] bg-frame px-5 py-9 text-ink-foreground sm:rounded-[1.75rem] sm:px-10 sm:py-14 lg:px-16 lg:py-[4.5rem]"
      >
        <p className="fade-item flex items-center gap-2.5 text-[0.6875rem] font-medium tracking-[0.07em] text-ink-muted uppercase sm:text-[0.75rem] sm:tracking-[0.14em]">
          <span aria-hidden="true" className="h-px w-6 shrink-0 bg-accent" />
          {trial ? "7 days free" : "Let's talk about your setup"}
        </p>
        <div className="mt-4 grid gap-4 lg:grid-cols-12 lg:items-end lg:gap-12">
          <h2 id="closing-cta-title" className="max-w-[20ch] type-section lg:col-span-6">
            <BlurWords text={title} start={80} />
          </h2>
          <div className="fade-item lg:col-span-6" style={{ "--d": "260ms" } as CSSProperties}>
            <p className="max-w-[32rem] leading-relaxed text-pretty text-ink-muted">{body}</p>
            <div className="mt-6 flex flex-col gap-x-7 gap-y-3 sm:flex-row sm:flex-wrap sm:items-center">
              <ButtonLink
                to={trial ? "/free-trial" : "/contact"}
                variant="accent"
                arrow
                className="justify-between sm:justify-center"
                track={{ name: trial ? "free_trial" : "lets_talk", location }}
                {...(topic ? { topic } : {})}
                {...(hash ? { hash } : {})}
              >
                {cta}
              </ButtonLink>
              {showDemo && (
                <TextLink
                  to="/demo"
                  inverse
                  className="min-h-11 self-start sm:self-auto"
                  track={{ name: "start_demo", location }}
                >
                  Explore the Demo
                </TextLink>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
