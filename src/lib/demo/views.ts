/*
 * Everything the CRM shows is worked out here from the workspace records: figures, lists, reports
 * and message drafts. Nothing in this file is stored and no number is typed in by hand.
 */
import { agreedLines } from "./actions.ts";
import { sumPrice } from "./catalogue.ts";
import {
  BOOKING_STATUSES,
  type Appointment,
  type Booking,
  type BookingStatus,
  type Customer,
  type FollowUp,
  type FollowUpType,
  type MessageTemplate,
  type Quote,
  type QuoteStatus,
  type Vehicle,
  type Workspace,
} from "./model.ts";
import { addDays, daysBetween, formatSlot, shopTime } from "./schedule.ts";

/* ---------- Labels ---------- */

export type Tone = "neutral" | "info" | "warning" | "success" | "danger";

export const STATUS: Record<BookingStatus, { label: string; tone: Tone }> = {
  new: { label: "New", tone: "info" },
  under_review: { label: "Under Review", tone: "neutral" },
  awaiting_quote: { label: "Awaiting Quote", tone: "warning" },
  quote_sent: { label: "Quote Sent", tone: "info" },
  awaiting_confirmation: { label: "Awaiting Confirmation", tone: "warning" },
  confirmed: { label: "Confirmed", tone: "success" },
  completed: { label: "Completed", tone: "success" },
  cancelled: { label: "Cancelled", tone: "danger" },
};
export const QUOTE: Record<QuoteStatus, { label: string; tone: Tone }> = {
  draft: { label: "Draft", tone: "neutral" },
  sent: { label: "Sent", tone: "info" },
  viewed: { label: "Viewed", tone: "info" },
  accepted: { label: "Accepted", tone: "success" },
  declined: { label: "Declined", tone: "danger" },
  expired: { label: "Expired", tone: "warning" },
};

export const formatMoney = (amount: number, currency: string) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);

export const formatMoment = (ws: Workspace, at: string) =>
  formatSlot(shopTime(ws.settings.timezone, at));

export const vehicleName = (vehicle: Vehicle) => `${vehicle.year} ${vehicle.make} ${vehicle.model}`;

/* ---------- Records ---------- */

export const todayOf = (ws: Workspace, now: Date) => shopTime(ws.settings.timezone, now).date;

export type BookingRow = {
  booking: Booking;
  customer: Customer;
  vehicle: Vehicle;
  quote: Quote | undefined;
  /** Services by name, without add-ons. */
  services: string;
  /** The confirmed time, or the requested one until then. */
  when: Appointment;
  amount: number;
};

/** Bookings joined with their customer, vehicle and quote, newest first. */
export function bookingRows(ws: Workspace): BookingRow[] {
  const customers = new Map(ws.customers.map((c) => [c.id, c]));
  const vehicles = new Map(ws.vehicles.map((v) => [v.id, v]));
  const quotes = new Map(ws.quotes.map((q) => [q.bookingId, q]));
  return ws.bookings
    .flatMap((booking) => {
      const customer = customers.get(booking.customerId);
      const vehicle = vehicles.get(booking.vehicleId);
      if (!customer || !vehicle) return [];
      const lines = agreedLines(ws, booking);
      return {
        booking,
        customer,
        vehicle,
        quote: quotes.get(booking.id),
        services: lines
          .filter((l) => l.kind !== "addon")
          .map((l) => l.name)
          .join(", "),
        when: booking.confirmed ?? booking.requested,
        amount: sumPrice(lines),
      };
    })
    .sort((a, b) => b.booking.createdAt.localeCompare(a.booking.createdAt));
}

export function quoteStatus(quote: Quote, today: string): QuoteStatus {
  const waiting = quote.status === "sent" || quote.status === "viewed";
  return waiting && quote.validUntil !== null && quote.validUntil < today
    ? "expired"
    : quote.status;
}

export type FollowUpRow = BookingRow & { followUp: FollowUp; overdue: boolean; dueNow: boolean };

