/*
 * Product screens for /free-trial. All are real captures of the example website and the demo at
 * /demo, with sample data. Each screen appears once on the page. Small screens get a phone capture
 * of the same screen, never a shrunken dashboard.
 */
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";
import { BrowserFrame, Capture, PhoneFrame } from "./service-visuals";

const PHONE = { width: 702, height: 1440 };

/** Fills a frame whose height is set by something else. */
const FILL = "absolute inset-0 h-full object-cover object-top";

/* ---------- Hero: one composition of website, booking form and CRM ---------- */

/** Phones show the website with the booking form over its corner, and meet the CRM further down. */
export function TrialHeroVisual() {
  return (
    <figure>
      <div className="relative grid gap-3 max-sm:pr-3 max-sm:pb-12 sm:grid-cols-[2fr_3fr] sm:gap-4">
        <BrowserFrame title="yourstudio.com" className="sm:col-span-2">
          <Capture
            eager
            small={{ width: 960, height: 600 }}
            className="sm:aspect-[16/9] sm:object-cover sm:object-bottom"
            shot={{
              name: "website-home",
              alt: "Example detailing website: a black coupe under studio lights, with buttons to explore services or request a quote",
              width: 1568,
              height: 980,
            }}
          />
        </BrowserFrame>
        <PhoneFrame className="absolute right-0 bottom-0 w-[30%] rounded-[1rem] border-[3px] sm:hidden">
          <Capture
            eager
            priority={false}
            shot={{
              name: "app-time-phone",
              alt: "Example booking form on a phone, with a calendar to choose a preferred day",
              ...PHONE,
            }}
          />
        </PhoneFrame>
        {/* Lazy, so phones never download what they don't show. */}
        <BrowserFrame title="Booking" className="max-sm:hidden">
          <div className="relative h-52 xl:h-56">
            <Capture
              className={FILL}
              shot={{
                name: "app-calendar",
                alt: "Example booking form with a calendar to choose a preferred day",
                width: 702,
                height: 950,
              }}
            />
          </div>
        </BrowserFrame>
        <BrowserFrame title="Customers" className="max-sm:hidden">
          <div className="relative h-52 xl:h-56">
            <Capture
              className={FILL}
              shot={{
                name: "app-customer-list",
                alt: "Example CRM: a list of customers with their vehicle, phone number and number of requests",
                width: 760,
                height: 584,
              }}
            />
          </div>
        </BrowserFrame>
      </div>
      <figcaption className="mt-3 text-[0.875rem] text-muted-foreground">
        Example screens with sample data. Yours will carry your name and services.
      </figcaption>
    </figure>
  );
}

/* ---------- What's included: one screen for each deliverable ---------- */

export function WebsiteShot() {
  return (
    <Capture
      phone={{ width: 754, height: 586 }}
      className="md:absolute md:inset-0 md:h-full md:object-cover md:object-left-top"
      shot={{
        name: "website-gallery",
        alt: "Example landing page section: a gallery of finished work, sorted by service",
        width: 1568,
        height: 804,
      }}
    />
  );
}

export function BookingShot() {
  return (
    <PhoneFrame className="mx-auto w-[15rem] max-w-full">
      <Capture
        shot={{
          name: "app-sent-phone",
          alt: "Booking form after sending: a summary of the request with its reference, time, vehicle and service",
          ...PHONE,
        }}
      />
    </PhoneFrame>
  );
}

export function CrmShot() {
  return (
    <div className="mx-auto w-[17.5rem] max-w-full overflow-hidden rounded-xl border border-border">
      <Capture
        shot={{
          name: "app-customer-phone",
          alt: "Customer record with phone number, preferred contact, email address and last appointment",
          width: 760,
          height: 950,
        }}
      />
    </div>
  );
}

/* ---------- Showcase: the three products behind three tabs ---------- */

const BOOKING_STEPS = [
  {
    title: "Choose a service",
    shot: "app-services-phone",
    alt: "Booking form with ceramic coating selected from a list of services",
  },
  {
    title: "Add the vehicle",
    shot: "app-vehicle-phone",
    alt: "Booking form asking for the vehicle: coupe, sedan, SUV, large SUV or van, or pickup truck",
  },
  {
    title: "Send the request",
    shot: "app-review-phone",
    alt: "Summary of the booking request with a button to send it",
  },
] as const;

/** `eager` loads a closed panel's screens too, so they are there when its tab opens. */
type PanelProps = { eager: boolean };

function WebsitePanel({ eager }: PanelProps) {
  return (
    <BrowserFrame title="yourstudio.com" className="border-ink-border">
      <Capture
        eager={eager}
        priority={false}
        phone={{ width: 780, height: 1040 }}
        shot={{
          name: "website-packages",
          alt: "Example landing page section: three detailing services with a photo, what is included, a starting price and a button",
          width: 1568,
          height: 980,
        }}
      />
    </BrowserFrame>
  );
}

