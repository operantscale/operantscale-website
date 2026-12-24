import {
  Bell,
  CalendarCheck,
  Camera,
  Car,
  FileText,
  MapPin,
  MonitorSmartphone,
  PhoneMissed,
  RotateCcw,
  Star,
} from "lucide-react";
import { cn } from "@/lib/utils";

/** What we set up, taken from the service areas. */
const ITEMS = [
  { icon: MonitorSmartphone, label: "Website design" },
  { icon: CalendarCheck, label: "Online booking" },
  { icon: Camera, label: "Photo intake" },
  { icon: FileText, label: "Quote requests" },
  { icon: PhoneMissed, label: "Missed-call text back" },
  { icon: Bell, label: "Appointment reminders" },
  { icon: Car, label: "Vehicle records" },
  { icon: RotateCcw, label: "Follow-ups" },
  { icon: Star, label: "Review requests" },
  { icon: MapPin, label: "Local SEO" },
] as const;

/**
 * Scrolling strip under the hero. Two copies follow each other, as in DiceUI's Marquee; the
 * second is hidden from screen readers. Mouse hover pauses it, and reduced motion shows one
 * still, wrapped list.
 */
export function HomeMarquee() {
  return (
    <section aria-label="What we set up" className="bg-frame py-6 text-ink-muted sm:py-7">
      <div className="group flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_14%,#000_86%,transparent)] motion-reduce:[mask-image:none]">
        {[false, true].map((copy) => (
          <ul
            key={String(copy)}
            aria-hidden={copy || undefined}
            className={cn(
              "flex min-w-full shrink-0 animate-[marquee_45s_linear_infinite] items-center justify-around gap-12 pr-12 group-hover:[animation-play-state:paused]",
              "motion-reduce:animate-none motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-x-8 motion-reduce:gap-y-3 motion-reduce:px-5",
              copy && "motion-reduce:hidden",
            )}
          >
            {ITEMS.map(({ icon: ItemIcon, label }) => (
              <li
                key={label}
                className="flex items-center gap-2.5 text-[0.9375rem] whitespace-nowrap"
              >
                <ItemIcon aria-hidden="true" className="size-[1.125rem] text-ink-accent" />
                {label}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
