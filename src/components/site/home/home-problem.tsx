import {
  ArrowRight,
  MessageCircle,
  MessageCircleMore,
  MessageSquare,
  MessagesSquare,
  PhoneMissed,
  type LucideIcon,
} from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { PaintPhotos } from "@/components/site/demos";
import { useRevealState } from "@/lib/use-reveal-state";
import { cn } from "@/lib/utils";

/** One customer, four channels, a piece of the booking in each. Sample messages. */
const MESSAGES: readonly { icon: LucideIcon; channel: string; text: string }[] = [
  {
    icon: MessageCircle,
    channel: "Instagram DM",
    text: "“How much for ceramic coating on a Model Y?”",
  },
  { icon: PhoneMissed, channel: "Missed call", text: "New call · No voicemail" },
  { icon: MessageCircleMore, channel: "WhatsApp", text: "“I've sent you photos of the paint.”" },
  {
    icon: MessagesSquare,
    channel: "Facebook Messenger",
    text: "“Do you have Saturday morning available?”",
  },
];

/** Where the detailer shares the link. */
const REPLY_ON: readonly { icon: LucideIcon; channel: string }[] = [
  { icon: MessageCircle, channel: "Instagram" },
  { icon: MessageCircleMore, channel: "WhatsApp" },
  { icon: MessageSquare, channel: "SMS" },
];

/**
 * The line from the previous panel into this one: a dot on the edge it leaves, an arrowhead on
 * the edge it reaches. It draws itself once the previous panel has arrived.
 */
function Arrow({
  down,
  armed,
  delay,
  className,
}: {
  down?: boolean;
  armed: boolean;
  delay: number;
  className: string;
}) {
  return (
    <span
      aria-hidden="true"
      style={{ transitionDelay: armed ? "0ms" : `${delay}ms` }}
      className={cn(
        "absolute z-10 bg-accent transition-[scale] duration-500 ease-[var(--ease-in-out)] motion-reduce:transition-none",
        "before:absolute before:size-2.5 before:rounded-full before:border-2 before:border-card before:bg-accent before:content-['']",
        "after:absolute after:size-2.5 after:border-t-2 after:border-r-2 after:border-accent after:content-['']",
        down
          ? "-top-8 h-8 w-0.5 origin-top -translate-x-1/2 before:-top-[5px] before:-left-1 after:bottom-0.5 after:-left-1 after:rotate-135"
          : "top-1/2 -left-10 h-0.5 w-10 origin-left -translate-y-1/2 before:-top-1 before:-left-[5px] after:-top-1 after:right-0.5 after:rotate-45",
        armed && (down ? "scale-y-0" : "scale-x-0"),
        className,
      )}
    />
  );
}

/** What each step is called in the phone switcher. */
const TABS = ["Enquiries", "Link", "Request"] as const;

function Step({
  number,
  title,
  armed,
  shown,
  arrows,
  className,
  panelClassName,
  children,
}: {
  number: 1 | 2 | 3;
  title: string;
  armed: boolean;
  shown: boolean;
  arrows?: ReactNode;
  className?: string;
  panelClassName?: string;
  children: ReactNode;
}) {
  return (
    // Phones stack the steps in one cell, so switching never moves the page.
    <li
      className={cn(
        "relative min-w-0 max-md:[grid-area:1/1]",
        !shown && "max-md:invisible",
        className,
      )}
    >
      <div
        style={{ transitionDelay: armed ? "0ms" : `${(number - 1) * 200}ms` }}
        className={cn(
          "h-full transition-[opacity,translate] duration-700 ease-[var(--ease-out)] motion-reduce:transition-none",
          armed && "translate-y-4 opacity-0",
        )}
      >
        <div
          className={cn(
            "flex h-full flex-col rounded-2xl border border-border bg-card p-4 xl:p-5",
            panelClassName,
          )}
        >
          <h3 className="flex items-center gap-2.5 text-[1rem] leading-6 font-medium tracking-[-0.01em]">
            <span
              aria-hidden="true"
              className="flex size-6 shrink-0 items-center justify-center rounded-full bg-accent/10 text-[0.75rem] tracking-normal text-accent max-md:hidden"
            >
              {number}
            </span>
            {title}
          </h3>
          {children}
        </div>
      </div>
      {arrows}
    </li>
  );
}

