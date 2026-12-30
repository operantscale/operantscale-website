import type { CSSProperties } from "react";
import { SectionHeading } from "@/components/site/primitives";
import { Capture } from "@/components/site/service-visuals";
import { useRevealState } from "@/lib/use-reveal-state";

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/** One request, followed from the website to the CRM. All real screens of the example and demo. */
const STEPS = [
  {
    title: "Your customer sees what you offer",
    body: "Clear services, what each one includes and where prices start.",
    shot: {
      name: "website-packages-phone",
      alt: "Example detailing website on a phone, showing a ceramic coating package with what it includes",
      width: 780,
      height: 1040,
    },
  },
  {
    title: "They send a request",
    body: "With the service, vehicle, photos and the time they'd prefer.",
    shot: {
      name: "app-vehicle-phone",
      alt: "Booking form on a phone, asking for the vehicle type, make and model",
      width: 702,
      height: 1440,
    },
  },
  {
    title: "You receive the details",
    body: "Everything you need to reply, quote or confirm is in one place.",
    shot: {
      name: "app-enquiry-phone",
      alt: "The same request in the CRM on a phone: a new request from Alex Morgan with the next step",
      width: 702,
      height: 1440,
    },
  },
  {
    title: "It stays organised in your CRM",
    body: "Each request keeps its status, linked to the customer's record.",
    shot: {
      name: "app-requests-phone",
      alt: "List of booking requests in the CRM on a phone, each with a status and next action",
      width: 702,
      height: 1440,
    },
  },
] as const;

export function HomeWorkflow() {
  const reveal = useRevealState<HTMLDivElement>(0.1);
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
          title="From browsing your services to a booking you can manage."
        >
          Customers get a clear way to ask. You get the details without a long message thread.
        </SectionHeading>
        <ol className="mt-9 grid grid-cols-2 gap-x-4 gap-y-9 lg:mt-12 lg:grid-cols-4 lg:gap-x-7">
          {STEPS.map(({ title, body, shot }, index) => (
            <li key={title} className="fade-item flex flex-col" style={d(index * 70)}>
              <div className="aspect-[4/5] overflow-hidden rounded-xl border border-border bg-surface px-[9%] pt-[9%] lg:rounded-2xl">
                <div className="h-full overflow-hidden rounded-t-[1rem] border-[3px] border-b-0 border-frame lg:rounded-t-[1.25rem] lg:border-4 lg:border-b-0">
                  <Capture shot={shot} className="h-full object-cover object-top" />
                </div>
              </div>
              <h3 className="mt-4 text-[1.0625rem] leading-snug font-medium tracking-[-0.01em] text-pretty lg:text-[1.1875rem]">
                <span aria-hidden="true" className="mr-1.5 text-accent tabular-nums">
                  {index + 1}
                </span>
                {title}
              </h3>
              <p className="mt-1.5 text-[0.9375rem] text-pretty text-muted-foreground">{body}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-[0.875rem] text-muted-foreground">
          Example screens with demo data. A requested time is only booked once you confirm it.
        </p>
      </div>
    </section>
  );
}
