import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BellRing,
  CalendarCheck,
  MapPin,
  MonitorSmartphone,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { useRef, useState, type ComponentType, type CSSProperties } from "react";
import {
  BookingPreview,
  CrmPreview,
  FollowUpPreview,
  LocalSeoPreview,
  WebsitePreview,
} from "@/components/site/home/service-previews";
import type { ServicePath } from "@/lib/site";
import { useRevealState } from "@/lib/use-reveal-state";
import { cn } from "@/lib/utils";

const CARDS: readonly {
  label: string;
  title: string;
  body: string;
  feature: string;
  Icon: LucideIcon;
  Preview: ComponentType;
  to: ServicePath;
  hash: string;
}[] = [
  {
    label: "Website & Online Presence",
    title: "A website that puts your detailing business in its best light.",
    body: "Showcase your services, packages, past work and business information through a professional website designed around your brand. Give customers a clear reason to choose your business and an easy way to get in touch.",
    feature: "Your business. Your website.",
    Icon: MonitorSmartphone,
    Preview: WebsitePreview,
    to: "/services/website-design-for-detailers",
    hash: "",
  },
  {
    label: "Online Booking",
    title: "Make it easier for customers to request an appointment.",
    body: "Let customers choose a detailing service, enter their vehicle information, upload photos and select a preferred appointment time, all through one convenient booking experience.",
    feature: "A simpler booking experience.",
    Icon: CalendarCheck,
    Preview: BookingPreview,
    to: "/services/booking-and-follow-up-for-detailers",
    hash: "online-booking",
  },
  {
    label: "Customer CRM",
    title: "Every customer detail, organised in one place.",
    body: "Keep track of customer enquiries, vehicle information, requested services, quotes and appointments. See the details you need without searching through conversations.",
    feature: "One place for customer records.",
    Icon: UsersRound,
    Preview: CrmPreview,
    to: "/services/booking-and-follow-up-for-detailers",
    hash: "customer-crm",
  },
  {
    label: "Follow-ups & Customer Retention",
    title: "Know which quotes need your attention.",
    body: "Keep track of quotes you've sent, customers waiting to respond and follow-ups that are due. Give every enquiry a clear next step instead of letting conversations go quiet.",
    feature: "Stay on top of every enquiry.",
    Icon: BellRing,
    Preview: FollowUpPreview,
    to: "/services/customer-follow-up-for-detailers",
    hash: "",
  },
  {
    label: "Google Business Profile & Local SEO",
    title: "Help nearby customers find and understand your business.",
    body: "Keep your Google Business Profile, service pages and directory listings accurate, so people searching in your area can see what you do, where you work and how to ask for a quote.",
    feature: "Clear, matching details.",
    Icon: MapPin,
    Preview: LocalSeoPreview,
    to: "/services/google-visibility-for-detailers",
    hash: "",
  },
];

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/**
 * Homepage services: five equal cards, each with a small working screen of what we build. From
 * 84rem all five stand in one row, a little wider than the page column (heading included) so the
 * screens stay readable. Below that they are a native scroll-snap carousel, so swiping needs no script.
 */
