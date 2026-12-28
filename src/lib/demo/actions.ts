/*
 * Every change a visitor can make to their demo workspace. `applyAction` takes a workspace and a
 * validated action and returns a new workspace, or throws a DemoError. It runs on the server only
 * (session.functions.ts); prices, customer matching and free times are always worked out here from
 * the stored records, never taken from the browser.
 */
import { z } from "zod";
import { cleanLine, cleanText } from "../clean.ts";
import { buildLines, SAMPLE_PHOTOS, sumMinutes, sumPrice } from "./catalogue.ts";
import {
  ADJUSTMENT,
  DemoError,
  isLocked,
  isOpen,
  MESSAGE_TEMPLATES,
  PHOTO_LIMITS,
  type Activity,
  type Appointment,
  type Booking,
  type BookingStatus,
  type FollowUp,
  type FollowUpType,
  type Line,
  type Quote,
  type Workspace,
} from "./model.ts";
import { addDays, checkSlot, formatDate, formatSlot, isTimezone, shopTime } from "./schedule.ts";

/* ------------------------------------------------------------------ */
/* Input                                                               */
/* ------------------------------------------------------------------ */

const id = z.string().min(1).max(64);
const line = (max: number, required?: string) =>
  z
    .string()
    .max(max * 4)
    .transform(cleanLine)
    .pipe(
      z
        .string()
        .min(required ? 1 : 0, required)
        .max(max, `Keep this under ${max} characters`),
    );
const text = (max: number) =>
  z
    .string()
    .max(max * 4)
    .transform(cleanText)
    .pipe(z.string().max(max, `Keep this under ${max} characters`));
const size = z.enum(["small", "medium", "large", "xl"]);
const channel = z.enum(["email", "sms", "whatsapp"]);
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date");
const slot = z.object({ date, start: z.number().int().min(0).max(1439) });
const amount = z.number({ error: "Enter a price" }).max(100_000);
const price = amount.min(0, "Enter 0 or more");
const minutes = z.number({ error: "Enter a duration" }).int().min(0).max(4_800);

/** Vehicle and contact fields are also used by the form, one step at a time. */
export const vehicleSchema = z.object({
  type: z.enum(["coupe", "sedan", "suv", "suv_xl", "truck"], { error: "Choose a vehicle type" }),
  size,
  make: line(40, "Enter the make, for example BMW"),
  model: line(40, "Enter the model, for example X5"),
  year: z
    .number({ error: "Enter the year, for example 2021" })
    .int("Enter the year, for example 2021")
    .min(1950, "Enter a year from 1950 onwards")
    .max(new Date().getUTCFullYear() + 2, "Check the year"),
  notes: text(300),
});
export const contactSchema = z.object({
  name: line(80, "Enter a name"),
  email: line(254, "Enter an email address").pipe(
    z.email("Enter an email address like name@example.com"),
  ),
  phone: line(30, "Enter a phone number").pipe(
    z.string().regex(/^\+?[\d\s().-]{7,}$/, "Enter a phone number like 555-0100"),
  ),
  preference: z.enum(["email", "phone", "sms", "whatsapp"]),
});

const serviceSchema = z.object({
  id: id.nullable(),
  kind: z.enum(["service", "package"]),
  name: line(60, "Enter a name"),
  description: text(240),
  basePrice: price,
  minutes: minutes.min(15, "Enter at least 15 minutes"),
  sizes: z.array(size).min(1, "Choose at least one vehicle size").max(4),
  addonIds: z.array(id).max(30),
  includes: z.array(id).max(10),
  quoteFirst: z.boolean(),
  active: z.boolean(),
});
const addonSchema = z.object({
  id: id.nullable(),
  name: line(60, "Enter a name"),
  price,
  minutes,
  active: z.boolean(),
});
const dayHours = z
  .object({
    closed: z.boolean(),
    open: z.number().int().min(0).max(1439),
    close: z.number().int().min(1).max(1440),
  })
  .refine((d) => d.closed || d.close > d.open, "Closing time must be after opening time");
