/*
 * Visuals for the service pages. The booking and CRM screens are real captures of
 * the demo at /demo (audit/capture-app.mjs) and always carry a demo-data label. A preferred time is never
 * shown as a confirmed appointment, and no message is shown as sent automatically.
 */
import { Check } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { StepNumber, TextLink } from "./primitives";

const SHOTS = "/demo-shots/services/";

type Shot = {
  /** File name without extension; `${name}-phone` is the phone capture. */
  name: string;
  alt: string;
  width: number;
  height: number;
};

/**
 * One capture. On small screens `phone` swaps in the phone version of the same screen, and `small`
 * the same picture in a lighter file (`${name}-small`). An eager capture also loads at high
 * priority; pass `priority={false}` for all but the main one.
 */
function Capture({
  shot,
  phone,
  small,
  eager = false,
  priority = eager,
  className,
}: {
  shot: Shot;
  phone?: { width: number; height: number };
  small?: { width: number; height: number };
  eager?: boolean;
  priority?: boolean;
  className?: string;
}) {
  return (
    <picture>
      {phone && (
        <source
          media="(max-width: 639px)"
          srcSet={`${SHOTS}${shot.name}-phone.webp`}
          width={phone.width}
          height={phone.height}
        />
      )}
      {small && (
        <source
          media="(max-width: 639px)"
          srcSet={`${SHOTS}${shot.name}-small.webp`}
          width={small.width}
          height={small.height}
        />
      )}
      <img
        src={`${SHOTS}${shot.name}.webp`}
        alt={shot.alt}
        width={shot.width}
        height={shot.height}
        loading={eager ? "eager" : "lazy"}
        {...(priority ? { fetchPriority: "high" as const } : {})}
        decoding="async"
        className={cn("block h-auto w-full", className)}
      />
    </picture>
  );
}

function BrowserFrame({
  title,
  children,
  className,
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "frame-shadow overflow-hidden rounded-xl border border-border bg-card sm:rounded-2xl",
        className,
      )}
    >
      <div className="flex h-8 items-center gap-2.5 border-b border-line bg-secondary px-3.5 text-[0.75rem] text-muted-foreground">
        <span aria-hidden="true" className="flex gap-1.5">
          {[0, 1, 2].map((dot) => (
            <span key={dot} className="size-2 rounded-full bg-border" />
          ))}
        </span>
        <span className="min-w-0 truncate">{title}</span>
        <span className="ml-auto shrink-0">Demo data</span>
      </div>
      {children}
    </div>
  );
}

