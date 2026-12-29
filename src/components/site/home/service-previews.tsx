/*
 * The five small working screens in the homepage services section. Sample data only: nothing is
 * saved or sent, and a request is never shown as a confirmed appointment.
 */
import { ArrowLeft, Check } from "lucide-react";
import { useState, type ReactNode } from "react";
import { PaintPhotos } from "@/components/site/demos";
import { cn } from "@/lib/utils";

const focusRing =
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";

/** A desktop window that runs off the bottom of its card. */
function Window({ title, label, children }: { title: string; label: string; children: ReactNode }) {
  return (
    <div
      role="group"
      aria-label={label}
      className="@container flex h-[17rem] flex-col overflow-hidden rounded-t-xl border border-b-0 border-border bg-card shadow-[0_24px_48px_-20px_rgb(5_22_42/0.35)]"
    >
      <div className="flex h-7 shrink-0 items-center gap-2.5 border-b border-line bg-secondary px-3 text-[0.6875rem] text-muted-foreground">
        <span aria-hidden="true" className="flex gap-1">
          {[0, 1, 2].map((dot) => (
            <span key={dot} className="size-1.5 rounded-full bg-border" />
          ))}
        </span>
        <span className="min-w-0 truncate">{title}</span>
        <span className="ml-auto shrink-0">Demo data</span>
      </div>
      {children}
    </div>
  );
}

/** A phone that runs off the bottom of its card. */
function Phone({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      role="group"
      aria-label={label}
      className="mx-auto flex h-[17rem] w-full max-w-[17rem] flex-col rounded-t-[1.75rem] border-[6px] border-b-0 border-frame bg-card px-3 shadow-[0_24px_48px_-20px_rgb(5_22_42/0.45)]"
    >
      <div className="mt-2 flex h-5 shrink-0 items-center justify-between px-1 text-[0.6875rem] text-muted-foreground">
        <span className="flex-1">Your Studio</span>
        <span aria-hidden="true" className="h-3.5 w-12 rounded-full bg-frame" />
        <span className="flex-1 text-right">Demo data</span>
      </div>
      {children}
    </div>
  );
}

/** A customer or owner screen: a phone, or `windowed` to match the desktop screens beside it. */
function Screen({
  windowed,
  title,
  label,
  children,
}: {
  windowed: boolean;
  title: string;
  label: string;
  children: ReactNode;
}) {
  if (!windowed) return <Phone label={label}>{children}</Phone>;
  return (
    <Window title={title} label={label}>
      <div className="flex flex-col px-3.5 pt-2">{children}</div>
    </Window>
  );
}

/* ---------- 01 Website ---------- */

const PAGES = ["Home", "Services", "Our work"] as const;

const PACKAGES = [
  { name: "Full detail", note: "Inside and out", price: "from $220" },
  { name: "Paint correction", note: "Swirls and light scratches", price: "from $420" },
  { name: "Ceramic coating", note: "Long-lasting protection", price: "from $780" },
] as const;

const WORK = [
  { src: "/demo-shots/work-911.webp", alt: "Silver coupe after a full detail" },
  { src: "/demo-shots/work-sedan.webp", alt: "Black sedan with a deep gloss finish" },
] as const;

