/*
 * The badge every demo carries, and the sample photos on the example request. The interactive
 * version is in sandbox.tsx.
 */

import { cn } from "@/lib/utils";

export function DemoBadge() {
  return (
    <span className="inline-block rounded-full border border-accent/30 bg-accent/8 px-3 py-1 text-[0.75rem] font-medium text-foreground">
      Reference build · Demo data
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