const settingsSchema = z
  .object({
    workspaceName: line(60, "Enter a workspace name"),
    currency: z.enum(["USD", "EUR", "GBP", "CAD", "AUD"]),
    timezone: z.string().max(64).refine(isTimezone, "Choose a timezone from the list"),
    hours: z.array(dayHours).length(7),
    slotStep: z.union([z.literal(15), z.literal(30), z.literal(60)]),
    bufferMinutes: z.number().int().min(0).max(120),
    capacity: z.number().int().min(1).max(10),
    minNoticeHours: z.number().int().min(0).max(168),
    maxDaysAhead: z.number().int().min(1).max(180),
    holdRequests: z.boolean(),
    quoteValidDays: z.number().int().min(1).max(90),
    repeatServiceDays: z.number().int().min(7).max(365),
    channels: z.object({ email: z.boolean(), sms: z.boolean(), whatsapp: z.boolean() }),
  })
  .partial();

export const actionSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("submit_booking"),
    requestKey: z.string().min(8).max(64),
    vehicle: vehicleSchema,
    serviceIds: z.array(id).min(1, "Choose at least one service").max(20),
    addonIds: z.array(id).max(30),
    slot,
    contact: contactSchema,
    notes: text(1000),
    photoIds: z.array(id).max(PHOTO_LIMITS.perBooking),
    /** The total the visitor saw. A mismatch stops the request instead of changing the price. */
    shownTotal: z.number(),
  }),
  z.object({
    type: z.literal("set_status"),
    bookingId: id,
    // "awaiting_confirmation" is left out: only an accepted quote leads there.
    status: z.enum(["under_review", "awaiting_quote"]),
  }),
  z.object({ type: z.literal("confirm_booking"), bookingId: id, slot: slot.nullable() }),
  z.object({ type: z.literal("reschedule_booking"), bookingId: id, slot }),
  z.object({ type: z.literal("complete_booking"), bookingId: id }),
  z.object({ type: z.literal("cancel_booking"), bookingId: id, reason: line(200) }),
  z.object({
    type: z.literal("add_note"),
    customerId: id,
    bookingId: id.nullable(),
    text: text(1000).pipe(z.string().min(1, "Write a note first")),
  }),
  z.object({
    type: z.literal("save_quote"),
    bookingId: id,
    lines: z
      .array(
        z
          .object({
            kind: z.enum(["service", "addon", "custom"]),
            refId: id.nullable(),
            name: line(80, "Enter a description"),
            price: amount.min(-100_000),
          })
          .refine((l) => l.price >= 0 || (l.kind === "custom" && l.name === ADJUSTMENT), {
            error: "Enter 0 or more",
          }),
      )
      .min(1, "Add at least one line")
      .max(20)
      .refine((lines) => lines.reduce((sum, l) => sum + l.price, 0) >= 0, {
        error: "The discount is larger than the price.",
      }),
    notes: text(1000),
  }),
  z.object({
    type: z.literal("send_quote"),
    quoteId: id,
    channel,
    body: text(1500).pipe(z.string().min(1, "Write a message first")),
  }),
  z.object({
    type: z.literal("answer_quote"),
    quoteId: id,
    answer: z.enum(["viewed", "accepted", "declined"]),
  }),
  z.object({ type: z.literal("complete_follow_up"), followUpId: id }),
  z.object({ type: z.literal("reschedule_follow_up"), followUpId: id, due: date }),
  z.object({
    type: z.literal("record_message"),
    bookingId: id,
    channel,
    template: z.enum(MESSAGE_TEMPLATES),
    body: text(1500).pipe(z.string().min(1, "Write a message first")),
  }),
  z.object({ type: z.literal("save_service"), service: serviceSchema }),
  z.object({ type: z.literal("save_addon"), addon: addonSchema }),
  z.object({ type: z.literal("save_settings"), settings: settingsSchema }),
]);
export type DemoActionInput = z.input<typeof actionSchema>;
export type DemoAction = z.output<typeof actionSchema>;

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

