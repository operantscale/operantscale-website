/*
 * The interactive reference build: storefront, booking and CRM for a made-up detailer.
 * Services, sizes, prices and hours are ported from the OperantScale demo app. Everything
 * runs in the browser; nothing is saved or sent. Deposits, photos and messages are simulated.
 * Fixed-price services book a time. Quote-first services send a request with no appointment.
 */
import { useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import { LiveApp } from "@/components/site/home/live-app";
import { Camera, Check, RotateCcw } from "lucide-react";
import { DemoBadge } from "@/components/site/demos";
import { TextLink, buttonClass } from "@/components/site/primitives";
import { trackEventOnce } from "@/lib/analytics";
import { cn } from "@/lib/utils";

const SERVICES = {
  maintenance: { name: "Maintenance Detail", hours: 2, price: 129, quoteFirst: false },
  interior: { name: "Interior Detail", hours: 3, price: 199, quoteFirst: false },
  full: { name: "Full Detail", hours: 4, price: 349, quoteFirst: false },
  correction: { name: "Paint Correction", hours: 8, price: 499, quoteFirst: true },
  ceramic: { name: "Ceramic Coating", hours: 6, price: 899, quoteFirst: true },
  ppf: { name: "Paint Protection Film", hours: 12, price: 1800, quoteFirst: true },
} as const;
type ServiceId = keyof typeof SERVICES;

const SIZES = [
  { name: "Coupe", factor: 1 },
  { name: "Sedan", factor: 1 },
  { name: "SUV", factor: 1.15 },
  { name: "3-row SUV", factor: 1.25 },
  { name: "Truck", factor: 1.3 },
] as const;

const CONDITIONS = ["Well kept", "Light swirls", "Heavy defects"] as const;

/** A sample week. Saturday opens later and closes earlier, as in the demo app. */
const DAYS = [
  { id: "Tue", slots: [8, 10, 13, 15], close: 18 },
  { id: "Wed", slots: [8, 10, 13, 15], close: 18 },
  { id: "Thu", slots: [8, 10, 13, 15], close: 18 },
  { id: "Sat", slots: [10, 13], close: 16 },
] as const;
type DayId = (typeof DAYS)[number]["id"];

const PHOTOS = ["Hood", "Driver side", "Interior"] as const;

const STATUSES = ["New", "Quote sent", "Booked", "Completed"] as const;
type Status = (typeof STATUSES)[number];

type Slot = { day: DayId; start: number; hours: number; bay: number };

type Job = {
  id: number;
  customer: string;
  service: ServiceId;
  size: number;
  /** What the visitor typed; empty when only the size is known. */
  vehicle: string;
  condition: number;
  status: Status;
  /** Null until a time is booked: a quote request is never an appointment. */
  slot: Slot | null;
  /** A one hour look at the vehicle, booked before the work itself. */
  inspection: boolean;
  deposit: boolean;
  photos: number;
  notes: string;
};

const job = (
  customer: string,
  size: number,
  service: ServiceId,
  status: Status,
  slot: Omit<Slot, "hours"> | null,
  extra: Partial<Job> = {},
): Omit<Job, "id"> => ({
  customer,
  size,
  service,
  status,
  slot: slot && { ...slot, hours: SERVICES[service].hours },
  vehicle: "",
  condition: 0,
  inspection: false,
  deposit: false,
  photos: 0,
  notes: "",
  ...extra,
});

const PRESETS = {
  solo: {
    label: "Solo van",
    unit: "Van",
    bays: 1,
    buffer: 0.5,
    bufferNote: "30 minutes of travel time is kept between jobs.",
    services: ["maintenance", "interior", "full", "ceramic"] as ServiceId[],
    jobs: [
      job("Casey L.", 0, "ceramic", "New", null, { notes: "Garage kept, two years old." }),
      job("Drew N.", 4, "ceramic", "Quote sent", null, { condition: 1, photos: 2 }),
      job(
        "Riley T.",
        2,
        "interior",
        "Booked",
        { day: "Wed", start: 13, bay: 0 },
        { deposit: true },
      ),
      job("Sam K.", 1, "full", "Completed", { day: "Tue", start: 8, bay: 0 }),
    ],
  },
  studio: {
    label: "Multi-bay studio",
    unit: "Bay",
    bays: 3,
    buffer: 0.25,
    bufferNote: "15 minutes of turnover is kept in each of the three bays.",
    services: ["full", "correction", "ceramic", "ppf"] as ServiceId[],
    jobs: [
      job("Casey L.", 0, "ppf", "New", null, { photos: 2, notes: "Front end only, new car." }),
      job("Sam K.", 1, "correction", "Quote sent", null, { condition: 1, photos: 3 }),
      job("Riley T.", 4, "full", "Booked", { day: "Tue", start: 8, bay: 2 }, { deposit: true }),
      job("Jordan M.", 2, "ceramic", "Completed", { day: "Tue", start: 8, bay: 0 }),
    ],
  },
};
type PresetId = keyof typeof PRESETS;

/* ------------------------------------------------------------------ */
/* Shared state: kept while moving between the homepage and /demo       */
/* ------------------------------------------------------------------ */

type State = {
  preset: PresetId;
  tab: number;
  service: ServiceId;
  vehicle: string;
  size: number;
  condition: number;
  day: DayId;
  start: number | null;
  photos: string[];
  notes: string;
  deposit: boolean;
  jobs: Job[];
  /** The job whose details are open in the queue. */
  openJob: number | null;
  /** The visitor's request that was just sent, for the confirmation above the queue. */
  sentJob: number | null;
  notice: string;
};

const initial = (preset: PresetId): State => ({
  preset,
  tab: 0,
  service: "full",
  vehicle: "",
  size: 1,
  condition: 0,
  day: "Tue",
  start: null,
  photos: [],
  notes: "",
  deposit: false,
  jobs: PRESETS[preset].jobs.map((seed, id) => ({ ...seed, id })),
  openJob: null,
  sentJob: null,
  notice: "",
});

const FIRST = initial("solo");
let snapshot = FIRST;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
/** Only ever called from event handlers, so the server copy never changes. */
function update(patch: Partial<State>) {
  // Changing tab dismisses the confirmation, unless this patch is what creates it.
  snapshot = { ...snapshot, ...(patch.tab !== undefined && { sentJob: null }), ...patch };
  listeners.forEach((listener) => listener());
  trackEventOnce("demo_started");
  if (patch.tab === QUEUE_TAB) trackEventOnce("crm_view_opened");
}

/* ------------------------------------------------------------------ */
/* Rules                                                               */
/* ------------------------------------------------------------------ */

/** Fixed-price work on heavily damaged paint is booked as a one hour inspection first. */
const needsInspection = (s: State) => s.condition === 2;
const visitHours = (s: State) => (needsInspection(s) ? 1 : SERVICES[s.service].hours);

/** First van or bay with room for the visit and its buffer, or -1. */
function freeBay(s: State, day: (typeof DAYS)[number], start: number, hours: number) {
  const { bays, buffer } = PRESETS[s.preset];
  const end = start + hours;
  if (end > day.close) return -1;
  for (let bay = 0; bay < bays; bay++) {
    const clash = s.jobs.some(
      ({ slot }) =>
        slot?.bay === bay &&
        slot.day === day.id &&
        start < slot.start + slot.hours + buffer &&
        slot.start < end + buffer,
    );
    if (!clash) return bay;
  }
  return -1;
}

/**
 * First opening in the sample week for a quote the customer accepts.
 * shortcut: work longer than a day holds one full day, extend if the demo gets a real calendar.
 */
function firstOpening(s: State, service: ServiceId): Slot | null {
  for (const day of DAYS) {
    const hours = Math.min(SERVICES[service].hours, day.close - day.slots[0]);
    for (const start of day.slots) {
      const bay = freeBay(s, day, start, hours);
      if (bay >= 0) return { day: day.id, start, hours, bay };
    }
  }
  return null;
}

const clock = (hour: number) => `${hour > 12 ? hour - 12 : hour}:00 ${hour < 12 ? "AM" : "PM"}`;
const when = (slot: Slot) => `${slot.day} ${clock(slot.start)}`;
const price = (size: number, id: ServiceId) =>
  `$${Math.round(SERVICES[id].price * SIZES[size]!.factor).toLocaleString("en-US")}`;
const vehicleName = ({ vehicle, size }: Pick<Job, "vehicle" | "size">) =>
  vehicle.trim() ? `${vehicle.trim()} (${SIZES[size]!.name})` : SIZES[size]!.name;
const serviceName = (j: Job) =>
  j.inspection ? `Inspection for ${SERVICES[j.service].name}` : SERVICES[j.service].name;

/** Puts the visitor's request in the queue. Without a slot it is a quote request. */
function submit(s: State, slot: Slot | null) {
  const sent: Job = {
    id: s.jobs.length,
    customer: slot ? "Your test booking" : "Your quote request",
    service: s.service,
    size: s.size,
    vehicle: s.vehicle,
    condition: s.condition,
    status: slot ? "Booked" : "New",
    slot,
    inspection: slot !== null && needsInspection(s),
    deposit: slot !== null && s.deposit,
    photos: s.photos.length,
    notes: s.notes.trim(),
  };
  trackEventOnce("customer_flow_completed", { flow: slot ? "booking" : "quote" });
  update({
    jobs: [sent, ...s.jobs],
    tab: QUEUE_TAB,
    start: null,
    photos: [],
    notes: "",
    deposit: false,
    openJob: sent.id,
    sentJob: sent.id,
    notice: "",
  });
  requestAnimationFrame(() => document.getElementById("sandbox-sent")?.focus());
}

/** The text a customer would get next at each stage. Shown as a preview, never sent. */
function nextMessage(j: Job): { label: string; text: string } {
  const hi = j.customer.startsWith("Your ") ? "Hi there" : `Hi ${j.customer.split(" ")[0]}`;
  const work = SERVICES[j.service].name.toLowerCase();
  const vehicle = j.vehicle.trim() || "vehicle";
  if (j.status === "New")
    return {
      label: "Reply, right after the request",
      text: `${hi}, thanks for the details. We're reviewing the ${work} for your ${vehicle} and will send your quote next.`,
    };
  if (j.status === "Quote sent")
    return {
      label: "Follow-up, two days after the quote",
      text: `${hi}, checking in on the ${work} quote for your ${vehicle}: ${price(j.size, j.service)}. Any questions, or shall we find you a day?`,
    };
  if (j.status === "Booked")
    return {
      label: "Reminder, the day before",
      text: `${hi}, a reminder that your ${vehicle} is booked for ${j.inspection ? "an inspection" : work} on ${j.slot ? `${j.slot.day} at ${clock(j.slot.start)}` : "the day we agreed"}. Reply here if you need to move it.`,
    };
  if (j.inspection)
    return {
      label: "After the inspection",
      text: `${hi}, thanks for letting us see your ${vehicle}. Your firm price for the ${work} is on its way.`,
    };
  return {
    label: "Aftercare and review request, the day after",
    text: `${hi}, thanks for trusting us with your ${vehicle}. Here is how to look after the finish, and a link to leave a review if you'd like to.`,
  };
}

/* ------------------------------------------------------------------ */
/* Controls                                                            */
/* ------------------------------------------------------------------ */

const chip =
  "relative inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-border bg-background px-4 text-[0.875rem] font-medium transition-colors has-[:checked]:border-foreground has-[:checked]:bg-foreground has-[:checked]:text-background has-[:disabled]:cursor-not-allowed has-[:disabled]:line-through has-[:disabled]:opacity-55 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring";

/** A radio button drawn as a pill; the native input keeps keyboard behaviour. */
function Choice({
  name,
  value,
  checked,
  disabled = false,
  onChange,
  children,
}: {
  name: string;
  value?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: () => void;
  children: ReactNode;
}) {
  return (
    <label className={chip}>
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        className="sr-only"
      />
      {children}
    </label>
  );
}

function Group({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="text-[0.875rem] font-medium text-muted-foreground">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

const field =
  "mt-2 block w-full rounded-[0.75rem] border border-border bg-background px-4 text-base font-normal text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

const TABS = ["Storefront & Tiers", "Booking & Photo Intake", "CRM & Queue"] as const;
const QUEUE_TAB = 2;

/** Arrow, Home and End keys move between tabs. */
function onTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
  const next = {
    ArrowRight: (index + 1) % TABS.length,
    ArrowLeft: (index + TABS.length - 1) % TABS.length,
    Home: 0,
    End: TABS.length - 1,
  }[event.key];
  if (next === undefined) return;
  event.preventDefault();
  update({ tab: next });
  document.getElementById(`sandbox-tab-${next}`)?.focus();
}

/* ------------------------------------------------------------------ */
/* Panels                                                              */
/* ------------------------------------------------------------------ */

function Storefront({ s }: { s: State }) {
  const note =
    s.condition === 2
      ? "Heavy defects need an in-person paint inspection before a firm price."
      : s.condition === 1 && s.service === "ceramic"
        ? "Coating locks in what is underneath, so a light polish is usually needed first."
        : SERVICES[s.service].quoteFirst
          ? "Quoted first: send the details, get a price, then agree a day."
          : "Final price is confirmed when the vehicle is seen.";
  return (
    <div className="grid gap-6">
      <label className="block text-[0.875rem] font-medium text-muted-foreground">
        Vehicle (optional, made-up is fine)
        <input
          type="text"
          value={s.vehicle}
          maxLength={40}
          autoComplete="off"
          placeholder="2022 Model Y"
          onChange={(event) => update({ vehicle: event.target.value })}
          className={cn(field, "min-h-11")}
        />
      </label>
      <Group legend="Vehicle size">
        {SIZES.map((size, index) => (
          <Choice
            key={size.name}
            name="size"
            checked={s.size === index}
            onChange={() => update({ size: index, start: null })}
          >
            {size.name}
          </Choice>
        ))}
      </Group>
      <Group legend="Paint condition">
        {CONDITIONS.map((condition, index) => (
          <Choice
            key={condition}
            name="condition"
            checked={s.condition === index}
            onChange={() => update({ condition: index, start: null })}
          >
            {condition}
          </Choice>
        ))}
      </Group>
      <fieldset>
        <legend className="text-[0.875rem] font-medium text-muted-foreground">
          Package (sample prices)
        </legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {PRESETS[s.preset].services.map((id) => (
            <label
              key={id}
              className="flex min-h-16 cursor-pointer items-center justify-between gap-3 rounded-[0.75rem] border border-border bg-background px-4 py-3 has-[:checked]:border-accent has-[:checked]:bg-accent/8 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring"
            >
              <input
                type="radio"
                name="service"
                checked={s.service === id}
                onChange={() => update({ service: id, start: null })}
                className="size-4 shrink-0 accent-[var(--accent)]"
              />
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{SERVICES[id].name}</span>
                <span className="text-[0.8125rem] text-muted-foreground">
                  {SERVICES[id].quoteFirst ? "Quote first · about" : "About"} {SERVICES[id].hours}{" "}
                  hours
                </span>
              </span>
              <span className="shrink-0 text-[0.875rem]">from {price(s.size, id)}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="text-[0.875rem] text-muted-foreground">{note}</p>
      <button type="button" onClick={() => update({ tab: 1 })} className={buttonClass("primary")}>
        {SERVICES[s.service].quoteFirst ? "Request a quote" : "Choose a time"}
      </button>
    </div>
  );
}

function PhotoPicker({ s }: { s: State }) {
  return (
    <fieldset>
      <legend className="text-[0.875rem] font-medium text-muted-foreground">
        Sample photos (nothing is uploaded)
      </legend>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {PHOTOS.map((photo) => {
          const added = s.photos.includes(photo);
          return (
            <button
              key={photo}
              type="button"
              aria-pressed={added}
              onClick={() =>
                update({
                  photos: added ? s.photos.filter((p) => p !== photo) : [...s.photos, photo],
                })
              }
              className={cn(
                "flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-[0.75rem] border border-dashed px-2 text-[0.8125rem] font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                added ? "border-solid border-accent bg-accent/8" : "border-border bg-background",
              )}
            >
              {added ? (
                <Check aria-hidden="true" className="size-4 text-accent" />
              ) : (
                <Camera aria-hidden="true" className="size-4 text-muted-foreground" />
              )}
              {photo}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function QuoteRequest({ s }: { s: State }) {
  return (
    <div className="grid gap-6">
      <div>
        <p className="font-medium">
          Quote request: {SERVICES[s.service].name} · {vehicleName(s)} · {CONDITIONS[s.condition]}
        </p>
        <p className="text-[0.875rem] text-muted-foreground">
          Sample price from {price(s.size, s.service)}. This asks for a price; it does not book an
          appointment.
        </p>
      </div>
      <PhotoPicker s={s} />
      <label className="block text-[0.875rem] font-medium text-muted-foreground">
        Anything we should know? (optional)
        <textarea
          value={s.notes}
          maxLength={200}
          rows={3}
          placeholder="Previous coatings, scratches, when you need it back"
          onChange={(event) => update({ notes: event.target.value })}
          className={cn(field, "py-3")}
        />
      </label>
      <button type="button" onClick={() => submit(s, null)} className={buttonClass("primary")}>
        Send quote request
      </button>
    </div>
  );
}

/** The service decides the journey: a price first, or straight to a time. */
function Intake({ s }: { s: State }) {
  return SERVICES[s.service].quoteFirst ? <QuoteRequest s={s} /> : <Booking s={s} />;
}

function Booking({ s }: { s: State }) {
  const preset = PRESETS[s.preset];
  const day = DAYS.find((d) => d.id === s.day)!;
  const open = day.slots.filter((slot) => freeBay(s, day, slot, visitHours(s)) >= 0);

  const send = () => {
    if (s.start === null) return;
    const hours = visitHours(s);
    const bay = freeBay(s, day, s.start, hours);
    if (bay >= 0) submit(s, { day: s.day, start: s.start, hours, bay });
  };

  return (
    <div className="grid gap-6">
      <p className="font-medium">
        {SERVICES[s.service].name} · {vehicleName(s)} · from {price(s.size, s.service)}
        {needsInspection(s) && (
          <span className="block text-[0.875rem] font-normal text-muted-foreground">
            Booked as a one hour inspection first.
          </span>
        )}
      </p>
      <Group legend="Day">
        {DAYS.map((d) => (
          <Choice
            key={d.id}
            name="day"
            checked={s.day === d.id}
            onChange={() => update({ day: d.id, start: null })}
          >
            {d.id}
          </Choice>
        ))}
      </Group>
      <div>
        <Group legend="Time">
          {day.slots.map((slot) => (
            <Choice
              key={slot}
              name="time"
              checked={s.start === slot}
              disabled={!open.includes(slot)}
              onChange={() => update({ start: slot })}
            >
              {clock(slot)}
            </Choice>
          ))}
        </Group>
        <p className="mt-2 text-[0.8125rem] text-muted-foreground">
          {open.length === 0 ? "Nothing fits this day. Try another. " : ""}
          {preset.bufferNote}
        </p>
      </div>
      <PhotoPicker s={s} />
      <div>
        <button
          type="button"
          aria-pressed={s.deposit}
          onClick={() => update({ deposit: !s.deposit })}
          className={buttonClass("secondary", false, s.deposit ? "border-accent bg-accent/8" : "")}
        >
          {s.deposit ? "Sample deposit held" : "Hold a sample deposit"}
        </button>
        <p className="mt-2 text-[0.8125rem] text-muted-foreground">
          Simulated: no payment is taken. Real deposits depend on your booking tool and payment
          provider.
        </p>
      </div>
      <button
        type="button"
        onClick={send}
        disabled={s.start === null}
        className={buttonClass("primary", false, "disabled:cursor-not-allowed disabled:opacity-50")}
      >
        {s.start === null ? "Pick a time first" : "Send booking request"}
      </button>
    </div>
  );
}

const PILL: Record<Status, string> = {
  New: "border-border bg-secondary",
  "Quote sent": "border-accent/50 bg-accent/8",
  Booked: "border-foreground bg-foreground text-background",
  Completed: "border-border bg-background text-muted-foreground",
};

function JobDetails({ j, blocked }: { j: Job; blocked: boolean }) {
  const message = nextMessage(j);
  const facts = [
    ["Appointment", j.slot ? when(j.slot) : "Not booked yet"],
    ["Paint condition", CONDITIONS[j.condition]!],
    ["Sample price", `from ${price(j.size, j.service)}`],
    ...(j.notes ? [["Notes", j.notes]] : []),
  ];
  return (
    <div className="rounded-[0.75rem] border border-border bg-surface p-4 text-[0.875rem] sm:col-span-3">
      <dl className="grid gap-3 sm:grid-cols-3">
        {facts.map(([label, value]) => (
          <div key={label} className={cn("min-w-0", label === "Notes" && "sm:col-span-3")}>
            <dt className="text-[0.8125rem] text-muted-foreground">{label}</dt>
            <dd className="font-medium break-words">{value}</dd>
          </div>
        ))}
      </dl>
      {blocked && (
        <p className="mt-3">
          No opening left this week for a job this long. Reset the demo to free the calendar.
        </p>
      )}
      <p className="mt-4 text-[0.8125rem] text-muted-foreground">Next message: {message.label}</p>
      <p className="mt-2 max-w-[34rem] rounded-[1rem] rounded-bl-[0.25rem] border border-border bg-background px-4 py-3 break-words">
        {message.text}
      </p>
      <p className="mt-2 text-[0.8125rem] text-muted-foreground">
        Preview only, nothing is sent. Real messages depend on your CRM and messaging provider.
      </p>
      {j.status === "Booked" && !j.deposit && (
        <button
          type="button"
          onClick={() =>
            update({
              jobs: snapshot.jobs.map((other) =>
                other.id === j.id ? { ...other, deposit: true } : other,
              ),
              notice: `Sample deposit held for ${j.customer}.`,
            })
          }
          className={buttonClass("secondary", false, "mt-4 min-h-11 px-4")}
        >
          Mark deposit held
        </button>
      )}
    </div>
  );
}

const ACTIONS: Record<Exclude<Status, "Completed">, string> = {
  New: "Send quote",
  "Quote sent": "Customer accepts",
  Booked: "Mark completed",
};

function Queue({ s }: { s: State }) {
  const preset = PRESETS[s.preset];
  const sent = s.jobs.find((j) => j.id === s.sentJob);

  /** New, Quote sent, Booked, Completed. Accepting a quote books the first opening. */
  const advance = (current: Job) => {
    const status = STATUSES[STATUSES.indexOf(current.status) + 1];
    if (!status) return;
    const slot = status === "Booked" ? firstOpening(s, current.service) : current.slot;
    if (status === "Booked" && !slot) return;
    update({
      jobs: s.jobs.map((j) => (j.id === current.id ? { ...j, status, slot } : j)),
      openJob: current.id,
      sentJob: null,
      notice: `${current.customer} moved to ${status}${status === "Booked" && slot ? `, ${when(slot)}` : ""}.`,
    });
    // The action button goes away on the last step, so keep keyboard focus in the row.
    if (status === "Completed") document.getElementById(`sandbox-job-${current.id}`)?.focus();
  };

  return (
    <div>
      {sent && (
        <div
          id="sandbox-sent"
          tabIndex={-1}
          className="mb-5 scroll-mt-28 rounded-[0.75rem] border border-accent/30 bg-accent/8 p-4 focus:outline-none"
        >
          <p className="font-medium">
            {sent.slot ? "Demo booking confirmed" : "Demo quote request received"}
          </p>
          <p className="mt-1 text-[0.875rem]">
            {sent.slot
              ? `${serviceName(sent)}, ${when(sent.slot)}.`
              : `${serviceName(sent)}. No appointment is booked. The shop reviews the details and sends a price first.`}{" "}
            Sample data, so nobody was contacted.
          </p>
        </div>
      )}
      <p className="text-[0.875rem] text-muted-foreground">
        {STATUSES.map(
          (status) => `${status}: ${s.jobs.filter((j) => j.status === status).length}`,
        ).join(" · ")}
      </p>
      <ul className="mt-3">
        {s.jobs.map((j) => {
          const open = s.openJob === j.id;
          const blocked = j.status === "Quote sent" && !firstOpening(s, j.service);
          return (
            <li
              key={j.id}
              className="grid gap-3 border-t border-line py-4 sm:grid-cols-[1fr_auto_auto] sm:items-center sm:gap-4"
            >
              <div className="min-w-0">
                <p className="font-medium break-words">
                  {j.customer} · {vehicleName(j)}
                </p>
                <p className="text-[0.8125rem] text-muted-foreground">
                  {serviceName(j)} ·{" "}
                  {j.slot
                    ? `${when(j.slot)} · ${preset.bays > 1 ? `${preset.unit} ${j.slot.bay + 1}` : preset.unit}`
                    : "Quote request, no appointment"}
                  {j.photos > 0 && ` · ${j.photos} sample photo${j.photos > 1 ? "s" : ""}`}
                  {j.deposit && " · Sample deposit held"}
                </p>
                <button
                  id={`sandbox-job-${j.id}`}
                  type="button"
                  aria-expanded={open}
                  onClick={() => update({ openJob: open ? null : j.id })}
                  className="inline-flex min-h-11 items-center text-[0.8125rem] font-medium underline underline-offset-4 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {open ? "Hide details" : "View details and message"}
                  <span className="sr-only"> for {j.customer}</span>
                </button>
              </div>
              <span
                className={cn(
                  "w-fit rounded-full border px-3 py-1 text-[0.8125rem] font-medium",
                  PILL[j.status],
                )}
              >
                {j.status}
              </span>
              {j.status === "Completed" ? (
                <span className="text-[0.8125rem] text-muted-foreground sm:w-44 sm:text-right">
                  Follow-up queued (simulated)
                </span>
              ) : (
                <button
                  type="button"
                  disabled={blocked}
                  onClick={() => advance(j)}
                  className={buttonClass(
                    "secondary",
                    false,
                    "min-h-11 w-full px-4 disabled:cursor-not-allowed disabled:opacity-50 sm:w-44",
                  )}
                >
                  {ACTIONS[j.status]}
                </button>
              )}
              {open && <JobDetails j={j} blocked={blocked} />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const PANELS = [Storefront, Intake, Queue] as const;

export function Sandbox({ fullScreenLink = true }: { fullScreenLink?: boolean }) {
  const s = useSyncExternalStore(
    subscribe,
    () => snapshot,
    () => FIRST,
  );

  return (
    <div className="frame-shadow overflow-hidden rounded-[1.25rem] border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-6">
        <DemoBadge />
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className="sr-only">Business preset</legend>
          {(Object.keys(PRESETS) as PresetId[]).map((id) => (
            <Choice
              key={id}
              name="preset"
              value={id}
              checked={s.preset === id}
              onChange={() => update({ ...initial(id), tab: s.tab })}
            >
              {PRESETS[id].label}
            </Choice>
          ))}
          <button
            type="button"
            onClick={() => update({ ...initial(s.preset), notice: "Demo reset." })}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[0.875rem] font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <RotateCcw aria-hidden="true" className="size-3.5" />
            Reset
          </button>
        </fieldset>
      </div>

      <div
        role="tablist"
        aria-label="Demo steps"
        className="grid grid-cols-3 border-b border-border"
      >
        {TABS.map((label, index) => (
          <button
            key={label}
            id={`sandbox-tab-${index}`}
            type="button"
            role="tab"
            aria-selected={s.tab === index}
            aria-controls={`sandbox-panel-${index}`}
            tabIndex={s.tab === index ? 0 : -1}
            onClick={() => update({ tab: index })}
            onKeyDown={(event) => onTabKey(event, index)}
            className="min-h-14 border-b-2 border-transparent px-2 text-[0.8125rem] leading-tight font-medium text-muted-foreground aria-selected:border-accent aria-selected:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:text-[0.9375rem]"
          >
            {label}
          </button>
        ))}
      </div>

      {PANELS.map((Panel, index) => (
        <div
          key={TABS[index]}
          id={`sandbox-panel-${index}`}
          role="tabpanel"
          aria-labelledby={`sandbox-tab-${index}`}
          hidden={s.tab !== index}
          className="p-4 sm:p-6 lg:min-h-[34rem]"
        >
          {s.tab === index && <Panel s={s} />}
        </div>
      ))}

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-border bg-surface px-4 py-3 sm:px-6">
        <p className="text-[0.875rem] font-medium">
          Custom-wired to your stack, accounts in your name.
        </p>
        <p className="text-[0.8125rem] text-muted-foreground">
          Nothing you tap or type here is saved.
        </p>
        {fullScreenLink && (
          <TextLink to="/demo" className="min-h-11">
            Open full screen
          </TextLink>
        )}
      </div>
      <p aria-live="polite" className="sr-only">
        {s.notice}
      </p>
    </div>
  );
}

/** The path one job takes; each step opens the sandbox tab that shows it. */
const FLOW = [
  { title: "Enquiry", text: "A customer opens your page and picks a service.", tab: 0 },
  { title: "Booking", text: "A time for fixed-price work, a quote for the rest.", tab: 1 },
  { title: "Customer record", text: "The job lands in your queue, vehicle attached.", tab: 2 },
  { title: "Follow-up", text: "Open a job to preview the next message.", tab: 2 },
] as const;

/** Homepage band: the sandbox with its heading. */
export function HomeSandbox() {
  return (
    <section
      id="demos"
      aria-labelledby="demos-title"
      className="scroll-mt-24 border-t border-border"
    >
      <div className="page-container py-[var(--section-space)]">
        <h2 id="demos-title" className="max-w-[20ch] type-section">
          Book a job, then watch it land.
        </h2>
        <p className="lede mt-5 max-w-[40rem]">
          Follow one job from first message to next visit, using a made-up detailer and sample
          prices.
        </p>
        <ol className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {FLOW.map((step, index) => (
            <li key={step.title}>
              <button
                type="button"
                onClick={() => update({ tab: step.tab })}
                className="group h-full w-full border-t-2 border-border pt-4 text-left transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span className="text-[0.75rem] font-medium text-muted-foreground group-hover:text-accent">
                  {index + 1}
                </span>
                <span className="mt-1 block font-medium">{step.title}</span>
                <span className="mt-1 block text-[0.875rem] text-pretty text-muted-foreground">
                  {step.text}
                </span>
              </button>
            </li>
          ))}
        </ol>
        <div className="mx-auto mt-8 max-w-[60rem]">
          <Sandbox />
        </div>
        <div className="mx-auto max-w-[60rem]">
          <LiveApp />
        </div>
      </div>
    </section>
  );
}
