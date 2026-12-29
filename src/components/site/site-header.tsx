import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Logo } from "./logo";
import { ArrowDot, buttonClass, jumpAgain } from "./primitives";
import { TrialBar } from "./trial";
import { trackEvent } from "@/lib/analytics";
import { NAV_LINKS, type NavLink } from "@/lib/site";
import { cn } from "@/lib/utils";

function trackTrial(location: string) {
  trackEvent("cta_click", { cta_name: "free_trial", location });
}

/** Homepage sections the nav points at. */
const SECTION_IDS = NAV_LINKS.flatMap((item) => item.hash || []);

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

/** Homepage section under the middle of the screen, or "" when none is. */
function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState("");

  useEffect(() => {
    setActive("");
    if (!enabled) return;
    const onScroll = () => {
      const middle = window.innerHeight / 2;
      const inside = SECTION_IDS.find((id) => {
        const rect = document.getElementById(id)?.getBoundingClientRect();
        return rect && rect.top <= middle && rect.bottom > middle;
      });
      setActive(inside ?? "");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [enabled]);

  return active;
}

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<{ left: number; width: number } | null>(null);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const section = useActiveSection(pathname === "/");
  const toggleRef = useRef<HTMLButtonElement>(null);

  const isCurrent = (item: NavLink) =>
    pathname === "/"
      ? section !== "" && item.hash === section
      : (item.to === "/demo" && pathname.startsWith("/demo")) ||
        (item.to === "/contact" && pathname === "/contact") ||
        // Service pages sit under the Services entry, which points at the homepage section.
        (item.hash === "what-we-do" && pathname.startsWith("/services/"));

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
      ".trial-bar, .trial-under-nav, main, footer, section[role='region']",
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

  // A soft pill slides to whichever link the pointer is over.
  const trackHover = (event: PointerEvent<HTMLElement>) => {
    const el = event.currentTarget;
    setHover({ left: el.offsetLeft, width: el.offsetWidth });
  };

  // On the trial page itself the button goes on to the application form.
  const onTrialPage = pathname === "/free-trial";
  const trialForm: { hash?: string } = onTrialPage ? { hash: "apply" } : {};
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
                ? "max-w-[62rem] border-border bg-background shadow-[0_1px_0_rgb(255_255_255/0.9)_inset,0_16px_40px_-20px_rgb(11_37_69/0.35),0_2px_6px_-2px_rgb(11_37_69/0.08)]"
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

            <nav
              aria-label="Primary"
              onPointerLeave={() => setHover(null)}
              className="relative hidden items-center md:flex"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-1/2 h-9 -translate-y-1/2 rounded-full bg-muted transition-[left,width,opacity] duration-300 ease-[var(--ease-out)] motion-reduce:transition-none",
                  hover ? "opacity-100" : "opacity-0",
                )}
                style={hover ?? undefined}
              />
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  hash={item.hash}
                  onPointerEnter={trackHover}
                  data-current={isCurrent(item) || undefined}
                  className={cn(linkBase, "group/link text-muted-foreground")}
                >
                  {item.label}
                  <ActiveDot />
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              <Link
                to="/free-trial"
                {...trialForm}
                onClick={(event) => openTrial(event, "header")}
                className={buttonClass(
                  "primary",
                  true,
                  "hidden min-h-11 whitespace-nowrap pl-5 text-[0.875rem] md:max-lg:pr-5 shadow-[0_8px_20px_-10px_rgb(11_37_69/0.6),0_1px_0_rgb(255_255_255/0.15)_inset] md:inline-flex",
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
              className="page-container relative mt-2 flex max-h-[calc(100dvh-9rem)] flex-col overflow-y-auto rounded-3xl border border-border bg-background p-3 shadow-[0_30px_60px_-30px_rgb(11_37_69/0.5)]"
            >
              {NAV_LINKS.map((item, index) => (
                <Link
                  key={item.label}
                  to={item.to}
                  hash={item.hash}
                  // Section links keep the same path, so close the menu by hand.
                  // data-current, not aria-current: Link sets aria-current="page" itself for every "/" link.
                  onClick={() => setOpen(false)}
                  data-current={isCurrent(item) || undefined}
                  style={{ animationDelay: `${index * 40}ms` }}
                  className="hero-rise flex min-h-14 items-center justify-between rounded-2xl px-4 text-[1.25rem] font-medium tracking-[-0.01em] transition-colors hover:bg-muted data-[current=true]:bg-muted data-[current=true]:text-accent"
                >
                  {item.label}
                  <ArrowUpRight aria-hidden="true" className="size-4 text-muted-foreground" />
                </Link>
              ))}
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
      {/* Phones: the trial button sits below the bar and scrolls away with the page. The bar takes
          no height, so this block only adds the room the button needs. */}
      <div className="trial-under-nav relative z-40 h-13 md:hidden">
        <div className="page-container absolute inset-x-0 top-20">
          <Link
            to="/free-trial"
            {...trialForm}
            onClick={(event) => openTrial(event, "header")}
            className={buttonClass("primary", false, "min-h-11 w-full text-[0.9375rem]")}
          >
            Start Free Trial
          </Link>
        </div>
      </div>
    </>
  );
}
