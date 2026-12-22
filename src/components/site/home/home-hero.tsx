import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type RefObject,
} from "react";
import { Link } from "@tanstack/react-router";
import { motion, useScroll, useTransform } from "motion/react";
import {
  ArrowUpRight,
  CalendarCheck,
  Check,
  MessageSquareText,
  PhoneMissed,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { ButtonLink } from "@/components/site/primitives";
import { BlurWords } from "@/components/site/reveal";
import { cn } from "@/lib/utils";
import { useReducedMotionSafe } from "@/lib/motion";

/** What the system does, shown as cards beside the phone. Each links to its solution. */
const FEATURES = [
  {
    icon: MessageSquareText,
    title: "Instant replies",
    body: "Missed calls get a text back and common questions get answered, even mid-job.",
  },
  {
    icon: CalendarCheck,
    title: "Online booking",
    body: "Enquiries turn into confirmed appointments with the details you need.",
  },
  {
    icon: RotateCcw,
    title: "Lead recovery",
    body: "Quiet quotes get a follow-up and past customers get a reason to rebook.",
  },
] as const;

const CAPABILITIES = [
  { icon: PhoneMissed, label: "Missed-call text back" },
  { icon: CalendarCheck, label: "Online booking" },
  { icon: RotateCcw, label: "Automated follow-ups" },
] as const;

/** Sample conversation. No real customer data. */
const CHAT = [
  { from: "customer", text: "Hi! Do you do ceramic coating on a 2022 Model Y?" },
  {
    from: "business",
    text: "We do! Coatings are quoted after a quick paint check. Here's our most popular option:",
  },
  { from: "card" },
  { from: "business", text: "Saturday at 9:00 AM is open. Shall I book it in?" },
  { from: "customer", text: "Yes, book it please 🙌" },
  { from: "booked" },
] as const;

/**
 * The demo script: how many messages show, whether the business is typing, and how long
 * to hold that frame (ms). After the last frame the chat fades and starts again.
 */
const SCRIPT = [
  { step: 0, typing: false, hold: 600 },
  { step: 1, typing: false, hold: 700 },
  { step: 1, typing: true, hold: 1300 },
  { step: 2, typing: false, hold: 800 },
  { step: 3, typing: false, hold: 1100 },
  { step: 3, typing: true, hold: 1200 },
  { step: 4, typing: false, hold: 1400 },
  { step: 5, typing: false, hold: 900 },
  { step: 6, typing: false, hold: 4000 },
] as const;

/** Which feature card the chat is showing: replies, then booking, then the follow-up. */
function featureFor(step: number) {
  if (step >= 6) return 2;
  if (step >= 4) return 1;
  return 0;
}

/**
 * Plays SCRIPT on a loop while the hero is on screen. The server renders the whole
 * conversation, and visitors who prefer reduced motion keep that static version.
 */
function useChatLoop(target: RefObject<HTMLElement | null>) {
  const [frame, setFrame] = useState<{ step: number; typing: boolean; fading: boolean }>({
    step: CHAT.length,
    typing: false,
    fading: false,
  });
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = target.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    const run = (index: number) => {
      const frame = SCRIPT[index];
      if (!frame) {
        setFrame((f) => ({ ...f, fading: true }));
        timer = setTimeout(() => run(0), 600);
        return;
      }
      const { step, typing, hold } = frame;
      setFrame({ step, typing, fading: false });
      timer = setTimeout(() => run(index + 1), hold);
    };

    // Restart from the top each time the hero scrolls back into view.
    const observer = new IntersectionObserver(([entry]) => {
      clearTimeout(timer);
      if (entry?.isIntersecting) {
        setPlaying(true);
        run(0);
      }
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, [target]);

  return { ...frame, playing };
}

function TypingBubble() {
  return (
    <li className="chat-in flex w-fit items-center gap-1 self-start rounded-2xl rounded-bl-md bg-white px-3 py-3 shadow-[0_1px_2px_rgb(11_37_69/0.06)]">
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          className="typing-dot size-1.5 rounded-full bg-muted-foreground"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </li>
  );
}

function Phone({ step, typing, fading }: { step: number; typing: boolean; fading: boolean }) {
  return (
    <div
      role="img"
      aria-label="Demo: a customer asks about ceramic coating by text, sees the package and books Saturday at 9 AM. A reminder is scheduled automatically."
      className="relative rounded-[2.6rem] bg-[#0b2545] p-[0.55rem] shadow-[0_50px_90px_-35px_rgb(11_37_69/0.6),0_0_0_1px_rgb(255_255_255/0.08)_inset]"
    >
      {/* Side buttons */}
      <span
        aria-hidden="true"
        className="absolute top-28 -left-[3px] h-12 w-[3px] rounded-l bg-[#0b2545]"
      />
      <span
        aria-hidden="true"
        className="absolute top-32 -right-[3px] h-16 w-[3px] rounded-r bg-[#0b2545]"
      />

      <div aria-hidden="true" className="relative overflow-hidden rounded-[2.1rem] bg-white">
        {/* Status bar and dynamic island */}
        <div className="relative flex h-9 items-center justify-between px-6 text-[0.6875rem] font-medium">
          <span>9:41</span>
          <span className="absolute top-2 left-1/2 h-5 w-20 -translate-x-1/2 rounded-full bg-[#0b2545]" />
          <span className="h-2 w-3.5 rounded-[2px] border border-current" />
        </div>
        {/* Chat header */}
        <div className="flex items-center gap-2.5 border-b border-[#eef1f5] px-4 pb-3">
          <span className="flex size-8 items-center justify-center rounded-full bg-foreground text-[0.625rem] font-medium text-background">
            YD
          </span>
          <span className="leading-tight">
            <span className="block text-[0.8125rem] font-medium">Your Detailing Studio</span>
            <span className="flex items-center gap-1 text-[0.625rem] text-muted-foreground">
              <span className="size-1.5 rounded-full bg-[#1f9d55]" />
              {typing ? "Typing…" : "Replies instantly"}
            </span>
          </span>
        </div>
        {/* Messages fill from the top, so earlier bubbles never jump. */}
        <ol
          className={cn(
            "flex h-[24rem] flex-col gap-2 bg-[#f6f8fb] px-3 pt-4 pb-4 text-[0.75rem] leading-[1.35] transition-opacity duration-500",
            fading && "opacity-0",
          )}
        >
          {CHAT.slice(0, step).map((message, index) => {
            if (message.from === "card")
              return (
                <li key={index} className="chat-in max-w-[85%]">
                  <div className="flex items-center gap-2.5 rounded-2xl border border-[#e3e8ee] bg-white p-2.5">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#e8f0ff] text-accent">
                      <Sparkles className="size-4" />
                    </span>
                    <span>
                      <span className="block font-medium">Ceramic Coating</span>
                      <span className="text-[0.6875rem] text-muted-foreground">
                        2-year protection · Quote on inspection
                      </span>
                    </span>
                  </div>
                </li>
              );
            if (message.from === "booked")
              return (
                <li
                  key={index}
                  className="chat-in mx-auto mt-1 flex items-center gap-1.5 rounded-full bg-[#e7f6ee] px-3 py-1.5 text-[0.6875rem] font-medium text-[#13703d]"
                >
                  <Check className="size-3.5" />
                  Booked: Sat 9:00 AM · Reminder set
                </li>
              );
            const mine = message.from === "business";
            return (
              <li
                key={index}
                className={
                  mine
                    ? "chat-in max-w-[82%] self-start rounded-2xl rounded-bl-md bg-white px-3 py-2 shadow-[0_1px_2px_rgb(11_37_69/0.06)]"
                    : "chat-in max-w-[82%] self-end rounded-2xl rounded-br-md bg-accent px-3 py-2 text-white"
                }
              >
                {message.text}
              </li>
            );
          })}
          {typing && <TypingBubble />}
        </ol>
        {/* Composer */}
        <div className="flex items-center gap-2 border-t border-[#eef1f5] px-3 py-3">
          <span className="flex-1 rounded-full bg-[#f2f4f7] px-3 py-2 text-[0.6875rem] text-muted-foreground">
            Type a message…
          </span>
          <span className="flex size-7 items-center justify-center rounded-full bg-accent text-white">
            <ArrowUpRight className="size-3.5" />
          </span>
        </div>
        {/* One light sweep across the screen after the phone lands. */}
        <span className="phone-shine" />
        {/* Glass reflection; drifts with the cursor. */}
        <span className="hero-depth-glare pointer-events-none absolute inset-y-0 -inset-x-1/4 bg-[linear-gradient(115deg,rgb(255_255_255/0.5)_0%,transparent_28%,transparent_100%)]" />
      </div>
    </div>
  );
}

/** A small notification that pops out beside the phone at a given point in the demo. */
function Chip({
  show,
  icon: Icon,
  title,
  detail,
  className,
}: {
  show: boolean;
  icon: typeof Check;
  title: string;
  detail: string;
  className: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "absolute z-10 hidden items-center gap-2.5 rounded-2xl border border-line bg-card/90 py-2.5 pr-4 pl-2.5 shadow-[0_18px_40px_-20px_rgb(11_37_69/0.45)] backdrop-blur-md transition-[opacity,transform] duration-500 ease-[var(--ease-out)] sm:flex motion-reduce:transition-none",
        show ? "translate-y-0 scale-100 opacity-100" : "translate-y-2 scale-95 opacity-0",
        className,
      )}
    >
      <span className="flex size-8 items-center justify-center rounded-xl bg-accent/10 text-accent">
        <Icon className="size-4" />
      </span>
      <span className="leading-tight">
        <span className="block text-[0.75rem] font-medium">{title}</span>
        <span className="text-[0.6875rem] text-muted-foreground">{detail}</span>
      </span>
    </div>
  );
}

