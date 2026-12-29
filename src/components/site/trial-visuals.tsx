/*
 * Product screens for /free-trial. All are real captures of the example website and the demo at
 * /demo, with sample data. Small screens get a phone capture of the same screen, never a shrunken
 * dashboard.
 */
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { StepNumber } from "./primitives";
import { BrowserFrame, Capture, PhoneFrame } from "./service-visuals";

const PHONE = { width: 702, height: 1440 };

/** Fills a frame whose height is set by something else, showing the top of the screen. */
const FILL = "absolute inset-0 h-full object-cover object-top";

/* ---------- Hero: website, booking form and CRM side by side ---------- */

/**
 * One row on wide screens, the website over the other two on tablets. Phones show the website
 * with the booking form over its corner, and meet the CRM further down at a readable size.
 */
export function TrialHeroVisual() {
  return (
    <div>
      <div className="relative grid gap-4 max-sm:pr-3 max-sm:pb-12 sm:grid-cols-[12.5rem_minmax(0,1fr)] sm:gap-5 lg:grid-cols-[minmax(0,1.62fr)_minmax(0,0.52fr)_minmax(0,1fr)] lg:gap-6">
        <BrowserFrame title="yourstudio.com" className="sm:max-lg:col-span-2">
          <Capture
            eager
            small={{ width: 960, height: 600 }}
            shot={{
              name: "website-home",
              alt: "Example detailing website: a black coupe under studio lights, with buttons to explore services or request a quote",
              width: 1568,
              height: 980,
            }}
          />
        </BrowserFrame>
        <PhoneFrame className="max-sm:absolute max-sm:right-0 max-sm:bottom-0 max-sm:w-[30%] max-sm:rounded-[1rem] max-sm:border-[3px] lg:relative">
          <Capture
            eager
            priority={false}
            className="lg:absolute lg:inset-0 lg:h-full lg:object-cover lg:object-bottom"
            shot={{
              name: "app-services-phone",
              alt: "Example booking form on a phone, with ceramic coating selected from a list of services",
              ...PHONE,
            }}
          />
        </PhoneFrame>
        {/* Lazy, so phones never download what they don't show. */}
        <BrowserFrame title="Customers" className="flex flex-col max-sm:hidden">
          <div className="relative grow">
            <Capture
              className={FILL}
              shot={{
                name: "app-customers",
                alt: "Example CRM: a list of customers with their vehicle, phone number and number of requests",
                width: 760,
                height: 860,
              }}
            />
          </div>
        </BrowserFrame>
      </div>
      <p className="mt-4 text-[0.8125rem] text-muted-foreground">
        Example screens with sample data. Yours will carry your name, services and photos.
      </p>
    </div>
  );
}

/* ---------- What's included: one screen for each part ---------- */

