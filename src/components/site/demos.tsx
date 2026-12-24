/*
 * Static, sample-data previews used on the website service page, and the badge every demo
 * carries. The interactive version is in sandbox.tsx.
 */

import { cn } from "@/lib/utils";

export function DemoBadge() {
  return (
    <span className="inline-block rounded-full border border-accent/30 bg-accent/8 px-3 py-1 text-[0.75rem] font-medium text-foreground">
      Reference build · demo data
    </span>
  );
}

/** The three photos on the sample request: side, front wheel and rear of a white Model Y. */
export function PaintPhotos({ className }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label="Side, front wheel and rear of a white Model Y"
      className={cn("grid grid-cols-3 gap-1.5", className)}
    >
      {/* One strip, 960x240, a third per photo. */}
      {["0%", "50%", "100%"].map((x) => (
        <span
          key={x}
          className="block aspect-[4/3] rounded-md bg-[url(/demo-shots/model-y-photos.webp)] bg-[length:300%_100%] ring-1 ring-frame/10 ring-inset"
          style={{ backgroundPositionX: x }}
        />
      ))}
    </span>
  );
}

const frame = "frame-shadow rounded-[1rem] border border-border bg-card p-4 text-[0.875rem]";
const row = "flex items-center justify-between gap-3 border-t border-line py-2.5";

export function DemoPreview({ id }: { id: "landing-page" | "booking-intake" }) {
  if (id === "landing-page")
    return (
      <div className={frame}>
        <p className="text-[0.75rem] text-muted-foreground">yourdetailing.com</p>
        <p className="mt-3 text-[1.25rem] leading-tight font-medium">
          Ceramic coating and paint correction
        </p>
        <div className="mt-3 flex gap-2">
          <span className="rounded-full bg-foreground px-3 py-1.5 text-background">Book</span>
          <span className="rounded-full border border-border px-3 py-1.5">Request a quote</span>
        </div>
        <ul className="mt-4">
          {["Maintenance wash", "Paint correction", "Ceramic coating"].map((service) => (
            <li key={service} className={row}>
              <span>{service}</span>
              <span className="text-muted-foreground">See what's included</span>
            </li>
          ))}
        </ul>
      </div>
    );

  return (
    <div className={frame}>
      <p className="font-medium">Request a coating quote</p>
      <ul className="mt-3">
        {[
          ["Vehicle", "2022 Model Y"],
          ["Paint condition", "Light swirls"],
          ["Photos", "3 attached"],
          ["Preferred day", "Saturday"],
        ].map(([label, value]) => (
          <li key={label} className={row}>
            <span className="text-muted-foreground">{label}</span>
            <span>{value}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 rounded-full bg-ink py-2 text-center text-ink-foreground">Send request</p>
    </div>
  );
}
