/*
 * The sample records a new workspace starts with. They are made by running the real actions at
 * past moments, so every sample booking has the same history, follow-ups and quote links as one a
 * visitor makes. All names are illustrative; emails use example.com and phones the 555-01xx range
 * reserved for fiction.
 */
import { actionSchema, applyInPlace, type DemoActionInput } from "./actions.ts";
import {
  buildLines,
  SAMPLE_ADDONS,
  SAMPLE_PHOTOS,
  SAMPLE_SERVICES,
  SAMPLE_SETTINGS,
  sumMinutes,
  sumPrice,
  VEHICLE_TYPES,
} from "./catalogue.ts";
import { RETENTION_HOURS, type FollowUpType, type VehicleType, type Workspace } from "./model.ts";
import { addDays, shopTime, slotsOn } from "./schedule.ts";
import { draftMessage, bookingRows } from "./views.ts";

type Car = [VehicleType, number, string, string];
type Person = { name: string; phone: string; car: Car };

const PEOPLE = {
  alex: { name: "Alex Morgan", phone: "555-0142", car: ["coupe", 2022, "Porsche", "911 Carrera"] },
  priya: { name: "Priya Nair", phone: "555-0117", car: ["suv", 2021, "Honda", "CR-V"] },
  daniel: { name: "Daniel Ortiz", phone: "555-0163", car: ["sedan", 2020, "Audi", "A4"] },
  hannah: { name: "Hannah Brooks", phone: "555-0128", car: ["sedan", 2023, "Tesla", "Model 3"] },
  marcus: { name: "Marcus Lee", phone: "555-0175", car: ["sedan", 2019, "BMW", "M340i"] },
  sofia: { name: "Sofia Rossi", phone: "555-0139", car: ["suv", 2022, "Land Rover", "Velar"] },
  tom: { name: "Tom Whitaker", phone: "555-0151", car: ["truck", 2018, "Ford", "F-150"] },
  grace: { name: "Grace Kim", phone: "555-0186", car: ["coupe", 2021, "BMW", "M2"] },
  leo: { name: "Leo Grant", phone: "555-0194", car: ["coupe", 2017, "Mazda", "MX-5"] },
  nadia: { name: "Nadia Haddad", phone: "555-0106", car: ["suv_xl", 2020, "Volvo", "XC90"] },
  owen: { name: "Owen Clarke", phone: "555-0133", car: ["truck", 2021, "Toyota", "Hilux"] },
  mei: { name: "Mei Tanaka", phone: "555-0159", car: ["sedan", 2022, "Lexus", "IS 350"] },
} satisfies Record<string, Person>;

type Step =
  | "review"
  | "needs_quote"
  | "draft"
  | "quote"
  | "viewed"
  | "accept"
  | "decline"
  | "confirm"
  | "cancel";
type Job = {
  who: keyof typeof PEOPLE;
  services: string[];
  addons?: string[];
  /** Days from today the request came in and the work is planned; past days are negative. */
  asked: number;
  on: number;
  steps: Step[];
  notes?: string;
  photos?: boolean;
  /** Makes its open follow-up due today (0) or overdue by this many days. */
  overdue?: number;
};

const booked: Step[] = ["review", "confirm"];
const quoted: Step[] = ["review", "needs_quote", "quote", "viewed", "accept", "confirm"];