export function WebsitePreview() {
  const [page, setPage] = useState<(typeof PAGES)[number]>("Home");
  return (
    <Window title="yourstudio.com" label="Example detailing website, demo data">
      <div className="flex shrink-0 justify-between border-b border-line px-1.5">
        {PAGES.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={page === name}
            onClick={() => setPage(name)}
            className={cn(
              "relative min-h-9 rounded-md px-2.5 text-[0.8125rem] font-medium transition-colors after:absolute after:inset-x-2.5 after:bottom-0 after:h-0.5 after:origin-left after:bg-accent after:transition-[scale] after:duration-300 hover:text-foreground",
              focusRing,
              page === name ? "text-foreground" : "text-muted-foreground after:scale-x-0",
            )}
          >
            {name}
          </button>
        ))}
      </div>

      {page === "Home" && (
        <div className="relative flex flex-1 items-center overflow-hidden bg-frame text-white">
          <img
            src="/demo-shots/work-polish.webp"
            alt="Machine polishing the bonnet of a dark grey car"
            width={800}
            height={608}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 size-full object-cover"
          />
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-r from-frame via-frame/80 to-frame/10"
          />
          <div className="relative max-w-[15rem] px-4">
            <p className="text-[1.1875rem] leading-[1.15] font-medium tracking-[-0.015em]">
              Paint that looks new again.
            </p>
            <p className="mt-1.5 text-[0.75rem] leading-snug text-white/85">
              Correction, coating and detailing by appointment.
            </p>
            <button
              type="button"
              onClick={() => setPage("Services")}
              className="press mt-3 min-h-9 rounded-full bg-accent px-3.5 text-[0.75rem] font-medium text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              See services
            </button>
          </div>
        </div>
      )}

      {page === "Services" && (
        <ul className="hero-rise flex flex-1 flex-col divide-y divide-line px-3.5 pb-3">
          {PACKAGES.map(({ name, note, price }) => (
            <li key={name} className="flex flex-1 items-center justify-between gap-3">
              <span className="leading-snug">
                <span className="block text-[0.875rem] font-medium">{name}</span>
                <span className="block text-[0.75rem] text-muted-foreground">{note}</span>
              </span>
              <span className="shrink-0 text-[0.8125rem] font-medium">{price}</span>
            </li>
          ))}
        </ul>
      )}

      {page === "Our work" && (
        <div className="hero-rise grid min-h-0 flex-1 grid-rows-2 gap-1.5 p-2 pb-4 @md:grid-cols-2 @md:grid-rows-1">
          {WORK.map(({ src, alt }) => (
            <img
              key={src}
              src={src}
              alt={alt}
              width={800}
              height={608}
              className="size-full min-h-0 rounded-lg object-cover"
            />
          ))}
        </div>
      )}
    </Window>
  );
}

/* ---------- 02 Online booking ---------- */

const SERVICES = ["Ceramic coating", "Paint correction", "Full detail"] as const;
const TIMES = ["Thu, 1:00 PM", "Fri, 8:00 AM", "Sat, 10:00 AM", "Sat, 1:00 PM"] as const;
const STEPS = ["Choose a service", "Vehicle and photos", "Preferred time", "Request sent"] as const;

