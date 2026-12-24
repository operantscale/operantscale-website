import { ArrowDot, buttonClass, TextLink } from "@/components/site/primitives";

const PATHS = [
  {
    preset: "solo",
    title: "Solo and mobile detailers",
    badge: "1–2 rigs",
    body: "Spend less time quoting in DMs when your hands are busy.",
    points: [
      "Quote requests that collect the vehicle and photos",
      "Time slots that allow for travel between jobs",
      "Deposits, where your booking tool supports them",
    ],
    action: "Explore mobile setup",
    preview: "Sample mobile day",
    steps: [
      ["10:00 AM", "Full Detail"],
      ["30m", "travel buffer"],
      ["Deposit held", "simulated"],
    ],
  },
  {
    preset: "studio",
    title: "Studios and multi-bay shops",
    badge: "Multi-bay team",
    body: "Keep high-ticket work and the team in step.",
    points: [
      "Inspection intake for ceramic coating and PPF",
      "A shared calendar and clear job handoffs",
      "Review requests and rebooking reminders",
    ],
    action: "Explore studio setup",
    preview: "Sample shop floor",
    steps: [
      ["Bay 1", "Ceramic Intake"],
      ["Bay 2", "PPF Prep"],
      ["Review", "queued"],
    ],
  },
] as const;

/** Switches the sandbox below to this preset and its first tab; the link itself scrolls there. */
function openPreset(preset: string) {
  document.querySelector<HTMLInputElement>(`input[name="preset"][value="${preset}"]`)?.click();
  document.getElementById("sandbox-tab-0")?.click();
}

/** The two buyers, side by side, straight after the hero. */
export function HomePaths() {
  return (
    <section aria-labelledby="paths-title" className="border-t border-border">
      <div className="page-container py-[var(--section-space)]">
        <p className="mb-4 flex items-center gap-2.5 text-[0.6875rem] font-medium tracking-[0.07em] text-frame uppercase sm:text-[0.75rem] sm:tracking-[0.14em]">
          <span aria-hidden="true" className="h-px w-6 shrink-0 bg-accent" />
          Built for how you work
        </p>
        <h2 id="paths-title" className="max-w-[20ch] type-section">
          One van or six bays.
        </h2>
        <p className="lede mt-4 max-w-[40rem] text-pretty">
          Different bottlenecks, same fix: stop managing jobs out of scattered DMs and texts.
        </p>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {PATHS.map((path) => (
            <article
              key={path.preset}
              className="flex flex-col rounded-[1rem] border border-border bg-card p-5 sm:p-8"
            >
              {/* A glimpse of the day this setup runs; sample data only. */}
              <div className="rounded-[0.75rem] border border-border bg-surface p-3 sm:p-4">
                <p className="flex items-center justify-between gap-3 text-[0.6875rem] font-medium text-muted-foreground">
                  <span>{path.preview}</span>
                  <span>Demo data</span>
                </p>
                <ol className="mt-3 grid grid-cols-3 gap-2">
                  {path.steps.map(([top, bottom]) => (
                    <li key={top} className="text-[0.75rem] leading-snug text-pretty">
                      <span aria-hidden="true" className="mb-2 block h-1 rounded-full bg-accent" />
                      <span className="block font-medium text-frame">{top}</span>
                      <span className="block text-muted-foreground">{bottom}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <h3 className="type-title">{path.title}</h3>
                <span className="rounded-full border border-border bg-surface px-3 py-1 text-[0.75rem] font-medium text-frame">
                  {path.badge}
                </span>
              </div>
              <p className="mt-3 text-pretty text-muted-foreground">{path.body}</p>
              <ul className="mt-5 mb-7 list-disc space-y-2 pl-5 text-pretty">
                {path.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>

              <div className="mt-auto flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6">
                <a
                  href="#demos"
                  onClick={() => openPreset(path.preset)}
                  className={buttonClass("primary", true, "w-full justify-between sm:w-auto")}
                >
                  {path.action}
                  <ArrowDot />
                </a>
                <TextLink
                  to="/services/website-design-for-detailers"
                  className="min-h-11 text-muted-foreground hover:text-foreground"
                >
                  Website design for detailers
                </TextLink>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