const JOBS: Job[] = [
  // Finished work, for history and reports.
  { who: "grace", services: ["ceramic"], asked: -80, on: -70, steps: quoted },
  { who: "leo", services: ["maintenance"], asked: -74, on: -69, steps: booked },
  { who: "tom", services: ["full"], asked: -76, on: -71, steps: booked },
  {
    who: "nadia",
    services: ["interior"],
    addons: ["pet-hair"],
    asked: -67,
    on: -62,
    steps: booked,
  },
  { who: "mei", services: ["exterior"], asked: -61, on: -57, steps: booked },
  { who: "marcus", services: ["exterior"], asked: -59, on: -54, steps: booked },
  { who: "hannah", services: ["interior"], asked: -53, on: -47, steps: booked },
  { who: "owen", services: ["full"], addons: ["engine-bay"], asked: -55, on: -50, steps: booked },
  { who: "marcus", services: ["maintenance"], asked: -48, on: -44, steps: booked },
  { who: "leo", services: ["interior"], asked: -46, on: -40, steps: ["review", "cancel"] },
  { who: "sofia", services: ["maintenance"], asked: -42, on: -38, steps: booked },
  { who: "nadia", services: ["full"], asked: -37, on: -31, steps: booked },
  { who: "grace", services: ["maintenance"], asked: -40, on: -36, steps: booked },
  { who: "sofia", services: ["full"], asked: -34, on: -29, steps: booked },
  { who: "hannah", services: ["exterior"], asked: -30, on: -26, steps: booked },
  { who: "grace", services: ["exterior"], asked: -24, on: -20, steps: booked },
  { who: "marcus", services: ["interior"], asked: -17, on: -12, steps: booked },
  { who: "mei", services: ["maintenance"], asked: -15, on: -10, steps: booked },
  { who: "mei", services: ["correction"], asked: -27, on: -19, steps: quoted },
  {
    who: "tom",
    services: ["exterior"],
    addons: ["headlights"],
    asked: -20,
    on: -16,
    steps: booked,
  },
  { who: "nadia", services: ["maintenance"], asked: -13, on: -9, steps: booked },
  { who: "owen", services: ["interior"], asked: -9, on: -1, steps: booked },
  {
    who: "leo",
    services: ["correction"],
    asked: -12,
    on: 5,
    steps: ["review", "needs_quote", "quote", "viewed", "decline", "cancel"],
  },
  // Today and the days ahead.
  { who: "tom", services: ["maintenance"], asked: -12, on: 0, steps: booked },
  { who: "grace", services: ["exterior"], asked: -10, on: 0, steps: booked },
  { who: "mei", services: ["full"], asked: -8, on: 1, steps: booked },
  { who: "nadia", services: ["interior"], addons: ["odour"], asked: -5, on: 3, steps: booked },
  {
    who: "owen",
    services: ["ceramic"],
    addons: ["wheel-coating"],
    asked: -16,
    on: 6,
    steps: quoted,
  },
  // Waiting for the shop or the customer.
  {
    who: "marcus",
    services: ["correction"],
    asked: -7,
    on: 8,
    steps: ["review", "needs_quote", "quote", "viewed"],
    notes: "Automatic car wash marks all over the hood and roof.",
    overdue: 1,
  },
  {
    who: "hannah",
    services: ["ceramic"],
    asked: -2,
    on: 10,
    steps: ["review", "needs_quote", "quote"],
    notes: "New car, looking for long-term protection.",
  },
  {
    who: "sofia",
    services: ["full"],
    addons: ["pet-hair"],
    asked: -3,
    on: 4,
    steps: ["review", "needs_quote", "quote", "viewed", "accept"],
    notes: "Two child seats in the back. I can take them out beforehand.",
    overdue: 0,
  },
  {
    who: "daniel",
    services: ["correction"],
    asked: -2,
    on: 7,
    steps: ["review", "needs_quote", "draft"],
    notes: "Scratch on the passenger door is the one that bothers me.",
  },
  {
    who: "priya",
    services: ["interior"],
    addons: ["pet-hair"],
    asked: 0,
    on: 2,
    steps: [],
    notes: "Dog travels in the back most weekends.",
  },
  {
    who: "alex",
    services: ["ceramic"],
    asked: 0,
    on: 9,
    steps: [],
    notes: "Parked outside most days. I'd like the paint protected before summer.",
    photos: true,
  },
];

const HOUR = 3_600_000;

/** Moves a moment on an earlier day into working hours, keeping the order of the day's events. */
function workingHours(timezone: string, today: string, at: number): number {
  const { date, start } = shopTime(timezone, new Date(at));
  return date < today ? at + (8 * 60 + (start * 10) / 24 - start) * 60_000 : at;
}

