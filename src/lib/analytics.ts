import { readConsent } from "./consent.ts";

export const GOOGLE_ANALYTICS_ID = "G-HLKG9LVVNN";

type AnalyticsEventName =
  | "cta_click"
  | "contact_page_view"
  | "form_start"
  | "form_submit"
  | "form_success"
  | "email_click"
  | "linkedin_click"
  | "demo_interaction"
  | "demo_started"
  | "customer_flow_completed"
  | "crm_view_opened"
  | "generate_lead"
  // Integrated demo: which parts are used. Never sent with names, contacts, notes or ids.
  | "demo_opened"
  | "demo_booking_started"
  | "demo_booking_submitted"
  | "demo_crm_opened"
  | "demo_quote_created"
  | "demo_follow_up_completed"
  | "demo_reset"
  // Campaign visits and the way to the contact form. No personal data either.
  | "instagram_demo_open"
  | "booking_audit_clicked";

type AnalyticsParameters = Record<string, string>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    [key: `ga-disable-${string}`]: boolean | undefined;
  }
}

let lastTrackedPath: string | undefined;
let scriptRequested = false;

/** The campaign tags of an address ("?utm_source=ig&..."), or "" without any. */
function campaignTags(search: string): string {
  const tags = new URLSearchParams();
  for (const [name, value] of new URLSearchParams(search))
    if (name.startsWith("utm_") && !tags.has(name)) tags.set(name, value);
  return tags.size > 0 ? `?${tags}` : "";
}

/**
 * Tags of the link that opened the site. Links inside the site drop them, so they are kept here
 * for a visitor who accepts analytics a few pages later. In memory only: nothing is stored.
 */
const landingTags = typeof window === "undefined" ? "" : campaignTags(window.location.search);

/** True when the visit began with a link tagged for Instagram. */
export function cameFromInstagram(): boolean {
  const source = new URLSearchParams(landingTags).get("utm_source")?.toLowerCase();
  return source === "ig" || source === "instagram";
}

function analyticsAllowed(): boolean {
  return typeof window !== "undefined" && readConsent() === "granted";
}

/**
 * Load GA4 after the visitor has accepted analytics. Nothing Google-related is
 * loaded or set before this runs. Consent Mode defaults deny every signal, then
 * only analytics_storage is granted; no advertising signals are enabled.
 */