/** Keeps one sandbox small; nobody exploring the demo gets near these. */
const MAX = { bookings: 150, notes: 300, messages: 300, activity: 1500, services: 30, addons: 30 };

function find<T extends { id: string }>(list: T[], wanted: string, name: string): T {
  const found = list.find((item) => item.id === wanted);
  if (!found) throw new DemoError(`That ${name} isn't in this demo any more.`);
  return found;
}
function room(list: unknown[], max: number, name: string) {
  if (list.length >= max)
    throw new DemoError(
      `This demo has reached its limit of ${max} ${name}. Reset it to go on.`,
      "limit",
    );
}
const newId = () => crypto.randomUUID();
const digits = (value: string) => value.replace(/\D/g, "");

/** The work as agreed so far: the quote when there is one that still stands, else the request. */
export function agreedLines(ws: Workspace, booking: Booking): Line[] {
  const quote = ws.quotes.find((q) => q.bookingId === booking.id);
  return quote && quote.status !== "declined" ? quote.lines : booking.lines;
}

class Change {
  ws: Workspace;
  now: Date;
  at: string;
  today: string;
  constructor(ws: Workspace, now: Date) {
    this.ws = ws;
    this.now = now;
    this.at = now.toISOString();
    this.today = shopTime(ws.settings.timezone, now).date;
  }

  log(booking: Booking, text: string, by: Activity["by"] = "shop") {
    this.ws.activity.push({
      id: newId(),
      at: this.at,
      text,
      by,
      customerId: booking.customerId,
      bookingId: booking.id,
    });
    if (this.ws.activity.length > MAX.activity) this.ws.activity.shift();
  }

  followUps(booking: Booking) {
    return this.ws.followUps.filter((f) => f.bookingId === booking.id && f.status === "pending");
  }

  resolve(followUp: FollowUp, status: "done" | "closed") {
    followUp.status = status;
    followUp.resolvedAt = this.at;
  }

  private plan(booking: Booking, type: FollowUpType, due: string) {
    this.ws.followUps.push({
      id: newId(),
      type,
      customerId: booking.customerId,
      bookingId: booking.id,
      createdAt: this.at,
      due: due < this.today ? this.today : due,
      status: "pending",
      resolvedAt: null,
    });
  }

  /** Moves a booking to a status and replaces its open follow-ups with the ones that now apply. */
  enter(booking: Booking, status: BookingStatus) {
    booking.status = status;
    for (const f of this.followUps(booking)) {
      // "done" when this step is what the follow-up was waiting for, otherwise it lapsed.
      const fulfilled =
        (f.type === "new_enquiry" && status !== "cancelled") ||
        (f.type === "quote_response" && ["awaiting_confirmation", "confirmed"].includes(status)) ||
        (f.type === "confirmation" && status === "confirmed");
      this.resolve(f, fulfilled ? "done" : "closed");
    }
    if (status === "new") this.plan(booking, "new_enquiry", this.today);
    if (status === "quote_sent") this.plan(booking, "quote_response", addDays(this.today, 3));
    if (status === "awaiting_confirmation") this.plan(booking, "confirmation", this.today);
    if (status === "confirmed" && booking.confirmed)
      this.plan(booking, "reminder", addDays(booking.confirmed.date, -1));
    if (status === "completed") {
      this.plan(booking, "completed_job", addDays(this.today, 1));
      this.plan(booking, "repeat_service", addDays(this.today, this.ws.settings.repeatServiceDays));
    }
  }

  reserve(booking: Booking, slot: { date: string; start: number }): Appointment {
    const length = sumMinutes(agreedLines(this.ws, booking)) || booking.requested.minutes;
    const result = checkSlot(this.ws, slot, length, this.now, { except: booking.id });
    if ("problem" in result) throw new DemoError(result.problem, "slot");
    return result.appointment;
  }

  requireChannel(channel: "email" | "sms" | "whatsapp") {
    if (!this.ws.settings.channels[channel])
      throw new DemoError("That channel is switched off under Settings, Integrations.");
  }
}

