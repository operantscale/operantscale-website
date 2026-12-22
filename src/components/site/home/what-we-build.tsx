import { Link } from "@tanstack/react-router";
import { ArrowUpRight, CalendarCheck, Megaphone, MonitorSmartphone } from "lucide-react";
import type { CSSProperties } from "react";
import { ButtonLink } from "@/components/site/primitives";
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
    body: "Build a professional online presence that showcases your work, communicates your services, and helps potential customers discover your business.",
    tags: ["Website Design", "Local SEO", "Google Business Profile", "Brand Experience"],
    Icon: MonitorSmartphone,
  },
  "booking-operations": {
    lead: "Turn customer enquiries into a smoother booking experience.",
    body: "Simplify the way customers request appointments while bringing bookings, customer information, and communication into one organized workflow.",
    tags: ["Online Booking", "CRM & Dashboards", "Appointment Management", "Workflow Automation"],
    Icon: CalendarCheck,
  },
  "marketing-growth": {
    lead: "Create more opportunities to attract and retain customers.",
    body: "Reach potential customers, improve your marketing campaigns, and build better relationships with people who have already shown interest in your services.",
    tags: ["Lead Generation", "Digital Advertising", "Customer Reactivation", "Review Workflows"],
    Icon: Megaphone,
  },
};

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/** Homepage solutions block: an editorial index of the three areas. Each row opens its solution. */
export function WhatWeBuild() {
  const header = useRevealState<HTMLDivElement>();
  const list = useRevealState<HTMLOListElement>(0.15);
  const footer = useRevealState<HTMLDivElement>(0.5);

  return (
    <section
      id="what-we-do"
      aria-labelledby="build-title"
      className="scroll-mt-24 overflow-clip border-t border-border"
    >
      <div className="py-[var(--section-space)]">
        <div
          ref={header.ref}
          data-reveal={header.state}
          className="page-container grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12"
        >
          <div className="lg:col-span-7">
            <p className="fade-item eyebrow" style={d(0)}>
              What we do
            </p>
            <h2
              id="build-title"
              className="fade-item mt-5 max-w-[20ch] type-section"
              style={d(100)}
            >
              The right digital systems for a stronger detailing business.
            </h2>
          </div>
          <p className="fade-item lede lg:col-span-5" style={d(220)}>
            From your first online impression to the way you manage customers, we bring the
            essential pieces together to help your detailing business operate and grow more
            effectively.
          </p>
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
                      {/* The whole row links to the area's service page, or to the contact form if it has none yet. */}
                      {area.servicePath ? (
                        <Link to={area.servicePath} className={rowLinkClass}>
                          {area.name}
                        </Link>
                      ) : (
                        <Link
                          to="/contact"
                          search={{ topic: area.contactTopic }}
                          className={rowLinkClass}
                        >
                          {area.name}
                        </Link>
                      )}
                    </h3>
                    <p className="mt-3 max-w-[30ch] text-[1.0625rem] leading-snug text-foreground/80">
                      {lead}
                    </p>
                  </div>

                  <div className="fade-item lg:col-span-5" style={d(index * 160 + 200)}>
                    <p className="max-w-[46ch] leading-relaxed text-muted-foreground">{body}</p>
                    <ul className="mt-5 flex flex-wrap gap-1.5">
                      {tags.map((tag) => (
                        <li
                          key={tag}
                          className="rounded-full border border-border bg-background px-3 py-1 text-[0.8125rem] font-medium text-foreground/80"
                        >
                          {tag}
                        </li>
                      ))}
                    </ul>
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

          <div
            ref={footer.ref}
            data-reveal={footer.state}
            className="mt-12 flex flex-col gap-6 md:mt-14 md:flex-row md:items-center md:justify-between"
          >
            <p className="fade-item max-w-[40rem] type-statement" style={d(0)}>
              Every business has different needs. We bring the right solutions together around the
              way your detailing business works.
            </p>
            <div className="fade-item shrink-0" style={d(120)}>
              <ButtonLink
                to="/contact"
                arrow
                track={{ name: "discuss_business", location: "home_solutions" }}
              >
                Discuss Your Business
              </ButtonLink>
            </div>
          </div>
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
