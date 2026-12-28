/*
 * The one data model behind /demo. The booking form writes these records and every CRM screen
 * reads them. A workspace belongs to one visitor and is stored as a single versioned document
 * (see store.server.ts), so a change to a booking, its customer and its follow-ups is atomic.
 *
 * Times are wall-clock times at the shop: a date ("2027-01-15") plus minutes after midnight, in
 * the workspace's timezone. Moments that already happened ("created at") are ISO timestamps.
 */

export type Size = "small" | "medium" | "large" | "xl";
export type VehicleType = "coupe" | "sedan" | "suv" | "suv_xl" | "truck";
export type Channel = "email" | "sms" | "whatsapp";
export type ContactPreference = "email" | "phone" | "sms" | "whatsapp";

export type Service = {
  id: string;
  kind: "service" | "package";
  name: string;
  description: string;
  /** Starting price for a small vehicle; larger sizes scale it (see SIZES). */
  basePrice: number;
  minutes: number;
  sizes: Size[];
  addonIds: string[];
  /** Packages only: services the package already covers. */
  includes: string[];
  /** The final price needs a look at the vehicle first. */
  quoteFirst: boolean;
  active: boolean;
};
export type Addon = { id: string; name: string; price: number; minutes: number; active: boolean };

export type DayHours = { closed: boolean; open: number; close: number };
export type Settings = {
  workspaceName: string;
  currency: string;
  timezone: string;
  /** Sunday first, as in Date.getDay(). */
  hours: DayHours[];
  slotStep: number;
  bufferMinutes: number;
  /** Vehicles the shop can work on at the same time. */
  capacity: number;
  minNoticeHours: number;
  maxDaysAhead: number;
  /** A requested time is held for that customer until the shop confirms or cancels it. */
  holdRequests: boolean;
  quoteValidDays: number;
  repeatServiceDays: number;
  channels: Record<Channel, boolean>;
};

export type Slot = { date: string; start: number };
export type Segment = { date: string; start: number; end: number };
/** `segments` are the working hours it takes up; jobs longer than a day have several. */
export type Appointment = Slot & { minutes: number; segments: Segment[] };

/** A priced line, copied when it is made so later catalogue edits never change history. */
export type Line = {
  id: string;
  kind: "service" | "addon" | "custom";
  refId: string | null;
  name: string;
  price: number;
  minutes: number;
};

/** Name of the custom line that holds a quote's discount or extra charge. */
export const ADJUSTMENT = "Adjustment";

export type Customer = {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  phone: string;
  preference: ContactPreference;
};
export type Vehicle = {
  id: string;
  customerId: string;
  type: VehicleType;
  size: Size;
  make: string;
  model: string;
  year: number;
  notes: string;
};
/** `src` is a sample image or this visitor's private /demo/photo/<id> address. */
export type Photo = { id: string; src: string; name: string };

export const BOOKING_STATUSES = [
  "new",
  "under_review",
  "awaiting_quote",
  "quote_sent",
  "awaiting_confirmation",
  "confirmed",
  "completed",
  "cancelled",
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export type Booking = {
  id: string;
  ref: string;
  /** Sent by the form; a repeated submission with the same key returns the first booking. */
  requestKey: string;
  createdAt: string;
  customerId: string;
  vehicleId: string;
  lines: Line[];
  notes: string;
  photos: Photo[];
  requested: Appointment;
  confirmed: Appointment | null;
  status: BookingStatus;
};

export const QUOTE_STATUSES = [
  "draft",
  "sent",
  "viewed",
  "accepted",
  "declined",
  "expired",
] as const;
export type QuoteStatus = (typeof QUOTE_STATUSES)[number];
export type Quote = {
  id: string;
  ref: string;
  bookingId: string;
  customerId: string;
  lines: Line[];
  notes: string;
  /** "expired" is worked out from `validUntil`, never stored. */
  status: Exclude<QuoteStatus, "expired">;
  createdAt: string;
  updatedAt: string;
  sentAt: string | null;
  validUntil: string | null;
};

export const FOLLOW_UP_TYPES = [
  "new_enquiry",
  "quote_response",
  "confirmation",
  "reminder",
  "completed_job",
  "repeat_service",
] as const;
export type FollowUpType = (typeof FOLLOW_UP_TYPES)[number];
export type FollowUp = {
  id: string;
  type: FollowUpType;
  customerId: string;
  bookingId: string;
  createdAt: string;
  due: string;
  /** "closed": the booking moved on, so nobody needs to do it any more. */
  status: "pending" | "done" | "closed";
  resolvedAt: string | null;
};

export type Note = {
  id: string;
  at: string;
  customerId: string;
  bookingId: string | null;
  text: string;
};
/** A message preview the visitor chose to record. Nothing is ever delivered. */
export type Message = {
  id: string;
  at: string;
  customerId: string;
  bookingId: string;
  channel: Channel;
  template: MessageTemplate;
  body: string;
};
export const MESSAGE_TEMPLATES = [
  "received",
  "quote",
  "confirmation",
  "reminder",
  "deposit",
  "after_service",
  "repeat",
] as const;
export type MessageTemplate = (typeof MESSAGE_TEMPLATES)[number];

export type Activity = {
  id: string;
  at: string;
  text: string;
  by: "customer" | "shop";
  customerId: string | null;
  bookingId: string | null;
};
/** A photo added to the form. It moves to the booking when the request is sent. */
export type Upload = { id: string; name: string; at: string; used: boolean };

export type Workspace = {
  /** Shape version; a stored workspace with another number is replaced with fresh samples. */
  schema: 1;
  createdAt: string;
  expiresAt: string;
  seq: { booking: number; quote: number };
  settings: Settings;
  services: Service[];
  addons: Addon[];
  customers: Customer[];
  vehicles: Vehicle[];
  bookings: Booking[];
  quotes: Quote[];
  followUps: FollowUp[];
  notes: Note[];
  messages: Message[];
  activity: Activity[];
  uploads: Upload[];
};

/** How long a workspace and its photos are kept after it is created or reset. */
export const RETENTION_HOURS = 24;

export const PHOTO_LIMITS = {
  perBooking: 4,
  perWorkspace: 12,
  /** After the browser has resized the photo. */
  bytes: 1_000_000,
  /** The original file, before resizing. */
  originalBytes: 15_000_000,
  types: ["image/jpeg", "image/png", "image/webp"],
} as const;

/** A problem the visitor can act on. Its message is safe to show. */
export class DemoError extends Error {
  code: "invalid" | "slot" | "limit";
  constructor(message: string, code: "invalid" | "slot" | "limit" = "invalid") {
    super(message);
    this.code = code;
  }
}

/** Statuses in which the shop still has to act before the booking is confirmed. */
export const OPEN_STATUSES: readonly BookingStatus[] = BOOKING_STATUSES.slice(0, 5);
export const isOpen = (booking: Booking) => OPEN_STATUSES.includes(booking.status);
export const isLocked = (booking: Booking) =>
  booking.status === "completed" || booking.status === "cancelled";

/* ---------- Answers from the server ---------- */

export type DemoFailure = {
  ok: false;
  /** "expired": start a new workspace. "slot": the shown times are out of date. */
  code: "invalid" | "slot" | "limit" | "expired" | "unavailable";
  message: string;
};
export type DemoResult = { ok: true; workspace: Workspace; id: string | null } | DemoFailure;