/** Follow-ups with their booking, the earliest due date first. */
export function followUpRows(ws: Workspace, now: Date): FollowUpRow[] {
  const today = todayOf(ws, now);
  const rows = new Map(bookingRows(ws).map((row) => [row.booking.id, row]));
  return ws.followUps
    .flatMap((followUp) => {
      const row = rows.get(followUp.bookingId);
      const pending = followUp.status === "pending";
      return row
        ? {
            ...row,
            followUp,
            overdue: pending && followUp.due < today,
            dueNow: pending && followUp.due <= today,
          }
        : [];
    })
    .sort((a, b) => a.followUp.due.localeCompare(b.followUp.due));
}

export type CalendarEvent = BookingRow & { start: number; end: number; date: string };

/** Calendar entries by date, read straight from the bookings. Cancelled ones are left out. */
export function calendarEvents(ws: Workspace): Map<string, CalendarEvent[]> {
  const days = new Map<string, CalendarEvent[]>();
  for (const row of bookingRows(ws)) {
    if (row.booking.status === "cancelled") continue;
    for (const segment of row.when.segments) {
      const list = days.get(segment.date) ?? [];
      list.push({ ...row, ...segment });
      days.set(segment.date, list);
    }
  }
  for (const list of days.values()) list.sort((a, b) => a.start - b.start);
  return days;
}

const isAppointment = (row: BookingRow) =>
  row.booking.status === "confirmed" || row.booking.status === "completed";

/** Confirmed and completed appointments on one day, in order. */
export const appointmentsOn = (ws: Workspace, date: string) =>
  (calendarEvents(ws).get(date) ?? []).filter(isAppointment);

export function kpis(ws: Workspace, now: Date) {
  const today = todayOf(ws, now);
  const count = (status: BookingStatus) => ws.bookings.filter((b) => b.status === status).length;
  return {
    newEnquiries: count("new"),
    confirmed: count("confirmed"),
    quotesWaiting: ws.quotes.filter((q) => ["sent", "viewed"].includes(quoteStatus(q, today)))
      .length,
    today: appointmentsOn(ws, today).length,
  };
}

export type CustomerRow = {
  customer: Customer;
  vehicles: Vehicle[];
  bookings: BookingRow[];
  /** Date of the latest appointment that has been confirmed or completed. */
  lastAppointment: string | null;
};
export function customerRows(ws: Workspace): CustomerRow[] {
  const all = bookingRows(ws);
  return ws.customers
    .map((customer) => {
      const bookings = all.filter((row) => row.customer.id === customer.id);
      return {
        customer,
        bookings,
        vehicles: ws.vehicles.filter((v) => v.customerId === customer.id),
        lastAppointment:
          bookings
            .filter(isAppointment)
            .map((row) => row.when.date)
            .sort()
            .at(-1) ?? null,
      };
    })
    .sort((a, b) => a.customer.name.localeCompare(b.customer.name));
}

/** Newest first; optionally only one customer's or one booking's history. */
export const activityOf = (ws: Workspace, only: { customerId?: string; bookingId?: string } = {}) =>
  ws.activity
    .filter(
      (a) =>
        (!only.customerId || a.customerId === only.customerId) &&
        (!only.bookingId || a.bookingId === only.bookingId),
    )
    .reverse();

/* ---------- Search ---------- */

export const matches = (query: string, ...fields: string[]) => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const text = fields.join(" ").toLowerCase();
  return words.every((word) => text.includes(word));
};
export const bookingMatches = (row: BookingRow, query: string) =>
  matches(
    query,
    row.booking.ref,
    row.customer.name,
    row.customer.email,
    row.customer.phone,
    vehicleName(row.vehicle),
    row.services,
    row.quote?.ref ?? "",
  );

/* ---------- Reports ---------- */

export type Count = { label: string; value: number };

/** Weekly totals for the `weeks` weeks that end today, oldest first. */
export function weekly(ws: Workspace, now: Date, weeks: number, dates: string[]): Count[] {
  const today = todayOf(ws, now);
  return Array.from({ length: weeks }, (_, index) => {
    const from = addDays(today, -7 * (weeks - index) + 1);
    const to = addDays(from, 6);
    return { label: from, value: dates.filter((d) => d >= from && d <= to).length };
  });
}

