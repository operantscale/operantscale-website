// Rules behind the demo, run with `npm test` (Node's own test runner, no extra dependency).
import assert from "node:assert/strict";
import { test } from "node:test";
import { actionSchema, addUpload, applyAction, removeUpload } from "./actions.ts";
import type { DemoActionInput } from "./actions.ts";
import { buildLines, sumPrice } from "./catalogue.ts";
import { DemoError, type Workspace } from "./model.ts";
import { addDays, checkSlot, planSegments, shopTime, slotsOn } from "./schedule.ts";
import { createWorkspace } from "./seed.ts";
import {
  appointmentsOn,
  attention,
  bookingRows,
  calendarEvents,
  customerRows,
  kpis,
  nextAction,
  quoteStatus,
  report,
} from "./views.ts";

const NOW = new Date("2027-01-13T15:20:00Z"); // a Wednesday, 10:20 in New York
const TZ = "America/New_York";
const TODAY = "2027-01-13";

const run = (ws: Workspace, input: DemoActionInput, now = NOW) =>
  applyAction(ws, actionSchema.parse(input), now);
const fails = (code: string, fn: () => unknown) =>
  assert.throws(fn, (e) => e instanceof DemoError && e.code === code);

/** An empty shop with the sample catalogue. */
const empty = (): Workspace => ({
  ...createWorkspace(TZ, NOW),
  customers: [],
  vehicles: [],
  bookings: [],
  quotes: [],
  followUps: [],
  notes: [],
  messages: [],
  activity: [],
});
let key = 0;
const request = (over: Partial<Extract<DemoActionInput, { type: "submit_booking" }>> = {}) => {
  const base = {
    type: "submit_booking" as const,
    requestKey: `request-${++key}`,
    vehicle: {
      type: "sedan" as const,
      size: "medium" as const,
      make: "BMW",
      model: "330i",
      year: 2021,
      notes: "",
    },
    serviceIds: ["exterior"],
    addonIds: [] as string[],
    slot: { date: "2027-01-14", start: 600 },
    contact: {
      name: "Sam Reed",
      email: "sam@example.com",
      phone: "555-0100",
      preference: "email" as const,
    },
    notes: "",
    photoIds: [] as string[],
    ...over,
  };
  const { services, addons } = empty();
  const total = sumPrice(
    buildLines({ services, addons }, base.vehicle.size, base.serviceIds, base.addonIds),
  );
  return { ...base, shownTotal: over.shownTotal ?? total };
};

test("sample data works at any time of day, on any weekday, in any timezone", () => {
  for (const tz of ["Pacific/Auckland", "America/Los_Angeles", "Asia/Kolkata", "UTC"])
    for (let day = 0; day < 7; day++)
      for (const hour of [1, 14]) {
        const now = new Date(Date.UTC(2027, 0, 10 + day, hour, 5));
        const ws = createWorkspace(tz, now);
        const k = kpis(ws, now);
        assert.deepEqual([k.newRequests, k.quotesWaiting], [2, 2]);
        assert.ok(
          k.today >= 1 && ws.bookings.filter((b) => b.status === "confirmed").length >= 4,
          `${tz} ${now.toISOString()} ${JSON.stringify(k)}`,
        );
        assert.ok(ws.activity.every((a) => a.at <= now.toISOString()));
        assert.ok(ws.customers.every((c) => c.email.endsWith("@example.com")));
      }
});

test("a request creates linked records and an enquiry follow-up", () => {
  const { workspace: ws, id } = run(empty(), request());
  const booking = ws.bookings[0];
  assert.equal(booking?.id, id);
  assert.equal(booking?.status, "new");
  assert.equal(booking?.customerId, ws.customers[0]?.id);
  assert.equal(ws.followUps[0]?.type, "new_enquiry");
  assert.match(ws.activity[0]?.text ?? "", /submitted/);
});

test("sending the same request twice makes one booking", () => {
  const input = request();
  const first = run(empty(), input);
  const second = run(first.workspace, input);
  assert.equal(second.workspace.bookings.length, 1);
  assert.equal(second.id, first.id);
});

