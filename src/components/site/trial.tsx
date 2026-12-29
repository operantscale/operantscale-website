/*
 * Where the rest of the site points to the free trial: the bar above the header, the homepage
 * section and the short band on service pages. The offer itself is described on /free-trial.
 */
import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarCheck, PanelsTopLeft, UsersRound, X } from "lucide-react";
import type { CSSProperties } from "react";
import { trackEvent } from "@/lib/analytics";
import { TRIAL_BAR_KEY, TRIAL_CTA, TRIAL_DELIVERABLES } from "@/lib/free-trial";
import { useRevealState } from "@/lib/use-reveal-state";
import { ButtonLink, Eyebrow } from "./primitives";

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

export const TRIAL_ICONS = [PanelsTopLeft, CalendarCheck, UsersRound] as const;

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

/** Slim bar above the header, from tablets up: phones have the button below the header. It scrolls away with the page and stays closed once dismissed. */
export function TrialBar() {
  return (
    <div className="trial-bar relative bg-frame max-md:hidden text-ink-foreground">
      <Link
        to="/free-trial"
        onClick={() =>
          trackEvent("cta_click", { cta_name: "free_trial", location: "announcement_bar" })
        }
        className="group flex min-h-10 items-center justify-center gap-2 py-1.5 pr-11 pl-3 text-center text-[0.8125rem] leading-snug font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--brand-blue-soft)] sm:px-14 sm:text-[0.875rem]"
      >
        <span>
          {/* The short version keeps the bar to one line on phones. */}
          <span className="sm:hidden">Website, booking &amp; CRM free for 7 days</span>
          <span className="max-sm:hidden">
            Detailers: Get your website, booking system &amp; CRM free for 7 days.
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
    </div>
  );
}

/** Homepage section: the offer in one view, with the details left to /free-trial. */
export function HomeTrial() {
  const reveal = useRevealState<HTMLDivElement>(0.15);
  return (
    <section id="free-trial" aria-labelledby="trial-title" className="scroll-mt-20">
      <div
        ref={reveal.ref}
        data-reveal={reveal.state}
        className="page-container grid gap-9 py-[var(--section-space)] lg:grid-cols-12 lg:gap-12"
      >
        <div className="lg:col-span-5">
          <div className="fade-item" style={d(0)}>
            <Eyebrow>7 days free</Eyebrow>
          </div>
          <h2 id="trial-title" className="fade-item mt-4 max-w-[17ch] type-section" style={d(80)}>
            Try your own setup before you decide.
          </h2>
          <p className="fade-item lede mt-5 max-w-[30rem] text-pretty" style={d(160)}>
            We build it around your detailing business, then you use it free for seven days. The
            seven days start when your setup is ready, not when you apply.
          </p>
          <div className="fade-item mt-7" style={d(240)}>
            <ButtonLink
              to="/free-trial"
              arrow
              className="w-full justify-between sm:w-auto sm:justify-center"
              track={{ name: "free_trial", location: "home_trial" }}
            >
              See the 7-Day Free Trial
            </ButtonLink>
          </div>
        </div>
        <ul className="border-t border-border lg:col-span-7">
          {TRIAL_DELIVERABLES.map(({ name, summary }, index) => {
            const Icon = TRIAL_ICONS[index] ?? PanelsTopLeft;
            return (
              <li
                key={name}
                className="fade-item grid grid-cols-[2.75rem_1fr] gap-x-4 border-b border-border py-6 sm:gap-x-6 sm:py-7"
                style={d(120 + index * 80)}
              >
                <span
                  aria-hidden="true"
                  className="grid size-11 place-items-center rounded-xl bg-accent/10 text-accent"
                >
                  <Icon className="size-5" />
                </span>
                <div>
                  <h3 className="text-[1.1875rem] leading-snug font-medium tracking-[-0.012em]">
                    {name}
                  </h3>
                  <p className="mt-1.5 max-w-[34rem] text-pretty text-muted-foreground">
                    {summary}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export type TrialNote = { title: string; body: string };

/** One short band on a service page. `body` says how the trial relates to that service. */
export function TrialBand({ title, body, location }: TrialNote & { location: string }) {
  return (
    <section
      id="free-trial"
      aria-labelledby="trial-band-title"
      className="scroll-mt-20 border-t border-border bg-card"
    >
      <div className="page-container flex flex-col gap-6 py-10 sm:py-12 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
        <div>
          <Eyebrow>7 days free</Eyebrow>
          <h2 id="trial-band-title" className="mt-3 type-title">
            {title}
          </h2>
          <p className="mt-2 max-w-[42rem] text-pretty text-muted-foreground">{body}</p>
        </div>
        <ButtonLink
          to="/free-trial"
          arrow
          className="shrink-0 justify-between sm:self-start lg:self-auto"
          track={{ name: "free_trial", location }}
        >
          {TRIAL_CTA}
        </ButtonLink>
      </div>
    </section>
  );
}
