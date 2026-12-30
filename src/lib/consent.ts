/**
 * First-party analytics consent.
 *
 * The choice is stored in localStorage on this device only. It is never sent to
 * a server and it holds no personal data: just the choice and when it was made.
 * Until the visitor accepts, Google Analytics is not loaded at all (see
 * analytics.ts), so no Google request is made and no `_ga` cookie is set.
 */

export type AnalyticsConsent = "granted" | "denied";

type StoredConsent = { version: 1; analytics: AnalyticsConsent; updatedAt: string };

const STORAGE_KEY = "os_consent";
const CHANGE_EVENT = "os:consent-change";
const OPEN_SETTINGS_EVENT = "os:open-cookie-settings";

/**
 * Runs in the head, before the first paint: marks a visitor who has already chosen, so the banner
 * in the server HTML never flashes for them. Same rules as readConsent().
 */
export const CONSENT_SCRIPT = `try{var c=JSON.parse(localStorage.getItem("${STORAGE_KEY}"));if(c&&c.version===1&&(c.analytics==="granted"||c.analytics==="denied"))document.documentElement.dataset.consent="chosen"}catch(e){}`;

function isBrowser() {
  return typeof window !== "undefined";
}

/** The stored choice, or null when the visitor has not chosen yet (or storage is blocked). */
export function readConsent(): AnalyticsConsent | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredConsent>;
    if (parsed.version !== 1) return null;
    return parsed.analytics === "granted" || parsed.analytics === "denied"
      ? parsed.analytics
      : null;
  } catch {
    return null;
  }
}

export function writeConsent(analytics: AnalyticsConsent): void {
  if (!isBrowser()) return;
  const value: StoredConsent = { version: 1, analytics, updatedAt: new Date().toISOString() };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Storage blocked: the choice still applies for this page view.
  }
  window.dispatchEvent(new CustomEvent<AnalyticsConsent>(CHANGE_EVENT, { detail: analytics }));
}

export function onConsentChange(listener: (consent: AnalyticsConsent) => void): () => void {
  if (!isBrowser()) return () => {};
  const handler = (event: Event) => listener((event as CustomEvent<AnalyticsConsent>).detail);
  window.addEventListener(CHANGE_EVENT, handler);
  return () => window.removeEventListener(CHANGE_EVENT, handler);
}

/** Reopen the cookie settings panel (footer link, privacy page). */
export function openCookieSettings(): void {
  if (!isBrowser()) return;
  window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT));
}

export function onOpenCookieSettings(listener: () => void): () => void {
  if (!isBrowser()) return () => {};
  window.addEventListener(OPEN_SETTINGS_EVENT, listener);
  return () => window.removeEventListener(OPEN_SETTINGS_EVENT, listener);
}
