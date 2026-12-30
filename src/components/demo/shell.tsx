/* The frames around the two demo applications: the booking page header and the CRM shell. */
import { Link, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  Bell,
  CalendarDays,
  ClipboardList,
  Compass,
  House,
  LayoutDashboard,
  ListTodo,
  LogOut,
  Menu as MenuIcon,
  MoreHorizontal,
  PanelLeft,
  RotateCcw,
  Search,
  Settings2,
  SquareArrowOutUpRight,
  Tags,
  UsersRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Logo } from "@/components/site/logo";
import { FOLLOW_UP_TEXT } from "@/lib/demo/actions";
import { useDemoState } from "@/lib/demo/client";
import { formatDate } from "@/lib/demo/schedule";
import {
  bookingMatches,
  bookingRows,
  customerRows,
  followUpRows,
  matches,
  STATUS,
  vehicleName,
} from "@/lib/demo/views";
import { cn } from "@/lib/utils";
import { LoadProblem } from "./load-problem";
import { ResetDialog } from "./reset-dialog";
import { Badge, demoButton, Dialog, Empty, IconButton, inputClass, Skeleton, Toasts } from "./ui";
import { Tour, Welcome } from "./tour";
import { useWorkspace, WorkspaceProvider } from "./workspace";

const skipLink =
  "sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:rounded-md focus:bg-card focus:px-4 focus:py-3 focus:font-medium";

/* ---------- Menus ---------- */

