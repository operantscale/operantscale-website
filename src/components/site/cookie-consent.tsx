import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { buttonClass } from "@/components/site/primitives";
import { cn } from "@/lib/utils";
import {
  onConsentChange,
  onOpenCookieSettings,
  openCookieSettings,
  readConsent,
  writeConsent,
  type AnalyticsConsent,
} from "@/lib/consent";

type PanelState = "hidden" | "banner" | "settings";

/**
 * Analytics consent banner and cookie settings panel.
 *
 * On small screens the first-visit banner is compact (short text, Accept and
 * Reject side by side) so the page's headline and main button stay in view.
 *
 * The banner is part of the server HTML, so it paints with the page instead of arriving late
 * (it was the slowest element on phones). CONSENT_SCRIPT hides it before the first paint for
 * visitors who have chosen. With no JavaScript, Google Analytics never loads, so there is nothing
 * to ask about and the banner stays hidden. Accept and Reject use
 * the same button style and sit side by side. The panel is not a modal: it does
 * not block the page or trap focus.
 */
export function CookieConsent() {
  const [panel, setPanel] = useState<PanelState>("banner");
  const [details, setDetails] = useState(false);
  const [consent, setConsent] = useState<AnalyticsConsent | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const headingId = useId();
  const detailsId = useId();

  useEffect(() => {
    const stored = readConsent();
    setConsent(stored);
    if (stored !== null) setPanel("hidden");

    const stopChange = onConsentChange(setConsent);
    const stopOpen = onOpenCookieSettings(() => {
      setConsent(readConsent());
      setDetails(true);
      setPanel("settings");
    });
    return () => {
      stopChange();
      stopOpen();
    };
  }, []);

  useEffect(() => {
    if (panel === "settings") headingRef.current?.focus();
  }, [panel]);

  // Lets bars pinned to the bottom of a page (the demo booking form) sit above this panel.
  const open = panel !== "hidden";
  useEffect(() => {
    const element = panelRef.current;
    if (!open || !element) return () => {};
    const root = document.documentElement.style;
    const observer = new ResizeObserver(() =>
      root.setProperty("--consent-height", `${element.offsetHeight}px`),
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      root.removeProperty("--consent-height");
    };
  }, [open]);

  if (!open) return null;

  const choose = (value: AnalyticsConsent) => {
    writeConsent(value);
    setPanel("hidden");
    setDetails(false);
  };

  // First-visit banner with the details closed: the only state shown in compact form.
  const compact = panel === "banner" && !details;

  const status =
    consent === "granted"
      ? "Analytics cookies are on."
      : consent === "denied"
        ? "Analytics cookies are off."
        : "You haven't chosen yet. Analytics cookies are off until you accept.";

  return (
    <section
      ref={panelRef}
      role="region"
      aria-labelledby={headingId}
      data-panel={panel}
      className="consent-panel fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] overflow-y-auto border-t border-border bg-background shadow-[0_-8px_24px_rgba(11,37,69,0.06)]"
    >
      <noscript>
        <style>{".consent-panel{display:none}"}</style>
      </noscript>
      <div className="page-container flex flex-col gap-2.5 py-2.5 md:flex-row md:items-center md:justify-between md:gap-8">
        <div className="max-w-[44rem]">
          <h2
            id={headingId}
            ref={headingRef}
            tabIndex={-1}
            className={cn(
              "text-[0.9375rem] font-medium text-foreground focus:outline-none",
              // The compact banner states the topic in its first words instead.
              compact && "sr-only",
            )}
          >
            {panel === "settings" ? "Cookie settings" : "Analytics cookies"}
          </h2>
          {/* First visit: one short sentence and two equal buttons. */}
          <p
            className={cn("text-[0.8125rem] leading-5 text-muted-foreground", !compact && "hidden")}
          >
            <span className="font-medium text-foreground">Optional analytics cookies</span>, off
            unless you accept.{" "}
            <Link
              to="/privacy-policy"
              hash="cookies"
              className="text-foreground underline underline-offset-4"
            >
              Privacy Policy
            </Link>
            <span aria-hidden="true"> · </span>
            <button
              type="button"
              aria-expanded={false}
              onClick={() => setDetails(true)}
              className="inline-block min-h-6 font-medium text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Manage preferences
            </button>
          </p>
          <p className={cn("mt-2 text-sm leading-6 text-muted-foreground", compact && "hidden")}>
            We'd like to use Google Analytics cookies to understand which pages are useful. They are
            optional and stay off unless you accept. You can change your choice at any time from
            "Cookie settings" in the footer.{" "}
            <Link
              to="/privacy-policy"
              hash="cookies"
              className="text-foreground underline underline-offset-4"
            >
              Privacy Policy
            </Link>
          </p>

          {details && (
            <div id={detailsId} className="mt-4 space-y-2 text-sm leading-6 text-muted-foreground">
              <p>
                <span className="font-medium text-foreground">Google Analytics (optional).</span>{" "}
                Sets the <code className="font-mono text-[0.8125rem]">_ga</code> cookies and sends
                page views and clicks, such as a form being sent, to Google. It never receives what
                you write in the application form.
              </p>
              <p>
                <span className="font-medium text-foreground">Vercel analytics.</span> Our host
                measures visits and page speed without cookies. This is described in the Privacy
                Policy and is not controlled here.
              </p>
              <p className="font-medium text-foreground" aria-live="polite">
                {status}
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 md:shrink-0 md:flex-nowrap">
          <div className="grid w-full grid-cols-2 gap-3 sm:w-auto">
            <button
              type="button"
              onClick={() => choose("denied")}
              className={buttonClass("secondary", false, "min-h-11 px-4 sm:min-h-12 sm:min-w-40")}
            >
              Reject analytics
            </button>
            <button
              type="button"
              onClick={() => choose("granted")}
              className={buttonClass("secondary", false, "min-h-11 px-4 sm:min-h-12 sm:min-w-40")}
            >
              Accept analytics
            </button>
          </div>
          {panel === "settings" && (
            <button
              type="button"
              onClick={() => setPanel("hidden")}
              aria-label="Close cookie settings"
              className="inline-flex size-12 items-center justify-center rounded-full text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

/** Footer and privacy-page control that reopens the settings panel. */
export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button type="button" onClick={openCookieSettings} className={className}>
      Cookie settings
    </button>
  );
}