test("prices come from the server's catalogue, not the browser", () => {
  fails("invalid", () => run(empty(), request({ shownTotal: 1 })));
  const ws = run(empty(), request()).workspace;
  assert.equal(sumPrice(ws.bookings[0]?.lines ?? []), 120); // 110 x 1.1, to the nearest 5
});

test("a package replaces the services it covers", () => {
  const { services, addons } = empty();
  const lines = buildLines(
    { services, addons },
    "small",
    ["full", "interior"],
    ["pet-hair", "glass-coating"],
  );
  assert.deepEqual(
    lines.map((l) => l.refId),
    ["full", "pet-hair"],
  );
});

test("a later price change leaves earlier bookings alone", () => {
  const first = run(empty(), request()).workspace;
  const service = first.services.find((s) => s.id === "exterior");
  assert.ok(service);
  const ws = run(first, {
    type: "save_service",
    service: { ...service, basePrice: 200 },
  }).workspace;
  assert.equal(sumPrice(ws.bookings[0]?.lines ?? []), 120);
  assert.equal(sumPrice(buildLines(ws, "medium", ["exterior"], [])), 220);
});

test("the shop never takes more vehicles than its capacity, buffer included", () => {
  let ws = empty();
  ws = run(ws, request()).workspace;
  ws = run(ws, request()).workspace;
  fails("slot", () => run(ws, request()));
  // 10:00 to 12:00 plus a 15 minute buffer blocks a 12:00 start and allows 12:30.
  fails("slot", () => run(ws, request({ slot: { date: "2027-01-14", start: 720 } })));
  assert.equal(
    run(ws, request({ slot: { date: "2027-01-14", start: 750 } })).workspace.bookings.length,
    3,
  );
  const at = (start: number) =>
    slotsOn(ws, "2027-01-14", 120, NOW, { customer: true }).find((s) => s.start === start)?.free;
  assert.deepEqual([at(600), at(720), at(750)], [false, false, true]);
});

test("a request can be confirmed only while its time is still free", () => {
  let ws = empty();
  ws = run(ws, { type: "save_settings", settings: { capacity: 1, holdRequests: false } }).workspace;
  const one = run(ws, request());
  const two = run(one.workspace, request());
  ws = run(two.workspace, {
    type: "confirm_booking",
    bookingId: one.id ?? "",
    slot: null,
  }).workspace;
  fails("slot", () => run(ws, { type: "confirm_booking", bookingId: two.id ?? "", slot: null }));
  assert.equal(ws.bookings[1]?.status, "new");
  // Cancelling the first gives its time back.
  ws = run(ws, { type: "cancel_booking", bookingId: one.id ?? "", reason: "" }).workspace;
  ws = run(ws, { type: "confirm_booking", bookingId: two.id ?? "", slot: null }).workspace;
  assert.equal(ws.bookings[1]?.status, "confirmed");
});

test("past, too soon, too far and closed times are refused", () => {
  const ws = empty();
  const problem = (date: string, start: number) =>
    "problem" in checkSlot(ws, { date, start }, 120, NOW, { customer: true });
  assert.ok(problem(TODAY, 540)); // already passed
  assert.ok(problem(TODAY, 690)); // inside the 4 hour notice
  assert.ok(!problem(TODAY, 870));
  assert.ok(problem(addDays(TODAY, 46), 600));
  assert.ok(problem(TODAY, 1020)); // would run past closing
  const closed = run(ws, {
    type: "save_settings",
    settings: {
      hours: ws.settings.hours.map((h, day) => (day === 4 ? { ...h, closed: true } : h)),
    },
  }).workspace;
  assert.deepEqual(slotsOn(closed, "2027-01-14", 120, NOW), []);
});

test("work longer than a day starts at opening and continues the next open day", () => {
  const { settings } = empty();
  // Saturday 9 to 4 is 7 hours, so 10 hours of work runs into Sunday.
  assert.deepEqual(planSegments(settings, { date: "2027-01-16", start: 540 }, 600), [
    { date: "2027-01-16", start: 540, end: 960 },
    { date: "2027-01-17", start: 540, end: 720 },
  ]);
  assert.equal(planSegments(settings, { date: "2027-01-16", start: 600 }, 600), null);
});