function PhoneFrame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-[1.75rem] border-[5px] border-frame bg-frame shadow-[0_24px_48px_-20px_rgb(5_22_42/0.5)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

const PHONE = { width: 702, height: 1440 };

/** One labelled demo screen with a caption, for guides. */
export function DemoFigure({
  title,
  shot,
  phone,
  caption,
}: {
  title: string;
  shot: Shot;
  phone: { width: number; height: number };
  caption: string;
}) {
  return (
    <figure>
      <BrowserFrame title={title}>
        <Capture
          shot={shot}
          phone={phone}
          className="max-sm:h-[25rem] max-sm:object-cover max-sm:object-top"
        />
      </BrowserFrame>
      <figcaption className="mt-3 text-[0.875rem]">{caption}</figcaption>
    </figure>
  );
}

/* ---------- Heroes ---------- */

export function WebsiteHeroVisual() {
  return (
    <div className="relative pr-3 pb-8 sm:pr-8 sm:pb-12">
      <BrowserFrame title="yourstudio.com">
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
      <PhoneFrame className="absolute right-0 bottom-0 w-[23%] max-sm:rounded-[1rem] max-sm:border-[3px]">
        <Capture
          eager
          priority={false}
          small={{ width: 240, height: 492 }}
          shot={{ name: "website-home-phone", alt: "The same website on a phone", ...PHONE }}
        />
      </PhoneFrame>
    </div>
  );
}

/** The three parts of the free trial: website, booking form on a phone, and the CRM. */
export function TrialHeroVisual() {
  return (
    <div>
      <div className="relative pb-[21%]">
        <BrowserFrame title="yourstudio.com" className="mr-[7%]">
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
        <BrowserFrame title="Dashboard" className="absolute right-0 bottom-0 w-[60%]">
          <Capture
            eager
            priority={false}
            shot={{
              name: "app-enquiry",
              alt: "Example dashboard with one booking request: the customer, the vehicle and its status",
              width: 1600,
              height: 1000,
            }}
          />
        </BrowserFrame>
        <PhoneFrame className="absolute bottom-0 left-[5%] w-[22%] max-sm:rounded-[1rem] max-sm:border-[3px]">
          <Capture
            eager
            priority={false}
            shot={{
              name: "app-time-phone",
              alt: "Example booking form on a phone, asking for a preferred day and time",
              ...PHONE,
            }}
          />
        </PhoneFrame>
      </div>
      <p className="mt-4 text-[0.8125rem] text-muted-foreground">
        Example screens with sample data.
      </p>
    </div>
  );
}

export function BookingHeroVisual() {
  return (
    <div className="relative overflow-clip rounded-[1.5rem] bg-surface px-5 pt-7 sm:px-10 sm:pt-10">
      <p className="mb-5 text-center text-[0.75rem] text-muted-foreground sm:mb-7">
        Example booking request, demo data
      </p>
      <div className="mx-auto grid max-w-[30rem] grid-cols-2 gap-4 sm:gap-7">
        {/* Both phones run off the bottom; height follows width, so the capture always fills them. */}
        <PhoneFrame className="aspect-[10/18] rounded-b-none border-b-0">
          <Capture
            eager
            shot={{
              name: "app-vehicle-phone",
              alt: "Booking form asking for the vehicle, filled in for a 2022 Porsche 911 Carrera",
              ...PHONE,
            }}
          />
        </PhoneFrame>
        <PhoneFrame className="mt-8 h-0 min-h-[calc(100%-2rem)] rounded-b-none border-b-0 sm:mt-12 sm:min-h-[calc(100%-3rem)]">
          <Capture
            eager
            shot={{
              name: "app-time-phone",
              alt: "Booking form asking for a preferred day and time, with a note that the shop confirms the time",
              ...PHONE,
            }}
          />
        </PhoneFrame>
      </div>
    </div>
  );
}

export function FollowUpHeroVisual() {
  return (
    <BrowserFrame title="Tasks & Reminders">
      <Capture
        eager
        phone={PHONE}
        className="max-sm:h-[25rem] max-sm:object-cover max-sm:object-top"
        shot={{
          name: "app-follow-ups",
          alt: "Tasks and reminders in the CRM demo: what is overdue or due today, the customer and request it belongs to, and buttons to message, reschedule or finish it",
          width: 1600,
          height: 1000,
        }}
      />
    </BrowserFrame>
  );
}

/** What a complete listing tells a customer. Drawn in our own style, not as a copy of Google's. */
const LISTING = [
  ["Business type", "Studio and mobile detailing"],
  ["Services", "Ceramic coating, paint correction, interior detailing"],
  ["Location", "Studio address and the areas served"],
  ["Hours", "When someone is there to help"],
  ["Photos", "Recent finished vehicles"],
  ["Next step", "Link to request a quote"],
] as const;

export function VisibilityHeroVisual() {
  return (
    <BrowserFrame title="Business listing checklist">
      <div className="p-5 sm:p-7">
        <p className="text-[1.125rem] font-medium tracking-[-0.01em]">Your Studio</p>
        <dl className="mt-4 divide-y divide-line border-t border-line">
          {LISTING.map(([term, value]) => (
            <div key={term} className="grid grid-cols-[1.25rem_1fr] gap-x-3 py-3 sm:py-3.5">
              <span
                aria-hidden="true"
                className="mt-0.5 grid size-5 place-items-center rounded-full bg-accent text-accent-foreground"
              >
                <Check className="size-3" strokeWidth={3} />
              </span>
              <div className="grid gap-x-4 sm:grid-cols-[8rem_1fr]">
                <dt className="text-[0.875rem] text-muted-foreground">{term}</dt>
                <dd className="text-[0.9375rem] font-medium">{value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </div>
    </BrowserFrame>
  );
}

/* ---------- Tabs: one screen of an example at a time ---------- */

type Tab = {
  tab: string;
  /** Title in the browser frame. */
  frame: string;
  note: string;
  visual: ReactNode;
};

function VisualTabs({ label, tabs }: { label: string; tabs: readonly Tab[] }) {
  const [shown, setShown] = useState(0);
  return (
    <div>
      <div
        role="group"
        aria-label={label}
        className="flex rounded-full border border-border bg-card p-1 sm:inline-flex"
      >
        {tabs.map(({ tab }, index) => (
          <button
            key={tab}
            type="button"
            aria-pressed={index === shown}
            onClick={() => setShown(index)}
            className={cn(
              "min-h-11 flex-auto rounded-full px-2 text-[0.8125rem] leading-tight font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-5 sm:text-[0.9375rem]",
              index === shown
                ? "bg-frame text-white"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {tab}
          </button>
        ))}
      </div>
      <BrowserFrame title={tabs[shown]?.frame ?? ""} className="mt-5">
        {/* All share one cell, so changing tab fades in place. */}
        <div className="grid">
          {tabs.map(({ tab, visual }, index) => (
            <div
              key={tab}
              className={cn(
                "[grid-area:1/1] transition-[opacity,visibility] duration-500 ease-[var(--ease-out)]",
                index !== shown && "invisible opacity-0",
              )}
            >
              {visual}
            </div>
          ))}
        </div>
      </BrowserFrame>
      <p aria-live="polite" className="mt-4 text-[0.9375rem] text-pretty text-muted-foreground">
        {tabs[shown]?.note}
      </p>
    </div>
  );
}

function WebsiteShot({ name, alt }: { name: string; alt: string }) {
  return (
    <Capture shot={{ name, alt, width: 1568, height: 980 }} phone={{ width: 780, height: 1040 }} />
  );
}

const PACKAGES_SHOT = (
  <WebsiteShot
    name="website-packages"
    alt="Three service packages with a photo, what is included, a starting price and a button to get a quote"
  />
);

const WEBSITE_TABS: readonly Tab[] = [
  {
    tab: "Packages and prices",
    frame: "yourstudio.com",
    note: "Each service shows what's included, a starting price and how to ask for a quote.",
    visual: PACKAGES_SHOT,
  },
  {
    tab: "Service page",
    frame: "yourstudio.com",
    note: "Bigger services get their own page, so customers understand them before they enquire.",
    visual: (
      <WebsiteShot
        name="website-service"
        alt="Ceramic coating page with a photo, a short explanation, the starting price, the usual time and a quote button"
      />
    ),
  },
  {
    tab: "Past work",
    frame: "yourstudio.com",
    note: "Finished vehicles, grouped by service, so customers can find work like theirs.",
    visual: (
      <WebsiteShot
        name="website-work"
        alt="Gallery of finished vehicles that can be filtered by service"
      />
    ),
  },
];

export function WebsiteExample() {
  return <VisualTabs label="Pages of the example website" tabs={WEBSITE_TABS} />;
}

const BOOKING_STEPS = [
  {
    name: "app-vehicle-phone",
    alt: "Booking form asking for the vehicle, filled in for a 2022 Porsche 911 Carrera",
  },
  { name: "app-time-phone", alt: "Booking form asking for a preferred day and time" },
  { name: "app-review-phone", alt: "Summary of the booking request, ready to send" },
] as const;

const TRIAL_TABS: readonly Tab[] = [
  {
    tab: "Landing page",
    frame: "yourstudio.com",
    note: "Your services explained clearly, with one obvious way to book.",
    visual: PACKAGES_SHOT,
  },
  {
    tab: "Booking",
    frame: "Booking request",
    note: "Customers add their vehicle, pick a preferred time and check the details before sending.",
    visual: (
      // The phones run off the bottom. Phones-size screens have room for the last two.
      <div className="flex h-full gap-4 overflow-hidden bg-surface px-5 pt-7 [contain:size] sm:gap-8 sm:px-[8%] sm:pt-10">
        {BOOKING_STEPS.map((step, index) => (
          <PhoneFrame
            key={step.name}
            className={cn("h-max min-w-0 flex-1", index === 0 && "max-sm:hidden")}
          >
            <Capture shot={{ ...step, ...PHONE }} />
          </PhoneFrame>
        ))}
      </div>
    ),
  },
  {
    tab: "Basic CRM",
    frame: "Dashboard",
    note: "Each request arrives in your dashboard with the customer, the vehicle and its status.",
    visual: (
      <Capture
        phone={PHONE}
        className="max-sm:aspect-[3/4] max-sm:object-cover max-sm:object-top"
        shot={{
          name: "app-enquiry",
          alt: "The same request in the dashboard: status New, the customer, the vehicle and the next step",
          width: 1600,
          height: 1000,
        }}
      />
    ),
  },
];

/** The three parts of the free trial, as they look in the demo. */
export function TrialExample() {
  return <VisualTabs label="Parts of the free trial" tabs={TRIAL_TABS} />;
}

/* ---------- Booking: one request, seen from both sides ---------- */

const REQUEST = [
  ["Service", "Ceramic coating"],
  ["Vehicle", "2022 Porsche 911 Carrera"],
  ["Photos", "3 attached"],
  ["Time", "Requested, not confirmed"],
] as const;

function SideTitle({ number, children }: { number: number; children: ReactNode }) {
  return (
    <h3 className="mb-4 flex items-center gap-3 font-medium">
      <span
        aria-hidden="true"
        className="grid size-7 shrink-0 place-items-center rounded-full bg-accent text-[0.8125rem] text-accent-foreground"
      >
        {number}
      </span>
      {children}
    </h3>
  );
}

export function BookingExample() {
  return (
    <div>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-y border-border py-5 lg:grid-cols-4">
        {REQUEST.map(([term, value]) => (
          <div key={term}>
            <dt className="text-[0.8125rem] text-muted-foreground">{term}</dt>
            <dd className="mt-0.5 font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-8 grid gap-10 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-12">
        <div>
          <SideTitle number={1}>The customer sends it</SideTitle>
          <PhoneFrame className="mx-auto w-full max-w-[15rem] lg:mx-0 lg:max-w-none">
            <Capture
              shot={{
                name: "app-review-phone",
                alt: "Request summary on a phone: ceramic coating, 2022 Porsche 911 Carrera, three photos and a preferred time, ready to send",
                ...PHONE,
              }}
            />
          </PhoneFrame>
        </div>
        <div>
          <SideTitle number={2}>You see it in the dashboard</SideTitle>
          <BrowserFrame title="Shop dashboard">
            <Capture
              phone={PHONE}
              className="max-sm:h-[27rem] max-sm:object-cover max-sm:object-top"
              shot={{
                name: "app-enquiry",
                alt: "The same request in the CRM: status New, the customer, the vehicle and photos, and the next step, Review request",
                width: 1600,
                height: 1000,
              }}
            />
          </BrowserFrame>
          <p className="mt-4 max-w-[38rem] text-[0.9375rem] text-pretty text-muted-foreground">
            The time is a preference. Nothing is booked until you review the request and confirm it.
          </p>
          <TextLink to="/demo/crm" className="mt-2 min-h-11">
            Open the CRM demo
          </TextLink>
        </div>
      </div>
    </div>
  );
}

/* ---------- Follow-ups: one quote, step by step ---------- */

const TRAIL = [
  {
    step: "Quote sent",
    status: "Quote sent",
    next: "Plan a check-in",
    log: "Ceramic coating quote marked as sent",
  },
  {
    step: "Waiting for a reply",
    status: "Awaiting response",
    next: "Follow up on Saturday",
    log: "Follow-up planned for Saturday",
  },
  {
    step: "Follow-up due",
    status: "Follow-up due",
    next: "Contact Hannah today",
    log: "No reply yet, follow-up is due",
  },
  {
    step: "Follow-up done",
    status: "Followed up",
    next: "Wait for the reply",
    log: "Shop messaged Hannah and marked it done",
  },
  {
    step: "Reply recorded",
    status: "Customer replied",
    next: "Agree a time",
    log: "Reply added: wants to go ahead",
  },
] as const;

export function FollowUpExample() {
  const [at, setAt] = useState(3);
  const now = TRAIL[at] ?? TRAIL[0];
  return (
    <div className="grid gap-8 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-14">
      <ol className="relative">
        {TRAIL.map(({ step }, index) => {
          const current = index === at;
          return (
            <li key={step} className="relative">
              {index < TRAIL.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 left-[1.0625rem] h-full w-0.5 bg-border"
                >
                  <span
                    className={cn(
                      "block h-full origin-top bg-accent transition-[scale] duration-500 ease-[var(--ease-out)]",
                      index >= at && "scale-y-0",
                    )}
                  />
                </span>
              )}
              <button
                type="button"
                aria-pressed={current}
                onClick={() => setAt(index)}
                className="group relative flex min-h-12 w-full items-center gap-4 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:min-h-14"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "grid size-9 shrink-0 place-items-center rounded-full border bg-background text-[0.8125rem] font-medium transition-[background-color,border-color,color,box-shadow] duration-300 group-hover:border-accent",
                    current
                      ? "border-accent bg-accent text-accent-foreground shadow-[0_0_0_5px_rgb(0_102_255/0.12)]"
                      : index < at
                        ? "border-accent text-accent"
                        : "text-muted-foreground",
                  )}
                >
                  {index < at ? <Check className="size-4" /> : <StepNumber value={index + 1} />}
                </span>
                <span
                  className={cn(
                    "text-[1.0625rem] font-medium transition-colors duration-200 group-hover:text-foreground",
                    !current && "text-muted-foreground",
                  )}
                >
                  {step}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="rounded-[1.5rem] bg-surface p-3 sm:p-8">
        <div className="frame-shadow mx-auto max-w-[34rem] rounded-2xl border border-line bg-card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-[1.125rem] font-medium tracking-[-0.01em]">Hannah Brooks</h3>
              <p className="mt-0.5 text-[0.875rem] text-muted-foreground">
                2023 Tesla Model 3, ceramic coating, $860
              </p>
            </div>
            <span className="shrink-0 text-[0.75rem] text-muted-foreground">Demo data</span>
          </div>
          <dl aria-live="polite" className="mt-5 grid grid-cols-2 gap-3">
            {[
              ["Status", now.status],
              ["Next action", now.next],
            ].map(([term, value]) => (
              <div key={term} className="rounded-xl bg-accent/8 px-3.5 py-3">
                <dt className="text-[0.75rem] text-muted-foreground">{term}</dt>
                <dd
                  key={value}
                  className="hero-rise mt-0.5 text-[0.9375rem] leading-snug font-medium"
                >
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 text-[0.8125rem] font-medium">History</p>
          {/* Every line keeps its place, so the card does not change height. */}
          <ol className="mt-2 divide-y divide-line border-t border-line text-[0.875rem]">
            {TRAIL.map(({ log }, index) => (
              <li
                key={log}
                className={cn(
                  "flex items-start gap-2.5 py-2.5 transition-[opacity,visibility] duration-300",
                  index > at && "invisible opacity-0",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-[0.4375rem] size-1.5 shrink-0 rounded-full",
                    index === at ? "bg-accent" : "bg-border",
                  )}
                />
                {log}
              </li>
            ))}
          </ol>
        </div>
        <p className="mt-4 text-center">
          <TextLink to="/demo/crm/follow-ups" className="min-h-11">
            See the task list in the CRM demo
          </TextLink>
        </p>
      </div>
    </div>
  );
}

/* ---------- Google visibility: one business in three places ---------- */

const PLACES = [
  {
    title: "Business Profile",
    services: "Ceramic coating, listed as a service",
    role: "Helps nearby customers find and contact the studio.",
  },
  {
    title: "Website",
    services: "Ceramic coating, with its own page",
    role: "Explains the work, shows photos and takes the request.",
  },
  {
    title: "Directory listing",
    services: "Ceramic coating, in the description",
    role: "Confirms the same details somewhere else.",
  },
] as const;

export function VisibilityExample() {
  return (
    <ul className="grid gap-4 lg:grid-cols-3 lg:gap-6">
      {PLACES.map(({ title, services, role }) => (
        <li
          key={title}
          className="flex flex-col rounded-2xl border border-border bg-card p-5 sm:p-6"
        >
          <h3 className="text-[1.125rem] font-medium tracking-[-0.01em]">{title}</h3>
          <dl className="mt-4 space-y-3 border-t border-line pt-4 text-[0.9375rem]">
            {[
              ["Name", "Your Studio"],
              ["Area", "Your city and nearby suburbs"],
              ["Service", services],
              ["Contact", "The same phone number and website"],
            ].map(([term, value]) => (
              <div key={term}>
                <dt className="text-[0.8125rem] text-muted-foreground">{term}</dt>
                <dd className="mt-0.5 font-medium">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-auto pt-5 text-[0.9375rem] text-pretty text-muted-foreground">{role}</p>
        </li>
      ))}
    </ul>
  );
}