/** Figures for bookings received in the last `days` days, or all of them when null. */
export function report(ws: Workspace, now: Date, days: number | null) {
  const today = todayOf(ws, now);
  const dayOf = (at: string) => shopTime(ws.settings.timezone, at).date;
  const from = days === null ? "" : addDays(today, 1 - days);
  const rows = bookingRows(ws).filter((row) => dayOf(row.booking.createdAt) >= from);
  const first = rows.at(-1);
  const span = days ?? (first ? daysBetween(dayOf(first.booking.createdAt), today) + 1 : 7);
  const weeks = Math.min(26, Math.max(1, Math.ceil(span / 7)));

  const services = new Map<string, number>();
  for (const row of rows)
    for (const line of agreedLines(ws, row.booking))
      if (line.kind === "service") services.set(line.name, (services.get(line.name) ?? 0) + 1);

  const appointments = bookingRows(ws)
    .filter(isAppointment)
    .map((row) => row.when.date)
    .filter((date) => date >= from && date <= today);
  const followUps = ws.followUps.filter((f) => dayOf(f.createdAt) >= from);

  return {
    total: rows.length,
    volume: weekly(
      ws,
      now,
      weeks,
      rows.map((row) => dayOf(row.booking.createdAt)),
    ),
    statuses: BOOKING_STATUSES.map((status) => ({
      label: STATUS[status].label,
      value: rows.filter((row) => row.booking.status === status).length,
    })),
    services: [...services]
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value),
    appointments: weekly(ws, now, weeks, appointments),
    enquiries: [
      { label: "Received", value: rows.length },
      { label: "Given a quote", value: rows.filter((row) => row.quote).length },
      { label: "Confirmed or completed", value: rows.filter(isAppointment).length },
      { label: "Cancelled", value: rows.filter((r) => r.booking.status === "cancelled").length },
    ],
    followUps: [
      { label: "Completed", value: followUps.filter((f) => f.status === "done").length },
      { label: "Still open", value: followUps.filter((f) => f.status === "pending").length },
      { label: "No longer needed", value: followUps.filter((f) => f.status === "closed").length },
    ],
  };
}

/* ---------- Message drafts ---------- */

/** The template that fits a follow-up, for the message window it opens. */
export const FOLLOW_UP_MESSAGE: Record<FollowUpType, MessageTemplate> = {
  new_enquiry: "received",
  quote_response: "quote",
  confirmation: "confirmation",
  reminder: "reminder",
  completed_job: "after_service",
  repeat_service: "repeat",
};

export function draftMessage(ws: Workspace, row: BookingRow, template: MessageTemplate): string {
  const first = row.customer.name.split(" ")[0];
  const car = `${row.vehicle.make} ${row.vehicle.model}`;
  const total = formatMoney(row.amount, ws.settings.currency);
  const when = formatSlot(row.when);
  const sign = `\n\n${ws.settings.workspaceName}`;
  const body: Record<MessageTemplate, string> = {
    received: `Hi ${first}, we've received your request for ${row.services.toLowerCase()} on your ${car} (${row.booking.ref}). You asked for ${when}. We'll check the details and get back to you to confirm.`,
    quote: `Hi ${first}, here is the quote for your ${car}: ${row.services.toLowerCase()}, ${total} in total. It is valid for ${ws.settings.quoteValidDays} days. Reply to accept it or ask a question.`,
    confirmation: `Hi ${first}, your ${car} is booked in for ${when}. Reference ${row.booking.ref}. Reply if you need to change the time.`,
    reminder: `Hi ${first}, a reminder that your ${car} is booked in for ${when}. Please take personal items out of the vehicle beforehand.`,
    deposit: `Hi ${first}, to hold ${when} for your ${car} we ask for a deposit. We'll go over the amount and how to pay it with you.`,
    after_service: `Hi ${first}, how is the ${car} looking after its ${row.services.toLowerCase()}? If anything isn't right, reply and we'll take a look.`,
    repeat: `Hi ${first}, it has been a while since your ${car} was last in. Would you like to book its next visit?`,
  };
  return body[template] + sign;
}
