import { useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { useReducedMotionSafe } from "@/lib/motion";
import { AnimatePresence, motion, useInView } from "motion/react";
import { Check, MapPin, Search } from "lucide-react";
import { useRevealState } from "@/lib/use-reveal-state";

/** The customer journey, in order: found, booked, brought back. */
const STEPS = [
  {
    title: "Be easier to discover",
    body: "Build a professional online presence that showcases your work, communicates your services clearly, and helps potential customers find your business.",
  },
  {
    title: "Turn interest into bookings",
    body: "Give customers a clear path to explore your services, make enquiries, and request appointments without unnecessary back-and-forth.",
  },
  {
    title: "Build stronger customer relationships",
    body: "Bring enquiries, bookings, and customer communication into a more organized process. Make follow-ups easier and create opportunities to bring customers back.",
  },
] as const;

/** How long each step stays on screen before the next one plays. */
const STEP_MS = 6500;

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;
const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Homepage opportunity block: an editorial header, then the customer journey as a step list
 * that auto-plays beside a live preview of each step.
 */
export function HomeUnderstanding() {
  const header = useRevealState<HTMLDivElement>();
  const journey = useRevealState<HTMLDivElement>(0.2);
  const inView = useInView(journey.ref, { amount: 0.35 });
  const reduce = useReducedMotionSafe();
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  // Plays one pass; the visitor can pause, replay or pick a step.
  const [stopped, setStopped] = useState(false);
  const autoplay = !reduce && !stopped;
  const paused = !inView || hovered;

  // Cursor spotlight on the preview; written to CSS vars so it costs no re-render.
  const spotlight = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--x", `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty("--y", `${event.clientY - rect.top}px`);
  };

  return (
    <section aria-labelledby="opportunity-title" className="border-t border-border">
      <div className="page-container py-[var(--section-space)]">
        <div
          ref={header.ref}
          data-reveal={header.state}
          className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12"
        >
          <div className="lg:col-span-7">
            <p className="fade-item eyebrow" style={d(0)}>
              The opportunity
            </p>
            <h2
              id="opportunity-title"
              className="fade-item mt-5 max-w-[18ch] type-section"
              style={d(100)}
            >
              Most lost jobs are lost between the first message and the booking.
            </h2>
          </div>
          <div className="space-y-5 lg:col-span-5">
            <p className="fade-item lede" style={d(220)}>
              A customer asks while you are on a car. If nobody answers, explains the service or
              gives a clear way to book, they ask someone else.
            </p>
          </div>
        </div>

        <div
          ref={journey.ref}
          data-reveal={journey.state}
          className="mt-14 grid items-center gap-8 md:mt-20 lg:grid-cols-12 lg:gap-12"
          onPointerEnter={() => setHovered(true)}
          onPointerLeave={() => setHovered(false)}
        >
          <ol className="space-y-2 lg:col-span-5">
            {STEPS.map((step, index) => {
              const on = active === index;
              return (
                <li
                  key={step.title}
                  className={`fade-item relative rounded-[1rem] border px-5 py-5 transition-[background-color,border-color,transform] duration-300 active:scale-[0.985] sm:px-6 ${
                    on ? "border-border bg-card" : "border-transparent hover:bg-card/60"
                  }`}
                  style={d(index * 120)}
                >
                  <h3 className="flex items-baseline gap-3">
                    <span
                      className={`w-6 shrink-0 text-[0.8125rem] transition-colors ${on ? "text-accent" : "text-muted-foreground"}`}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => {
                        setActive(index);
                        setStopped(true);
                      }}
                      className={`min-h-11 text-left text-[1.25rem] leading-snug font-medium tracking-[-0.01em] transition-colors after:absolute after:inset-0 after:rounded-[1rem] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-accent ${
                        on ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {step.title}
                    </button>
                  </h3>
                  {/* Bodies stay in the DOM so every step is readable and indexable. */}
                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${
                      on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <p className="overflow-hidden pl-9 leading-relaxed text-muted-foreground">
                      <span className="block pt-3">{step.body}</span>
                    </p>
                  </div>
                  {on && autoplay && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-6 bottom-0 h-[2px] overflow-hidden rounded-full bg-border/60"
                    >
                      <span
                        key={active}
                        className="step-progress block h-full origin-left bg-accent"
                        style={
                          {
                            animationDuration: `${STEP_MS}ms`,
                            animationPlayState: paused ? "paused" : "running",
                          } as CSSProperties
                        }
                        onAnimationEnd={() =>
                          index === STEPS.length - 1 ? setStopped(true) : setActive(index + 1)
                        }
                      />
                    </span>
                  )}
                </li>
              );
            })}
            {!reduce && (
              <li>
                <button
                  type="button"
                  onClick={() => {
                    if (stopped) setActive(0);
                    setStopped(!stopped);
                  }}
                  className="min-h-11 rounded-full border border-border px-4 text-[0.8125rem] font-medium hover:border-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {stopped ? "Replay steps" : "Pause steps"}
                </button>
              </li>
            )}
          </ol>

          <div
            aria-hidden="true"
            onPointerMove={spotlight}
            className="fade-item group relative h-[29rem] overflow-hidden rounded-[1.25rem] border border-border bg-[radial-gradient(circle,rgb(11_37_69/0.09)_1px,transparent_1px)] [background-size:18px_18px] sm:h-[27rem] lg:col-span-7"
            style={d(200)}
          >
            <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[30rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(107_157_245/0.28),transparent)]" />
            <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 [background:radial-gradient(22rem_circle_at_var(--x)_var(--y),rgb(0_102_255/0.08),transparent_70%)]" />
            <div className="absolute inset-0 grid place-items-center p-4 sm:p-8">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={active}
                  className="w-full max-w-[25rem]"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: -12, filter: "blur(6px)" }}
                  transition={
                    reduce ? { duration: 0.2 } : { type: "spring", bounce: 0, duration: 0.5 }
                  }
                >
                  {active === 0 && <DiscoverScene still={!!reduce} />}
                  {active === 1 && <BookScene still={!!reduce} />}
                  {active === 2 && <ReturnScene still={!!reduce} />}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Preview scenes: sample UI, decorative only ---------- */

/** Fades a piece of a scene in after `delay` seconds; shown at once when motion is reduced. */
function Pop({
  delay,
  still,
  className,
  children,
}: {
  delay: number;
  still: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <motion.div
      className={className}
      initial={still ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

const card = "frame-shadow rounded-[1rem] border border-border bg-card";

function DiscoverScene({ still }: { still: boolean }) {
  const query = "ceramic coating near me";
  return (
    <div className="space-y-3">
      <p className="tech-label px-1">Your customer searches</p>
      <div className={`${card} flex items-center gap-3 rounded-full px-4 py-3`}>
        <Search className="size-4 shrink-0 text-muted-foreground" />
        <span className="text-[0.9375rem]">
          {query.split("").map((char, i) => (
            <motion.span
              key={i}
              initial={still ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.01, delay: 0.25 + i * 0.045 }}
            >
              {char}
            </motion.span>
          ))}
          <span className="caret-blink ml-px inline-block h-[1.05em] w-px translate-y-[0.15em] bg-accent" />
        </span>
      </div>

      <Pop delay={1.4} still={still} className={`${card} p-4`}>
        <div className="flex items-center gap-3">
          <span className="grid size-8 place-items-center rounded-full bg-ink text-[0.6875rem] font-medium text-ink-foreground">
            YD
          </span>
          <div className="min-w-0">
            <p className="text-[0.9375rem] font-medium">Your Detailing Studio</p>
            <p className="truncate text-[0.6875rem] text-muted-foreground">
              yourdetailing.com/ceramic-coating
            </p>
          </div>
          <MapPin className="ml-auto size-4 shrink-0 text-accent" />
        </div>
        <p className="mt-3 text-[0.8125rem] leading-relaxed text-muted-foreground">
          Ceramic coating, paint correction and interior detailing. See packages and book online.
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5 text-[0.75rem] font-medium">
          <span className="rounded-full border border-border px-2.5 py-1">Services</span>
          <span className="rounded-full border border-border px-2.5 py-1">Our work</span>
          <motion.span
            className="rounded-full bg-accent px-2.5 py-1 text-accent-foreground"
            initial={still ? false : { scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 2.1, type: "spring", stiffness: 380, damping: 18 }}
          >
            Book online
          </motion.span>
        </div>
      </Pop>

      {[1.65, 1.8].map((delay) => (
        <Pop key={delay} delay={delay} still={still} className="rounded-[1rem] bg-card/70 p-4">
          <div className="h-2.5 w-2/5 rounded-full bg-border" />
          <div className="mt-2.5 h-2 w-4/5 rounded-full bg-border/60" />
        </Pop>
      ))}
    </div>
  );
}

function BookScene({ still }: { still: boolean }) {
  const services = ["Interior detail", "Paint correction", "Ceramic coating"];
  const slots = ["Fri 2:00 PM", "Sat 9:00 AM", "Sat 1:00 PM"];
  const pick = (delay: number) =>
    still
      ? { initial: false as const, animate: { backgroundColor: "var(--accent)", color: "#fff" } }
      : {
          initial: { backgroundColor: "rgb(255 255 255 / 0)" },
          animate: { backgroundColor: "var(--accent)", color: "#fff" },
          transition: { delay, duration: 0.3 },
        };

  return (
    <div className={`${card} p-5`}>
      <p className="text-[0.9375rem] font-medium">Book an appointment</p>
      <p className="mt-4 text-[0.6875rem] text-muted-foreground">Service</p>
      <div className="mt-2 flex flex-wrap gap-1.5 text-[0.8125rem] font-medium">
        {services.map((service, i) =>
          i === 2 ? (
            <motion.span
              key={service}
              className="rounded-full border border-accent px-3 py-1.5"
              {...pick(0.7)}
            >
              {service}
            </motion.span>
          ) : (
            <span key={service} className="rounded-full border border-border px-3 py-1.5">
              {service}
            </span>
          ),
        )}
      </div>

      <p className="mt-4 text-[0.6875rem] text-muted-foreground">Time</p>
      <div className="mt-2 grid grid-cols-3 gap-1.5 text-center text-[0.8125rem] font-medium">
        {slots.map((slot, i) =>
          i === 1 ? (
            <motion.span key={slot} className="rounded-lg border border-accent py-2" {...pick(1.4)}>
              {slot}
            </motion.span>
          ) : (
            <span key={slot} className="rounded-lg border border-border py-2">
              {slot}
            </span>
          ),
        )}
      </div>

      <motion.div
        className="mt-5 rounded-full bg-ink py-2.5 text-center text-[0.875rem] font-medium text-ink-foreground"
        initial={false}
        animate={still ? { scale: 1 } : { scale: [1, 0.96, 1] }}
        transition={{ delay: 1.8, duration: 0.35 }}
      >
        Request appointment
      </motion.div>

      <Pop
        delay={2.1}
        still={still}
        className="mt-3 flex items-center gap-2.5 rounded-xl bg-accent/8 px-3 py-2.5"
      >
        <span className="grid size-5 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground">
          <Check className="size-3" strokeWidth={3} />
        </span>
        <span className="text-[0.8125rem] font-medium">
          Request sent. We&apos;ll confirm by text.
        </span>
      </Pop>
    </div>
  );
}

function ReturnScene({ still }: { still: boolean }) {
  const events = [
    { label: "Enquiry received", meta: "Mon" },
    { label: "Booked: Ceramic coating", meta: "Sat 9:00" },
    { label: "Thank-you message sent", meta: "Sat 3:30" },
    { label: "Coating check-up reminder", meta: "In 6 months" },
  ];
  return (
    <div className={`${card} p-5`}>
      <div className="flex items-center gap-3">
        <span className="grid size-9 place-items-center rounded-full bg-accent/12 text-[0.75rem] font-medium text-accent">
          JM
        </span>
        <div>
          <p className="text-[0.9375rem] font-medium">Jordan M.</p>
          <p className="text-[0.75rem] text-muted-foreground">2022 Model Y</p>
        </div>
        <span className="ml-auto rounded-full border border-border px-2.5 py-1 text-[0.6875rem] font-medium">
          Returning customer
        </span>
      </div>

      <ol className="relative mt-5 space-y-4 pl-6">
        <li aria-hidden="true" className="absolute top-1.5 bottom-1.5 left-[5px] w-px bg-border" />
        {events.map((event, i) => {
          const last = i === events.length - 1;
          return (
            <motion.li
              key={event.label}
              className="relative flex items-baseline justify-between gap-3 text-[0.8125rem]"
              initial={still ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.35 + i * 0.45, ease }}
            >
              <span
                className={`absolute top-1 -left-6 size-[11px] rounded-full border-2 ${
                  last ? "border-accent bg-accent" : "border-accent bg-card"
                }`}
              >
                {last && !still && (
                  <span className="absolute inset-[-5px] animate-[ping_1s_ease-out_3] rounded-full opacity-0 bg-accent/30" />
                )}
              </span>
              <span className={last ? "font-medium" : "font-medium"}>{event.label}</span>
              <span className="shrink-0 text-[0.6875rem] text-muted-foreground">{event.meta}</span>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}
