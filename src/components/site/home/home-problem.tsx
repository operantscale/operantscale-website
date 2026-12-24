import {
  Link2,
  MessageCircle,
  MessageCircleMore,
  MessageSquare,
  MessagesSquare,
  PhoneMissed,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { PaintPhotos } from "@/components/site/demos";
import { useRevealState } from "@/lib/use-reveal-state";
import { cn } from "@/lib/utils";

/** One customer, four channels, a piece of the booking in each. Sample messages. */
const MESSAGES: readonly { icon: LucideIcon; channel: string; text: string }[] = [
  { icon: MessageCircle, channel: "Instagram", text: "How much is ceramic on a Model Y?" },
  { icon: PhoneMissed, channel: "Missed call", text: "No voicemail left" },
  { icon: MessageCircleMore, channel: "WhatsApp", text: "Here are photos of the paint" },
  { icon: MessagesSquare, channel: "Facebook", text: "Is Saturday morning free?" },
];

/** Where the detailer pastes the link. */
const REPLY_ON: readonly { icon: LucideIcon; channel: string }[] = [
  { icon: MessageCircle, channel: "Instagram" },
  { icon: MessageCircleMore, channel: "WhatsApp" },
  { icon: MessageSquare, channel: "Text" },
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
          ? "-top-10 h-10 w-0.5 origin-top -translate-x-1/2 before:-top-[5px] before:-left-1 after:bottom-0.5 after:-left-1 after:rotate-135"
          : "top-1/2 -left-12 h-0.5 w-12 origin-left -translate-y-1/2 before:-top-1 before:-left-[5px] after:-top-1 after:right-0.5 after:rotate-45",
        armed && (down ? "scale-y-0" : "scale-x-0"),
        className,
      )}
    />
  );
}