test("shop time follows the workspace timezone across daylight saving", () => {
  assert.deepEqual(shopTime(TZ, "2027-01-14T03:30:00Z"), { date: "2027-01-13", start: 1350 });
  assert.deepEqual(shopTime(TZ, "2027-07-14T03:30:00Z"), { date: "2027-07-13", start: 1410 });
});

test("quote to completed job: status, calendar, follow-ups and figures move together", () => {
  let ws = empty();
  const sent = run(ws, request({ serviceIds: ["exterior"] }));
  const bookingId = sent.id ?? "";
  const pending = (w: Workspace) =>
    w.followUps.filter((f) => f.status === "pending").map((f) => f.type);
  const quote = run(sent.workspace, {
    type: "save_quote",
    bookingId,
    lines: [
      { kind: "service", refId: "exterior", name: "tampered", price: 130 },
      { kind: "addon", refId: "headlights", name: "x", price: 50 },
      { kind: "custom", refId: null, name: "Tar removal", price: 25 },
    ],
    notes: "",
  });
  ws = quote.workspace;
  assert.equal(ws.quotes[0]?.lines[0]?.name, "Exterior detailing");
  assert.equal(ws.bookings[0]?.status, "awaiting_quote");

  const quoteId = quote.id ?? "";
  ws = run(ws, { type: "send_quote", quoteId, channel: "email", body: "Hi" }).workspace;
  assert.equal(kpis(ws, NOW).quotesWaiting, 1);
  assert.deepEqual(pending(ws), ["quote_response"]);
  assert.match(ws.activity.at(-1)?.text ?? "", /simulated/);

  ws = run(ws, { type: "answer_quote", quoteId, answer: "accepted" }).workspace;
  assert.deepEqual(pending(ws), ["confirmation"]);
  ws = run(ws, { type: "confirm_booking", bookingId, slot: null }).workspace;
  assert.equal(ws.bookings[0]?.confirmed?.minutes, 165); // the add-on lengthened the visit
  assert.equal(calendarEvents(ws).get("2027-01-14")?.[0]?.booking.id, bookingId);
  assert.deepEqual(pending(ws), ["reminder"]);
  assert.ok(ws.followUps.every((f) => f.status !== "closed")); // each step fulfilled the last

  ws = run(ws, {
    type: "reschedule_booking",
    bookingId,
    slot: { date: "2027-01-20", start: 600 },
  }).workspace;
  assert.equal(calendarEvents(ws).get("2027-01-14"), undefined);
  assert.equal(ws.followUps.find((f) => f.status === "pending")?.due, "2027-01-19");

  ws = run(ws, { type: "complete_booking", bookingId }).workspace;
  assert.deepEqual(pending(ws), ["completed_job", "repeat_service"]);
  assert.equal(customerRows(ws)[0]?.lastAppointment, "2027-01-20");
  assert.equal(ws.bookings[0]?.status, "completed");
  fails("invalid", () => run(ws, { type: "cancel_booking", bookingId, reason: "" }));
});

test("each status asks for one next step, and only an accepted quote asks to confirm", () => {
  let ws = run(empty(), request()).workspace;
  const bookingId = ws.bookings[0]?.id ?? "";
  const next = () => {
    const row = bookingRows(ws)[0];
    assert.ok(row);
    return nextAction(ws, row, NOW)?.label;
  };
  const step = (input: DemoActionInput) => {
    const result = run(ws, input);
    ws = result.workspace;
    return result.id ?? "";
  };
  assert.equal(next(), "Review request");
  assert.equal(attention(ws, NOW).length, 1);
  step({ type: "set_status", bookingId, status: "under_review" });
  assert.equal(next(), "Prepare quote");
  const quoteId = step({
    type: "save_quote",
    bookingId,
    lines: [
      { kind: "service", refId: "exterior", name: "x", price: 120 },
      { kind: "custom", refId: null, name: "Adjustment", price: -20 },
    ],
    notes: "",
  });
  assert.equal(sumPrice(ws.quotes[0]?.lines ?? []), 100);
  assert.equal(bookingRows(ws)[0]?.services, "Exterior detailing");
  assert.equal(next(), "Send quote");
  step({ type: "send_quote", quoteId, channel: "email", body: "Hi" });
  assert.equal(next(), "Record answer");
  assert.equal(attention(ws, NOW).length, 0); // nothing to do until the follow-up is due
  assert.equal(attention(ws, new Date(NOW.getTime() + 3 * 86_400_000)).length, 1);
  step({ type: "answer_quote", quoteId, answer: "accepted" });
  assert.equal(next(), "Confirm appointment");
  assert.equal(ws.bookings[0]?.confirmed, null);
  step({ type: "confirm_booking", bookingId, slot: null });
  assert.equal(next(), "Complete job");
  step({ type: "complete_booking", bookingId });
  assert.equal(next(), "Schedule follow-up");
  assert.equal(attention(ws, NOW).length, 0);
});