function requireOpen(booking: Booking, what: string) {
  if (!isOpen(booking))
    throw new DemoError(`${what} This request is already ${booking.status.replace("_", " ")}.`);
}

/* ------------------------------------------------------------------ */
/* Actions                                                             */
/* ------------------------------------------------------------------ */

type Of<T extends DemoAction["type"]> = Extract<DemoAction, { type: T }>;

function submitBooking(c: Change, input: Of<"submit_booking">): string {
  const { ws } = c;
  const repeat = ws.bookings.find((b) => b.requestKey === input.requestKey);
  if (repeat) return repeat.id;
  room(ws.bookings, MAX.bookings, "requests");

  const lines = buildLines(ws, input.vehicle.size, input.serviceIds, input.addonIds);
  if (!lines.some((l) => l.kind === "service"))
    throw new DemoError("Those services are no longer offered. Choose again.");
  const total = sumPrice(lines);
  if (total !== input.shownTotal)
    throw new DemoError("The prices have changed. Check the new total, then send it again.");

  const checked = checkSlot(ws, input.slot, sumMinutes(lines), c.now, { customer: true });
  if ("problem" in checked) throw new DemoError(checked.problem, "slot");

  const photos = [...new Set(input.photoIds)].map((photoId) => {
    const sample = SAMPLE_PHOTOS.find((p) => p.id === photoId);
    if (sample) return sample;
    const upload = ws.uploads.find((u) => u.id === photoId && !u.used);
    if (!upload) throw new DemoError("One of the photos is missing. Remove it and add it again.");
    upload.used = true;
    return { id: upload.id, src: `/demo/photo/${upload.id}`, name: upload.name };
  });

  // The same person booking again keeps one record: matched on email first, then phone number.
  const { contact, vehicle } = input;
  const email = contact.email.toLowerCase();
  let customer =
    ws.customers.find((x) => x.email.toLowerCase() === email) ??
    ws.customers.find((x) => digits(x.phone) === digits(contact.phone));
  if (customer) {
    Object.assign(customer, contact, { email });
    for (const f of ws.followUps)
      if (f.customerId === customer.id && f.type === "repeat_service" && f.status === "pending")
        c.resolve(f, "done");
  } else {
    customer = { id: newId(), createdAt: c.at, ...contact, email };
    ws.customers.push(customer);
  }
  const customerId = customer.id;

  const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
  let car = ws.vehicles.find(
    (v) =>
      v.customerId === customerId &&
      v.year === vehicle.year &&
      same(v.make, vehicle.make) &&
      same(v.model, vehicle.model),
  );
  if (car) {
    Object.assign(car, { type: vehicle.type, size: vehicle.size });
    if (vehicle.notes) car.notes = vehicle.notes;
  } else {
    car = { id: newId(), customerId, ...vehicle };
    ws.vehicles.push(car);
  }

  const booking: Booking = {
    id: newId(),
    ref: `BK-${++ws.seq.booking}`,
    requestKey: input.requestKey,
    createdAt: c.at,
    customerId,
    vehicleId: car.id,
    lines: lines.map((l) => ({ id: newId(), ...l })),
    notes: input.notes,
    photos,
    requested: checked.appointment,
    confirmed: null,
    status: "new",
  };
  ws.bookings.push(booking);
  c.enter(booking, "new");
  c.log(booking, `Booking request submitted for ${formatSlot(booking.requested)}`, "customer");
  return booking.id;
}

