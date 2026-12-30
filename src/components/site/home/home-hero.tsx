import { Check } from "lucide-react";
import type { CSSProperties } from "react";
import { ButtonLink, Eyebrow } from "@/components/site/primitives";
import { Capture } from "@/components/site/service-visuals";
import { TRIAL_CTA } from "@/lib/free-trial";

/*
 * The homepage hero: who it is for, the offer and one product view. The screens are captures of
 * the demo at /demo. Phones get two phone screens side by side, never a shrunken dashboard.
 */

const rise = (ms: number) => ({ animationDelay: `${ms}ms` }) as CSSProperties;

const PARTS = ["Professional landing page", "Online booking", "Basic CRM"] as const;

export function HomeHero() {
  return (
    <section aria-labelledby="page-title" className="relative overflow-clip">
      <div aria-hidden="true" className="dot-grid absolute inset-0" />
      <div className="page-container relative grid gap-10 pt-10 pb-[calc(var(--section-space)*0.8)] sm:pt-14 lg:grid-cols-2 lg:items-center lg:gap-14 lg:pt-20">
        <div>
          <div className="hero-rise">
            <Eyebrow>For auto detailing businesses</Eyebrow>
          </div>
          <h1 id="page-title" className="hero-rise mt-4 type-hero" style={rise(60)}>
            {/* Lines break between the short sentences, never inside them. */}
            <span className="whitespace-nowrap">Get found.</span>{" "}
            <span className="whitespace-nowrap">Get booked.</span>{" "}
            <span className="sm:block">Keep your detailing business organised.</span>
          </h1>
          <p className="hero-rise lede mt-5 max-w-[33rem] text-pretty" style={rise(120)}>
            We build websites, online booking and customer records for detailing businesses. Try a
            setup made for yours, free for seven days.
          </p>
          <div
            className="hero-rise mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap"
            style={rise(180)}
          >
            <ButtonLink
              to="/free-trial"
              arrow
              className="justify-between sm:justify-center"
              track={{ name: "free_trial", location: "home_hero" }}
            >
              {TRIAL_CTA}
            </ButtonLink>
            <ButtonLink
              to="/demo"
              variant="secondary"
              track={{ name: "start_demo", location: "home_hero" }}
            >
              Explore the interactive demo
            </ButtonLink>
          </div>
          <div className="hero-rise mt-7 border-t border-border pt-5" style={rise(240)}>
            <p className="text-[0.9375rem] font-medium">Included in your free trial</p>
            <ul className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1.5 text-[0.9375rem]">
              {PARTS.map((part) => (
                <li key={part} className="flex items-center gap-2">
                  <Check
                    aria-hidden="true"
                    strokeWidth={2.5}
                    className="size-4 shrink-0 text-accent"
                  />
                  {part}
                </li>
              ))}
            </ul>
            <p className="mt-2.5 text-[0.875rem] text-muted-foreground">
              No payment details needed. Your seven days start when your setup is ready.
            </p>
          </div>
        </div>
        <HeroScreens />
      </div>
    </section>
  );
}

function HeroScreens() {
  return (
    <figure className="hero-rise min-w-0" style={rise(200)}>
      <div className="grid grid-cols-2 gap-4 overflow-clip rounded-2xl border border-border bg-surface px-5 pt-6 sm:relative sm:block sm:overflow-visible sm:rounded-none sm:border-0 sm:bg-transparent sm:px-0 sm:pt-0 sm:pb-14 sm:pl-[9%]">
        {/* The business: a phone screen on phones, the full dashboard from 640px. */}
        <div className="frame-shadow max-h-[15.5rem] overflow-hidden rounded-t-[1.5rem] border-[5px] border-b-0 border-frame bg-card max-sm:order-2 max-sm:mt-6 sm:max-h-none sm:rounded-2xl sm:border sm:border-border">
          <div className="flex h-8 items-center border-b border-line bg-secondary px-3.5 text-[0.75rem] text-muted-foreground max-sm:hidden">
            Your CRM <span className="ml-auto">Demo data</span>
          </div>
          <Capture
            eager
            phone={{ width: 702, height: 1440 }}
            shot={{
              name: "app-requests",
              alt: "CRM demo listing booking requests, each with the customer, vehicle, service, preferred date and status",
              width: 1600,
              height: 1000,
            }}
          />
        </div>
        {/* The customer. */}
        <div className="max-h-[17rem] overflow-hidden rounded-t-[1.5rem] border-[5px] border-b-0 border-frame bg-frame sm:absolute sm:bottom-0 sm:left-0 sm:max-h-none sm:w-[25%] sm:rounded-[1.375rem] sm:border-b-[5px] sm:shadow-[0_24px_48px_-20px_rgb(5_22_42/0.5)]">
          <Capture
            eager
            priority={false}
            shot={{
              name: "app-time-phone",
              alt: "Booking form on a phone: the customer picks a preferred day and time",
              width: 702,
              height: 1440,
            }}
          />
        </div>
      </div>
      <figcaption className="mt-3 text-[0.8125rem] text-muted-foreground sm:text-right">
        Your customer requests a time. You see it in your CRM. Example screens, demo data.
      </figcaption>
    </figure>
  );
}