export function enableGoogleAnalytics(): void {
  if (typeof window === "undefined") return;
  window[`ga-disable-${GOOGLE_ANALYTICS_ID}`] = false;

  if (typeof window.gtag !== "function") {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      // gtag.js reads the arguments object, not an array.
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer?.push(arguments);
    };
    window.gtag("consent", "default", {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
  }

  window.gtag("consent", "update", { analytics_storage: "granted" });

  if (!scriptRequested) {
    scriptRequested = true;
    window.gtag("js", new Date());
    window.gtag("config", GOOGLE_ANALYTICS_ID, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ANALYTICS_ID}`;
    script.onload = ignoreHistoryEvents;
    document.head.appendChild(script);
  }
}

/**
 * Google's enhanced measurement sends a second page view on every route change, with the raw old
 * address as referrer, record ids included. trackPageView already sends the cleaned one, so its
 * trigger is dropped here.
 * shortcut: relies on the name of Google's internal event. If that changes, the duplicate comes
 * back unless "Page changes based on browser history events" is off in GA4, the lasting fix.
 */
export function ignoreHistoryEvents(): void {
  const layer = window.dataLayer;
  if (!layer) return;
  const push = layer.push.bind(layer);
  layer.push = (...items) =>
    push(
      ...items.filter(
        (item) =>
          !String((item as { event?: unknown } | null)?.event).startsWith("gtm.historyChange"),
      ),
    );
}

/** Stop GA4 after the visitor rejects or withdraws, and clear its first-party cookies. */
export function disableGoogleAnalytics(): void {
  if (typeof window === "undefined") return;
  window[`ga-disable-${GOOGLE_ANALYTICS_ID}`] = true;
  if (typeof window.gtag === "function") {
    window.gtag("consent", "update", { analytics_storage: "denied" });
  }
  clearGoogleAnalyticsCookies();
  forgetSentEvents();
  lastTrackedPath = undefined;
}

function clearGoogleAnalyticsCookies(): void {
  const names = document.cookie
    .split(";")
    .map((part) => part.split("=")[0]?.trim() ?? "")
    .filter((name) => name === "_ga" || name.startsWith("_ga_") || name === "_gid");
  if (names.length === 0) return;

  // GA sets cookies on the highest domain it can, so try each level of the hostname.
  const labels = window.location.hostname.split(".");
  const domains = [""];
  for (let i = 0; i < labels.length - 1; i++) {
    const domain = labels.slice(i).join(".");
    domains.push(`; domain=${domain}`, `; domain=.${domain}`);
  }
  for (const name of names) {
    for (const domain of domains) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
    }
  }
}

function sendToGoogleAnalytics(
  command: "config" | "event",
  name: string,
  parameters?: AnalyticsParameters,
): boolean {
  if (!analyticsAllowed() || typeof window.gtag !== "function") return false;
  window.gtag(command, name, parameters);
  return true;
}

/**
 * The address as analytics may see it. In the demo, record ids become ":id" and only campaign
 * tags are kept of the query. Other pages keep theirs.
 */
export function analyticsUrl(url: string): string {
  const { origin, pathname, search } = new URL(url);
  if (!pathname.startsWith("/demo")) return origin + pathname + search;
  const path = pathname.replace(/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/gi, ":id");
  return origin + path + campaignTags(search);
}

/** The page before this one. After a full load inside the site it is one of ours, so it is cleaned too. */
function referrer(): string {
  const from = document.referrer;
  return from.startsWith(`${window.location.origin}/`) ? analyticsUrl(from) : from;
}

/** Sends a page view once per path. Returns false when nothing was sent (no consent or same path). */
export function trackPageView(path: string): boolean {
  // The first page view carries the campaign tags; Google Analytics credits the session from them.
  const tags = lastTrackedPath === undefined ? landingTags : "";
  const page_location = analyticsUrl(window.location.origin + path + tags);
  const pathname = new URL(page_location).pathname;
  if (lastTrackedPath === pathname) return false;

  // gtag adds the address and the referrer to every event by itself: give it the cleaned ones.
  if (analyticsAllowed()) window.gtag?.("set", { page_location, page_referrer: referrer() });

  const sent = sendToGoogleAnalytics("event", "page_view", {
    page_location,
    page_path: pathname,
    page_title: document.title,
  });
  if (sent) lastTrackedPath = pathname;
  return sent;
}

export function trackEvent(name: AnalyticsEventName, parameters: AnalyticsParameters = {}): void {
  sendToGoogleAnalytics("event", name, parameters);
}

const SENT_KEY = "os_sent_events";
let sentOnce: Set<string> | undefined;

/** Events already sent from this tab. Only written after an event went out, so only with consent. */
function sentEvents(): Set<string> {
  if (sentOnce) return sentOnce;
  try {
    sentOnce = new Set(JSON.parse(sessionStorage.getItem(SENT_KEY) ?? "[]") as string[]);
  } catch {
    sentOnce = new Set();
  }
  return sentOnce;
}

function forgetSentEvents(): void {
  sentOnce = undefined;
  try {
    sessionStorage.removeItem(SENT_KEY);
  } catch {
    // Storage is blocked, so nothing was kept.
  }
}

/**
 * Sends an event at most once per browser tab for each set of parameters, also after a refresh.
 * An attempt without consent is not remembered, so the next action after the visitor accepts
 * still counts.
 */
export function trackEventOnce(
  name: AnalyticsEventName,
  parameters: AnalyticsParameters = {},
): void {
  const key = JSON.stringify([name, parameters]);
  if (!analyticsAllowed() || sentEvents().has(key)) return;
  if (!sendToGoogleAnalytics("event", name, parameters)) return;
  sentEvents().add(key);
  try {
    sessionStorage.setItem(SENT_KEY, JSON.stringify([...sentEvents()]));
  } catch {
    // Storage is blocked: once per page load is the best this browser allows.
  }
}
