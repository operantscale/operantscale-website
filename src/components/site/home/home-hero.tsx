import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import {
  ArrowUpRight,
  BatteryFull,
  CalendarCheck,
  Camera,
  Car,
  Check,
  ClipboardList,
  FileText,
  ListChecks,
  Play,
  Signal,
  Wifi,
} from "lucide-react";
import { PaintPhotos } from "@/components/site/demos";
import { ButtonLink } from "@/components/site/primitives";
import { BlurWords } from "@/components/site/reveal";
import { TRIAL_CTA } from "@/lib/free-trial";
import { cn } from "@/lib/utils";

/**
 * How long each phone step holds (ms): empty inbox, customer's message, booking
 * request, next action, accepted quote, the appointment once the shop confirms it.
 */
const HOLDS = [700, 2300, 1700, 2000, 2000, 4300] as const;
/** The step shown without motion: the whole inbox, filled in. */
const RESTING_STEP = 4;
const CONFIRMATION_STEP = 5;

/** The points beside the phone. Each lights up for its steps and links to the demo that shows it. */
const FEATURES = [
  {
    icon: Camera,
    title: "Details before the quote",
    body: "Vehicle, service, paint concerns and photos, collected upfront.",
    steps: [0, 1],
    preview: 1,
    to: "/demo/booking",
  },
  {
    icon: CalendarCheck,
    title: "A clearer booking process",
    body: "Customers see your services and request a time that suits the job.",
    steps: [2, 3],
    preview: 3,
    to: "/demo/booking",
  },
  {
    icon: ClipboardList,
    title: "Every enquiry has a next step",
    body: "Quotes and bookings sit in one queue, so you know what to do next.",
    steps: [4, 5],
    preview: 5,
    to: "/demo/crm",
  },
] as const;

/** Each capability opens the part of the demo that shows it. */
const CAPABILITIES = [
  { icon: Camera, label: "Photo intake", to: "/demo/booking" },
  { icon: FileText, label: "Quotes", to: "/demo/crm/quotes" },
  { icon: ListChecks, label: "CRM queue", to: "/demo/crm" },
] as const;

const playTime = (steps: readonly number[]) =>
  steps.reduce((total, step) => total + HOLDS[step]!, 0);

/** The inbox's progress bars, and the step at which each one fills. */
const STAGES = [
  { label: "Request", at: 1 },
  { label: "Quote", at: 4 },
  { label: "Confirmed", at: 5 },
] as const;

/**
 * Loops the phone steps while the phone is on screen. The server, and visitors who prefer
 * reduced motion, get the resting step. Holding or pausing stops the clock.
 */
function useBookingLoop() {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(RESTING_STEP);
  const [animated, setAnimated] = useState(false);
  const [visible, setVisible] = useState(false);
  const [held, setHeld] = useState(false);
  const [paused, setPaused] = useState(false);
  const running = animated && visible && !held && !paused;

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setAnimated(true);
    setStep(0);
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry?.isIntersecting ?? false),
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setStep((step + 1) % HOLDS.length), HOLDS[step]);
    return () => clearTimeout(timer);
  }, [running, step]);

  return {
    ref,
    step,
    animated,
    running,
    paused,
    togglePaused: () => setPaused((value) => !value),
    /** Shows one step for as long as a card is hovered or focused. */
    hold: (to: number) => {
      setHeld(true);
      setStep(to);
    },
    release: () => setHeld(false),
  };
}