function saveQuote(c: Change, input: Of<"save_quote">): string {
  const { ws } = c;
  const booking = find(ws.bookings, input.bookingId, "request");
  requireOpen(booking, "The quote can't be changed.");
  let quote = ws.quotes.find((q) => q.bookingId === booking.id);
  const before = [...(quote?.lines ?? []), ...booking.lines];

  const lines = input.lines.map((l): Line => {
    // Names and durations come from the catalogue, or from this booking if it was removed since.
    const known =
      l.kind === "service"
        ? ws.services.find((s) => s.id === l.refId)
        : l.kind === "addon"
          ? ws.addons.find((a) => a.id === l.refId)
          : undefined;
    const source = known ?? before.find((b) => b.refId !== null && b.refId === l.refId);
    if (l.kind !== "custom" && !source)
      throw new DemoError(`"${l.name}" is no longer in the catalogue. Remove that line.`);
    return {
      id: newId(),
      kind: l.kind,
      refId: l.kind === "custom" ? null : l.refId,
      name: source?.name ?? l.name,
      price: Math.round(l.price * 100) / 100,
      minutes: source?.minutes ?? 0,
    };
  });
  const refs = lines.flatMap((l) => l.refId ?? []);
  if (new Set(refs).size !== refs.length)
    throw new DemoError("The same service is on the quote twice. Remove one of them.");

  if (quote) {
    Object.assign(quote, {
      lines,
      notes: input.notes,
      status: "draft",
      updatedAt: c.at,
      sentAt: null,
      validUntil: null,
    } satisfies Partial<Quote>);
    c.log(booking, `Quote ${quote.ref} updated`);
  } else {
    quote = {
      id: newId(),
      ref: `QT-${++ws.seq.quote}`,
      bookingId: booking.id,
      customerId: booking.customerId,
      lines,
      notes: input.notes,
      status: "draft",
      createdAt: c.at,
      updatedAt: c.at,
      sentAt: null,
      validUntil: null,
    };
    ws.quotes.push(quote);
    c.log(booking, `Quote ${quote.ref} created`);
  }
  if (booking.status !== "awaiting_quote") c.enter(booking, "awaiting_quote");
  return quote.id;
}

function record(
  c: Change,
  booking: Booking,
  message: Pick<Workspace["messages"][number], "channel" | "template" | "body">,
) {
  c.requireChannel(message.channel);
  room(c.ws.messages, MAX.messages, "messages");
  c.ws.messages.push({
    id: newId(),
    at: c.at,
    customerId: booking.customerId,
    bookingId: booking.id,
    ...message,
  });
}
const CHANNEL = { email: "email", sms: "text message", whatsapp: "WhatsApp message" };

/** Applies one action. The result carries the id of the record it made or changed, if any. */
export function applyAction(
  before: Workspace,
  action: DemoAction,
  now: Date,
): { workspace: Workspace; id: string | null } {
  const workspace = structuredClone(before);
  return { workspace, id: applyInPlace(workspace, action, now) };
}

/** The same without the copy, for building the sample records. */
export const applyInPlace = (ws: Workspace, action: DemoAction, now: Date) =>
  run(new Change(ws, now), action);