/** One option in a set; the chosen one is filled. */
function Option({
  chosen,
  onChoose,
  className,
  children,
}: {
  chosen: boolean;
  onChoose: () => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={chosen}
      onClick={onChoose}
      className={cn(
        "press flex min-h-9 items-center justify-between gap-2 rounded-lg border px-2.5 text-left text-[0.8125rem] font-medium",
        focusRing,
        chosen ? "border-accent bg-accent/8" : "border-line hover:border-border",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function BookingPreview({ windowed = false }: { windowed?: boolean }) {
  const [step, setStep] = useState(0);
  const [service, setService] = useState<string>(SERVICES[0]);
  const [time, setTime] = useState<string>(TIMES[2]);
  const sent = step === STEPS.length - 1;

  return (
    <Screen windowed={windowed} title="yourstudio.com/book" label="Example booking form, demo data">
      <div className="flex h-9 shrink-0 items-center gap-1">
        {step > 0 && !sent && (
          <button
            type="button"
            aria-label="Back"
            onClick={() => setStep(step - 1)}
            className={cn(
              "-ml-1.5 grid size-9 place-items-center rounded-full hover:bg-secondary",
              focusRing,
            )}
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
          </button>
        )}
        <p aria-live="polite" className="text-[0.9375rem] font-medium tracking-[-0.01em]">
          {STEPS[step]}
        </p>
      </div>
      <div aria-hidden="true" className="h-1 shrink-0 overflow-hidden rounded-full bg-secondary">
        <span
          className="block h-full origin-left rounded-full bg-accent transition-[scale] duration-500 ease-[var(--ease-out)]"
          style={{ scale: `${(step + 1) / STEPS.length} 1` }}
        />
      </div>

      <div key={step} className={cn("mt-2.5 h-[7.5rem] shrink-0", step > 0 && "hero-rise")}>
        {step === 0 && (
          <div role="group" aria-label="Service" className="grid gap-1.5">
            {SERVICES.map((name) => (
              <Option key={name} chosen={service === name} onChoose={() => setService(name)}>
                {name}
                {service === name && (
                  <Check aria-hidden="true" className="size-4 shrink-0 text-accent" />
                )}
              </Option>
            ))}
          </div>
        )}
        {step === 1 && (
          <div className="text-[0.8125rem]">
            <p className="flex min-h-9 items-center rounded-lg border border-line px-2.5 font-medium">
              2022 Tesla Model Y
            </p>
            <p className="mt-2 text-[0.75rem] text-muted-foreground">3 photos added</p>
            <PaintPhotos className="mt-1 max-w-[13rem]" />
          </div>
        )}
        {step === 2 && (
          <>
            <div role="group" aria-label="Preferred time" className="grid grid-cols-2 gap-1.5">
              {TIMES.map((slot) => (
                <Option
                  key={slot}
                  chosen={time === slot}
                  onChoose={() => setTime(slot)}
                  className="justify-center px-1 whitespace-nowrap"
                >
                  {slot}
                </Option>
              ))}
            </div>
            <p className="mt-2.5 text-[0.75rem] leading-snug text-muted-foreground">
              The shop confirms the final time.
            </p>
          </>
        )}
        {sent && (
          <dl className="divide-y divide-line text-[0.8125rem]">
            {[
              ["Service", service],
              ["Vehicle", "Tesla Model Y"],
              ["Photos", "3 attached"],
              ["Requested", time],
            ].map(([term, value]) => (
              <div key={term} className="flex h-[1.875rem] items-center justify-between gap-2">
                <dt className="text-muted-foreground">{term}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      <button
        type="button"
        onClick={() => setStep(sent ? 0 : step + 1)}
        className={cn(
          "press mt-2.5 min-h-9 shrink-0 rounded-full text-[0.8125rem] font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          sent ? "border border-border text-foreground" : "bg-accent text-accent-foreground",
        )}
      >
        {sent ? "Start again" : step === 2 ? "Send request" : "Continue"}
      </button>
    </Screen>
  );
}

/* ---------- 03 Customer CRM ---------- */

const CUSTOMERS = [
  {
    name: "Casey L.",
    status: "New",
    fields: [
      ["Vehicle", "2022 Tesla Model Y"],
      ["Service", "Ceramic coating"],
      ["Quote", "Not sent yet"],
      ["Requested", "Sat, 10 AM"],
    ],
  },
  {
    name: "Sam K.",
    status: "Quote sent",
    fields: [
      ["Vehicle", "2021 BMW 330i"],
      ["Service", "Paint correction"],
      ["Quote", "$460, sent Monday"],
      ["Appointment", "Not booked"],
    ],
  },
  {
    name: "Riley T.",
    status: "Confirmed",
    fields: [
      ["Vehicle", "2020 Toyota RAV4"],
      ["Service", "Interior detail"],
      ["Quote", "$175, accepted"],
      ["Appointment", "Wed, 1:00 PM"],
    ],
  },
] as const;

/** `quotes={false}` leaves quotes out, for the free trial's basic CRM. */
export function CrmPreview({ quotes = true }: { quotes?: boolean }) {
  const [selected, setSelected] = useState(0);
  const customer = CUSTOMERS[selected] ?? CUSTOMERS[0];
  return (
    <Window title="Customers" label="Example customer records, demo data">
      <div>
        <div
          role="group"
          aria-label="Customers"
          className="grid grid-cols-3 gap-1 border-b border-line p-1.5"
        >
          {CUSTOMERS.map(({ name }, index) => (
            <button
              key={name}
              type="button"
              aria-pressed={index === selected}
              onClick={() => setSelected(index)}
              className={cn(
                "min-h-9 rounded-md px-1 text-[0.8125rem] font-medium whitespace-nowrap transition-colors duration-200",
                focusRing,
                index === selected ? "bg-frame text-white" : "hover:bg-secondary",
              )}
            >
              {name}
            </button>
          ))}
        </div>
        <div key={selected} className="hero-rise px-3.5 py-2.5" aria-live="polite">
          <p className="flex items-center justify-between gap-3">
            <span className="text-[0.9375rem] font-medium tracking-[-0.01em]">{customer.name}</span>
            <span className="flex items-center gap-1.5 rounded-full border border-line px-2 py-0.5 text-[0.75rem] font-medium">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
              {!quotes && customer.status === "Quote sent" ? "Contacted" : customer.status}
            </span>
          </p>
          <dl className="mt-1 divide-y divide-line text-[0.8125rem]">
            {customer.fields
              .filter(([term]) => quotes || term !== "Quote")
              .map(([term, value]) => (
                <div key={term} className="flex min-h-8 items-center justify-between gap-3">
                  <dt className="text-muted-foreground">{term}</dt>
                  <dd className="text-right font-medium">{value}</dd>
                </div>
              ))}
          </dl>
        </div>
      </div>
    </Window>
  );
}

/* ---------- 04 Follow-ups ---------- */

const TASKS = [
  { name: "Sam K.", detail: "Paint correction quote", due: "Due today" },
  { name: "Morgan P.", detail: "Ceramic coating quote", due: "Due today" },
  { name: "Jordan M.", detail: "Waiting on photos", due: "Tomorrow" },
] as const;

export function FollowUpPreview({ windowed = false }: { windowed?: boolean }) {
  const [done, setDone] = useState<readonly string[]>([]);
  const open = TASKS.length - done.length;
  return (
    <Screen windowed={windowed} title="Follow-ups" label="Example follow-up list, demo data">
      <p className="mt-1.5 text-[0.9375rem] font-medium tracking-[-0.01em]">Follow-ups</p>
      <p aria-live="polite" className="text-[0.75rem] text-muted-foreground">
        {open === 0 ? "All caught up" : `${open} ${open === 1 ? "needs" : "need"} your attention`}
      </p>
      <ul className="mt-2 grid gap-1.5">
        {TASKS.map(({ name, detail, due }) => {
          const checked = done.includes(name);
          return (
            <li key={name}>
              <button
                type="button"
                aria-pressed={checked}
                aria-label={`${name}, ${detail}, ${due}. Mark as followed up`}
                onClick={() =>
                  setDone(checked ? done.filter((other) => other !== name) : [...done, name])
                }
                className={cn(
                  "press flex min-h-12 w-full items-center gap-2.5 rounded-lg border px-2.5 text-left",
                  focusRing,
                  checked ? "border-line bg-secondary" : "border-line bg-card hover:border-accent",
                )}
              >
                <span
                  className={cn(
                    "grid size-5 shrink-0 place-items-center rounded-full border transition-colors duration-200",
                    checked ? "border-accent bg-accent text-accent-foreground" : "border-input",
                  )}
                >
                  <Check
                    className={cn(
                      "size-3 transition-[scale] duration-300 ease-[var(--ease-pop)]",
                      !checked && "scale-0",
                    )}
                  />
                </span>
                <span className="min-w-0 flex-1 text-[0.75rem] leading-snug">
                  <span className="flex items-baseline justify-between gap-2 font-medium">
                    <span
                      className={cn(
                        "text-[0.8125rem]",
                        checked && "text-muted-foreground line-through",
                      )}
                    >
                      {name}
                    </span>
                    {checked ? "Followed up" : due}
                  </span>
                  <span className="block text-muted-foreground">{detail}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </Screen>
  );
}

/* ---------- 05 Google Business Profile & Local SEO ---------- */

const LISTINGS = [
  {
    place: "Profile",
    status: "Accurate",
    service: "Listed",
    contact: "Quote link",
  },
  {
    place: "Website",
    status: "Complete",
    service: "Own page",
    contact: "Quote form",
  },
  {
    place: "Directory",
    status: "Matching",
    service: "Described",
    contact: "Website link",
  },
] as const;

export function LocalSeoPreview() {
  const [selected, setSelected] = useState(0);
  const listing = LISTINGS[selected] ?? LISTINGS[0];
  return (
    <Window title="Business details" label="Example business details in three places, demo data">
      <div>
        <div
          role="group"
          aria-label="Where customers find the business"
          className="grid grid-cols-3 gap-1 border-b border-line p-1.5"
        >
          {LISTINGS.map(({ place }, index) => (
            <button
              key={place}
              type="button"
              aria-pressed={index === selected}
              onClick={() => setSelected(index)}
              className={cn(
                "min-h-9 rounded-md px-1 text-[0.8125rem] font-medium whitespace-nowrap transition-colors duration-200",
                focusRing,
                index === selected ? "bg-frame text-white" : "hover:bg-secondary",
              )}
            >
              {place}
            </button>
          ))}
        </div>
        <div key={selected} className="hero-rise px-3.5 py-2.5" aria-live="polite">
          <p className="flex items-center justify-between gap-3">
            <span className="text-[0.9375rem] font-medium tracking-[-0.01em]">Your Studio</span>
            <span className="flex items-center gap-1.5 rounded-full border border-line px-2 py-0.5 text-[0.75rem] font-medium">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
              {listing.status}
            </span>
          </p>
          <dl className="mt-1 divide-y divide-line text-[0.8125rem]">
            {[
              ["Area", "Your city and suburbs"],
              ["Ceramic coating", listing.service],
              ["Phone", "Same number"],
              ["Next step", listing.contact],
            ].map(([term, value]) => (
              <div key={term} className="flex min-h-8 items-center justify-between gap-3">
                <dt className="text-muted-foreground">{term}</dt>
                <dd className="text-right font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Window>
  );
}
