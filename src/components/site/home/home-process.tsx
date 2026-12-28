import { CalendarClock, Camera, Check, Globe, MessagesSquare, type LucideIcon } from "lucide-react";
import { useState, type ComponentType, type CSSProperties, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import {
  BookingPreview,
  CrmPreview,
  WebsitePreview,
} from "@/components/site/home/service-previews";
import { StepNumber } from "@/components/site/primitives";
import { useRevealState } from "@/lib/use-reveal-state";
import { cn } from "@/lib/utils";

const STEPS: readonly {
  name: string;
  title: string;
  body: string;
  you: string;
  outcome: string;
  Preview: ComponentType;
}[] = [
  {
    name: "Understand",
    title: "First, we look at how you handle enquiries today.",
    body: "We review your website, social pages, services and current booking process to understand how customers discover your business and get in touch.",
    you: "Your website or Instagram page, service list, pricing and a quick overview of how you currently handle enquiries.",
    outcome: "A clear picture of your current setup and what needs improving.",
    Preview: SetupReview,
  },
  {
    name: "Plan",
    title: "We map out what your customers and business actually need.",
    body: "We plan your website, service pages, quote requests, booking experience and customer-management requirements based on your workflow.",
    you: "Review and approve the proposed features, project scope, price and timeline.",
    outcome: "A clear project plan before development starts.",
    Preview: ProjectPlan,
  },
  {
    name: "Build",
    title: "We build the experience your customers will use.",
    body: "We design and develop your website, booking flow and agreed customer-management features. We also configure the integrations and follow-up steps included in your project.",
    you: "Provide any remaining content and feedback, then review and test the experience before launch.",
    outcome: "A tested website and agreed booking system, ready for launch.",
    Preview: BuildScreens,
  },
  {
    name: "Launch",
    title: "Get everything ready for real customers.",
    body: "We complete final checks, publish the website, verify the booking journey and hand over the agreed accounts and system access.",
    you: "Give final approval and make sure you can access and manage the delivered setup.",
    outcome: "Your new website and booking experience are live and ready to use.",
    Preview: LaunchChecklist,
  },
];

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/**
 * Four-step navigator. Wide screens: steps in a row over one shared panel, whose hidden panels
 * keep their space so choosing a step never moves the page. Phones and tablets: a vertical list
 * with the chosen step open. Without JS every step is shown.
 */
export function HomeProcess() {
  const header = useRevealState<HTMLDivElement>();
  const list = useRevealState<HTMLDivElement>(0.1);
  const [active, setActive] = useState(0);
  // The first panel is already on the page, so only later ones animate in.
  const [used, setUsed] = useState(false);

  const choose = (event: MouseEvent<HTMLButtonElement>, index: number) => {
    const button = event.currentTarget;
    const before = button.getBoundingClientRect().top;
    flushSync(() => {
      setActive(index);
      setUsed(true);
    });
    // In the stacked list a step closing above would pull the tapped one off the screen.
    window.scrollBy({ top: button.getBoundingClientRect().top - before, behavior: "instant" });
  };

  return (
    <section
      id="how-it-works"
      aria-labelledby="process-title"
      className="scroll-mt-20 border-t border-border"
    >
      <noscript>
        <style>
          {
            ".process-panel{display:block!important;visibility:visible!important;grid-area:auto/1/auto/-1!important}"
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
              className="fade-item mb-4 flex items-center gap-2.5 text-[0.6875rem] font-medium tracking-[0.07em] text-frame uppercase sm:text-[0.75rem] sm:tracking-[0.14em]"
              style={d(0)}
            >
              <span aria-hidden="true" className="h-px w-6 shrink-0 bg-accent" />
              How we work
            </p>
            <h2 id="process-title" className="fade-item max-w-[24ch] type-section" style={d(100)}>
              From your current setup to a better way of handling bookings.
            </h2>
          </div>
          <p className="fade-item lede max-w-[36rem] text-pretty lg:col-span-5" style={d(220)}>
            We start by understanding how customers find you, request quotes and book. Then we plan,
            build and test a website and booking system around the way your business works.
          </p>
        </div>

        <div ref={list.ref} data-reveal={list.state}>
          <ol
            className="fade-item relative mt-6 [overflow-anchor:none] lg:mt-14 lg:grid lg:grid-cols-4"
            style={d(120)}
          >
            {/* Wide screens: one line from the first number to the last. */}
            <span
              aria-hidden="true"
              className="absolute top-5 right-[25%] left-0 hidden h-0.5 bg-border lg:block"
            >
              <span
                className="block h-full origin-left bg-accent transition-[scale] duration-700 ease-[var(--ease-out)]"
                style={{ scale: `${active / (STEPS.length - 1)} 1` }}
              />
            </span>

            {STEPS.map(({ name, title, body, you, outcome, Preview }, index) => {
              const current = index === active;
              const passed = index < active;
              return (
                <li key={name} className="relative lg:contents">
                  {index < STEPS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="absolute top-8 bottom-[-0.75rem] left-[1.1875rem] w-0.5 bg-border lg:hidden"
                    >
                      <span
                        className={cn(
                          "block h-full origin-top bg-accent transition-[scale] duration-500 ease-[var(--ease-out)]",
                          !passed && "scale-y-0",
                        )}
                      />
                    </span>
                  )}
                  <h3 className="relative lg:row-start-1 lg:pr-6">
                    <button
                      type="button"
                      aria-expanded={current}
                      aria-controls={`process-panel-${index}`}
                      onClick={(event) => choose(event, index)}
                      className="group/step flex w-full items-center gap-4 rounded-lg py-1.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:flex-col lg:items-start lg:gap-3 lg:py-0"
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "grid size-10 shrink-0 place-items-center rounded-full border bg-background text-[0.8125rem] font-medium tabular-nums transition-[background-color,border-color,color,box-shadow] duration-300 group-hover/step:border-accent",
                          current
                            ? "border-accent bg-accent text-accent-foreground shadow-[0_0_0_5px_rgb(0_102_255/0.12)]"
                            : passed
                              ? "border-accent text-accent"
                              : "text-muted-foreground group-hover/step:text-accent",
                        )}
                      >
                        <StepNumber value={`0${index + 1}`} />
                      </span>
                      <span
                        className={cn(
                          "text-[1.1875rem] font-medium tracking-[-0.015em] transition-colors duration-300 group-hover/step:text-foreground lg:text-[1.25rem]",
                          !current && "text-muted-foreground",
                        )}
                      >
                        {name}
                      </span>
                    </button>
                  </h3>

                  <div
                    id={`process-panel-${index}`}
                    className={cn(
                      "process-panel min-w-0 pt-1 pb-4 pl-14 lg:col-span-full lg:col-start-1 lg:row-start-2 lg:mt-7 lg:rounded-[1.5rem] lg:border lg:border-border lg:bg-card lg:p-3 lg:pt-3",
                      !current && "max-lg:hidden lg:invisible",
                      current && used && "hero-rise",
                    )}
                  >
                    <div className="grid gap-4 sm:gap-6 lg:h-full lg:grid-cols-2 lg:gap-3">
                      <div className="flex flex-col lg:px-7 lg:py-6">
                        <h4 className="max-w-[24ch] text-[1.3125rem] leading-[1.2] font-medium tracking-[-0.018em] text-balance lg:text-[1.625rem]">
                          {title}
                        </h4>
                        <p className="mt-2 max-w-[34rem] text-[0.9375rem] lg:mt-3 leading-relaxed text-pretty text-muted-foreground lg:text-[1rem]">
                          {body}
                        </p>
                        <dl className="mt-4 grid gap-3 border-t border-line pt-4 text-[0.875rem] leading-normal sm:gap-5 lg:pt-5 lg:text-[0.9375rem] lg:leading-relaxed sm:grid-cols-2 lg:mt-auto">
                          <div>
                            <dt className="font-medium">What we need from you</dt>
                            <dd className="mt-1 text-pretty text-muted-foreground">{you}</dd>
                          </div>
                          <div>
                            <dt className="font-medium">Outcome</dt>
                            <dd className="mt-1 text-pretty text-muted-foreground">{outcome}</dd>
                          </div>
                        </dl>
                      </div>
                      <div className="flex min-w-0 flex-col justify-center overflow-clip rounded-2xl bg-surface p-3 sm:p-6 lg:min-h-[24.5rem] lg:rounded-[1rem] lg:p-7">
                        <Preview />
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        <p className="mt-6 text-[0.875rem] leading-relaxed text-muted-foreground lg:mt-7">
          Project timelines depend on the agreed scope and are confirmed before paid work begins.
        </p>
      </div>
    </section>
  );
}

/* ---------- Previews: examples, not a client's project ---------- */

const sheet =
  "mx-auto w-full max-w-[30rem] rounded-xl border border-line bg-card px-4 py-3.5 text-[0.8125rem] shadow-[0_16px_32px_-20px_rgb(5_22_42/0.3)] sm:px-5 sm:py-4";

function SheetTitle({ title, note }: { title: string; note: string }) {
  return (
    <p className="flex items-baseline justify-between gap-3 pb-3">
      <span className="text-[0.9375rem] font-medium">{title}</span>
      <span className="shrink-0 text-[0.75rem] text-muted-foreground">{note}</span>
    </p>
  );
}

const SETUP: readonly { Icon: LucideIcon; name: string; today: string; keep?: boolean }[] = [
  { Icon: Globe, name: "Website", today: "Services listed, prices missing" },
  { Icon: MessagesSquare, name: "Enquiries", today: "Spread over DMs, calls and texts" },
  { Icon: CalendarClock, name: "Booking", today: "Agreed message by message" },
  { Icon: Camera, name: "Photos of your work", today: "Strong, ready to use", keep: true },
];

function SetupReview() {
  return (
    <div className={sheet}>
      <SheetTitle title="Your setup today" note="Example" />
      <ul className="divide-y divide-line border-t border-line">
        {SETUP.map(({ Icon, name, today, keep }) => (
          <li key={name} className="flex items-center gap-3 py-2 last:pb-0 sm:py-3 sm:last:pb-1">
            <Icon aria-hidden="true" className="size-[1.125rem] shrink-0 text-accent" />
            <span className="min-w-0 flex-1 leading-snug">
              <span className="block font-medium">{name}</span>
              <span className="hidden text-muted-foreground sm:block">{today}</span>
            </span>
            <span
              className={cn(
                "shrink-0 rounded-full border px-2.5 py-0.5 text-[0.75rem] font-medium",
                keep ? "border-border" : "border-accent/30 bg-accent/8",
              )}
            >
              {keep ? "Keep" : "Improve"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const SCOPE = ["Service pages", "Quote request form", "Booking requests", "Customer records"];
const JOURNEY = ["Finds you", "Picks a service", "Sends a request", "You confirm"];

function ProjectPlan() {
  return (
    <div className={sheet}>
      <SheetTitle title="Project scope" note="Example" />
      <ul className="grid gap-x-4 gap-y-2.5 border-t border-line pt-3.5 min-[24rem]:grid-cols-2">
        {SCOPE.map((item) => (
          <li key={item} className="flex items-center gap-2">
            <Tick />
            {item}
          </li>
        ))}
      </ul>
      <p className="mt-5 border-t border-line pt-3.5 font-medium">
        Your customer's booking journey
      </p>
      <ol className="mt-3.5 grid grid-cols-4 max-[22rem]:grid-cols-2 max-[22rem]:gap-y-3">
        {JOURNEY.map((stop, index) => (
          <li key={stop} className="relative pr-1 leading-snug">
            {index < JOURNEY.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute top-[0.3125rem] left-0 h-0.5 w-full bg-accent/30 max-[22rem]:hidden"
              />
            )}
            <span
              aria-hidden="true"
              className={cn(
                "relative mb-2 block size-3 rounded-full border-2 border-accent",
                index === JOURNEY.length - 1 ? "bg-accent" : "bg-card",
              )}
            />
            {stop}
          </li>
        ))}
      </ol>
    </div>
  );
}

const SCREENS = [
  { name: "Website", Screen: WebsitePreview },
  { name: "Booking form", Screen: BookingPreview },
  { name: "CRM", Screen: CrmPreview },
] as const;

/** The same working screens as the services section, one at a time. */
function BuildScreens() {
  const [shown, setShown] = useState(0);
  const { Screen } = SCREENS[shown] ?? SCREENS[0];
  return (
    <div className="mx-auto -mb-3 w-full max-w-[26rem] sm:-mb-6 lg:mt-auto lg:-mb-7">
      <div
        role="group"
        aria-label="Example screens"
        className="mb-3 flex rounded-full border sm:mb-4 border-border bg-card p-1"
      >
        {SCREENS.map(({ name }, index) => (
          <button
            key={name}
            type="button"
            aria-pressed={index === shown}
            onClick={() => setShown(index)}
            className={cn(
              "min-h-10 flex-auto rounded-full px-2 text-[0.8125rem] font-medium whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
              index === shown
                ? "bg-frame text-white"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {name}
          </button>
        ))}
      </div>
      <div key={shown} className={cn(shown > 0 && "hero-rise")}>
        <Screen />
      </div>
    </div>
  );
}

const CHECKS = [
  {
    title: "Final checks",
    items: [
      "Pages read well on phone and desktop",
      "Quote and booking requests tested",
      "Your final approval",
    ],
  },
  {
    title: "Handover",
    items: ["Website published on your domain", "Agreed accounts and access handed over"],
  },
] as const;

function LaunchChecklist() {
  return (
    <div className={sheet}>
      <SheetTitle title="Launch checklist" note="Example" />
      {CHECKS.map(({ title, items }) => (
        <div key={title} className="border-t border-line py-3 last:pb-1">
          <p className="text-[0.75rem] text-muted-foreground">{title}</p>
          <ul className="mt-2 grid gap-2.5">
            {items.map((item) => (
              <li key={item} className="flex items-start gap-2 leading-snug font-medium">
                <Tick />
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function Tick() {
  return (
    <span
      aria-hidden="true"
      className="grid size-[1.125rem] shrink-0 place-items-center rounded-full bg-accent text-accent-foreground"
    >
      <Check className="size-3" />
    </span>
  );
}
