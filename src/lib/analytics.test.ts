// What leaves for Google Analytics, and when. Run with `npm test`.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

const LANDING = "/demo?utm_source=ig&utm_medium=social&utm_content=bio";

const storage = () => {
  const items = new Map<string, string>();
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
  };
};
const cookies = { cookie: "", title: "Demo", referrer: "", createElement: () => ({}) };
const page = {
  localStorage: storage(),
  sessionStorage: storage(),
  document: { ...cookies, head: { appendChild: () => {} } },
};
type Sent = { command: string; name: string; parameters: Record<string, string> };

let load = 0;
/** Opens an address as a fresh page load, in the same tab. */
async function open(address: string) {
  const window = Object.assign(new EventTarget(), {
    location: new URL(address, "https://operantscale.com"),
    localStorage: page.localStorage,
  }) as unknown as Window & typeof globalThis;
  Object.assign(globalThis, { window, document: page.document });
  Object.defineProperty(globalThis, "sessionStorage", {
    value: page.sessionStorage,
    configurable: true,
  });
  const analytics = (await import(`./analytics.ts?load=${++load}`)) as typeof import("./analytics");
  const events = (): Sent[] =>
    (window.dataLayer ?? [])
      .map((entry) => Array.from(entry as ArrayLike<unknown>))
      .filter(([command]) => command === "event")
      .map(([command, name, parameters]) => ({ command, name, parameters }) as Sent);
  return { ...analytics, events, names: () => events().map((event) => event.name) };
}
const choose = (analytics: "granted" | "denied") =>
  page.localStorage.setItem(
    "os_consent",
    JSON.stringify({ version: 1, analytics, updatedAt: "2027-01-01T00:00:00Z" }),
  );

beforeEach(() => {
  page.localStorage = storage();
  page.sessionStorage = storage();
});

test("demo addresses keep campaign tags and lose ids and everything else", async () => {
  const { analyticsUrl } = await open("/");
  const site = "https://operantscale.com";
  assert.equal(analyticsUrl(`${site}${LANDING}&email=a@b.c`), site + LANDING);
  assert.equal(
    analyticsUrl(`${site}/demo/crm/bookings/0b6f2c1e-1111-4222-8333-444455556666?q=Jamie`),
    `${site}/demo/crm/bookings/:id`,
  );
  assert.equal(
    analyticsUrl(`${site}/contact?topic=Online+Booking`),
    `${site}/contact?topic=Online+Booking`,
  );
});

test("the referrer loses record ids; other sites stay as they are", async () => {
  choose("granted");
  const own = "https://operantscale.com/demo/crm/bookings/";
  const cases = [
    [`${own}0b6f2c1e-1111-4222-8333-444455556666`, `${own}:id`],
    ["android-app://com.instagram.android/", "android-app://com.instagram.android/"],
    ["", ""],
  ];
  for (const [referrer, expected] of cases) {
    page.document = { ...page.document, referrer: referrer! };
    const a = await open("/demo/booking");
    a.enableGoogleAnalytics();
    a.trackPageView("/demo/booking");
    const set = (window.dataLayer ?? []).map((e) => Array.from(e as ArrayLike<unknown>));
    const [, values] = set.find(([command]) => command === "set") as [
      string,
      { page_referrer: string },
    ];
    assert.equal(values.page_referrer, expected);
  }
  page.document = { ...page.document, referrer: "" };
});

test("Google's own history events are dropped, everything else passes", async () => {
  choose("granted");
  const a = await open("/demo/crm");
  a.enableGoogleAnalytics();
  a.ignoreHistoryEvents();
  const before = window.dataLayer!.length;
  window.dataLayer!.push({ event: "gtm.historyChange-v2", "gtm.oldUrl": "/demo/crm/bookings/1" });
  assert.equal(window.dataLayer!.length, before);
  window.dataLayer!.push({ event: "gtm.scrollDepth" });
  a.trackEvent("demo_reset");
  assert.equal(window.dataLayer!.length, before + 2);
  assert.deepEqual(a.names(), ["demo_reset"]);
});

test("nothing is sent or remembered without consent", async () => {
  for (const choice of [null, "denied"] as const) {
    if (choice) choose(choice);
    const a = await open(LANDING);
    a.trackPageView("/demo");
    a.trackEventOnce("instagram_demo_open");
    a.trackEvent("booking_audit_clicked", { location: "header" });
    assert.deepEqual(a.names(), []);
    assert.equal(page.sessionStorage.getItem("os_sent_events"), null);
  }
});

test("the campaign survives until the visitor accepts on a later page, and is sent once", async () => {
  const a = await open(LANDING);
  a.trackPageView("/demo"); // no choice yet
  choose("granted");
  a.enableGoogleAnalytics();
  a.trackPageView("/demo/booking");
  a.trackPageView("/demo/crm");
  assert.deepEqual(
    a.events().map((event) => event.parameters["page_location"]),
    [
      "https://operantscale.com/demo/booking?utm_source=ig&utm_medium=social&utm_content=bio",
      "https://operantscale.com/demo/crm",
    ],
  );
});

test("a refresh does not repeat a once-only event; withdrawing clears the list", async () => {
  choose("granted");
  const first = await open(LANDING);
  first.enableGoogleAnalytics();
  first.trackEventOnce("instagram_demo_open");
  first.trackEventOnce("instagram_demo_open");
  assert.deepEqual(first.names(), ["instagram_demo_open"]);

  const refreshed = await open(LANDING);
  refreshed.enableGoogleAnalytics();
  refreshed.trackEventOnce("instagram_demo_open");
  assert.deepEqual(refreshed.names(), []);

  refreshed.disableGoogleAnalytics();
  assert.equal(page.sessionStorage.getItem("os_sent_events"), null);
});

test("only links tagged for Instagram count as Instagram visits", async () => {
  assert.equal((await open(LANDING)).cameFromInstagram(), true);
  assert.equal((await open("/?utm_source=Instagram")).cameFromInstagram(), true);
  assert.equal((await open("/demo?utm_source=newsletter")).cameFromInstagram(), false);
  assert.equal((await open("/demo")).cameFromInstagram(), false);
});
