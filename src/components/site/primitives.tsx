import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { MouseEvent, ReactNode } from "react";
import { trackEvent } from "@/lib/analytics";
import { TRIAL_CTA } from "@/lib/free-trial";
import { cn } from "@/lib/utils";
import type { GuidePath } from "@/lib/guides";
import type { InterestId, ServicePath } from "@/lib/site";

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
  primary: "bg-foreground text-background hover:bg-primary-hover focus-visible:outline-ring",
  secondary:
    "border border-border bg-transparent text-foreground hover:border-foreground focus-visible:outline-ring",
  // Blue pill for navy panels.
  accent:
    "bg-accent text-accent-foreground hover:bg-accent-hover focus-visible:outline-[var(--brand-blue-soft)]",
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
  /** Service to preselect in the application form. Only used when `to` is "/free-trial". */
  interest?: InterestId;
};

export function ButtonLink({
  to,
  hash,
  variant = "primary",
  children,
  className,
  track,
  arrow = false,
  interest,
}: ButtonLinkProps) {
  return (
    <Link
      to={to}
      {...(hash ? { hash } : {})}
      {...(interest && to === "/free-trial" ? { search: { interest } } : {})}
      onClick={(event) => {
        jumpAgain(event, hash);
        if (track)
          trackEvent("cta_click", {
            cta_name: track.name,
            location: track.location,
            // Which service page sent them, never what they typed.
            ...(interest ? { service: interest } : {}),
          });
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
export function InlineLink({
  to,
  hash,
  children,
}: {
  to: SitePath;
  hash?: string;
  children: ReactNode;
}) {
  return (
    <Link
      to={to}
      {...(hash ? { hash } : {})}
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

/** Heading block of a section: optional label, h2 and a short introduction. */
export function SectionHeading({
  id,
  eyebrow,
  title,
  children,
  className,
}: {
  id: string;
  eyebrow?: string;
  title: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("max-w-[44rem]", className)}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 id={id} className={cn("type-section", eyebrow && "mt-4")}>
        {title}
      </h2>
      {children && <p className="lede mt-4 max-w-[38rem] text-pretty">{children}</p>}
    </div>
  );
}

/**
 * The closing prompt used at the end of a page. Words change with the page; the design and the
 * destination stay the same: the free trial page and its application form.
 */
export function ClosingCta({
  title,
  body,
  location,
  cta = TRIAL_CTA,
  interest,
  showDemo = true,
}: {
  title: string;
  body: string;
  location: string;
  cta?: string;
  /** Preselects this service and goes straight to the form. */
  interest?: InterestId;
  /** Offers the interactive demo beside the main button. */
  showDemo?: boolean;
}) {
  return (
    <section
      aria-labelledby="closing-cta-title"
      className="page-container py-[calc(var(--section-space)*0.8)]"
    >
      <div className="grid gap-5 rounded-[1.25rem] bg-frame px-5 py-9 text-ink-foreground sm:px-10 sm:py-14 lg:grid-cols-12 lg:items-end lg:gap-12 lg:px-16 lg:py-[4.5rem]">
        <h2 id="closing-cta-title" className="max-w-[20ch] type-section lg:col-span-6">
          {title}
        </h2>
        <div className="lg:col-span-6">
          <p className="max-w-[32rem] leading-relaxed text-pretty text-ink-muted">{body}</p>
          <div className="mt-6 flex flex-col gap-x-7 gap-y-3 sm:flex-row sm:flex-wrap sm:items-center">
            <ButtonLink
              to="/free-trial"
              variant="accent"
              arrow
              className="justify-between sm:justify-center"
              track={{ name: "free_trial", location }}
              {...(interest ? { interest, hash: "apply" } : {})}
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
                Explore the interactive demo
              </TextLink>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
