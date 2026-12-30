import { useState, type CSSProperties } from "react";
import { SectionHeading, StepNumber } from "@/components/site/primitives";
import { BrowserFrame, Capture, PhoneFrame } from "@/components/site/service-visuals";
import { useRevealState } from "@/lib/use-reveal-state";
import { cn } from "@/lib/utils";

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

const PHONE = { width: 702, height: 1440 };
const DESKTOP = { width: 1600, height: 1000 };

/**
 * One request, followed from the website to the CRM. The customer's steps show a phone, the
 * business's steps show the dashboard. All are real screens of the example website and the demo.
 */
const STEPS = [
  {
    title: "Your customer sees what you offer",
    body: "Clear services, what each one includes and where prices start.",
    phone: {
      name: "website-packages-phone",
      alt: "Example detailing website on a phone, showing a ceramic coating package with what it includes",
      width: 780,
      height: 1040,
    },
  },
  {
    title: "They send a request",
    body: "With the service, vehicle, photos and the time they'd prefer.",
    phone: {
      name: "app-vehicle-phone",
      alt: "Booking form on a phone, asking for the vehicle type, make and model",
      ...PHONE,
    },
  },
  {
    title: "You receive the details",
    body: "Everything you need to reply, quote or confirm is in one place.",
    desktop: {
      name: "app-enquiry",
      alt: "The same request in the CRM: the customer, vehicle, photos and the next step",
      ...DESKTOP,
    },
  },
  {
    title: "It stays organised in your CRM",
    body: "Each customer keeps one record, with their vehicles and past requests.",
    desktop: {
      name: "app-customers",
      alt: "Customer records in the CRM, each with contact details, vehicles and the latest activity",
      ...DESKTOP,
    },
  },
] as const;

/**
 * Four steps, one screen at a time. The screen sits beside the list on wide displays and opens
 * under its step on smaller ones; there is one copy of each in the page. Every step's text is
 * always visible, so nothing depends on opening it.
 */
export function HomeWorkflow() {
  const reveal = useRevealState<HTMLDivElement>(0.1);
  const [open, setOpen] = useState(0);
  return (
    <section
      id="workflow"
      aria-labelledby="workflow-title"
      className="scroll-mt-20 border-t border-border bg-card"
    >
      <div
        ref={reveal.ref}
        data-reveal={reveal.state}
        className="page-container py-[var(--section-space)]"
      >
        <SectionHeading
          id="workflow-title"
          title="From browsing your services to a booking you can manage"
        >
          Customers get a clear way to ask. You get the details without a long message thread.
        </SectionHeading>
        <div className="fade-item relative mt-8 lg:mt-12 lg:min-h-[31rem]" style={d(60)}>
          <ol className="border-t border-border lg:w-[34%]">
            {STEPS.map((step, index) => {
              const { title, body } = step;
              const active = index === open;
              return (
                <li key={title} className="border-b border-border">
                  <button
                    type="button"
                    aria-expanded={active}
                    aria-controls={`workflow-screen-${index}`}
                    onClick={() => setOpen(index)}
                    className="group/step relative flex w-full gap-4 rounded-sm py-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute inset-x-0 -top-px h-0.5 origin-left bg-accent transition-transform duration-[var(--dur-base)] ease-[var(--ease-out)]",
                        active ? "scale-x-100" : "scale-x-0",
                      )}
                    />
                    <span
                      aria-hidden="true"
                      className={cn(
                        "w-4 shrink-0 pt-px font-medium tabular-nums transition-colors",
                        active ? "text-accent" : "text-muted-foreground",
                      )}
                    >
                      <StepNumber value={index + 1} />
                    </span>
                    <span className="min-w-0">
                      <span
                        className={cn(
                          "block text-[1.125rem] leading-snug font-medium tracking-[-0.01em] text-pretty transition-colors",
                          !active && "group-hover/step:text-accent",
                        )}
                      >
                        {title}
                      </span>
                      <span className="mt-1 block text-[0.9375rem] leading-relaxed text-pretty text-muted-foreground">
                        {body}
                      </span>
                    </span>
                  </button>
                  <div
                    id={`workflow-screen-${index}`}
                    className={cn(
                      "mb-5 h-[22rem] overflow-hidden rounded-2xl border border-border bg-surface lg:absolute lg:inset-y-0 lg:right-0 lg:mb-0 lg:h-auto lg:w-[61%]",
                      !active && "hidden",
                    )}
                  >
                    {"phone" in step ? (
                      <PhoneFrame className="mx-auto mt-8 w-[15.5rem] lg:mt-10 lg:w-[18rem]">
                        <Capture shot={step.phone} />
                      </PhoneFrame>
                    ) : (
                      <div className="px-4 pt-8 max-sm:px-0 lg:pt-14 lg:pr-0 lg:pl-12">
                        <BrowserFrame
                          title="Your CRM"
                          className="mx-auto max-w-[44rem] max-sm:w-[15.5rem] max-sm:rounded-[1.75rem] max-sm:border-[5px] max-sm:border-frame lg:mx-0 lg:w-[56rem] lg:max-w-none"
                        >
                          <Capture shot={step.desktop} phone={PHONE} />
                        </BrowserFrame>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
        <p className="mt-6 text-[0.875rem] text-pretty text-muted-foreground">
          Example screens with demo data. A requested time is only booked once you confirm it.
        </p>
      </div>
    </section>
  );
}