/** A small panel under a button. Closes on Escape, an outside press or a choice inside it. */
function Popover({
  label,
  button,
  children,
  className,
}: {
  label: string;
  button: ReactNode;
  children: (close: () => void) => ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return () => {};
    const onPress = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener("pointerdown", onPress);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPress);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return (
    <div ref={root} className="relative">
      <button
        ref={trigger}
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="press relative grid size-11 place-items-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground aria-expanded:bg-secondary pointer-fine:size-10"
      >
        {button}
      </button>
      {open && (
        <div
          id={id}
          className={cn(
            "demo-in absolute top-full right-0 z-40 mt-1.5 rounded-xl border border-border bg-card p-1.5 shadow-[0_18px_44px_-18px_rgb(5_22_42/0.4)]",
            className,
          )}
        >
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}
const menuItem =
  "flex min-h-11 w-full items-center gap-2.5 rounded-md px-3 text-left hover:bg-secondary pointer-fine:min-h-10";

/* ---------- Booking page ---------- */

export function BookingShell({ children }: { children: ReactNode }) {
  const [resetting, setResetting] = useState(false);
  return (
    <div className="demo-app flex flex-col">
      <a href="#main" className={skipLink}>
        Skip to the booking form
      </a>
      <header className="sticky top-0 z-30 border-b border-border bg-card">
        <div className="mx-auto flex h-16 max-w-[72rem] items-center gap-3 px-4 sm:gap-4 sm:px-6">
          <Link
            to="/demo"
            aria-label="OperantScale demo overview"
            className="flex min-h-11 shrink-0 items-center"
          >
            <Logo className="h-9" />
          </Link>
          <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[0.75rem] font-medium max-sm:hidden">
            Demo booking system
          </span>
          <div className="ml-auto flex items-center gap-1">
            <Link to="/demo/crm" className={demoButton("secondary", "px-3.5")}>
              <LayoutDashboard aria-hidden="true" className="size-4 max-sm:hidden" />
              <span>
                Open CRM<span className="max-sm:sr-only"> Dashboard</span>
              </span>
            </Link>
            <Popover
              label="Demo menu"
              button={<MoreHorizontal aria-hidden="true" className="size-5" />}
              className="w-56"
            >
              {(close) => (
                <>
                  <button
                    type="button"
                    className={menuItem}
                    onClick={() => {
                      close();
                      setResetting(true);
                    }}
                  >
                    <RotateCcw aria-hidden="true" className="size-4" />
                    Reset demo
                  </button>
                  <Link to="/demo" className={menuItem}>
                    <LogOut aria-hidden="true" className="size-4" />
                    Exit to OperantScale
                  </Link>
                </>
              )}
            </Popover>
          </div>
        </div>
      </header>
      <main id="main" className="flex-1">
        {children}
      </main>
      {resetting && <ResetDialog onClose={() => setResetting(false)} />}
      <Toasts />
    </div>
  );
}

/* ---------- CRM ---------- */

type CrmPath =
  | "/demo/crm"
  | "/demo/crm/bookings"
  | "/demo/crm/calendar"
  | "/demo/crm/customers"
  | "/demo/crm/follow-ups"
  | "/demo/crm/services"
  | "/demo/crm/reports"
  | "/demo/crm/settings";
type NavItem = {
  to: CrmPath;
  label: string;
  /** For the phone's bottom bar, where the full name does not fit. */
  short?: string;
  icon: LucideIcon;
  /** Pages reached through this one. */
  also?: readonly string[];
};

const MAIN: readonly NavItem[] = [
  { to: "/demo/crm", label: "Home", icon: House },
  {
    to: "/demo/crm/bookings",
    label: "Requests",
    icon: ClipboardList,
    also: ["/demo/crm/quotes"],
  },
  { to: "/demo/crm/calendar", label: "Calendar", icon: CalendarDays },
  { to: "/demo/crm/customers", label: "Customers", icon: UsersRound },
  { to: "/demo/crm/follow-ups", label: "Tasks & Reminders", short: "Tasks", icon: ListTodo },
];
const MANAGE: readonly NavItem[] = [
  { to: "/demo/crm/services", label: "Services & Pricing", icon: Tags },
  { to: "/demo/crm/reports", label: "Business Insights", icon: BarChart3 },
  {
    to: "/demo/crm/settings",
    label: "Settings",
    icon: Settings2,
    also: ["/demo/crm/general", "/demo/crm/integrations"],
  },
];
const ITEMS = [...MAIN, ...MANAGE];
const within = (pathname: string, path: string) =>
  pathname === path || pathname.startsWith(`${path}/`);
const currentItem = (pathname: string) =>
  ITEMS.slice(1).find((item) => [item.to, ...(item.also ?? [])].some((p) => within(pathname, p))) ??
  MAIN[0];

type NavProps = { counts: Counts; current: NavItem | undefined };

function Navigation({ narrow = false, counts, current }: NavProps & { narrow?: boolean }) {
  return (
    <nav aria-label="CRM" className="flex-1 overflow-y-auto px-3 pb-4">
      {[MAIN, MANAGE].map((items, group) => (
        <div key={group} className={cn("mt-3", group > 0 && "border-t border-white/10 pt-3")}>
          <ul className="space-y-0.5">
            {items.map(({ to, label, icon: Icon }) => {
              const count = counts[to];
              return (
                <li key={to}>
                  <Link
                    to={to}
                    activeOptions={{ exact: true }}
                    aria-current={to === current?.to ? "page" : undefined}
                    title={narrow ? label : undefined}
                    className="relative flex min-h-11 items-center gap-3 rounded-md px-3 text-[#c3d0e0] transition-colors duration-200 hover:bg-white/8 hover:text-white focus-visible:outline-[var(--brand-blue-soft)] aria-[current=page]:bg-accent aria-[current=page]:font-medium aria-[current=page]:text-white pointer-fine:min-h-10"
                  >
                    <Icon aria-hidden="true" className="size-[1.125rem] shrink-0" />
                    <span className={cn("flex-1 whitespace-nowrap", narrow && "lg:sr-only")}>
                      {label}
                    </span>
                    {count ? (
                      <span
                        className={cn(
                          "rounded-full bg-white/15 px-1.5 text-[0.75rem] font-medium text-white tabular-nums",
                          narrow && "lg:absolute lg:top-0.5 lg:right-0.5",
                        )}
                      >
                        {count}
                        <span className="sr-only"> to deal with</span>
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function SidebarFoot({ narrow = false, onReset }: { narrow?: boolean; onReset: () => void }) {
  const item =
    "flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-[#c3d0e0] transition-colors duration-200 hover:bg-white/8 hover:text-white focus-visible:outline-[var(--brand-blue-soft)] pointer-fine:min-h-10";
  const text = cn("whitespace-nowrap", narrow && "lg:sr-only");
  return (
    <div className="space-y-0.5 border-t border-white/10 p-3">
      <Link
        to="/demo/booking"
        className={item}
        title={narrow ? "Preview Booking System" : undefined}
      >
        <SquareArrowOutUpRight aria-hidden="true" className="size-[1.125rem] shrink-0" />
        <span className={text}>Preview Booking System</span>
      </Link>
      <button
        type="button"
        onClick={onReset}
        className={item}
        title={narrow ? "Reset demo" : undefined}
      >
        <RotateCcw aria-hidden="true" className="size-[1.125rem] shrink-0" />
        <span className={text}>Reset demo</span>
      </button>
    </div>
  );
}

/** The phone's main menu. Pages with their own action at the bottom leave it out. */
function BottomNav({ counts, current }: NavProps) {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-[var(--consent-height,0px)] z-30 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="mx-auto grid max-w-[34rem] grid-cols-5">
        {MAIN.map(({ to, label, short, icon: Icon }) => {
          const count = counts[to];
          return (
            <li key={to}>
              <Link
                to={to}
                activeOptions={{ exact: true }}
                aria-current={to === current?.to ? "page" : undefined}
                className="relative flex min-h-[3.75rem] flex-col items-center justify-center gap-1 text-[0.75rem] text-muted-foreground aria-[current=page]:font-medium aria-[current=page]:text-info-ink"
              >
                <Icon aria-hidden="true" className="size-5" />
                {short ?? label}
                {count ? (
                  <span className="absolute top-1.5 left-[calc(50%+0.375rem)] rounded-full bg-accent px-1.5 text-[0.6875rem] leading-4 font-medium text-white tabular-nums">
                    {count}
                    <span className="sr-only"> to deal with</span>
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

type Counts = Partial<Record<CrmPath, number>>;

const NARROW_KEY = "os_demo_sidebar";
/** Holds the start of the workspace whose welcome was closed, so a new workspace shows it again. */
const WELCOME_KEY = "os_demo_welcome";
const remember = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Not remembered, that's all.
  }
};

export function CrmShell({ children }: { children: ReactNode }) {
  const { workspace: ws, problem } = useDemoState();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [narrow, setNarrow] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [welcomed, setWelcomed] = useState<string | null>(null);
  const [tour, setTour] = useState<number | null>(null);
  const drawerRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    try {
      setNarrow(localStorage.getItem(NARROW_KEY) === "1");
      setWelcomed(localStorage.getItem(WELCOME_KEY));
    } catch {
      // Storage is blocked: the sidebar starts wide and the welcome shows.
    }
  }, []);
  const closeWelcome = () => {
    if (!ws) return;
    setWelcomed(ws.createdAt);
    remember(WELCOME_KEY, ws.createdAt);
  };
  const startTour = () => {
    closeWelcome();
    setTour(0);
  };
  const toggleNarrow = () => {
    setNarrow(!narrow);
    remember(NARROW_KEY, narrow ? "0" : "1");
  };
  useEffect(() => setDrawer(false), [pathname]);
  useEffect(() => {
    const dialog = drawerRef.current;
    if (drawer) dialog?.showModal();
    else dialog?.close();
  }, [drawer]);

  const now = new Date();
  const due = ws ? followUpRows(ws, now).filter((row) => row.dueNow) : [];
  const counts: Counts = ws
    ? {
        "/demo/crm/bookings": ws.bookings.filter((b) => b.status === "new").length,
        "/demo/crm/follow-ups": due.length,
      }
    : {};
  const reset = () => {
    setDrawer(false);
    setResetting(true);
  };
  const path = pathname.replace(/\/$/, "");
  const current = currentItem(path);
  const deeper = current && path !== current.to;
  const record = /^\/demo\/crm\/(bookings|quotes)\/./.test(path);

  return (
    <div className="demo-app flex">
      <a href="#main" className={skipLink}>
        Skip to the page
      </a>
      <aside
        className={cn(
          "sticky top-0 flex h-dvh shrink-0 flex-col bg-frame transition-[width] duration-200 ease-[var(--ease-out)] max-lg:hidden",
          narrow ? "w-[4.25rem]" : "w-60",
        )}
      >
        <Brand narrow={narrow} />
        <Navigation narrow={narrow} counts={counts} current={current} />
        <SidebarFoot narrow={narrow} onReset={reset} />
      </aside>

      <dialog
        ref={drawerRef}
        aria-label="CRM menu"
        onClose={() => setDrawer(false)}
        onClick={(event) => event.target === event.currentTarget && setDrawer(false)}
        className="demo-dialog !m-0 h-dvh"
      >
        <div className="flex h-full w-[17.5rem] flex-col bg-frame">
          <div className="flex items-center justify-between pr-2">
            <Brand />
            <IconButton
              label="Close menu"
              icon={X}
              onClick={() => setDrawer(false)}
              className="text-white hover:bg-white/10 hover:text-white"
            />
          </div>
          <Navigation counts={counts} current={current} />
          <SidebarFoot onReset={reset} />
        </div>
      </dialog>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-border bg-card">
          <div className="flex h-16 items-center gap-1 px-2 sm:px-5">
            <IconButton
              label="Open menu"
              icon={MenuIcon}
              onClick={() => setDrawer(true)}
              className="lg:hidden"
            />
            <IconButton
              label={narrow ? "Widen sidebar" : "Narrow sidebar"}
              icon={PanelLeft}
              onClick={toggleNarrow}
              className="-ml-2 max-lg:hidden"
            />
            <nav aria-label="Breadcrumb" className="min-w-0 pl-1 max-sm:hidden">
              <ol className="flex items-center gap-2">
                <li className="text-muted-foreground max-sm:hidden">CRM</li>
                <li aria-hidden="true" className="text-muted-foreground max-sm:hidden">
                  /
                </li>
                <li className="min-w-0 truncate font-medium">
                  {deeper ? (
                    <Link to={current.to} className="hover:underline">
                      {current.label}
                    </Link>
                  ) : (
                    <span aria-current="page">{current?.label}</span>
                  )}
                </li>
              </ol>
            </nav>
            <div className="ml-auto flex items-center gap-1">
              <span className="mr-1 rounded-full bg-selected px-2.5 py-1 text-[0.75rem] font-medium whitespace-nowrap text-info-ink">
                Demo<span className="max-sm:sr-only"> data</span>
              </span>
              {ws ? (
                <WorkspaceProvider ws={ws}>
                  <SearchBox />
                  <Notifications />
                </WorkspaceProvider>
              ) : (
                <Skeleton className="h-10 w-24" />
              )}
              <Popover
                label="Workspace menu"
                button={<MoreHorizontal aria-hidden="true" className="size-5" />}
                className="w-60"
              >
                {(close) => (
                  <>
                    <p className="border-b border-line px-3 pt-1.5 pb-2.5">
                      <span className="block font-medium">
                        {ws?.settings.workspaceName ?? "Demo Workspace"}
                      </span>
                      <span className="block text-[0.8125rem] text-muted-foreground">
                        Private to this browser
                      </span>
                    </p>
                    <Link to="/demo/booking" className={cn(menuItem, "mt-1.5")}>
                      <SquareArrowOutUpRight aria-hidden="true" className="size-4" />
                      Preview Booking System
                    </Link>
                    <button
                      type="button"
                      className={menuItem}
                      onClick={() => {
                        close();
                        startTour();
                      }}
                    >
                      <Compass aria-hidden="true" className="size-4" />
                      Show me around
                    </button>
                    <button
                      type="button"
                      className={menuItem}
                      onClick={() => {
                        close();
                        reset();
                      }}
                    >
                      <RotateCcw aria-hidden="true" className="size-4" />
                      Reset demo
                    </button>
                    <Link to="/demo" className={menuItem}>
                      <LogOut aria-hidden="true" className="size-4" />
                      Exit to OperantScale
                    </Link>
                  </>
                )}
              </Popover>
            </div>
          </div>
        </header>
        <main
          id="main"
          className="mx-auto w-full max-w-[84rem] flex-1 px-4 pt-6 pb-[calc(6.5rem+var(--consent-height,0px))] sm:px-6 lg:px-8 lg:pb-[calc(3.5rem+var(--consent-height,0px))]"
        >
          {ws ? (
            <WorkspaceProvider ws={ws}>
              {path === "/demo/crm" && tour === null && welcomed !== ws.createdAt && (
                <Welcome onStart={closeWelcome} onTour={startTour} />
              )}
              <div key={pathname} className="demo-in">
                {children}
              </div>
            </WorkspaceProvider>
          ) : problem ? (
            <LoadProblem message={problem} />
          ) : (
            <Loading />
          )}
        </main>
      </div>
      {!record && <BottomNav counts={counts} current={current} />}
      {tour !== null && <Tour step={tour} onStep={setTour} />}
      {resetting && <ResetDialog onClose={() => setResetting(false)} />}
      <Toasts />
    </div>
  );
}

function Brand({ narrow = false }: { narrow?: boolean }) {
  return (
    <Link
      to="/demo"
      className="flex h-16 shrink-0 items-center gap-2.5 px-[1.125rem] text-white focus-visible:outline-[var(--brand-blue-soft)]"
    >
      <span
        aria-hidden="true"
        className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent text-[0.8125rem] font-semibold"
      >
        OS
      </span>
      <span className={cn("leading-tight whitespace-nowrap", narrow && "lg:hidden")}>
        <span className="block text-[0.9375rem] font-semibold">OperantScale</span>{" "}
        <span className="block text-[0.75rem] text-[#94a7bf]">Demo Workspace</span>
      </span>
      {narrow && <span className="sr-only max-lg:hidden">OperantScale Demo Workspace</span>}
      <span className="sr-only">, back to the demo overview</span>
    </Link>
  );
}

function Loading() {
  return (
    <div>
      <p role="status" className="sr-only">
        Loading your demo workspace
      </p>
      <Skeleton className="h-8 w-48" />
      <div className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[0, 1, 2, 3].map((n) => (
          <Skeleton key={n} className="h-28" />
        ))}
      </div>
      <Skeleton className="mt-5 h-80" />
      <noscript>
        <p className="mt-4">The demo needs JavaScript to run.</p>
      </noscript>
    </div>
  );
}

/* ---------- Search and notifications ---------- */

function SearchBox() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search requests, customers"
        className="press flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-md px-3 xl:justify-start text-muted-foreground hover:bg-secondary hover:text-foreground pointer-fine:min-h-10 xl:w-64 xl:border xl:border-border xl:bg-background"
      >
        <Search aria-hidden="true" className="size-[1.125rem]" />
        <span className="max-xl:hidden">Search requests, customers</span>
      </button>
      {open && <SearchDialog onClose={() => setOpen(false)} />}
    </>
  );
}

function SearchDialog({ onClose }: { onClose: () => void }) {
  const { ws } = useWorkspace();
  const [query, setQuery] = useState("");
  const typed = query.trim() !== "";
  const bookings = typed
    ? bookingRows(ws)
        .filter((row) => bookingMatches(row, query))
        .slice(0, 6)
    : [];
  const customers = typed
    ? customerRows(ws)
        .filter(({ customer }) => matches(query, customer.name, customer.email, customer.phone))
        .slice(0, 4)
    : [];
  const result =
    "flex min-h-12 items-center justify-between gap-3 rounded-md px-3 py-2 hover:bg-secondary";
  return (
    <Dialog title="Search" onClose={onClose} wide>
      <label className="sr-only" htmlFor="demo-search">
        Name, vehicle, service or reference
      </label>
      <input
        id="demo-search"
        type="search"
        data-autofocus
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Name, vehicle, service or reference"
        className={inputClass}
      />
      <div className="mt-3 min-h-52">
        <p role="status" className="sr-only">
          {typed ? `${bookings.length + customers.length} results` : ""}
        </p>
        {typed && bookings.length + customers.length === 0 && (
          <Empty icon={Search} title="Nothing found">
            Try part of a name, a car make or a reference like BK-1050.
          </Empty>
        )}
        {customers.length > 0 && (
          <>
            <h3 className="px-3 pt-2 pb-1 text-[0.8125rem] text-muted-foreground">Customers</h3>
            <ul>
              {customers.map(({ customer }) => (
                <li key={customer.id}>
                  <Link
                    to="/demo/crm/customers/$customerId"
                    params={{ customerId: customer.id }}
                    onClick={onClose}
                    className={result}
                  >
                    <span className="font-medium">{customer.name}</span>
                    <span className="truncate text-muted-foreground">{customer.email}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
        {bookings.length > 0 && (
          <>
            <h3 className="px-3 pt-3 pb-1 text-[0.8125rem] text-muted-foreground">Requests</h3>
            <ul>
              {bookings.map((row) => (
                <li key={row.booking.id}>
                  <Link
                    to="/demo/crm/bookings/$bookingId"
                    params={{ bookingId: row.booking.id }}
                    onClick={onClose}
                    className={result}
                  >
                    <span className="min-w-0">
                      <span className="block font-medium">
                        {row.customer.name}, {row.booking.ref}
                      </span>
                      <span className="block truncate text-[0.8125rem] text-muted-foreground">
                        {vehicleName(row.vehicle)}, {row.services}
                      </span>
                    </span>
                    <Badge tone={STATUS[row.booking.status].tone}>
                      {STATUS[row.booking.status].label}
                    </Badge>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </Dialog>
  );
}

function Notifications() {
  const { ws, now, today } = useWorkspace();
  const due = followUpRows(ws, now).filter((row) => row.dueNow);
  return (
    <Popover
      label={`Notifications, ${due.length} tasks due`}
      className="w-[min(22rem,calc(100vw-1.5rem))] max-sm:-right-12"
      button={
        <>
          <Bell aria-hidden="true" className="size-[1.125rem]" />
          {due.length > 0 && (
            <span
              aria-hidden="true"
              className="absolute top-1.5 right-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-danger px-1 text-[0.625rem] font-semibold text-white"
            >
              {due.length}
            </span>
          )}
        </>
      }
    >
      {(close) => (
        <>
          <p className="px-3 pt-1.5 pb-2 font-medium">Tasks due</p>
          {due.length === 0 ? (
            <p className="px-3 pb-3 text-muted-foreground">Nothing is due. You're up to date.</p>
          ) : (
            <ul className="max-h-80 overflow-y-auto">
              {due.map(({ followUp, customer, booking, overdue }) => (
                <li key={followUp.id}>
                  <Link
                    to="/demo/crm/bookings/$bookingId"
                    params={{ bookingId: booking.id }}
                    onClick={close}
                    className="block rounded-md px-3 py-2.5 hover:bg-secondary"
                  >
                    <span className="block font-medium">{FOLLOW_UP_TEXT[followUp.type]}</span>
                    <span className="block text-[0.8125rem] text-muted-foreground">
                      {customer.name}, {booking.ref}.{" "}
                      {overdue ? (
                        <span className="text-danger-ink">
                          Overdue since {formatDate(followUp.due)}
                        </span>
                      ) : followUp.due === today ? (
                        "Due today"
                      ) : null}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </Popover>
  );
}