/**
 * Homepage hero: headline and actions, a phone playing a sample enquiry from first
 * message to booking, and the three things the system does. The feature card that
 * matches the current moment in the chat lights up. All motion stops for visitors who
 * prefer reduced motion.
 */
export function HomeHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const { step, typing, fading, playing } = useChatLoop(sectionRef);
  const active = playing && !fading ? featureFor(step) : -1;

  // Scroll parallax: the chips drift up faster than the phone, so the mockup reads in depth.
  const reduced = useReducedMotionSafe();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const phoneY = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const chipsY = useTransform(scrollYProgress, [0, 1], [0, -150]);

  // The phone leans a few degrees toward the mouse, and the cursor position feeds the
  // spotlight, glare and chip depth through CSS variables. Touch and reduced motion skip it.
  const tilt = (event: PointerEvent<HTMLElement>) => {
    const el = tiltRef.current;
    if (!el || event.pointerType !== "mouse" || !playing) return;
    const section = event.currentTarget;
    const rect = section.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(1400px) rotateY(${x * 10}deg) rotateX(${-y * 8}deg)`;
    section.style.setProperty("--mx", x.toFixed(3));
    section.style.setProperty("--my", y.toFixed(3));
    section.style.setProperty("--px", `${event.clientX - rect.left}px`);
    section.style.setProperty("--py", `${event.clientY - rect.top}px`);
  };
  const untilt = (event: PointerEvent<HTMLElement>) => {
    if (tiltRef.current) tiltRef.current.style.transform = "";
    for (const name of ["--mx", "--my", "--px", "--py"])
      event.currentTarget.style.removeProperty(name);
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-title"
      onPointerMove={tilt}
      onPointerLeave={untilt}
      className="relative overflow-x-clip"
    >
      {/* Soft blue wash behind the hero; decorative only. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="hero-grid absolute inset-0" />
        <div className="hero-spot" />
        <div className="absolute top-[-10%] right-[-10%] h-[70%] w-[70%] rounded-full bg-[radial-gradient(closest-side,rgb(107_157_245/0.22),transparent)]" />
        <div className="absolute bottom-[-20%] left-[-15%] h-[60%] w-[55%] rounded-full bg-[radial-gradient(closest-side,rgb(0_102_255/0.08),transparent)]" />
      </div>

      <div className="page-container grid gap-14 pt-12 pb-20 sm:pt-16 lg:grid-cols-12 lg:items-center lg:gap-10 lg:pt-20 lg:pb-24">
        <div className="lg:col-span-7 xl:col-span-5">
          <p className="hero-rise inline-flex items-center gap-2.5 rounded-full border border-accent/20 bg-accent/8 py-1.5 pr-4 pl-3 text-[0.8125rem] font-medium text-foreground">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex size-2 rounded-full bg-accent" />
            </span>
            Websites, booking & lead recovery for detailers
          </p>

          {/* Words lift out of a blur one after another; "book" gets a drawn underline. */}
          <h1 id="hero-title" data-reveal="in" className="type-hero mt-7">
            <span className="block">
              <BlurWords text="Make it easy to" start={100} />
            </span>
            <span className="block text-accent">
              <BlurWords text="find, choose and" start={320} />
              <span
                className="blur-word relative inline-block"
                style={{ "--d": "485ms" } as CSSProperties}
              >
                book
                <svg
                  aria-hidden="true"
                  viewBox="0 0 120 12"
                  preserveAspectRatio="none"
                  className="hero-underline absolute -bottom-[0.12em] left-0 h-[0.22em] w-full overflow-visible"
                >
                  <path
                    d="M2 8.5C30 3.5 72 2.5 118 6"
                    pathLength={1}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </span>
            <span className="type-soft mt-[0.2em] block text-[0.66em] text-balance">
              <BlurWords text="your detailing business." start={560} />
            </span>
          </h1>

          <div>
            <p className="hero-rise lede mt-7 max-w-[34rem] [animation-delay:700ms]">
              From a professional online presence to smarter booking and customer management, we
              help detailing businesses reply faster, book more smoothly and keep customers coming
              back.
            </p>
            <div className="hero-rise mt-9 flex flex-col gap-3 [animation-delay:820ms] sm:flex-row sm:items-center sm:gap-5">
              <ButtonLink
                to="/contact"
                arrow
                className="w-full justify-between sm:w-auto sm:justify-center"
                track={{ name: "discuss_business", location: "hero" }}
              >
                Discuss Your Business
              </ButtonLink>
            </div>

            <ul className="mt-11 grid gap-4 border-t border-border pt-6 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-border">
              {CAPABILITIES.map(({ icon: Icon, label }, index) => (
                <li
                  key={label}
                  className="hero-rise flex items-center gap-2.5 text-[0.875rem] font-medium sm:px-4 sm:first:pl-0"
                  style={{ animationDelay: `${940 + index * 90}ms` }}
                >
                  <Icon aria-hidden="true" className="size-4 shrink-0 text-accent" />
                  {label}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[18.5rem] lg:col-span-5 xl:col-span-4">
          <div aria-hidden="true" className="hero-orbit absolute top-1/2 left-1/2 -z-10" />
          <div
            aria-hidden="true"
            className="hero-glow absolute top-1/2 left-1/2 -z-10 size-[22rem] rounded-full bg-[radial-gradient(closest-side,rgb(0_102_255/0.18),transparent)]"
          />
          <motion.div style={reduced ? {} : { y: phoneY }}>
            <div className="phone-in">
              <div className="hero-float">
                <div
                  ref={tiltRef}
                  className="transition-transform duration-700 ease-out will-change-transform motion-reduce:transition-none"
                >
                  <Phone step={step} typing={typing} fading={fading} />
                </div>
              </div>
            </div>
          </motion.div>
          {/* Chips sit "closer" than the phone: faster scroll drift, counter-move to the cursor. */}
          <motion.div
            className="pointer-events-none absolute inset-0"
            style={reduced ? {} : { y: chipsY }}
          >
            <div className="hero-depth absolute inset-0">
              <Chip
                show={step >= 1 && !fading}
                icon={PhoneMissed}
                title="New enquiry"
                detail="Ceramic coating · Model Y"
                className="-top-5 -left-14 xl:-left-20"
              />
              <Chip
                show={step >= 6 && !fading}
                icon={CalendarCheck}
                title="Added to calendar"
                detail="Sat 9:00 AM · Reminder set"
                className="-bottom-5 -right-10 xl:-right-14"
              />
            </div>
          </motion.div>
        </div>

        <ul className="grid gap-4 sm:grid-cols-3 lg:col-span-12 xl:col-span-3 xl:grid-cols-1">
          {FEATURES.map(({ icon: Icon, title, body }, index) => {
            const on = active === index;
            return (
              <li
                key={title}
                className="card-in"
                style={{ animationDelay: `${0.5 + index * 0.15}s` }}
              >
                <Link
                  to="/"
                  hash="what-we-do"
                  className={cn(
                    "group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card/80 p-5 backdrop-blur-sm transition-[border-color,box-shadow,transform] duration-500 hover:-translate-y-0.5 hover:border-accent/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
                    on
                      ? "border-accent/50 shadow-[0_18px_40px_-22px_rgb(0_102_255/0.45)]"
                      : "border-line shadow-[0_12px_32px_-24px_rgb(11_37_69/0.45)]",
                  )}
                >
                  <span className="flex items-start justify-between gap-4">
                    <span
                      className={cn(
                        "flex size-10 items-center justify-center rounded-xl transition-colors duration-500",
                        on ? "bg-accent text-white" : "bg-accent/10 text-accent",
                      )}
                    >
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <span className="flex size-7 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors group-hover:border-accent group-hover:text-accent">
                      <ArrowUpRight aria-hidden="true" className="size-3.5" />
                    </span>
                  </span>
                  <span className="mt-4 text-[1.0625rem] font-medium tracking-[-0.005em]">
                    {title}
                  </span>
                  <span className="mt-1.5 text-[0.875rem] leading-relaxed text-muted-foreground">
                    {body}
                  </span>
                  {/* Progress line while this card's part of the demo is playing. */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-x-0 bottom-0 h-0.5 origin-left bg-accent transition-transform ease-linear",
                      on ? "scale-x-100 duration-[3500ms]" : "scale-x-0 duration-300",
                    )}
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
