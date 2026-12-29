import { ArrowRight } from "lucide-react";
import { useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import {
  BookingPreview,
  CrmPreview,
  FollowUpPreview,
  LocalSeoPreview,
  WebsitePreview,
} from "@/components/site/home/service-previews";
import { TextLink } from "@/components/site/primitives";
import type { ServicePath } from "@/lib/site";
import { useRevealState } from "@/lib/use-reveal-state";
import { cn } from "@/lib/utils";

const SERVICES: readonly {
  label: string;
  title: string;
  body: string;
  link: string;
  preview: ReactNode;
  to: ServicePath;
  hash: string;
}[] = [
  {
    label: "Website & Online Presence",
    title: "A website that puts your detailing business in its best light.",
    body: "Showcase your services, packages, past work and business information through a professional website designed around your brand. Give customers a clear reason to choose your business and an easy way to get in touch.",
    link: "See website design",
    preview: <WebsitePreview />,
    to: "/services/website-design-for-detailers",
    hash: "",
  },
  {
    label: "Online Booking",
    title: "Make it easier for customers to request an appointment.",
    body: "Let customers choose a detailing service, enter their vehicle information, upload photos and select a preferred appointment time, all through one convenient booking experience.",
    link: "See online booking",
    preview: <BookingPreview windowed />,
    to: "/services/booking-and-follow-up-for-detailers",
    hash: "online-booking",
  },
  {
    label: "Customer CRM",
    title: "Every customer detail, organised in one place.",
    body: "Keep track of customer enquiries, vehicle information, requested services, quotes and appointments. See the details you need without searching through conversations.",
    link: "See the customer CRM",
    preview: <CrmPreview />,
    to: "/services/booking-and-follow-up-for-detailers",
    hash: "customer-crm",
  },
  {
    label: "Follow-ups & Customer Retention",
    title: "Know which quotes need your attention.",
    body: "Keep track of quotes you've sent, customers waiting to respond and follow-ups that are due. Give every enquiry a clear next step instead of letting conversations go quiet.",
    link: "See customer follow-ups",
    preview: <FollowUpPreview windowed />,
    to: "/services/customer-follow-up-for-detailers",
    hash: "",
  },
  {
    label: "Google Business Profile & Local SEO",
    title: "Help nearby customers find and understand your business.",
    body: "Keep your Google Business Profile, service pages and directory listings accurate, so people searching in your area can see what you do, where you work and how to ask for a quote.",
    link: "See local SEO",
    preview: <LocalSeoPreview />,
    to: "/services/google-visibility-for-detailers",
    hash: "",
  },
];

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/**
 * Homepage services: one list of names and one panel, so only one sample screen shows at a time.
 * From 64rem the panels share one grid cell beside the list, which keeps the section the same
 * height whichever service is chosen. Below that each panel opens under its own name.
 */
export function WhatWeBuild() {
  const header = useRevealState<HTMLDivElement>();
  const list = useRevealState<HTMLDivElement>(0.05);
  const [active, setActive] = useState(0);

  const choose = (index: number) => (event: MouseEvent<HTMLButtonElement>) => {
    const button = event.currentTarget;
    const before = button.getBoundingClientRect().top;
    flushSync(() => setActive(index));
    // On phones the panel above has just closed: keep the tapped name under the finger.
    const moved = button.getBoundingClientRect().top - before;
    if (moved) window.scrollBy({ top: moved, behavior: "instant" });
  };

  return (
    <section
      id="what-we-do"
      aria-labelledby="build-title"
      className="scroll-mt-20 overflow-clip bg-frame text-white"
    >
      <noscript>
        <style>
          {
            ".service-list{display:block!important}.service-panel{display:flex!important;visibility:visible!important}"
          }
        </style>
      </noscript>
      <div className="page-container py-[var(--section-space)]">
        <div
          ref={header.ref}
          data-reveal={header.state}
          className="grid gap-x-12 gap-y-5 lg:grid-cols-12 lg:items-end"
        >
          <div className="lg:col-span-7">
            <p
              className="fade-item mb-4 flex items-center gap-2.5 text-[0.6875rem] font-medium tracking-[0.07em] text-ink-muted uppercase sm:text-[0.75rem] sm:tracking-[0.14em]"
              style={d(0)}
            >
              <span aria-hidden="true" className="h-px w-6 shrink-0 bg-accent" />
              What we build for auto detailers
            </p>
            <h2 id="build-title" className="fade-item max-w-[22ch] type-section" style={d(100)}>
              Everything you need to manage customer enquiries and bookings.
            </h2>
          </div>
          <div className="fade-item lg:col-span-5" style={d(200)}>
            <p className="max-w-[36rem] text-[1.0625rem] leading-relaxed text-pretty text-ink-muted">
              From the first visit to the final follow-up, we build the website and systems that
              help customers enquire, request appointments and stay connected with your business.
            </p>
          </div>
        </div>

        <div ref={list.ref} data-reveal={list.state} className="mt-8 lg:mt-14">
          <ol
            className="service-list fade-item border-t border-white/15 lg:grid lg:grid-cols-12 lg:grid-rows-5 lg:gap-x-12 lg:border-t-0"
            style={d(120)}
          >
            {SERVICES.map(({ label, title, body, link, preview, to, hash }, index) => {
              const open = index === active;
              return (
                <li key={label} className="border-b border-white/15 lg:contents">
                  <h3
                    className={cn(
                      "lg:col-span-5 lg:border-b lg:border-white/15",
                      index === 0 && "lg:border-t",
                    )}
                    style={{ gridRow: index + 1 }}
                  >
                    <button
                      type="button"
                      id={`service-name-${index}`}
                      aria-expanded={open}
                      aria-disabled={open}
                      aria-controls={`service-panel-${index}`}
                      onClick={choose(index)}
                      className={cn(
                        "group flex min-h-16 w-full items-center gap-4 rounded-sm py-3 text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:h-full",
                        open ? "cursor-default text-white" : "text-ink-muted hover:text-white",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "w-6 shrink-0 text-[0.8125rem] font-medium tabular-nums",
                          open && "text-ink-accent",
                        )}
                      >
                        {`0${index + 1}`}
                      </span>
                      <span className="flex-1 text-[1.125rem] leading-snug font-medium tracking-[-0.015em] text-balance sm:text-[1.25rem] xl:text-[1.375rem]">
                        {label}
                      </span>
                      {/* A plus where the panel opens below, an arrow where it stands beside. */}
                      <span
                        aria-hidden="true"
                        className={cn(
                          "relative grid size-8 shrink-0 place-items-center rounded-full border border-white/25 transition-[opacity,border-color] duration-300 group-hover:border-white lg:hidden",
                          open && "opacity-0",
                        )}
                      >
                        <span className="h-[1.5px] w-3 rounded-full bg-current" />
                        <span className="absolute h-3 w-[1.5px] rounded-full bg-current" />
                      </span>
                      <ArrowRight
                        aria-hidden="true"
                        className={cn(
                          "hidden size-5 shrink-0 text-ink-accent transition-[opacity,translate] duration-300 ease-[var(--ease-out)] lg:block",
                          !open && "-translate-x-2 opacity-0",
                        )}
                      />
                    </button>
                  </h3>
                  <div
                    id={`service-panel-${index}`}
                    role="group"
                    aria-labelledby={`service-name-${index}`}
                    className={cn(
                      "service-panel mb-5 flex flex-col overflow-clip rounded-[1.25rem] bg-background px-4 pt-6 text-foreground sm:px-8 sm:pt-8 lg:col-span-7 lg:col-start-6 lg:row-span-full lg:mb-0 lg:px-10 lg:pt-10",
                      open ? "hero-rise" : "max-lg:hidden lg:invisible",
                    )}
                  >
                    <p className="max-w-[26ch] text-[1.375rem] leading-[1.2] font-medium tracking-[-0.02em] text-balance sm:text-[1.625rem]">
                      {title}
                    </p>
                    <p className="mt-3 max-w-[36rem] text-[0.9375rem] leading-relaxed text-pretty text-muted-foreground">
                      {body}
                    </p>
                    <TextLink to={to} hash={hash} className="mt-2 min-h-11 self-start">
                      {link}
                    </TextLink>
                    <div className="mt-auto pt-5 sm:pt-7 sm:[zoom:1.12]">{preview}</div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