export function WhatWeBuild() {
  const header = useRevealState<HTMLDivElement>();
  const list = useRevealState<HTMLOListElement>(0.05);
  const bar = useRef<HTMLSpanElement>(null);
  const [edge, setEdge] = useState<"start" | "end" | null>("start");

  const onScroll = () => {
    const el = list.ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    bar.current?.style.setProperty("--p", String(max > 0 ? el.scrollLeft / max : 0));
    setEdge(el.scrollLeft < 4 ? "start" : el.scrollLeft > max - 4 ? "end" : null);
  };
  const move = (direction: 1 | -1) => {
    const el = list.ref.current;
    const card = el?.firstElementChild;
    if (el && card) el.scrollBy({ left: direction * (card.clientWidth + 16) });
  };

  return (
    <section
      id="what-we-do"
      aria-labelledby="build-title"
      className="scroll-mt-20 overflow-clip bg-frame text-white"
    >
      <div className="page-container py-[var(--section-space)]">
        <div
          ref={header.ref}
          data-reveal={header.state}
          className="grid gap-x-12 gap-y-5 lg:grid-cols-12 lg:items-end min-[84rem]:mx-[calc((100%-min(100vw-4rem,90rem))/2)]"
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

        <ol
          ref={list.ref}
          data-reveal={list.state}
          onScroll={onScroll}
          className="-mx-[var(--page-gutter)] mt-5 flex snap-x snap-mandatory scroll-px-[var(--page-gutter)] gap-4 overflow-x-auto overscroll-x-contain scroll-smooth px-[var(--page-gutter)] py-2 text-foreground [scrollbar-width:none] motion-reduce:scroll-auto lg:mt-12 min-[84rem]:mx-[calc((100%-min(100vw-4rem,90rem))/2)] min-[84rem]:grid min-[84rem]:grid-cols-5 min-[84rem]:gap-3 min-[84rem]:overflow-visible min-[84rem]:px-0"
        >
          {CARDS.map(({ label, title, body, feature, Icon, Preview, to, hash }, index) => (
            <li
              key={label}
              className="fade-item w-[min(86vw,20.5rem)] min-w-0 shrink-0 snap-start min-[84rem]:w-auto"
              style={d(index * 110)}
            >
              <article className="service-card group/card relative flex h-full flex-col overflow-clip rounded-[1.5rem] bg-linear-to-br from-card via-background to-surface px-4 pt-3.5 min-[84rem]:px-3 transition-[translate,box-shadow] duration-500 ease-[var(--ease-out)] xl:hover:-translate-y-1.5 xl:hover:shadow-[0_28px_56px_-24px_rgb(0_102_255/0.5)]">
                <p className="flex min-h-9 items-center pr-12 text-[0.8125rem] leading-[1.35] font-medium text-accent">
                  {`0${index + 1}`}&ensp;{label}
                </p>
                <h3 className="mt-1.5 text-[1.125rem] leading-[1.25] font-medium tracking-[-0.015em] text-balance">
                  {title}
                </h3>
                <p className="mt-2 text-[0.8125rem] leading-[1.5] text-pretty text-muted-foreground">
                  {body}
                </p>
                {/* Pinned above the screen, so labels and screens line up across the row. */}
                <p className="mt-auto flex items-center gap-2 pt-4 text-[0.8125rem] font-medium">
                  <span
                    aria-hidden="true"
                    className="grid size-7 shrink-0 place-items-center rounded-md bg-accent text-accent-foreground"
                  >
                    <Icon className="size-3.5" />
                  </span>
                  {feature}
                </p>
                <Link
                  to={to}
                  hash={hash}
                  aria-label={`${label}: see the service`}
                  className="press absolute top-3.5 right-3.5 grid size-9 place-items-center after:absolute after:-inset-1 rounded-full border border-border bg-card hover:border-accent hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </Link>
                {/* The hidden strip below keeps the screen's edge out of sight while it lifts. */}
                <div className="mt-4 -mb-2 transition-[translate] duration-500 ease-[var(--ease-out)] xl:group-hover/card:-translate-y-2">
                  <Preview />
                </div>
              </article>
            </li>
          ))}
        </ol>

        <div className="mt-5 flex items-center gap-3 min-[84rem]:hidden">
          <span
            aria-hidden="true"
            className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/20"
          >
            <span
              ref={bar}
              className="block h-full w-1/5 rounded-full bg-white"
              style={{ translate: "calc(var(--p, 0) * 400%) 0" }}
            />
          </span>
          {([-1, 1] as const).map((direction) => {
            const Arrow = direction === 1 ? ArrowRight : ArrowLeft;
            const stopped = edge === (direction === 1 ? "end" : "start");
            return (
              <button
                key={direction}
                type="button"
                aria-label={direction === 1 ? "Next service" : "Previous service"}
                aria-disabled={stopped}
                onClick={() => move(direction)}
                className={cn(
                  "press grid size-12 place-items-center rounded-full border border-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
                  stopped ? "opacity-40" : "hover:bg-white hover:text-foreground",
                )}
              >
                <Arrow aria-hidden="true" className="size-5" />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