test("a returning customer keeps one record and their history", () => {
  let ws = run(empty(), request()).workspace;
  const again = request({
    slot: { date: "2027-01-21", start: 600 },
    contact: { name: "Sam Reed", email: "SAM@example.com", phone: "555-0111", preference: "sms" },
  });
  ws = run(ws, again).workspace;
  const byPhone = request({
    slot: { date: "2027-01-22", start: 600 },
    contact: {
      name: "Sam Reed",
      email: "sam.r@example.com",
      phone: "(555) 0111",
      preference: "sms",
    },
  });
  ws = run(ws, byPhone).workspace;
  assert.equal(ws.customers.length, 1);
  assert.equal(ws.vehicles.length, 1);
  assert.equal(customerRows(ws)[0]?.bookings.length, 3);
});

test("sent quotes expire by date", () => {
  const ws = createWorkspace(TZ, NOW);
  const quote = ws.quotes.find((q) => q.status === "viewed");
  assert.ok(quote);
  assert.equal(quoteStatus(quote, TODAY), "viewed");
  assert.equal(quoteStatus(quote, addDays(TODAY, 30)), "expired");
});

test("photos must belong to the workspace and are limited", () => {
  let ws = empty();
  fails("invalid", () => run(ws, request({ photoIds: ["someone-elses"] })));
  for (const id of ["a", "b", "c", "d"]) ws = addUpload(ws, { id, name: "p.jpg" }, NOW);
  fails("limit", () => addUpload(ws, { id: "e", name: "p.jpg" }, NOW));
  ws = run(ws, request({ photoIds: ["a"] })).workspace;
  assert.equal(ws.bookings[0]?.photos[0]?.src, "/demo/photo/a");
  assert.equal(removeUpload(ws, "a"), null);
  assert.equal(removeUpload(ws, "b")?.uploads.length, 3);
});

test("an action never changes the workspace it was given", () => {
  const ws = createWorkspace(TZ, NOW);
  const copy = structuredClone(ws);
  run(ws, request({ slot: { date: "2027-02-10", start: 600 } }));
  assert.deepEqual(ws, copy);
});

test("bad input is refused before it reaches the rules", () => {
  const bad = [
    { ...request(), serviceIds: [] },
    { ...request(), contact: { name: "", email: "nope", phone: "1", preference: "email" } },
    { type: "save_settings", settings: { timezone: "Mars/Base" } },
    {
      type: "save_quote",
      bookingId: "x",
      notes: "",
      lines: [{ kind: "custom", refId: null, name: "a", price: -5 }],
    },
    {
      type: "save_quote",
      bookingId: "x",
      notes: "",
      lines: [
        { kind: "service", refId: "exterior", name: "a", price: 50 },
        { kind: "custom", refId: null, name: "Adjustment", price: -60 },
      ],
    },
    { type: "set_status", bookingId: "x", status: "awaiting_confirmation" },
    { type: "delete_everything" },
  ];
  for (const input of bad) assert.equal(actionSchema.safeParse(input).success, false);
});

test("reports add up to the records", () => {
  const ws = createWorkspace(TZ, NOW);
  const all = report(ws, NOW, null);
  assert.equal(all.total, ws.bookings.length);
  for (const list of [all.volume, all.statuses])
    assert.equal(
      list.reduce((sum, x) => sum + x.value, 0),
      ws.bookings.length,
    );
  assert.ok(report(ws, NOW, 30).total < all.total);
  assert.equal(appointmentsOn(ws, TODAY).length, kpis(ws, NOW).today);
});
