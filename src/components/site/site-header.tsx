import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { Logo } from "./logo";
import { ArrowDot, buttonClass, jumpAgain } from "./primitives";
import { TrialBar } from "./trial";
import { trackEvent } from "@/lib/analytics";
import { SERVICES } from "@/lib/site";
import { cn } from "@/lib/utils";

function trackTrial(location: string) {
  trackEvent("cta_click", { cta_name: "free_trial", location });
}

const PAGES = {
  home: { label: "Home", to: "/" },
  demo: { label: "Interactive Demo", to: "/demo" },
  guides: { label: "Guides", to: "/guides" },
} as const;

type Page = (typeof PAGES)[keyof typeof PAGES];

/** The current page or anything below it. */
const isCurrent = (pathname: string, to: string) =>
  to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`);

const linkBase =
  "relative z-10 inline-flex h-9 items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-[0.875rem] font-medium transition-colors duration-200 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[current=true]:text-foreground lg:px-4 lg:text-[0.9rem]";

/** Small blue dot under the link for the current section or page. */
function ActiveDot() {
  return (
    <span
      aria-hidden="true"
      className="absolute bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-accent opacity-0 transition-opacity group-data-[current=true]/link:opacity-100"
    />
  );
}

/**
 * The Services entry: a button that opens the four service pages. Its links are always in the
 * page, so search engines and visitors without JavaScript can follow them.
 */
function ServicesMenu({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: globalThis.PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      ref={root}
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={toggle}
        type="button"
        aria-expanded={open}
        aria-controls="services-menu"
        onClick={() => setOpen((value) => !value)}
        data-current={pathname.startsWith("/services/") || undefined}
        className={cn(linkBase, "group/link text-muted-foreground hover:bg-muted")}
      >
        Services
        <ChevronDown
          aria-hidden="true"
          className={cn("size-3.5 transition-transform duration-200", open && "rotate-180")}
        />
        <ActiveDot />
      </button>
      <noscript>
        <style>{".services-menu{visibility:visible!important;opacity:1!important}"}</style>
      </noscript>
      <div
        id="services-menu"
        className={cn(
          "services-menu absolute top-[calc(100%+0.75rem)] left-1/2 w-[21rem] -translate-x-1/2 rounded-2xl border border-border bg-card p-2 shadow-[0_24px_48px_-24px_rgb(5_22_42/0.35)] transition-[opacity,visibility] duration-150",
          open ? "opacity-100" : "invisible opacity-0",
        )}
      >
        <ul>
          {SERVICES.map(({ label, outcome, to }) => (
            <li key={to}>
              <Link
                to={to}
                onClick={() => setOpen(false)}
                className="block rounded-xl px-3.5 py-2.5 transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-[current=page]:bg-muted"
              >
                <span className="block text-[0.9375rem] font-medium">{label}</span>
                <span className="mt-0.5 block text-[0.8125rem] text-muted-foreground">
                  {outcome}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function PageLink({ page, pathname }: { page: Page; pathname: string }) {
  return (
    <Link
      to={page.to}
      data-current={isCurrent(pathname, page.to) || undefined}
      className={cn(linkBase, "group/link text-muted-foreground hover:bg-muted")}
    >
      {page.label}
      <ActiveDot />
    </Link>
  );
}

function MobileLink({ page, pathname }: { page: Page; pathname: string }) {
  return (
    <Link
      to={page.to}
      data-current={isCurrent(pathname, page.to) || undefined}
      className="flex min-h-12 items-center rounded-xl px-4 text-[1.0625rem] font-medium transition-colors hover:bg-muted data-[current=true]:text-accent"
    >
      {page.label}
    </Link>
  );
}

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menu whenever the route changes.
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return () => {};
    // Everything behind the menu leaves the tab order and the accessibility tree.
    const background = document.querySelectorAll<HTMLElement>(
      ".trial-bar, main, footer, section[role='region']",
    );
    background.forEach((el) => (el.inert = true));
    const toggle = toggleRef.current;
    document.querySelector<HTMLElement>("#mobile-navigation nav a")?.focus();
    const desktop = window.matchMedia("(min-width: 48rem)");
    const onDesktop = () => desktop.matches && setOpen(false);
    desktop.addEventListener("change", onDesktop);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      background.forEach((el) => (el.inert = false));
      desktop.removeEventListener("change", onDesktop);
      toggle?.focus({ preventScroll: true });
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // On the trial page itself the button goes on to the application form.
  const onTrialPage = pathname === "/free-trial";
  // It keeps the service named in the address, so the form does too.
  const trialForm: { hash?: string; search?: true } = onTrialPage
    ? { hash: "apply", search: true }
    : {};
  const openTrial = (event: MouseEvent, location: "header" | "mobile_menu") => {
    trackTrial(location);
    jumpAgain(event, trialForm.hash);
  };

  const raised = scrolled || open;

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-md focus:bg-foreground focus:px-4 focus:py-2 focus:text-sm focus:text-background"
      >
        Skip to content
      </a>
      {!onTrialPage && <TrialBar />}
      {/* No height of its own: it floats over the page, starting below the bar and then sticking. */}
      <header className="site-header sticky top-0 z-50 h-0">
        <div className="page-container flex justify-center pt-3">
          {/* One floating glass bar, centred; it tightens a little once the page scrolls. */}
          <div
            className={cn(
              "relative flex h-[3.75rem] w-full items-center justify-between gap-3 rounded-full border pr-2 pl-3 backdrop-blur-xl backdrop-saturate-150 transition-[max-width,background-color,border-color,box-shadow] duration-500 ease-[var(--ease-out)] motion-reduce:transition-none",
              raised
                ? "max-w-[62rem] border-border bg-background shadow-[0_1px_0_rgb(255_255_255/0.9)_inset,0_16px_40px_-20px_rgb(5_22_42/0.35),0_2px_6px_-2px_rgb(5_22_42/0.08)]"
                : "max-w-[70rem] border-border/60 bg-background/95 shadow-[0_1px_0_rgb(255_255_255/0.9)_inset]",
            )}
          >
            <Link
              to="/"
              aria-label="OperantScale home"
              className="flex h-full shrink-0 items-center overflow-hidden rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Logo className="h-[3.3rem]" />
            </Link>

            <nav aria-label="Primary" className="hidden items-center md:flex">
              <ServicesMenu pathname={pathname} />
              <PageLink page={PAGES.demo} pathname={pathname} />
              <PageLink page={PAGES.guides} pathname={pathname} />
            </nav>

            <div className="flex items-center gap-2">
              <Link
                to="/free-trial"
                {...trialForm}
                onClick={(event) => openTrial(event, "header")}
                className={buttonClass(
                  "primary",
                  false,
                  "min-h-10 px-4 text-[0.875rem] whitespace-nowrap max-[359px]:hidden md:hidden",
                )}
              >
                Free Trial
              </Link>
              <Link
                to="/free-trial"
                {...trialForm}
                onClick={(event) => openTrial(event, "header")}
                className={buttonClass(
                  "primary",
                  true,
                  "hidden min-h-11 whitespace-nowrap pl-5 text-[0.875rem] md:max-lg:pr-5 shadow-[0_8px_20px_-10px_rgb(5_22_42/0.6),0_1px_0_rgb(255_255_255/0.15)_inset] md:inline-flex",
                )}
              >
                Start Free Trial
                <span className="hidden lg:block">
                  <ArrowDot small />
                </span>
              </Link>
              <button
                ref={toggleRef}
                type="button"
                className="inline-flex size-11 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted md:hidden"
                aria-expanded={open}
                aria-controls="mobile-navigation"
                aria-label={open ? "Close menu" : "Open menu"}
                onClick={() => setOpen((value) => !value)}
              >
                {open ? <X className="size-5" /> : <Menu className="size-5" />}
              </button>
            </div>
          </div>
        </div>

        {open && (
          <div id="mobile-navigation" className="absolute inset-x-0 top-[5rem] md:hidden">
            <button
              type="button"
              aria-label="Close menu"
              tabIndex={-1}
              onClick={() => setOpen(false)}
              className="fixed inset-0 -z-10 bg-foreground/20 backdrop-blur-sm"
            />
            <nav
              aria-label="Mobile"
              className="page-container relative mt-2 flex max-h-[calc(100dvh-9rem)] flex-col overflow-y-auto rounded-3xl border border-border bg-background p-3 shadow-[0_30px_60px_-30px_rgb(5_22_42/0.5)]"
            >
              <MobileLink page={PAGES.home} pathname={pathname} />
              <p className="px-4 pt-3 pb-1 text-[0.875rem] text-muted-foreground">Services</p>
              <ul>
                {SERVICES.map(({ label, to }) => (
                  <li key={to}>
                    <Link
                      to={to}
                      onClick={() => setOpen(false)}
                      className="flex min-h-11 items-center rounded-xl px-4 text-[1.0625rem] font-medium transition-colors hover:bg-muted aria-[current=page]:text-accent"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
              <span aria-hidden="true" className="mx-4 my-2 h-px shrink-0 bg-border" />
              <MobileLink page={PAGES.demo} pathname={pathname} />
              <MobileLink page={PAGES.guides} pathname={pathname} />
              <Link
                to="/free-trial"
                {...trialForm}
                onClick={(event) => {
                  setOpen(false);
                  openTrial(event, "mobile_menu");
                }}
                className={buttonClass("primary", true, "mt-3 min-h-13 justify-between text-base")}
              >
                Start Free Trial
                <ArrowDot />
              </Link>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