/** The request the link produces. */
const FIELDS: readonly { term: string; value: ReactNode }[] = [
  { term: "Vehicle", value: "2022 Tesla Model Y" },
  { term: "Service", value: "Ceramic coating" },
  {
    term: "Photos",
    value: (
      <>
        <PaintPhotos className="w-[7.5rem] gap-1 @max-2xs:w-20" />3 attached
      </>
    ),
  },
  { term: "Requested time", value: "Saturday, 10:00 AM" },
];

/** From scattered messages, through one link the detailer sends, to one complete request. */
export function HomeProblem() {
  const { ref, state } = useRevealState<HTMLOListElement>(0.15);
  const armed = state === "armed";
  /** The step phones show; wider screens show all three. */
  const [step, setStep] = useState(1);
  /** Times the link was opened. Each one replays the request filling in. */
  const [opened, setOpened] = useState(0);
  const lastTab = useRef<HTMLButtonElement>(null);

  const openLink = () => {
    setOpened((times) => times + 1);
    setStep(3);
    // On phones the link leaves the screen with its step, so focus moves to the step that replaces it.
    if (lastTab.current?.offsetParent) lastTab.current.focus({ preventScroll: true });
  };

  return (
    <section aria-labelledby="problem-title" className="border-t border-border bg-surface">
      <div className="page-container py-[var(--section-space)]">
        <div className="grid gap-x-12 gap-y-5 lg:grid-cols-2 lg:items-end">
          <div>
            <p className="mb-4 flex items-center gap-2.5 text-[0.6875rem] font-medium tracking-[0.07em] text-frame uppercase sm:text-[0.75rem] sm:tracking-[0.14em]">
              <span aria-hidden="true" className="h-px w-6 shrink-0 bg-accent" />A better way to
              handle detailing enquiries
            </p>
            <h2 id="problem-title" className="max-w-[22ch] type-section">
              Stop chasing booking details across DMs, calls and texts.
            </h2>
          </div>
          <p className="lede max-w-[36rem] text-pretty">
            A customer asks about ceramic coating, sends photos later, then calls about
            availability. Instead of piecing everything together, share one link where they can
            choose a service, add their vehicle details, upload photos and request an appointment.
          </p>
        </div>

        <div
          role="group"
          aria-label="Steps"
          className="mt-6 grid grid-cols-3 gap-1 rounded-full border border-border bg-card p-1 md:hidden"
        >
          {TABS.map((label, index) => {
            const current = step === index + 1;
            return (
              <button
                key={label}
                ref={index === 2 ? lastTab : undefined}
                type="button"
                aria-pressed={current}
                onClick={() => setStep(index + 1)}
                className={cn(
                  "min-h-11 rounded-full text-[0.875rem] font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  current ? "bg-frame text-white" : "text-muted-foreground",
                )}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Phones: one step at a time. Tablets: two steps, then the request. Desktop: a row. */}
        <ol
          ref={ref}
          className="mt-3 grid gap-x-10 gap-y-8 md:mt-10 md:grid-cols-2 lg:mt-12 lg:grid-cols-3"
        >
          <Step number={1} title="Enquiries come from everywhere" armed={armed} shown={step === 1}>
            <ul className="mt-2 flex flex-1 flex-col divide-y divide-line">
              {MESSAGES.map(({ icon: Icon, channel, text }) => (
                <li key={channel} className="flex flex-1 items-center gap-3 py-2.5 last:pb-0">
                  <Icon aria-hidden="true" className="size-[1.125rem] shrink-0 text-accent" />
                  <span className="min-w-0 leading-snug">
                    <span className="block text-[0.75rem] text-muted-foreground">{channel}</span>
                    <span className="block text-[0.875rem] text-pretty">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Step>

          <Step
            number={2}
            title="Send one booking link"
            armed={armed}
            shown={step === 2}
            arrows={<Arrow armed={armed} delay={180} className="hidden md:block" />}
          >
            {/* The detailer's own reply, with the link pasted in. */}
            <div className="flex flex-1 flex-col justify-center py-4">
              <p className="rounded-xl rounded-bl-sm bg-surface px-3.5 py-3 text-[0.875rem] leading-snug text-pretty">
                Thanks for reaching out! Choose your service, add your vehicle details and upload a
                few photos here:
              </p>
              <button
                type="button"
                onClick={openLink}
                className="group mt-2 flex w-full items-center justify-between gap-3 rounded-xl bg-accent px-3.5 py-3 text-left text-accent-foreground transition-[box-shadow,scale] duration-200 hover:shadow-[0_14px_24px_-14px_rgb(0_102_255/0.7)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98] motion-reduce:transition-none"
              >
                <span className="min-w-0">
                  <span className="block text-[0.75rem]">Your booking link</span>
                  <span className="block text-[1.0625rem] leading-snug font-medium tracking-[-0.01em]">
                    yourstudio.com/book
                  </span>
                  <span className="sr-only">Open it to see the request arrive</span>
                </span>
                <span
                  aria-hidden="true"
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-card text-accent transition-[translate] duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
                >
                  <ArrowRight className="size-4" />
                </span>
              </button>
            </div>
            <div className="border-t border-line pt-3">
              <p className="text-[0.75rem] text-muted-foreground">Share the same link through:</p>
              <ul className="mt-1.5 flex flex-wrap gap-x-3.5 gap-y-1 text-[0.8125rem] font-medium">
                {REPLY_ON.map(({ icon: Icon, channel }) => (
                  <li key={channel} className="flex items-center gap-1.5">
                    <Icon aria-hidden="true" className="size-3.5 text-accent" />
                    {channel}
                  </li>
                ))}
              </ul>
            </div>
          </Step>

          <Step
            number={3}
            title="Receive one complete request"
            armed={armed}
            shown={step === 3}
            className="md:max-lg:col-span-2"
            panelClassName="shadow-[0_24px_44px_-28px_rgb(5_22_42/0.4)]"
            arrows={
              <>
                {/* On tablets it leaves from the middle of the second column. */}
                <Arrow
                  down
                  armed={armed}
                  delay={380}
                  className="left-[calc(75%+0.625rem)] hidden md:max-lg:block"
                />
                <Arrow armed={armed} delay={380} className="hidden lg:block" />
              </>
            }
          >
            <div className="@container mt-3 flex flex-1 flex-col overflow-hidden rounded-xl border border-line">
              <div className="bg-frame px-3.5 py-2.5 text-white">
                <p className="text-[0.9375rem] font-medium">Booking request</p>
                <p className="flex items-center gap-2 text-[0.75rem] text-ink-muted">
                  <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-accent" />
                  <span>
                    Status: <span className="font-medium text-white">New · Awaiting review</span>
                  </span>
                </p>
              </div>
              {/* A new key restarts the rows' entrance. */}
              <div key={opened} className="flex flex-1 flex-col">
                <dl className="grid flex-1 md:max-lg:grid-cols-2">
                  {FIELDS.map(({ term, value }, index) => (
                    <div
                      key={term}
                      style={{ animationDelay: `${150 + index * 260}ms` }}
                      className={cn(
                        "flex min-h-10 items-center justify-between gap-3 border-b border-line px-3.5 py-1.5 text-[0.875rem] whitespace-nowrap @max-2xs:gap-2 @max-2xs:px-2.5 @max-2xs:text-[0.8125rem]",
                        opened > 0 && "hero-rise motion-reduce:animate-none!",
                      )}
                    >
                      <dt className="text-[0.8125rem] text-muted-foreground">{term}</dt>
                      <dd className="flex items-center gap-2.5 text-right font-medium @max-2xs:gap-2">
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
                <div
                  style={{ animationDelay: `${150 + FIELDS.length * 260}ms` }}
                  className={cn(
                    "bg-accent/5 px-3.5 py-2.5",
                    opened > 0 && "hero-rise motion-reduce:animate-none!",
                  )}
                >
                  <p className="text-[0.75rem] font-medium">Next step</p>
                  <p className="text-[0.8125rem] leading-snug text-pretty">
                    Review the details, then send a quote or confirm an appointment time.
                  </p>
                </div>
              </div>
            </div>
          </Step>
        </ol>
        <p role="status" className="sr-only">
          {opened > 0 && "New booking request, awaiting review."}
        </p>

        <p className="mt-5 text-center text-[0.75rem] text-muted-foreground">
          Illustration with sample data
        </p>
      </div>
    </section>
  );
}
