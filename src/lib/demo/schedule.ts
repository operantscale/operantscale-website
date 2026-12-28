/*
 * Scheduling rules shared by the booking form, the calendar and the server. The browser uses them
 * to show free times; the server runs the same check again on its own records before it stores a
 * request or confirms an appointment, and that second check is the one that counts.
 */
import { isOpen, type Appointment, type Segment, type Settings, type Slot } from "./model.ts";
import type { Booking, Workspace } from "./model.ts";

/* ---------- Dates ---------- */

const utc = (date: string) => new Date(`${date}T00:00:00Z`);
export const addDays = (date: string, days: number) => {
  const d = utc(date);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};
export const weekdayOf = (date: string) => utc(date).getUTCDay();
export const daysBetween = (from: string, to: string) =>
  Math.round((utc(to).getTime() - utc(from).getTime()) / 86_400_000);

export function isTimezone(value: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

// Creating a formatter is slow and screens call them hundreds of times, so they are kept.
let clock: { timezone: string; format: Intl.DateTimeFormat } | undefined;

/** The date and minutes after midnight at the shop for a moment in time. */
export function shopTime(timezone: string, moment: Date | string | number): Slot {
  if (clock?.timezone !== timezone)
    clock = {
      timezone,
      format: new Intl.DateTimeFormat("en-CA", {
        timeZone: timezone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }),
    };
  const parts = clock.format.formatToParts(new Date(moment));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "0";
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    start: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

const DAY_LABEL: Intl.DateTimeFormatOptions = { weekday: "short", month: "short", day: "numeric" };
const labels = new Map<string, Intl.DateTimeFormat>();
export function formatDate(date: string, options = DAY_LABEL): string {
  const key = JSON.stringify(options);
  const format =
    labels.get(key) ?? new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options });
  labels.set(key, format);
  return format.format(utc(date));
}

export function formatTime(minutes: number): string {
  const hour = Math.floor(minutes / 60);
  const minute = String(minutes % 60).padStart(2, "0");
  return `${hour % 12 === 0 ? 12 : hour % 12}:${minute} ${hour < 12 ? "AM" : "PM"}`;
}
export const formatSlot = (slot: Slot) => `${formatDate(slot.date)}, ${formatTime(slot.start)}`;

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return (
    [hours ? `${hours} hr` : "", rest ? `${rest} min` : ""].filter(Boolean).join(" ") || "0 min"
  );
}

/** "New York time": the city part of the timezone name. */
export const timezoneLabel = (timezone: string) =>
  timezone === "UTC"
    ? "UTC"
    : `${(timezone.split("/").at(-1) ?? timezone).replace(/_/g, " ")} time`;

/* ---------- Availability ---------- */

const dayHours = (settings: Settings, date: string) => {
  const day = settings.hours[weekdayOf(date)];
  return day && !day.closed && day.close > day.open ? day : null;
};

/**
 * The working hours a job takes. A job that fits in a day must finish before closing. A longer one
 * has to start at opening time and carries on through the next open days.
 */
export function planSegments(settings: Settings, slot: Slot, minutes: number): Segment[] | null {
  const day = dayHours(settings, slot.date);
  if (!day || slot.start < day.open || minutes <= 0) return null;
  if (slot.start + minutes <= day.close)
    return [{ date: slot.date, start: slot.start, end: slot.start + minutes }];
  if (minutes <= day.close - day.open || slot.start !== day.open) return null;

  const segments: Segment[] = [];
  let left = minutes;
  for (let offset = 0; left > 0; offset++) {
    if (offset > 21) return null;
    const date = addDays(slot.date, offset);
    const hours = dayHours(settings, date);
    if (!hours) continue;
    const worked = Math.min(left, hours.close - hours.open);
    segments.push({ date, start: hours.open, end: hours.open + worked });
    left -= worked;
  }
  return segments;
}

/** The appointment that currently takes up shop time for a booking, if any. */
export function heldAppointment(booking: Booking, settings: Settings): Appointment | null {
  if (booking.status === "confirmed") return booking.confirmed;
  return settings.holdRequests && isOpen(booking) ? booking.requested : null;
}

function occupied(ws: Workspace, except?: string): Segment[] {
  return ws.bookings.flatMap((b) =>
    b.id === except ? [] : (heldAppointment(b, ws.settings)?.segments ?? []),
  );
}

/** True when every part of the job leaves the shop within its capacity, buffers included. */
function hasRoom(wanted: Segment[], taken: Segment[], { bufferMinutes, capacity }: Settings) {
  return wanted.every((job) => {
    const end = job.end + bufferMinutes;
    const near = taken.filter(
      (t) => t.date === job.date && t.start < end && job.start < t.end + bufferMinutes,
    );
    // The number of jobs only goes up when one starts, so those are the moments to check.
    const moments = [job.start, ...near.map((t) => t.start).filter((start) => start > job.start)];
    return moments.every(
      (at) => near.filter((t) => t.start <= at && at < t.end + bufferMinutes).length < capacity,
    );
  });
}

type Check = {
  /** Booking being moved or confirmed: its own time does not count against it. */
  except?: string;
  /** Customers must respect the notice period and booking window; the shop may override them. */
  customer?: boolean;
};

/** Checks one slot and returns the appointment, or the reason it cannot be booked. */
export function checkSlot(
  ws: Workspace,
  slot: Slot,
  minutes: number,
  now: Date,
  { except, customer = false }: Check = {},
): { appointment: Appointment } | { problem: string } {
  const { settings } = ws;
  const current = shopTime(settings.timezone, now);
  const untilStart = daysBetween(current.date, slot.date) * 1440 + slot.start - current.start;
  if (untilStart <= 0) return { problem: "That time has already passed. Choose a later one." };
  if (customer && untilStart < settings.minNoticeHours * 60)
    return { problem: "That time is too soon. Choose a later one." };
  if (customer && daysBetween(current.date, slot.date) > settings.maxDaysAhead)
    return { problem: "That date is too far ahead. Choose an earlier one." };

  const segments = planSegments(settings, slot, minutes);
  if (!segments) return { problem: "The work doesn't fit in the opening hours at that time." };
  if (!hasRoom(segments, occupied(ws, except), settings))
    return { problem: "That time is no longer available. Choose another one." };
  return { appointment: { ...slot, minutes, segments } };
}

/** Every start time on a day, with whether it can be booked. Empty when the shop is closed. */
export function slotsOn(ws: Workspace, date: string, minutes: number, now: Date, check?: Check) {
  const day = dayHours(ws.settings, date);
  if (!day) return [];
  const slots: { start: number; free: boolean }[] = [];
  for (let start = day.open; start < day.close; start += ws.settings.slotStep) {
    // Times that could never work for this job are left out; taken ones are shown as taken.
    if (!planSegments(ws.settings, { date, start }, minutes)) continue;
    slots.push({
      start,
      free: "appointment" in checkSlot(ws, { date, start }, minutes, now, check),
    });
  }
  return slots;
}

export const hasFreeSlot = (
  ws: Workspace,
  date: string,
  minutes: number,
  now: Date,
  check?: Check,
) => slotsOn(ws, date, minutes, now, check).some((slot) => slot.free);
