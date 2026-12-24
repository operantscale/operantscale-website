import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { BlurWords } from "@/components/site/reveal";
import { useRevealState } from "@/lib/use-reveal-state";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import type { ContactTopic, ServicePath } from "@/lib/site";

/* ------------------------------------------------------------------ */
/* Buttons                                                             */
/* ------------------------------------------------------------------ */

/** Every route in the site. Links are type-checked against this list. */
export type SitePath = "/" | "/demo" | "/contact" | "/privacy-policy" | "/terms" | ServicePath;

type ButtonVariant = "primary" | "secondary" | "inverse" | "ghost-inverse";

const buttonBase =
  "press group/button inline-flex min-h-12 items-center justify-center gap-3 rounded-full text-[0.9375rem] font-medium focus-visible:outline-2 focus-visible:outline-offset-2";

const buttonVariants: Record<ButtonVariant, string> = {
  // Navy pill with a blue arrow dot: the one main action in a view.
  primary: "bg-foreground text-background hover:bg-[#143765] focus-visible:outline-ring",
  secondary:
    "border border-border bg-transparent text-foreground hover:border-foreground focus-visible:outline-ring",
  inverse:
    "bg-background text-foreground hover:bg-white focus-visible:outline-[var(--brand-blue-soft)]",
  "ghost-inverse":
    "border border-ink-border text-ink-foreground hover:border-ink-foreground focus-visible:outline-[var(--brand-blue-soft)]",
};

/** Class list for a pill button. With an arrow the right padding tightens around the dot. */
export function buttonClass(variant: ButtonVariant = "primary", arrow = false, className?: string) {
  return cn(buttonBase, buttonVariants[variant], arrow ? "pr-1.5 pl-6" : "px-6", className);
}

/** Blue circle with an arrow, used inside pill buttons. On hover the arrow swaps (see .arrow-swap). */
export function ArrowDot({ small = false }: { small?: boolean }) {
  const icon = small ? "size-3.5" : "size-4";
  return (
    <span
      aria-hidden="true"
      className={cn(
        "arrow-swap inline-flex shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground",
        small ? "size-7" : "size-9",
      )}
    >
      <ArrowUpRight className={icon} />
      <ArrowUpRight className={icon} />
    </span>
  );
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
      onClick={() => {
        if (track) trackEvent("cta_click", { cta_name: track.name, location: track.location });
      }}
      className={buttonClass(variant, arrow, className)}
    >
      {children}
      {arrow && <ArrowDot />}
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
}: {
  to: SitePath;
  hash?: string;
  children: ReactNode;
  className?: string;
  inverse?: boolean;
}) {
  return (
    <Link
      to={to}
      {...(hash ? { hash } : {})}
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

/* ------------------------------------------------------------------ */
/* Page structure                                                      */
/* ------------------------------------------------------------------ */

/** Visible breadcrumb for inner pages. Pair with getBreadcrumbSchema() in the route head. */
export function Breadcrumbs({ current }: { current: string }) {
  return (
    <nav aria-label="Breadcrumb" className="tech-label">
      <ol className="flex items-center gap-2">
        <li>
          <Link to="/" className="hover:text-foreground">
            Home
          </Link>
        </li>
        <li aria-hidden="true">/</li>
        <li aria-current="page" className="text-foreground">
          {current}
        </li>
      </ol>
    </nav>
  );
}

/** Grid lines that echo the page columns; the brighter copy only shows around the cursor. */
const CTA_GRID =
  "pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,var(--ink-foreground)_1px,transparent_1px)] [background-size:calc(100%/12)_100%]";
const CURSOR_MASK =
  "radial-gradient(22rem circle at var(--x, 70%) var(--y, 40%), #000, transparent 70%)";

/** Feeds the pointer position to the panel as --x/--y, without re-rendering. Mouse only. */
function trackPointer(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== "mouse") return;
  const box = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--x", `${event.clientX - box.left}px`);
  event.currentTarget.style.setProperty("--y", `${event.clientY - box.top}px`);
}

/**
 * The closing conversation prompt used at the end of every page.
 * Deliberately calm: one heading, one sentence, one button. The heading lifts in word by
 * word, and on desktop a soft light and the column grid follow the cursor.
 */
export function ClosingCta({
  title = "Show us how a customer books you today.",
  body = "Send your website, Instagram or booking link and tell us where jobs get stuck. We'll come back to discuss the next steps.",
  location,
  cta = "Get a Booking Audit",
  topic,
  showDemo = true,
}: {
  title?: string;
  body?: string;
  location: string;
  /** Button label; defaults to "Get a Booking Audit". */
  cta?: string;
  /** Preselects this topic on the contact form. */
  topic?: ContactTopic;
  /** Offers the interactive demo beside the main button. */
  showDemo?: boolean;
}) {
  const reveal = useRevealState<HTMLDivElement>(0.35);
  const words = title.split(" ").length;
  return (
    <section
      aria-labelledby="closing-cta-title"
      className="page-container py-[var(--section-space)]"
    >
      <div
        ref={reveal.ref}
        data-reveal={reveal.state}
        onPointerMove={trackPointer}
        className="group/cta relative overflow-hidden rounded-[1.25rem] bg-ink px-6 py-14 text-ink-foreground sm:px-12 sm:py-20 lg:px-16 lg:py-24"
      >
        <div aria-hidden="true" className={cn(CTA_GRID, "opacity-[0.07]")} />
        <div
          aria-hidden="true"
          className={cn(
            CTA_GRID,
            "opacity-0 transition-opacity duration-[var(--dur-reveal)] ease-[var(--ease-standard)] group-hover/cta:opacity-25",
          )}
          style={{ maskImage: CURSOR_MASK, WebkitMaskImage: CURSOR_MASK }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-[var(--dur-reveal)] ease-[var(--ease-standard)] group-hover/cta:opacity-100"
          style={{
            background:
              "radial-gradient(30rem circle at var(--x, 70%) var(--y, 40%), rgb(107 157 245 / 0.16), transparent 70%)",
          }}
        />
        <div className="relative grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-10">
          <h2 id="closing-cta-title" className="display-lg max-w-[20ch] lg:col-span-7">
            <BlurWords text={title} start={80} />
          </h2>
          <div
            className="fade-item lg:col-span-5"
            style={{ "--d": `${200 + words * 55}ms` } as CSSProperties}
          >
            <p className="max-w-[32rem] text-[1.0625rem] leading-relaxed text-ink-muted">{body}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <ButtonLink
                to="/contact"
                variant="inverse"
                arrow
                track={{ name: "lets_talk", location }}
                {...(topic ? { topic } : {})}
              >
                {cta}
              </ButtonLink>
              {showDemo && (
                <ButtonLink
                  to="/demo"
                  variant="ghost-inverse"
                  track={{ name: "open_demo", location }}
                >
                  Open Interactive Demo
                </ButtonLink>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