function Step({
  number,
  title,
  armed,
  arrows,
  className,
  panelClassName,
  children,
}: {
  number: 1 | 2 | 3;
  title: string;
  armed: boolean;
  arrows?: ReactNode;
  className?: string;
  panelClassName?: string;
  children: ReactNode;
}) {
  return (
    <li className={cn("group relative", className)}>
      <div
        style={{ transitionDelay: armed ? "0ms" : `${(number - 1) * 260}ms` }}
        className={cn(
          "h-full transition-[opacity,translate] duration-700 ease-[var(--ease-out)] motion-reduce:transition-none",
          armed && "translate-y-4 opacity-0",
        )}
      >
        <div
          className={cn(
            "flex h-full flex-col rounded-[1.25rem] border border-border bg-card p-4 shadow-[0_1px_2px_rgb(5_22_42/0.04)] transition-[border-color,box-shadow] duration-300 group-hover:border-accent/60 group-hover:shadow-[0_1px_2px_rgb(5_22_42/0.04),0_24px_44px_-28px_rgb(5_22_42/0.4)] sm:p-5",
            panelClassName,
          )}
        >
          <h3 className="flex items-center gap-3 text-[1.0625rem] leading-7 font-medium tracking-[-0.01em]">
            <span
              aria-hidden="true"
              className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent/10 text-[0.8125rem] tracking-normal text-accent transition-colors duration-300 group-hover:bg-accent group-hover:text-accent-foreground"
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

/** One field of the request. Hairlines between fields are the grid's gaps showing through. */
function Field({
  term,
  className,
  children,
}: {
  term: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("bg-card px-3 py-2.5 sm:px-4", className)}>
      <dt className="text-[0.8125rem] text-muted-foreground">{term}</dt>
      <dd className="mt-0.5 text-[0.9375rem] font-medium">{children}</dd>
    </div>
  );
}

/** From scattered messages, through one link the detailer sends, to one complete request. */
export function HomeProblem() {
  const { ref, state } = useRevealState<HTMLOListElement>(0.15);
  const armed = state === "armed";

  return (
    <section aria-labelledby="problem-title" className="border-t border-border bg-surface">
      <div className="page-container py-[var(--section-space)]">
        <div className="grid gap-x-12 gap-y-5 lg:grid-cols-2 lg:items-end">
          <div>
            <p className="mb-4 flex items-center gap-2.5 text-[0.6875rem] font-medium tracking-[0.07em] text-frame uppercase sm:text-[0.75rem] sm:tracking-[0.14em]">
              <span aria-hidden="true" className="h-px w-6 shrink-0 bg-accent" />
              How enquiries become booking requests
            </p>
            <h2 id="problem-title" className="max-w-[20ch] type-section">
              Stop piecing bookings together from DMs, calls and texts.
            </h2>
          </div>
          <p className="lede max-w-[36rem] text-pretty">
            Customers ask about ceramic coating in DMs, send photos by text, then call about
            availability. Give them one link to choose a service, share their vehicle details and
            send a booking request.
          </p>
        </div>

        {/* Phones: one column. Tablets: two steps, then the request across both. Desktop: a row. */}
        <ol
          ref={ref}
          className="mt-10 grid gap-x-12 gap-y-10 md:grid-cols-2 lg:mt-14 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.94fr)_minmax(0,1.2fr)]"
        >
          <Step number={1} title="Enquiries arrive in pieces" armed={armed}>
            <ul className="mt-4 flex flex-1 flex-col gap-2">
              {MESSAGES.map(({ icon: Icon, channel, text }) => (
                <li
                  key={channel}
                  className="flex flex-1 items-center gap-3 rounded-xl border border-line px-3.5 py-2.5"
                >
                  <Icon aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
                  <span className="min-w-0 leading-snug">
                    <span className="block text-[0.75rem] text-muted-foreground">{channel}</span>
                    <span className="block text-[0.9375rem]">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Step>

          <Step
            number={2}
            title="Share one booking link"
            armed={armed}
            panelClassName="border-accent/40"
            arrows={
              <>
                <Arrow down armed={armed} delay={180} className="left-1/2 md:hidden" />
                <Arrow armed={armed} delay={180} className="hidden md:block" />
              </>
            }
          >
            {/* The detailer's own reply, with the link pasted in. */}
            <div className="mt-4 flex flex-1 flex-col overflow-hidden rounded-xl border border-accent/40 shadow-[0_18px_32px_-20px_rgb(0_102_255/0.55)]">
              <p className="px-4 py-4 text-[0.9375rem] leading-snug text-pretty">
                Thanks for getting in touch. Choose a service and add your vehicle here:
              </p>
              <div className="flex flex-1 flex-col justify-center bg-accent px-4 py-5 text-accent-foreground">
                <span
                  aria-hidden="true"
                  className="flex size-10 items-center justify-center rounded-full bg-card text-accent"
                >
                  <Link2 className="size-5" />
                </span>
                <p className="mt-3.5 text-[0.8125rem]">Your booking link</p>
                <p className="mt-1 text-[1.25rem] leading-tight font-medium tracking-[-0.015em] sm:text-[1.375rem]">
                  yourstudio.com/book
                </p>
              </div>
            </div>
            <p className="mt-5 text-[0.8125rem] text-muted-foreground">
              You paste it into your reply on
            </p>
            <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1.5 text-[0.8125rem] font-medium sm:gap-x-4">
              {REPLY_ON.map(({ icon: Icon, channel }) => (
                <li key={channel} className="flex items-center gap-1.5">
                  <Icon aria-hidden="true" className="size-4 text-accent" />
                  {channel}
                </li>
              ))}
            </ul>
          </Step>

          <Step
            number={3}
            title="One organised request"
            armed={armed}
            className="md:col-span-2 xl:col-span-1"
            panelClassName="border-frame/20 shadow-[0_2px_4px_rgb(5_22_42/0.05),0_32px_56px_-28px_rgb(5_22_42/0.45)] group-hover:shadow-[0_2px_4px_rgb(5_22_42/0.05),0_40px_64px_-28px_rgb(5_22_42/0.55)]"
            arrows={
              <>
                {/* On tablets it leaves from the middle of the second column. */}
                <Arrow
                  down
                  armed={armed}
                  delay={440}
                  className="left-1/2 md:left-[calc(75%+0.75rem)] xl:hidden"
                />
                <Arrow armed={armed} delay={440} className="hidden xl:block" />
              </>
            }
          >
            <div className="mt-4 flex flex-1 flex-col overflow-hidden rounded-xl border border-line">
              <div className="bg-frame px-3 py-3.5 text-white sm:px-4">
                <p className="text-[1.0625rem] font-medium tracking-[-0.01em]">Booking request</p>
                <p className="mt-1 flex gap-2 text-[0.8125rem] leading-snug text-ink-muted">
                  <span
                    aria-hidden="true"
                    className="mt-[0.3125rem] size-2 shrink-0 rounded-full bg-accent shadow-[0_0_0_3px_rgb(0_102_255/0.35)]"
                  />
                  <span className="text-pretty">
                    <span className="font-medium text-white">New request</span> · Quote or
                    appointment time to be confirmed.
                  </span>
                </p>
              </div>
              <dl className="grid flex-1 grid-cols-2 gap-px bg-line md:max-xl:grid-cols-4">
                <Field term="Vehicle">2022 Model Y</Field>
                <Field term="Service">Ceramic coating</Field>
                <Field
                  term="3 photos"
                  className="col-span-2 md:max-xl:col-start-3 md:max-xl:row-span-2 md:max-xl:row-start-1"
                >
                  <PaintPhotos className="mt-2" />
                </Field>
                <Field term="Preferred time" className="col-span-2">
                  Saturday, 10:00 AM
                </Field>
              </dl>
            </div>
          </Step>
        </ol>

        <p className="mt-6 text-center text-[0.75rem] text-muted-foreground">
          Illustration with sample data
        </p>
      </div>
    </section>
  );
}
