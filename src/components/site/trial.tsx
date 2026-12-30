/*
 * Where the rest of the site points to the free trial: the bar above the header, the homepage
 * sections. The offer itself is described on /free-trial.
 */
import { Link } from "@tanstack/react-router";
import { ArrowRight, X } from "lucide-react";
import type { CSSProperties } from "react";
import { trackEvent } from "@/lib/analytics";
import { TRIAL_BAR_KEY, TRIAL_DELIVERABLES, TRIAL_STEPS } from "@/lib/free-trial";
import { useRevealState } from "@/lib/use-reveal-state";
import { SectionHeading, TextLink } from "./primitives";
import { Capture } from "./service-visuals";

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/** Runs in the head, before the first paint, so a closed bar never flashes or shifts the page. */
export const TRIAL_BAR_SCRIPT = `try{if(localStorage.getItem("${TRIAL_BAR_KEY}")==="closed")document.documentElement.dataset.trialBar="closed"}catch(e){}`;

function closeBar() {
  document.documentElement.dataset["trialBar"] = "closed";
  try {
    window.localStorage.setItem(TRIAL_BAR_KEY, "closed");
  } catch {
    // Storage blocked: the bar stays closed for this visit only.
  }
  // The button that had the focus is gone; carry on from the header.
  document.querySelector<HTMLElement>(".site-header a")?.focus({ preventScroll: true });
}

/** Slim bar above the header. It scrolls away with the page and stays closed once dismissed. */
export function TrialBar() {
  return (
    <aside
      aria-label="Free trial offer"
      className="trial-bar relative bg-frame text-ink-foreground"
    >
      <Link
        to="/free-trial"
        onClick={() =>
          trackEvent("cta_click", { cta_name: "free_trial", location: "announcement_bar" })
        }
        className="group flex min-h-10 items-center justify-center gap-2 py-1.5 pr-11 pl-3 text-center text-[0.8125rem] leading-snug font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--brand-blue-soft)] sm:px-14 sm:text-[0.875rem]"
      >
        <span>
          {/* The short version keeps the bar to one line on phones. */}
          <span className="sm:hidden">Landing page, booking &amp; CRM free for 7 days</span>
          <span className="max-sm:hidden">
            Detailers: try a landing page, online booking &amp; basic CRM free for 7 days.
          </span>
        </span>
        <ArrowRight
          aria-hidden="true"
          className="size-3.5 shrink-0 text-[var(--brand-blue-soft)] transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none max-sm:hidden"
        />
      </Link>
      <button
        type="button"
        aria-label="Dismiss free trial message"
        onClick={closeBar}
        className="absolute top-0 right-1 grid h-full min-h-10 w-10 place-items-center text-ink-muted transition-colors hover:text-ink-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--brand-blue-soft)] sm:right-3"
      >
        <X aria-hidden="true" className="size-4" />
      </button>
    </aside>
  );
}

const PREVIEWS = [
  {
    name: "website-home-phone",
    alt: "Example landing page for a detailing studio on a phone",
    width: 702,
    height: 1440,
  },
  {
    name: "app-services-phone",
    alt: "Example booking form on a phone: the customer chooses a detailing service",
    width: 702,
    height: 1440,
  },
  {
    name: "app-customers-phone",
    alt: "Example CRM on a phone: a list of customer records",
    width: 702,
    height: 1440,
  },
] as const;

/** Homepage: the three parts of the trial, each with a real screen, and what is not in it. */
export function TrialIncluded() {
  const reveal = useRevealState<HTMLDivElement>(0.1);
  return (
    <section
      id="free-trial"
      aria-labelledby="trial-title"
      className="scroll-mt-20 border-t border-border"
    >
      <div
        ref={reveal.ref}
        data-reveal={reveal.state}
        className="page-container py-[var(--section-space)]"
      >
        <SectionHeading id="trial-title" title="Three parts, set up for you, free for seven days.">
          Your free trial is a working setup with your own services and details.
        </SectionHeading>
        <ul className="mt-9 grid gap-4 md:grid-cols-3 lg:mt-12 lg:gap-6">
          {TRIAL_DELIVERABLES.map(({ name, summary }, index) => {
            const shot = PREVIEWS[index];
            return (
              <li
                key={name}
                className="fade-item flex flex-col overflow-hidden rounded-2xl border border-border bg-card"
                style={d(index * 70)}
              >
                <div className="p-5 lg:p-7">
                  <h3 className="type-title">{name}</h3>
                  <p className="mt-2 text-pretty text-muted-foreground">{summary}</p>
                </div>
                {shot && (
                  <div className="mt-auto h-[17rem] overflow-hidden bg-surface px-8 pt-7 lg:h-[20rem]">
                    <div className="mx-auto h-full max-w-[16rem] overflow-hidden rounded-t-[1.375rem] border-4 border-b-0 border-frame">
                      <Capture shot={shot} {...(index === 0 ? { className: "-mt-[72%]" } : {})} />
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        <div className="mt-7 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
          <p className="max-w-[44rem] text-[0.9375rem] text-pretty text-muted-foreground">
            Example screens with demo data. SEO, Google Business Profile work, advanced follow-ups
            and custom work are separate services, not part of the trial.
          </p>
          <TextLink
            to="/free-trial"
            className="min-h-11 shrink-0"
            track={{ name: "trial_details", location: "home_trial" }}
          >
            See the free trial in detail
          </TextLink>
        </div>
      </div>
    </section>
  );
}

const DAYS = [1, 2, 3, 4, 5, 6, 7] as const;

/**
 * How the trial works, on the homepage and /free-trial. The track shows when the seven days
 * start: after the setup is ready, not on application.
 */
export function TrialSteps() {
  const reveal = useRevealState<HTMLDivElement>(0.2);
  return (
    <section
      id="how-it-works"
      aria-labelledby="steps-title"
      className="scroll-mt-16 bg-frame text-ink-foreground"
    >
      <div
        ref={reveal.ref}
        data-reveal={reveal.state}
        className="page-container py-[calc(var(--section-space)*0.8)]"
      >
        <h2 id="steps-title" className="fade-item type-section" style={d(0)}>
          How the free trial works
        </h2>
        <ol className="mt-9 grid gap-x-1.5 gap-y-9 lg:mt-12 lg:grid-cols-[4fr_4fr_6fr]">
          {TRIAL_STEPS.map(({ title, body }, index) => (
            <li key={title} className="fade-item lg:pr-8" style={d(80 + index * 90)}>
              <span aria-hidden="true" className="grid grid-flow-col auto-cols-fr gap-1.5">
                {index < TRIAL_STEPS.length - 1 ? (
                  <span className="h-2 rounded-full bg-ink-border" />
                ) : (
                  DAYS.map((day) => <span key={day} className="h-2 rounded-full bg-accent" />)
                )}
              </span>
              <h3 className="mt-5 type-title">{title}</h3>
              <p className="mt-2 max-w-[28rem] text-pretty text-ink-muted">{body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
