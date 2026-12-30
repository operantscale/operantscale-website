/*
 * The product preview on /free-trial, and the only product screens on that page: one frame, with
 * a tab for each part of the setup. All are captures of the example website and the demo at /demo,
 * with sample data. Phones get a phone capture of the same screen, never a shrunken dashboard.
 */
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";
import { Capture } from "./service-visuals";

const DESKTOP = { width: 1600, height: 1000 };
const PHONE = { width: 702, height: 1440 };

const SCREENS = [
  {
    id: "website",
    label: "Website",
    shot: {
      name: "website-home",
      alt: "Example detailing website: a black coupe under studio lights, with buttons to explore services or request a quote",
      width: 1568,
      height: 980,
    },
  },
  {
    id: "booking",
    label: "Booking",
    shot: {
      name: "app-time",
      alt: "Example booking form: the customer picks a day and a time, with the vehicle, service and starting price beside it",
      ...DESKTOP,
    },
  },
  {
    id: "crm",
    label: "CRM",
    shot: {
      name: "app-requests",
      alt: "Example CRM with booking requests: customer, vehicle, service, preferred date and status",
      ...DESKTOP,
    },
  },
] as const;

export function TrialPreview() {
  const [open, setOpen] = useState(0);
  // The closed screens load once the page is up, so a tab never opens on an empty frame.
  const [ready, setReady] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const load = () => setReady(true);
    if (document.readyState === "complete") return load();
    window.addEventListener("load", load, { once: true });
    return () => window.removeEventListener("load", load);
  }, []);

  const onKeyDown = (event: KeyboardEvent) => {
    const last = SCREENS.length - 1;
    const next = {
      ArrowRight: open === last ? 0 : open + 1,
      ArrowLeft: open === 0 ? last : open - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setOpen(next);
    tabs.current[next]?.focus();
  };

  return (
    <div>
      {/* Without JavaScript the tabs do nothing, so every screen shows. */}
      <noscript>
        <style>{".trial-screen{display:block!important;margin-bottom:1rem}"}</style>
      </noscript>
      <div
        role="tablist"
        aria-label="Parts of your setup"
        className="mx-auto grid max-w-[24rem] grid-cols-3 rounded-full bg-secondary p-1"
      >
        {SCREENS.map(({ id, label }, index) => (
          <button
            key={id}
            ref={(node) => {
              tabs.current[index] = node;
            }}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-controls={`panel-${id}`}
            aria-selected={index === open}
            tabIndex={index === open ? 0 : -1}
            onClick={() => setOpen(index)}
            onKeyDown={onKeyDown}
            className={cn(
              "min-h-11 rounded-full px-2 text-[0.9375rem] font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              index === open
                ? "bg-card text-foreground shadow-[0_1px_2px_rgb(11_37_69/0.14)]"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mt-5 sm:mt-7">
        {SCREENS.map(({ id, shot }, index) => (
          <div
            key={id}
            role="tabpanel"
            id={`panel-${id}`}
            aria-labelledby={`tab-${id}`}
            className={cn(
              "trial-screen frame-shadow overflow-hidden rounded-2xl border border-border bg-card sm:rounded-3xl",
              index !== open && "hidden",
            )}
          >
            <Capture
              eager={index === 0 || ready}
              priority={index === 0}
              // The first screen is what the page waits for on phones: a file with only the part shown.
              phone={
                index === 0 ? { width: 702, height: 936, file: "website-home-phone-top" } : PHONE
              }
              shot={shot}
              className="aspect-[3/4] object-cover object-top sm:aspect-[16/10]"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
