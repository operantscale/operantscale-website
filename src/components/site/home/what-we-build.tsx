import { Link } from "@tanstack/react-router";
import { ArrowUpRight, CalendarCheck, Megaphone, MonitorSmartphone } from "lucide-react";
import type { CSSProperties } from "react";
import { SOLUTION_AREAS, type SolutionId } from "@/lib/site";
import { useRevealState } from "@/lib/use-reveal-state";

const rowLinkClass =
  "after:absolute after:inset-0 after:z-10 after:rounded-[1rem] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-accent";

/** Homepage copy for each solution area; names, numbers and anchors come from SOLUTION_AREAS. */
const PILLARS: Record<
  SolutionId,
  { lead: string; body: string; tags: readonly string[]; Icon: typeof MonitorSmartphone }
> = {
  "digital-presence": {
    lead: "Make your business easier to find and choose.",
    body: "A site that shows your work, explains your packages and is built to be found locally.",
    tags: ["Website design", "Local SEO", "Google Business Profile"],
    Icon: MonitorSmartphone,
  },
  "booking-operations": {
    lead: "Turn customer enquiries into a smoother booking experience.",
    body: "One place for requests, bookings, customer and vehicle details, and messages.",
    tags: ["Online booking", "Photo intake", "CRM", "Scheduling"],
    Icon: CalendarCheck,
  },
  "marketing-growth": {
    lead: "Bring quiet quotes and past customers back.",
    body: "Follow up open quotes, ask for reviews and send rebooking reminders, where your tools support it. Need ads or campaign pages too? Ask us.",
    tags: ["Follow-ups", "Reviews", "Rebooking"],
    Icon: Megaphone,
  },
};

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/** Homepage solutions block: an editorial index of the three areas. Each row opens its solution. */
export function WhatWeBuild() {
  const header = useRevealState<HTMLDivElement>();
  const list = useRevealState<HTMLOListElement>(0.15);

  return (
    <section
      id="what-we-do"
      aria-labelledby="build-title"
      className="scroll-mt-24 overflow-clip border-t border-border"
    >
      <div className="py-[var(--section-space)]">
        <div ref={header.ref} data-reveal={header.state} className="page-container">
          <p className="fade-item eyebrow" style={d(0)}>
            What we do
          </p>
          <h2 id="build-title" className="fade-item mt-5 max-w-[26ch] type-section" style={d(100)}>
            We only work with detailers, so you never have to explain a two-stage correction.
          </h2>
        </div>

        <div className="page-container">
          <ol
            ref={list.ref}
            data-reveal={list.state}
            className="mt-14 border-b border-border md:mt-20"
          >
            {SOLUTION_AREAS.map((area, index) => {
              const { lead, body, tags, Icon } = PILLARS[area.id];
              return (
                <li
                  key={area.id}
                  className="group relative isolate grid gap-5 py-8 sm:py-10 lg:grid-cols-12 lg:gap-8"
                >
                  {/* Top hairline draws in; the row fills from the left on hover. */}
                  <span
                    aria-hidden="true"
                    className="rule-x absolute inset-x-0 top-0 h-px origin-left bg-border"
                    style={d(index * 160)}
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 -right-4 -left-4 -z-10 origin-left scale-x-0 rounded-[1rem] bg-card transition-transform duration-500 ease-[var(--ease-out)] group-hover:scale-x-100 sm:-right-6 sm:-left-6"
                  />

                  <div
                    className="fade-item flex items-start justify-between lg:col-span-2 lg:block"
                    style={d(index * 160 + 80)}
                  >
                    <span className="text-[clamp(1.5rem,2.2vw,2rem)] leading-none font-medium tracking-[-0.018em] text-muted-foreground transition-colors duration-300 group-hover:text-accent">
                      {area.number}.
                    </span>
                    <IconBadge Icon={Icon} className="lg:hidden" />
                  </div>

                  <div className="fade-item lg:col-span-4" style={d(index * 160 + 140)}>
                    <h3 className="type-title transition-transform duration-500 ease-[var(--ease-out)] group-hover:translate-x-1.5">
                      {/* The whole row links to the area's service page. */}
                      <Link to={area.servicePath} className={rowLinkClass}>
                        {area.name}
                      </Link>
                    </h3>
                    <p className="mt-3 max-w-[30ch] text-[1.0625rem] leading-snug text-foreground/80">
                      {lead}
                    </p>
                  </div>

                  <div className="fade-item lg:col-span-5" style={d(index * 160 + 200)}>
                    <p className="max-w-[46ch] leading-relaxed text-muted-foreground">{body}</p>
                    <p className="mt-4 text-[0.875rem] font-medium text-foreground/80">
                      {tags.join(" · ")}
                    </p>
                  </div>

                  <div
                    className="fade-item hidden lg:col-span-1 lg:flex lg:justify-end"
                    style={d(index * 160 + 260)}
                  >
                    <IconBadge Icon={Icon} />
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

/** Round icon that turns into an arrow when its row is hovered, hinting the row opens. */
function IconBadge({ Icon, className }: { Icon: typeof MonitorSmartphone; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-background transition-colors duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-accent-foreground ${className ?? ""}`}
    >
      <Icon
        className="size-5 transition-[transform,opacity] duration-300 group-hover:-translate-y-6 group-hover:opacity-0"
        strokeWidth={1.6}
      />
      <ArrowUpRight
        className="absolute size-5 translate-y-6 opacity-0 transition-[transform,opacity] duration-300 group-hover:translate-y-0 group-hover:opacity-100"
        strokeWidth={1.8}
      />
    </span>
  );
}