function run(c: Change, action: DemoAction): string | null {
  const { ws } = c;
  switch (action.type) {
    case "submit_booking":
      return submitBooking(c, action);

    case "set_status": {
      const booking = find(ws.bookings, action.bookingId, "request");
      if (booking.status === action.status) return booking.id;
      if (booking.status === "cancelled" && action.status === "under_review") {
        // Reopening takes the requested time back, so it has to be free.
        if (ws.settings.holdRequests) booking.requested = c.reserve(booking, booking.requested);
        booking.confirmed = null;
        c.enter(booking, "under_review");
        c.log(booking, "Request reopened");
        return booking.id;
      }
      requireOpen(booking, "The status can't be changed.");
      c.enter(booking, action.status);
      c.log(
        booking,
        {
          under_review: "Request reviewed",
          awaiting_quote: "Marked as needing a quote",
        }[action.status],
      );
      return booking.id;
    }

    case "confirm_booking": {
      const booking = find(ws.bookings, action.bookingId, "request");
      requireOpen(booking, "It can't be confirmed again.");
      booking.confirmed = c.reserve(booking, action.slot ?? booking.requested);
      c.enter(booking, "confirmed");
      c.log(booking, `Appointment confirmed for ${formatSlot(booking.confirmed)}`);
      return booking.id;
    }

    case "reschedule_booking": {
      const booking = find(ws.bookings, action.bookingId, "request");
      if (isLocked(booking)) throw new DemoError(`A ${booking.status} request can't be moved.`);
      const moved = c.reserve(booking, action.slot);
      if (booking.status === "confirmed") {
        booking.confirmed = moved;
        c.enter(booking, "confirmed");
        c.log(booking, `Appointment moved to ${formatSlot(moved)}`);
      } else {
        booking.requested = moved;
        c.log(booking, `Requested time changed to ${formatSlot(moved)}`);
      }
      return booking.id;
    }

    case "complete_booking": {
      const booking = find(ws.bookings, action.bookingId, "request");
      if (booking.status !== "confirmed")
        throw new DemoError("Confirm the appointment before marking it completed.");
      c.enter(booking, "completed");
      c.log(booking, "Job completed");
      return booking.id;
    }

    case "cancel_booking": {
      const booking = find(ws.bookings, action.bookingId, "request");
      if (isLocked(booking)) throw new DemoError(`This request is already ${booking.status}.`);
      c.enter(booking, "cancelled");
      const quote = ws.quotes.find((q) => q.bookingId === booking.id);
      if (quote && quote.status !== "accepted") quote.status = "declined";
      c.log(booking, `Request cancelled${action.reason ? `: ${action.reason}` : ""}`);
      return booking.id;
    }

    case "add_note": {
      room(ws.notes, MAX.notes, "notes");
      const customer = find(ws.customers, action.customerId, "customer");
      const booking = action.bookingId ? find(ws.bookings, action.bookingId, "request") : null;
      if (booking && booking.customerId !== customer.id)
        throw new DemoError("That request belongs to another customer.");
      const note = {
        id: newId(),
        at: c.at,
        customerId: customer.id,
        bookingId: booking?.id ?? null,
        text: action.text,
      };
      ws.notes.push(note);
      return note.id;
    }

    case "save_quote":
      return saveQuote(c, action);

    case "send_quote": {
      const quote = find(ws.quotes, action.quoteId, "quote");
      const booking = find(ws.bookings, quote.bookingId, "request");
      requireOpen(booking, "The quote can't be sent.");
      if (quote.status === "accepted") throw new DemoError("This quote is already accepted.");
      record(c, booking, { channel: action.channel, template: "quote", body: action.body });
      quote.status = "sent";
      quote.sentAt = c.at;
      quote.updatedAt = c.at;
      quote.validUntil = addDays(c.today, ws.settings.quoteValidDays);
      c.enter(booking, "quote_sent");
      c.log(booking, `Quote ${quote.ref} marked as sent (simulated ${CHANNEL[action.channel]})`);
      return quote.id;
    }

    case "answer_quote": {
      const quote = find(ws.quotes, action.quoteId, "quote");
      const booking = find(ws.bookings, quote.bookingId, "request");
      requireOpen(booking, "The quote can't be answered.");
      if (quote.status !== "sent" && quote.status !== "viewed")
        throw new DemoError("Only a sent quote can be answered.");
      if (quote.validUntil && quote.validUntil < c.today)
        throw new DemoError("This quote has expired. Save it again to send a new one.");
      quote.status = action.answer;
      quote.updatedAt = c.at;
      if (action.answer === "accepted") c.enter(booking, "awaiting_confirmation");
      if (action.answer === "declined") c.enter(booking, "under_review");
      c.log(booking, `Quote ${quote.ref} ${action.answer} (simulated reply)`, "customer");
      return quote.id;
    }

    case "complete_follow_up": {
      const followUp = find(ws.followUps, action.followUpId, "task");
      if (followUp.status !== "pending") return followUp.id;
      const booking = find(ws.bookings, followUp.bookingId, "request");
      c.resolve(followUp, "done");
      c.log(booking, `Task completed: ${FOLLOW_UP_TEXT[followUp.type].toLowerCase()}`);
      // Reviewing an enquiry is what its follow-up asks for, so the booking moves on with it.
      if (followUp.type === "new_enquiry" && booking.status === "new")
        c.enter(booking, "under_review");
      return followUp.id;
    }

    case "reschedule_follow_up": {
      const followUp = find(ws.followUps, action.followUpId, "task");
      if (followUp.status !== "pending") throw new DemoError("This task is already closed.");
      if (Number.isNaN(Date.parse(action.due)) || action.due < c.today)
        throw new DemoError("Choose today or a later date.");
      followUp.due = action.due;
      const booking = find(ws.bookings, followUp.bookingId, "request");
      c.log(booking, `Task moved to ${formatDate(action.due)}`);
      return followUp.id;
    }

    case "record_message": {
      const booking = find(ws.bookings, action.bookingId, "request");
      record(c, booking, action);
      c.log(
        booking,
        `Simulated ${CHANNEL[action.channel]} recorded: ${TEMPLATE_TEXT[action.template].toLowerCase()}`,
      );
      return booking.id;
    }

    case "save_service": {
      const { id: existing, ...values } = action.service;
      const plain = new Set(ws.services.filter((s) => s.kind === "service").map((s) => s.id));
      const service = {
        ...values,
        addonIds: values.addonIds.filter((a) => ws.addons.some((x) => x.id === a)),
        includes:
          values.kind === "package"
            ? values.includes.filter((s) => plain.has(s) && s !== existing)
            : [],
      };
      if (service.kind === "package" && service.includes.length === 0)
        throw new DemoError("Choose at least one service for the package.");
      if (existing) {
        Object.assign(find(ws.services, existing, "service"), service);
        return existing;
      }
      room(ws.services, MAX.services, "services");
      const created = { id: newId(), ...service };
      ws.services.push(created);
      return created.id;
    }

    case "save_addon": {
      const { id: existing, ...addon } = action.addon;
      if (existing) {
        Object.assign(find(ws.addons, existing, "add-on"), addon);
        return existing;
      }
      room(ws.addons, MAX.addons, "add-ons");
      const created = { id: newId(), ...addon };
      ws.addons.push(created);
      return created.id;
    }

    case "save_settings":
      if (action.settings.hours?.every((d) => d.closed))
        throw new DemoError("Keep at least one day open.");
      Object.assign(ws.settings, action.settings);
      return null;
  }
}