export function createWorkspace(timezone: string, now: Date): Workspace {
  const ws: Workspace = {
    schema: 1,
    createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + RETENTION_HOURS * HOUR).toISOString(),
    seq: { booking: 1040, quote: 2030 },
    settings: structuredClone({ ...SAMPLE_SETTINGS, timezone }),
    services: structuredClone(SAMPLE_SERVICES),
    addons: structuredClone(SAMPLE_ADDONS),
    customers: [],
    vehicles: [],
    bookings: [],
    quotes: [],
    followUps: [],
    notes: [],
    messages: [],
    activity: [],
    uploads: [],
  };
  const today = shopTime(timezone, now).date;
  const apply = (input: DemoActionInput, at: Date) =>
    applyInPlace(ws, actionSchema.parse(input), at) ?? "";
  const row = (bookingId: string) => {
    const found = bookingRows(ws).find((r) => r.booking.id === bookingId);
    if (!found) throw new Error("Sample booking is missing");
    return found;
  };

  const daytime = (at: number) => workingHours(timezone, today, at);

  // Every step of every job becomes one event, and the events run in time order.
  const events: { at: number; run: (at: Date) => void }[] = [];
  JOBS.forEach((job, index) => {
    const [type, year, make, model] = PEOPLE[job.who].car as Car;
    const { name, phone } = PEOPLE[job.who];
    const size = VEHICLE_TYPES.find((v) => v.id === type)?.size ?? "medium";
    const lines = buildLines(ws, size, job.services, job.addons ?? []);
    // Requests from "today" arrived in the last hours, whatever the time is now.
    const asked = now.getTime() + job.asked * 24 * HOUR - (index % 5) * HOUR - 0.6 * HOUR;
    let bookingId = "";

    events.push({
      at: asked,
      run: (at) => {
        // The first free time on the planned day, or on the next day that has one.
        let date = addDays(today, job.on);
        let free = slotsOn(ws, date, sumMinutes(lines), at, { customer: true });
        for (let tries = 0; tries < 21 && !free.some((s) => s.free); tries++) {
          date = addDays(date, 1);
          free = slotsOn(ws, date, sumMinutes(lines), at, { customer: true });
        }
        const open = free.filter((s) => s.free);
        const start = (open[(index % 3) * 4] ?? open[0])?.start ?? 0;
        bookingId = apply(
          {
            type: "submit_booking",
            requestKey: `sample-${index}`,
            vehicle: { type, size, make, model, year, notes: "" },
            serviceIds: job.services,
            addonIds: job.addons ?? [],
            slot: { date, start },
            contact: {
              name,
              email: `${name.toLowerCase().replace(" ", ".")}@example.com`,
              phone,
              preference: index % 3 === 0 ? "sms" : index % 3 === 1 ? "email" : "phone",
            },
            notes: job.notes ?? "",
            photoIds: job.photos ? SAMPLE_PHOTOS.map((p) => p.id) : [],
            shownTotal: sumPrice(lines),
          },
          at,
        );
      },
    });

    const saveQuote = (at: Date) =>
      apply(
        {
          type: "save_quote",
          bookingId,
          lines: row(bookingId).booking.lines.map(({ kind, refId, name, price }) => ({
            kind,
            refId,
            name,
            price,
          })),
          notes: "Based on the details in the request.",
        },
        at,
      );
    const quoteId = () => ws.quotes.find((q) => q.bookingId === bookingId)?.id ?? "";
    const run: Record<Step, (at: Date) => void> = {
      review: (at) => void apply({ type: "set_status", bookingId, status: "under_review" }, at),
      needs_quote: (at) =>
        void apply({ type: "set_status", bookingId, status: "awaiting_quote" }, at),
      draft: (at) => void saveQuote(at),
      quote: (at) => {
        const id = saveQuote(at);
        const body = draftMessage(ws, row(bookingId), "quote");
        apply({ type: "send_quote", quoteId: id, channel: "email", body }, at);
      },
      viewed: (at) =>
        void apply({ type: "answer_quote", quoteId: quoteId(), answer: "viewed" }, at),
      accept: (at) =>
        void apply({ type: "answer_quote", quoteId: quoteId(), answer: "accepted" }, at),
      confirm: (at) => void apply({ type: "confirm_booking", bookingId, slot: null }, at),
      decline: (at) =>
        void apply({ type: "answer_quote", quoteId: quoteId(), answer: "declined" }, at),
      cancel: (at) =>
        void apply(
          { type: "cancel_booking", bookingId, reason: "The customer's plans changed" },
          at,
        ),
    };
    // Steps follow every few hours, squeezed so that they all happen before now.
    const gap = Math.min(5 * HOUR, (now.getTime() - asked) / (job.steps.length + 1));
    job.steps.forEach((step, n) => events.push({ at: asked + gap * (n + 1), run: run[step] }));

    const finish = (at: number, type: FollowUpType) =>
      events.push({
        at,
        run: (when) => {
          const due = ws.followUps.find(
            (f) => f.bookingId === bookingId && f.type === type && f.status === "pending",
          );
          if (due) apply({ type: "complete_follow_up", followUpId: due.id }, when);
        },
      });
    if (job.on <= 0 && job.steps.includes("confirm"))
      finish(now.getTime() + (job.on - 1) * 24 * HOUR, "reminder");
    if (job.on < 0 && job.steps.includes("confirm")) {
      const done = now.getTime() + job.on * 24 * HOUR - 0.5 * HOUR;
      events.push({
        at: done,
        run: (at) => void apply({ type: "complete_booking", bookingId }, at),
      });
      // Older jobs had their check-in; the most recent one is still to do.
      if (job.on < -3) finish(done + 26 * HOUR, "completed_job");
    }
    if (job.overdue !== undefined) {
      const due = addDays(today, -job.overdue);
      events.push({
        at: now.getTime() - (job.overdue + 1) * 24 * HOUR,
        run: (at) => {
          const waiting = ws.followUps.find(
            (f) => f.bookingId === bookingId && f.status === "pending",
          );
          if (waiting) apply({ type: "reschedule_follow_up", followUpId: waiting.id, due }, at);
        },
      });
    }
  });
  events
    .map((event) => ({ ...event, at: daytime(event.at) }))
    .sort((a, b) => a.at - b.at)
    .forEach((event) => event.run(new Date(event.at)));

  const customerId = (who: keyof typeof PEOPLE) =>
    ws.customers.find((c) => c.name === PEOPLE[who].name)?.id ?? "";
  const note = (who: keyof typeof PEOPLE, text: string, days: number) =>
    apply(
      { type: "add_note", customerId: customerId(who), bookingId: null, text },
      new Date(now.getTime() - days * 24 * HOUR),
    );
  note("grace", "Coated car: pH-neutral wash only.", 69);
  note("tom", "Drops the truck off early. Has a spare key tag.", 70);
  note("marcus", "Prefers to be contacted after 5 PM.", 5);
  return ws;
}