/** A block of the phone screen that appears when its step is reached. Its space is reserved. */
function Stage({
  on,
  className,
  children,
}: {
  on: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "transition-[opacity,translate,scale] duration-500 ease-[var(--ease-out)] motion-reduce:transition-none",
        on ? "translate-y-0 scale-100 opacity-100" : "translate-y-3 scale-[0.98] opacity-0",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** What the shop sees: the request, its next action and the quote, waiting for a confirmed time. */
function Inbox({ step }: { step: number }) {
  return (
    <>
      <div className="border-b border-line px-4 pt-1 pb-3">
        <p className="flex items-center justify-between text-[0.875rem] font-medium">
          Booking inbox
          <span className="rounded-full bg-secondary px-2 py-0.5 text-[0.6875rem] text-muted-foreground">
            Sample
          </span>
        </p>
        <p className="text-[0.75rem] text-muted-foreground">Your Detailing Studio</p>
        <ol className="mt-3 grid grid-cols-3 items-end gap-1.5">
          {STAGES.map(({ label, at }) => (
            <li key={label} className="text-center text-[0.6875rem] font-medium">
              <span className="mb-1.5 block h-1 overflow-hidden rounded-full bg-line">
                <span
                  className={cn(
                    "block h-full origin-left rounded-full bg-accent transition-[scale] duration-500 ease-out motion-reduce:transition-none",
                    step >= at ? "scale-x-100" : "scale-x-0",
                  )}
                />
              </span>
              {label}
            </li>
          ))}
        </ol>
      </div>

      <div
        data-inbox
        className="flex flex-1 flex-col gap-3 bg-secondary/60 px-3 pt-4 pb-6 text-[0.8125rem] leading-snug"
      >
        <Stage on={step >= 1} className="max-w-[88%]">
          <div className="rounded-2xl rounded-bl-md bg-frame px-3.5 py-2.5 text-white">
            Ceramic coating for my 2022 Model Y?
            <PaintPhotos className="mt-2.5" />
          </div>
          <p className="mt-1.5 flex items-center gap-1 text-[0.6875rem] text-muted-foreground">
            <Camera className="size-3" />3 photos attached
          </p>
        </Stage>

        <Stage on={step >= 2}>
          <div className="rounded-2xl border border-line bg-white p-3.5">
            <p className="flex items-center justify-between gap-2">
              <span className="font-medium">Booking request received</span>
              <span className="shrink-0 rounded-full border border-accent/40 bg-accent/10 px-2 py-0.5 text-[0.6875rem] font-medium">
                New
              </span>
            </p>
            <p className="mt-1 text-muted-foreground">Prefers Sat · 10:00 AM</p>
            <p className="mt-0.5 text-muted-foreground">Estimate from $975</p>
            <Stage on={step >= 3} className="mt-2.5 border-t border-line pt-2.5">
              <p>
                <span className="text-muted-foreground">Next: </span>
                <span className="font-medium">review and prepare a quote</span>
              </p>
            </Stage>
          </div>
        </Stage>

        <Stage on={step >= 4}>
          <div className="rounded-2xl border border-frame/25 bg-white p-3.5">
            <p className="font-medium">Quote accepted · $975</p>
            <p className="mt-1 text-muted-foreground">Time still needs your confirmation</p>
            <p className="mt-2.5 rounded-full bg-accent py-1.5 text-center text-[0.75rem] font-medium text-accent-foreground">
              Confirm appointment
            </p>
          </div>
        </Stage>
      </div>
    </>
  );
}

const CONFIRMATION = [
  ["Service", "Ceramic coating"],
  ["Appointment", "Sat · 10:00 AM"],
  ["Status", "Confirmed by you"],
] as const;

/** The booking after the shop confirms it. Slides up over the inbox. */
function ConfirmationPage({ on }: { on: boolean }) {
  return (
    <div
      data-confirmation={on ? "open" : "closed"}
      className={cn(
        "absolute inset-x-0 top-9 bottom-0 flex flex-col bg-white transition-[translate,visibility] duration-700 ease-[var(--ease-out)] motion-reduce:transition-none",
        on ? "visible translate-y-0" : "invisible translate-y-full",
      )}
    >
      <div className="relative overflow-hidden bg-frame px-5 pt-10 pb-8 text-center text-white">
        <span
          className={cn(
            "mx-auto flex size-14 items-center justify-center rounded-full bg-accent shadow-[0_0_0_8px_rgb(0_102_255/0.25)]",
            on && "sent-pop [animation-delay:350ms]",
          )}
        >
          <Check className="size-7" strokeWidth={2.5} />
        </span>
        <p className="mt-4 text-[1.25rem] leading-tight font-medium">Appointment confirmed</p>
        <p className="mt-1 text-[0.8125rem] text-ink-muted">
          Sample booking, Your Detailing Studio
        </p>
        {/* Light runs across the panel like gloss on fresh coating. */}
        {on && <span className="phone-shine opacity-30 [animation-delay:700ms]" />}
      </div>

      <div className="flex flex-1 flex-col px-4 pt-5 pb-6 text-[0.8125rem]">
        <p className="flex items-center gap-2.5 rounded-xl bg-secondary px-3 py-2.5 font-medium">
          <Car className="size-[1.125rem] text-accent" />
          2022 Model Y
        </p>
        <dl className="mt-1.5">
          {CONFIRMATION.map(([term, value]) => (
            <div
              key={term}
              className="flex items-center justify-between gap-3 border-b border-line py-3"
            >
              <dt className="text-muted-foreground">{term}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 leading-snug text-pretty text-muted-foreground">
          It's on your calendar, with the photos and quote attached.
        </p>
      </div>
    </div>
  );
}

function Phone({ step }: { step: number }) {
  return (
    <div
      role="img"
      aria-label="Example: a ceramic coating request for a 2022 Model Y arrives with three photos and a preferred time, Saturday 10 AM. The shop reviews it, the customer accepts the quote, and the appointment is confirmed only when the shop confirms it."
      className="relative rounded-[2.6rem] bg-frame p-[0.5rem] shadow-[0_44px_80px_-36px_rgb(5_22_42/0.65),0_0_0_1px_rgb(255_255_255/0.1)_inset]"
    >
      {/* Side buttons */}
      <span
        aria-hidden="true"
        className="absolute top-28 -left-[3px] h-12 w-[3px] rounded-l bg-frame"
      />
      <span
        aria-hidden="true"
        className="absolute top-32 -right-[3px] h-16 w-[3px] rounded-r bg-frame"
      />

      <div
        aria-hidden="true"
        className="relative isolate flex h-[33.5rem] flex-col overflow-hidden rounded-[2.15rem] bg-white"
      >
        {/* Status bar and dynamic island */}
        <div className="relative flex h-9 items-center justify-between px-6 text-[0.6875rem] font-medium">
          <span>9:41</span>
          <span className="absolute top-2 left-1/2 h-5 w-20 -translate-x-1/2 rounded-full bg-frame" />
          <span className="flex items-center gap-1">
            <Signal className="size-3" />
            <Wifi className="size-3" />
            <BatteryFull className="size-4" />
          </span>
        </div>
        <Inbox step={step} />
        <ConfirmationPage on={step === CONFIRMATION_STEP} />
        {/* Home indicator */}
        <span className="absolute bottom-2 left-1/2 h-1 w-24 -translate-x-1/2 rounded-full bg-frame/80" />
      </div>
    </div>
  );
}

/** A notification beside the phone at one point in the booking. Wide screens only. */
function Chip({
  on,
  icon: Icon,
  title,
  detail,
  className,
}: {
  on: boolean;
  icon: typeof Check;
  title: string;
  detail: string;
  className: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute hidden items-center gap-2.5 rounded-2xl border border-line bg-card py-2.5 pr-4 pl-2.5 shadow-[0_18px_40px_-20px_rgb(5_22_42/0.45)] transition-[opacity,translate,scale] duration-500 ease-[var(--ease-out)] motion-reduce:transition-none lg:flex",
        on ? "translate-y-0 scale-100 opacity-100" : "translate-y-2 scale-95 opacity-0",
        className,
      )}
    >
      <span className="flex size-9 items-center justify-center rounded-xl bg-accent/10 text-accent">
        <Icon className="size-4" />
      </span>
      <span className="leading-snug whitespace-nowrap">
        <span className="block text-[0.8125rem] font-medium">{title}</span>
        <span className="block text-[0.75rem] text-muted-foreground">{detail}</span>
      </span>
    </div>
  );
}

/**
 * Homepage hero: headline on the left, a looping sample booking in the middle and what each
 * part of it does on the right. Hovering or focusing a card holds the phone on that part;
 * pressing the phone pauses the loop (WCAG 2.2.2). Reduced motion shows a still phone.
 */
export function HomeHero() {
  const loop = useBookingLoop();
  const { step } = loop;

  // The cursor lights the grid around it and nudges the rings behind the phone. Mouse only,
  // and off for reduced motion.
  const light = (event: PointerEvent<HTMLElement>) => {
    if (!loop.animated || event.pointerType !== "mouse") return;
    const { style } = event.currentTarget;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    style.setProperty("--px", `${x}px`);
    style.setProperty("--py", `${y}px`);
    style.setProperty("--mx", (x / rect.width - 0.5).toFixed(3));
    style.setProperty("--my", (y / rect.height - 0.5).toFixed(3));
    style.setProperty("--lit", "1");
  };
  const unlight = (event: PointerEvent<HTMLElement>) => {
    for (const name of ["--mx", "--my", "--lit"]) event.currentTarget.style.removeProperty(name);
  };

  return (
    <section
      aria-labelledby="hero-title"
      onPointerMove={light}
      onPointerLeave={unlight}
      className="relative isolate overflow-x-clip"
    >
      {/* Blue light and a grid that brightens around the cursor; decorative only. */}
      <div
        aria-hidden="true"
        className="hero-wash pointer-events-none absolute inset-x-0 -top-[4.5rem] bottom-0 -z-10 overflow-hidden"
      >
        <span className="hero-spot" />
        <span className="hero-grid-lit" />
      </div>

      <div className="page-container grid gap-x-8 gap-y-10 pt-6 pb-10 sm:gap-y-12 sm:pt-14 sm:pb-14 md:grid-cols-[minmax(0,1fr)_18.5rem] md:items-center lg:gap-x-14 lg:pt-16 xl:grid-cols-[minmax(0,1fr)_18.5rem_17.5rem] xl:gap-x-12 xl:pt-[4.5rem] xl:pb-20 2xl:grid-cols-[minmax(0,1fr)_18.5rem_18.5rem] 2xl:gap-x-16">
        <div>
          <p className="hero-rise inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/8 py-1.5 pr-3 pl-2.5 text-[clamp(0.6875rem,3.3vw,0.8125rem)] font-medium whitespace-nowrap sm:gap-2.5 sm:pr-4 sm:pl-3">
            <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-accent" />
            Websites &amp; booking systems for auto detailers
          </p>

          {/* One sentence for the problem, one for the fix. Words lift out of a blur in turn. */}
          <h1
            id="hero-title"
            data-reveal="in"
            className="type-hero mt-5 leading-[1.1] sm:mt-6 tracking-[-0.02em] max-[359px]:text-[1.9375rem] md:max-lg:text-[2.25rem] lg:max-xl:text-[3rem] xl:text-[clamp(3rem,3.75vw,3.5rem)]"
          >
            <span className="block">
              <BlurWords text="Stop answering the same questions." start={60} />
            </span>{" "}
            <span className="block">
              <span className="type-soft">
                <BlurWords text="Start with" start={260} />
              </span>{" "}
              <span className="block text-accent">
                <BlurWords text="better enquiries." start={340} />
              </span>
            </span>
          </h1>

          <p className="hero-rise lede mt-5 max-w-[32rem] sm:mt-6 text-pretty [animation-delay:320ms]">
            Give customers a place to explore services, share vehicle details, and request quotes or
            slots before you even reply.
          </p>
          <div className="hero-rise mt-7 flex flex-col gap-3 sm:mt-8 [animation-delay:420ms] sm:flex-row sm:flex-wrap">
            <ButtonLink
              to="/free-trial"
              arrow
              className="w-full justify-between hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-14px_rgb(5_22_42/0.7)] active:translate-y-0 sm:w-auto sm:justify-center"
              track={{ name: "free_trial", location: "hero" }}
            >
              {TRIAL_CTA}
            </ButtonLink>
            <ButtonLink
              to="/demo"
              variant="secondary"
              className="w-full hover:bg-card sm:w-auto"
              track={{ name: "start_demo", location: "hero" }}
            >
              Explore the Demo
            </ButtonLink>
          </div>
          <p className="hero-rise mt-4 text-[0.875rem] text-pretty text-muted-foreground [animation-delay:460ms]">
            <span className="font-medium text-foreground">7 days free:</span> landing page, online
            booking and basic CRM.
          </p>

          <ul className="hero-rise mt-8 flex max-w-[34rem] flex-wrap border-t border-border pt-3 text-[0.8125rem] max-sm:justify-between sm:text-[0.875rem] font-medium [animation-delay:500ms] sm:gap-x-0 sm:divide-x sm:divide-border lg:mt-10 lg:pt-5">
            {CAPABILITIES.map(({ icon: Icon, label, to }) => (
              <li key={label} className="md:max-lg:px-3 sm:px-5 sm:first:pl-0 sm:last:pr-0">
                <Link
                  to={to}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-sm whitespace-nowrap sm:gap-2 underline-offset-4 transition-colors hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <Icon aria-hidden="true" className="size-4 shrink-0 text-accent" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-[18.5rem]">
          <span aria-hidden="true" className="hero-orbit" />
          <div ref={loop.ref} className="phone-in relative">
            <Phone step={step} />
            {loop.animated && (
              <button
                type="button"
                onClick={loop.togglePaused}
                aria-label={loop.paused ? "Play booking demo" : "Pause booking demo"}
                className="absolute inset-0 flex cursor-pointer items-center justify-center rounded-[2.6rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                <span
                  className={cn(
                    "flex size-14 items-center justify-center rounded-full bg-accent text-white shadow-[0_12px_28px_-8px_rgb(5_22_42/0.6)] transition-[opacity,scale] duration-300 ease-[var(--ease-out)]",
                    loop.paused ? "scale-100 opacity-100" : "scale-75 opacity-0",
                  )}
                >
                  <Play aria-hidden="true" className="ml-0.5 size-6 fill-current" />
                </span>
              </button>
            )}
            <Chip
              on={loop.animated && (step === 1 || step === 2)}
              icon={Camera}
              title="New request"
              detail="Ceramic coating · 3 photos"
              className="-top-5 -left-12"
            />
            <Chip
              on={loop.animated && step === CONFIRMATION_STEP}
              icon={CalendarCheck}
              title="Added to the calendar"
              detail="Model Y · Sat 10:00 AM"
              className="-right-8 -bottom-7"
            />
          </div>
        </div>

        <ul className="grid gap-2 md:col-span-2 md:grid-cols-3 md:gap-4 xl:col-span-1 xl:auto-rows-fr xl:grid-cols-1">
          {FEATURES.map(({ icon: Icon, title, body, steps, preview, to }, index) => {
            const on = loop.animated && steps.some((own) => own === step);
            return (
              <li
                key={title}
                className="hero-rise"
                style={{ animationDelay: `${450 + index * 90}ms` }}
              >
                <Link
                  to={to}
                  onPointerEnter={(event) => event.pointerType === "mouse" && loop.hold(preview)}
                  onPointerLeave={loop.release}
                  onFocus={(event) =>
                    event.currentTarget.matches(":focus-visible") && loop.hold(preview)
                  }
                  onBlur={loop.release}
                  className={cn(
                    "group relative grid h-full grid-cols-[auto_1fr_auto] content-start gap-x-4 overflow-hidden rounded-2xl border p-5 max-md:items-center max-md:gap-x-3 max-md:p-3 transition-[border-color,background-color,box-shadow] duration-500 ease-[var(--ease-out)] hover:border-accent/50 hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none md:grid-cols-[1fr_auto]",
                    // Quiet until its part of the booking plays, so the headline and phone lead.
                    on
                      ? "border-accent/60 bg-card shadow-[0_18px_40px_-22px_rgb(0_102_255/0.45)]"
                      : "border-line bg-card/80 shadow-[0_12px_32px_-24px_rgb(11_37_69/0.45)]",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-10 items-center justify-center rounded-xl transition-colors duration-500",
                      on ? "bg-accent text-white" : "bg-accent/10 text-accent",
                    )}
                  >
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <span className="md:col-span-2 md:row-start-2 md:mt-4">
                    <span className="block text-[1.0625rem] leading-snug font-medium">{title}</span>
                    <span className="mt-1.5 hidden text-[0.875rem] leading-relaxed text-pretty text-muted-foreground md:block">
                      {body}
                    </span>
                  </span>
                  <span className="flex size-7 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-white">
                    <ArrowUpRight aria-hidden="true" className="size-3.5" />
                  </span>
                  {/* Fills while this card's part of the booking plays. */}
                  {on && (
                    <span
                      aria-hidden="true"
                      className="step-progress absolute inset-x-0 bottom-0 h-0.5 origin-left bg-accent"
                      style={{
                        animationDuration: `${playTime(steps)}ms`,
                        animationPlayState: loop.running ? "running" : "paused",
                      }}
                    />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
