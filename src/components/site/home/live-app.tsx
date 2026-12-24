import { ArrowUpRight } from "lucide-react";
import { LIVE_DEMO_URL } from "@/lib/site";

/** Real screens of the public booking flow in the demo app, captured from a sample business. */
const SCREENS = [
  {
    src: "/demo-shots/1-vehicle.jpg",
    title: "Pick the vehicle",
    alt: "Demo booking screen, step 1 of 5: choosing the vehicle type from photo cards.",
  },
  {
    src: "/demo-shots/2-services.jpg",
    title: "Choose services",
    alt: "Demo booking screen listing services with sample prices and visit length, one selected.",
  },
  {
    src: "/demo-shots/3-time.jpg",
    title: "Pick an open time",
    alt: "Demo booking screen, step 3 of 5: a row of dates and open start times.",
  },
] as const;

export function LiveApp() {
  return (
    <div className="mt-16 border-t border-border pt-12">
      <h3 className="type-title">The demo app, as a customer sees it</h3>
      <p className="mt-3 max-w-[40rem] text-pretty text-muted-foreground">
        Real screens from a sample business, with sample prices. Photo upload and deposits are set
        up per shop and are not part of this demo.
      </p>
      {/* Swipes sideways on phones, so it is focusable for keyboard users. */}
      <ol
        tabIndex={0}
        aria-label="Booking screens"
        className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 focus-visible:outline-2 focus-visible:outline-ring sm:grid sm:grid-cols-3 sm:gap-6 sm:overflow-visible"
      >
        {SCREENS.map((screen, index) => (
          <li key={screen.src} className="w-[68%] shrink-0 snap-center sm:w-auto">
            <figure>
              <img
                src={screen.src}
                alt={screen.alt}
                width={585}
                height={1170}
                loading="lazy"
                decoding="async"
                className="h-auto w-full rounded-[1.5rem] border-[6px] border-frame bg-card"
              />
              <figcaption className="mt-3 text-center text-[0.875rem] font-medium">
                {index + 1}. {screen.title}
              </figcaption>
            </figure>
          </li>
        ))}
      </ol>
      <p className="mt-8 text-center">
        <a
          href={LIVE_DEMO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 font-medium underline underline-offset-4 hover:text-accent"
        >
          Open the live demo app
          <ArrowUpRight aria-hidden="true" className="size-4" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
        <span className="block text-[0.8125rem] text-muted-foreground">
          It saves to a demo database, so use made-up contact details.
        </span>
      </p>
    </div>
  );
}
