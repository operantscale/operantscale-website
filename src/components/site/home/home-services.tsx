import { CalendarCheck, MapPin, PanelsTopLeft, RefreshCw } from "lucide-react";
import type { CSSProperties } from "react";
import { SectionHeading, TextLink } from "@/components/site/primitives";
import { SERVICES, type ServicePath } from "@/lib/site";
import { useRevealState } from "@/lib/use-reveal-state";

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

const DETAILS: Record<ServicePath, { Icon: typeof MapPin; link: string }> = {
  "/services/website-design-for-detailers": {
    Icon: PanelsTopLeft,
    link: "Website design for detailers",
  },
  "/services/booking-and-follow-up-for-detailers": {
    Icon: CalendarCheck,
    link: "Booking and CRM for detailers",
  },
  "/services/customer-follow-up-for-detailers": {
    Icon: RefreshCw,
    link: "Follow-up systems for detailers",
  },
  "/services/google-visibility-for-detailers": {
    Icon: MapPin,
    link: "Local SEO for detailers",
  },
};

/** The services beyond the trial. Old links to /#what-we-do land here. */
export function HomeServices() {
  const reveal = useRevealState<HTMLDivElement>(0.1);
  return (
    <section
      id="what-we-do"
      aria-labelledby="services-title"
      className="scroll-mt-20 border-t border-border"
    >
      <div
        ref={reveal.ref}
        data-reveal={reveal.state}
        className="page-container py-[var(--section-space)]"
      >
        <SectionHeading id="services-title" title="Services beyond the trial">
          For a complete website, a fuller booking setup or ongoing work. Each project has its own
          scope and price, agreed with you in writing before it starts.
        </SectionHeading>
        <ul className="mt-9 grid gap-4 sm:grid-cols-2 lg:mt-12 lg:gap-6">
          {SERVICES.map(({ label, outcome, summary, to }, index) => {
            const { Icon, link } = DETAILS[to];
            return (
              <li
                key={to}
                className="group fade-item relative flex flex-col rounded-2xl border border-border bg-card p-5 transition-colors duration-200 focus-within:border-accent hover:border-accent sm:p-7"
                style={d(index * 60)}
              >
                <h3 className="flex items-center gap-2.5 text-[0.9375rem] font-medium">
                  <Icon aria-hidden="true" className="size-5 shrink-0 text-accent" />
                  {label}
                </h3>
                <p className="mt-4 text-[1.375rem] leading-[1.2] font-medium tracking-[-0.018em] text-balance">
                  {outcome}
                </p>
                <p className="mt-2.5 mb-4 max-w-[32rem] text-pretty text-muted-foreground">
                  {summary}
                </p>
                {/* The link covers the card, so all of it can be clicked. */}
                <TextLink
                  to={to}
                  className="mt-auto min-h-11 self-start after:absolute after:inset-0 after:rounded-2xl"
                >
                  {link}
                </TextLink>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