export const FOLLOW_UP_TEXT: Record<FollowUpType, string> = {
  new_enquiry: "Review the new request",
  quote_response: "Follow up on the quote",
  confirmation: "Confirm the appointment",
  reminder: "Remind about the appointment",
  completed_job: "Check in after the job",
  repeat_service: "Suggest the next visit",
};
export const TEMPLATE_TEXT: Record<(typeof MESSAGE_TEMPLATES)[number], string> = {
  received: "Request received",
  quote: "Quote",
  confirmation: "Appointment confirmation",
  reminder: "Appointment reminder",
  deposit: "Deposit request",
  after_service: "After-service check-in",
  repeat: "Time for another visit",
};

/* ------------------------------------------------------------------ */
/* Photos                                                              */
/* ------------------------------------------------------------------ */

export function addUpload(
  ws: Workspace,
  upload: { id: string; name: string },
  now: Date,
): Workspace {
  if (ws.uploads.length >= PHOTO_LIMITS.perWorkspace)
    throw new DemoError(
      `This demo keeps up to ${PHOTO_LIMITS.perWorkspace} photos. Remove one or reset the demo.`,
      "limit",
    );
  if (ws.uploads.filter((u) => !u.used).length >= PHOTO_LIMITS.perBooking)
    throw new DemoError(`Add up to ${PHOTO_LIMITS.perBooking} photos to a request.`, "limit");
  return {
    ...ws,
    uploads: [
      ...ws.uploads,
      {
        id: upload.id,
        name: cleanLine(upload.name).slice(0, 80),
        at: now.toISOString(),
        used: false,
      },
    ],
  };
}

/** Removes a photo that has not been sent with a booking. Null when there is nothing to remove. */
export function removeUpload(ws: Workspace, uploadId: string): Workspace | null {
  const upload = ws.uploads.find((u) => u.id === uploadId);
  if (!upload || upload.used) return null;
  return { ...ws, uploads: ws.uploads.filter((u) => u !== upload) };
}