export function LandingPageShot() {
  return (
    <BrowserFrame title="yourstudio.com">
      <Capture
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

/** Same size for the booking and CRM screens, which run off its bottom edge. */
function Stage({ children }: { children: ReactNode }) {
  return (
    <div className="aspect-square overflow-clip rounded-xl bg-surface px-[7%] pt-[7%] [contain:size] sm:rounded-2xl md:aspect-[4/3]">
      {children}
    </div>
  );
}

export function BookingShot() {
  return (
    <Stage>
      <div className="mx-auto flex max-w-[17rem] gap-[7%] md:max-w-[30rem]">
        <PhoneFrame className="h-max min-w-0 flex-1 max-md:hidden">
          <Capture
            shot={{
              name: "app-vehicle-phone",
              alt: "Booking form asking for the vehicle: coupe, sedan, SUV, large SUV or van, or pickup truck",
              ...PHONE,
            }}
          />
        </PhoneFrame>
        <PhoneFrame className="h-max min-w-0 flex-1">
          <Capture
            shot={{
              name: "app-time-phone",
              alt: "Booking form asking for a preferred day and time, with a month calendar",
              ...PHONE,
            }}
          />
        </PhoneFrame>
      </div>
    </Stage>
  );
}

export function CrmShot() {
  return (
    <Stage>
      <BrowserFrame title="Customer record">
        <Capture
          phone={{ width: 760, height: 950 }}
          shot={{
            name: "app-customer",
            alt: "Customer record with phone number, email address, vehicle and the latest booking request, marked New",
            width: 1312,
            height: 984,
          }}
        />
      </BrowserFrame>
    </Stage>
  );
}

/* ---------- Demo: both sides of the same system ---------- */

const CUSTOMER_STEPS = [
  {
    title: "Explore the website",
    shot: "website-home-phone",
    alt: "The example detailing website on a phone",
  },
  {
    title: "Select a service",
    shot: "app-services-phone",
    alt: "Booking form with ceramic coating selected",
  },
  {
    title: "Submit a request",
    shot: "app-review-phone",
    alt: "Summary of the booking request with a button to send it",
  },
] as const;

const BUSINESS_STEPS = [
  { title: "Open your dashboard", body: "Everything is in one place, on a computer or phone." },
  { title: "Review new requests", body: "See the customer, vehicle, service and preferred time." },
  { title: "Update the status", body: "Mark each booking as it moves from new to completed." },
  { title: "Find any customer", body: "Contact details, vehicles and past bookings together." },
] as const;

const SIDES = ["Customer Booking Experience", "Business CRM Dashboard"] as const;

function StepTitle({ index, children }: { index: number; children: string }) {
  return (
    <span className="flex items-baseline gap-2.5 text-[1.0625rem] leading-snug font-medium">
      <span aria-hidden="true" className="text-[var(--brand-blue-soft)] tabular-nums">
        <StepNumber value={index + 1} />
      </span>
      {children}
    </span>
  );
}

function CustomerSide() {
  return (
    // Phones swipe through the screens at a readable size; wider screens show all three.
    <ol
      tabIndex={0}
      aria-label="How a customer books, in three screens"
      className="flex snap-x snap-mandatory scroll-px-[var(--page-gutter)] gap-5 overflow-x-auto overscroll-x-contain rounded-sm [scrollbar-width:none] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--brand-blue-soft)] max-md:-mx-[var(--page-gutter)] max-md:px-[var(--page-gutter)] md:grid md:grid-cols-3 md:gap-8 md:overflow-visible lg:gap-14 [&::-webkit-scrollbar]:hidden"
    >
      {CUSTOMER_STEPS.map(({ title, shot, alt }, index) => (
        <li
          key={title}
          className="w-[68%] max-w-[17rem] shrink-0 snap-start md:w-auto md:max-w-none"
        >
          <StepTitle index={index}>{title}</StepTitle>
          <PhoneFrame className="mt-4 max-w-[17rem] border-ink-border">
            <Capture shot={{ name: shot, alt, ...PHONE }} />
          </PhoneFrame>
        </li>
      ))}
    </ol>
  );
}

function BusinessSide() {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-12">
      <div>
        <BrowserFrame title="Booking requests" className="border-ink-border max-sm:hidden">
          <Capture
            shot={{
              name: "app-requests",
              alt: "Dashboard with a table of booking requests: customer, vehicle, service, preferred date, status and next action",
              width: 1600,
              height: 1000,
            }}
          />
        </BrowserFrame>
        <PhoneFrame className="mx-auto max-w-[17rem] border-ink-border sm:hidden">
          <Capture
            shot={{
              name: "app-requests-phone",
              alt: "Dashboard on a phone with a list of booking requests and their status",
              ...PHONE,
            }}
          />
        </PhoneFrame>
      </div>
      <ol className="grid content-start border-t border-ink-border sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-1">
        {BUSINESS_STEPS.map(({ title, body }, index) => (
          <li key={title} className="border-b border-ink-border py-4 lg:py-5">
            <StepTitle index={index}>{title}</StepTitle>
            <p className="mt-1 text-[0.9375rem] text-pretty text-ink-muted">{body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Two-way switch between the customer's side and the business's side. For a navy band. */
export function TrialDemo() {
  const [side, setSide] = useState(0);
  return (
    <div>
      {/* Without JavaScript the switch does nothing, so both sides show. */}
      <noscript>
        <style>{".trial-side{display:block!important;margin-top:3rem}"}</style>
      </noscript>
      <div
        role="group"
        aria-label="Choose a side of the demo"
        className="grid grid-cols-2 border-b border-ink-border sm:flex sm:gap-10"
      >
        {SIDES.map((name, index) => (
          <button
            key={name}
            type="button"
            aria-pressed={index === side}
            onClick={() => setSide(index)}
            className={cn(
              "-mb-px min-h-14 border-b-2 px-1 py-2 text-left text-[0.9375rem] leading-snug font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--brand-blue-soft)] sm:text-[1.125rem]",
              index === side
                ? "border-[var(--brand-blue-soft)] text-ink-foreground"
                : "border-transparent text-ink-muted hover:text-ink-foreground",
            )}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="mt-8 lg:mt-10">
        {[CustomerSide, BusinessSide].map((Side, index) => (
          <div key={SIDES[index]} className={cn("trial-side", index !== side && "hidden")}>
            <Side />
          </div>
        ))}
      </div>
    </div>
  );
}
