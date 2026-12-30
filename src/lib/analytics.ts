import { readConsent } from "@/lib/consent";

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
  | "demo_reset";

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

function analyticsAllowed(): boolean {
  return typeof window !== "undefined" && readConsent() === "granted";
}

/**
 * Campaign tags of the address the visit started on. Consent is often given a page or two later,
 * when they are gone from the address bar, so they are kept in memory for this page load only:
 * nothing is stored on the device, and nothing is sent before consent.
 */
const landingSearch = typeof window === "undefined" ? "" : window.location.search;

export function campaignFrom(search: string): AnalyticsParameters {
  const query = new URLSearchParams(search);
  const campaign: AnalyticsParameters = {};
  for (const name of ["source", "medium", "campaign", "id", "term", "content"]) {
    const value = query.get(`utm_${name}`)?.trim().slice(0, 100);
    // Some mailing tools put the recipient's address in a tag: never pass that on.
    if (value && !/@|%40/.test(value))
      campaign[name === "campaign" ? "campaign_name" : `campaign_${name}`] = value;
  }
  return campaign;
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
    const campaign = campaignFrom(landingSearch);
    if (Object.keys(campaign).length > 0) window.gtag("set", campaign);
    window.gtag("config", GOOGLE_ANALYTICS_ID, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ANALYTICS_ID}`;
    document.head.appendChild(script);
  }
}

/** Stop GA4 after the visitor rejects or withdraws, and clear its first-party cookies. */
export function disableGoogleAnalytics(): void {
  if (typeof window === "undefined") return;
  window[`ga-disable-${GOOGLE_ANALYTICS_ID}`] = true;
  if (typeof window.gtag === "function") {
    window.gtag("consent", "update", { analytics_storage: "denied" });
  }
  clearGoogleAnalyticsCookies();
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
 * The address as analytics may see it. In the demo, record ids become ":id" and the query is
 * dropped. Other pages keep theirs, for campaign tags.
 */
export function analyticsUrl(url: string): string {
  const { origin, pathname, search } = new URL(url);
  if (!pathname.startsWith("/demo")) return origin + pathname + search;
  return origin + pathname.replace(/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/gi, ":id");
}

/** Sends a page view once per path. Returns false when nothing was sent (no consent or same path). */
export function trackPageView(path: string): boolean {
  const page_location = analyticsUrl(window.location.origin + path);
  const pathname = new URL(page_location).pathname;
  if (lastTrackedPath === pathname) return false;

  // gtag adds the address to every event by itself: give it the cleaned one.
  if (analyticsAllowed()) window.gtag?.("set", { page_location });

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

const sentOnce = new Set<string>();

/**
 * Sends an event at most once per page load for each set of parameters. An attempt without
 * consent is not remembered, so the next action after the visitor accepts still counts.
 */
export function trackEventOnce(
  name: AnalyticsEventName,
  parameters: AnalyticsParameters = {},
): void {
  const key = JSON.stringify([name, parameters]);
  if (!sentOnce.has(key) && sendToGoogleAnalytics("event", name, parameters)) sentOnce.add(key);
}
