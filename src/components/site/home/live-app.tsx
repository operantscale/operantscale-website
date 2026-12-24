import { ArrowUpRight } from "lucide-react";
import { LIVE_DEMO_URL } from "@/lib/site";

/** Real screens of the interactive demo, captured from its example business. */
const SCREENS = [
  {
    src: "/demo-shots/request-photos.jpg",
    title: "Customer adds photos",
    alt: "Demo booking form, step 4 of 7: three sample photos of the car attached to the request.",
  },
  {
    src: "/demo-shots/request-review.jpg",
    title: "Customer sends the request",
    alt: "Demo booking form, last step: a summary of the service, vehicle and condition.",
  },
  {
    src: "/demo-shots/shop-enquiry.jpg",
    title: "Shop opens the same request",
    alt: "Demo shop dashboard showing the same customer, vehicle and photos, with a Prepare quote button.",
  },
] as const;

export function LiveApp() {
  return (
    <div className="mt-16 border-t border-border pt-12">
      <h3 className="type-title">One request, seen from both sides</h3>
      <p className="mt-3 max-w-[40rem] text-pretty text-muted-foreground">
        Real screens from our interactive demo. It uses an example business with sample prices and
        records.
      </p>
      {/* Swipes sideways on phones, so it is focusable for keyboard users. */}
      <ol
        tabIndex={0}
        aria-label="Demo screens"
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
          Open the interactive demo
          <ArrowUpRight aria-hidden="true" className="size-4" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
        <span className="block text-[0.8125rem] text-muted-foreground">
          What you type stays in your browser.
        </span>
      </p>
    </div>
  );
}