function BookingPanel({ eager }: PanelProps) {
  return (
    // Phones swipe through the screens at a readable size; wider screens show all three.
    <ol
      tabIndex={0}
      aria-label="How a customer requests an appointment, in three screens"
      className="flex snap-x snap-mandatory scroll-px-[var(--page-gutter)] gap-5 overflow-x-auto overscroll-x-contain rounded-sm [scrollbar-width:none] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--brand-blue-soft)] max-md:-mx-[var(--page-gutter)] max-md:px-[var(--page-gutter)] md:grid md:grid-cols-3 md:gap-6 md:overflow-visible xl:gap-10 [&::-webkit-scrollbar]:hidden"
    >
      {BOOKING_STEPS.map(({ title, shot, alt }) => (
        <li key={title} className="w-[72%] max-w-[17rem] shrink-0 snap-start md:w-auto">
          <PhoneFrame className="border-ink-border">
            <Capture eager={eager} priority={false} shot={{ name: shot, alt, ...PHONE }} />
          </PhoneFrame>
          <p className="mt-3 text-center text-[0.9375rem] font-medium">{title}</p>
        </li>
      ))}
    </ol>
  );
}

function CrmPanel({ eager }: PanelProps) {
  return (
    <BrowserFrame title="Booking requests" className="border-ink-border">
      <Capture
        eager={eager}
        priority={false}
        phone={PHONE}
        className="max-sm:aspect-[4/5] max-sm:object-cover max-sm:object-bottom"
        shot={{
          name: "app-requests",
          alt: "Dashboard with booking requests: customer, vehicle, service, preferred date, status and next action",
          width: 1600,
          height: 1000,
        }}
      />
    </BrowserFrame>
  );
}

const TABS = [
  {
    id: "website",
    label: "Website",
    title: "Shows what you do.",
    body: "Your website presents your business and your services, and leads each visitor to book or get in touch.",
    Panel: WebsitePanel,
  },
  {
    id: "booking",
    label: "Online Booking",
    title: "Takes the request.",
    body: "Customers select a service, add their vehicle and ask for a date and time. You decide which requests to confirm.",
    Panel: BookingPanel,
  },
  {
    id: "crm",
    label: "CRM Dashboard",
    title: "Keeps track of it.",
    body: "Each request arrives with the customer, vehicle and service. Open a record, confirm the time and update the status.",
    Panel: CrmPanel,
  },
] as const;

/** For a navy band. */
export function TrialShowcase() {
  const [open, setOpen] = useState(0);
  const [near, setNear] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!root.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      setNear(true);
      observer.disconnect();
    });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  const onKeyDown = (event: KeyboardEvent) => {
    const last = TABS.length - 1;
    const next = {
      ArrowRight: open === last ? 0 : open + 1,
      ArrowLeft: open === 0 ? last : open - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setOpen(next);
    tabs.current[next]?.focus();
  };

  return (
    <div ref={root}>
      {/* Without JavaScript the tabs do nothing, so every panel shows. */}
      <noscript>
        <style>{".trial-panel{display:grid!important;margin-bottom:3rem}"}</style>
      </noscript>
      <div
        role="tablist"
        aria-label="Parts of your setup"
        className="grid grid-cols-3 border-b border-ink-border sm:flex sm:gap-10"
      >
        {TABS.map(({ id, label }, index) => (
          <button
            key={id}
            ref={(node) => {
              tabs.current[index] = node;
            }}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-controls={`panel-${id}`}
            aria-selected={index === open}
            tabIndex={index === open ? 0 : -1}
            onClick={() => setOpen(index)}
            onKeyDown={onKeyDown}
            className={cn(
              "-mb-px min-h-14 border-b-2 px-1 py-2 text-[0.9375rem] leading-snug font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--brand-blue-soft)] sm:text-[1.125rem]",
              index === open
                ? "border-[var(--brand-blue-soft)] text-ink-foreground"
                : "border-transparent text-ink-muted hover:text-ink-foreground",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mt-7 lg:mt-10">
        {TABS.map(({ id, title, body, Panel }, index) => (
          <div
            key={id}
            role="tabpanel"
            id={`panel-${id}`}
            aria-labelledby={`tab-${id}`}
            className={cn(
              "trial-panel grid gap-x-12 gap-y-6 lg:grid-cols-12",
              index !== open && "hidden",
            )}
          >
            <div className="lg:col-span-4">
              <h3 className="type-title">{title}</h3>
              <p className="mt-3 max-w-[34rem] text-pretty text-ink-muted">{body}</p>
            </div>
            <div className="min-w-0 lg:col-span-8">
              <Panel eager={near} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
