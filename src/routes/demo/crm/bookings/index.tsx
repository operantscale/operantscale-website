import { createFileRoute, useLocation } from "@tanstack/react-router";
import { ClipboardList, Search } from "lucide-react";
import { BookingsTable } from "@/components/demo/bookings-table";
import { Tabs } from "@/components/demo/tabs";
import { Button, Card, Empty, Field, inputClass, PageTitle, Segments } from "@/components/demo/ui";
import { useWorkspace } from "@/components/demo/workspace";
import type { BookingStatus } from "@/lib/demo/model";
import { addDays } from "@/lib/demo/schedule";
import {
  bookingMatches,
  bookingRows,
  STAGE,
  STATUS,
  type BookingRow,
  type Stage,
} from "@/lib/demo/views";
import { cn } from "@/lib/utils";

const DATES = {
  today: "Today",
  week: "Next 7 days",
  month: "Next 30 days",
  past: "Past",
} as const;
const SORTS = {
  newest: "Newest request",
  oldest: "Oldest request",
  date: "Preferred date",
  customer: "Customer name",
} as const;
const STAGES: readonly { value: Stage | "all"; label: string }[] = [
  { value: "all", label: "All" },
  ...Object.entries(STAGE).map(([value, label]) => ({ value: value as Stage, label })),
];

declare module "@tanstack/react-router" {
  interface HistoryState {
    q?: string;
  }
}

type Filters = {
  status?: Stage;
  service?: string;
  date?: keyof typeof DATES;
  sort?: keyof typeof SORTS;
};

/**
 * Filters live in the address, so going back from a request returns to the same list. The search
 * text can be a customer's name, so it lives in the history entry instead: never in a URL or log.
 */
export const Route = createFileRoute("/demo/crm/bookings/")({
  validateSearch: (search: Record<string, unknown>): Filters => {
    const { status, service, date, sort } = search;
    // Older addresses name a stored status, such as "under_review".
    const stage =
      typeof status !== "string"
        ? undefined
        : status in STAGE
          ? (status as Stage)
          : STATUS[status as BookingStatus]?.stage;
    return {
      ...(stage ? { status: stage } : {}),
      ...(typeof service === "string" && service ? { service: service.slice(0, 64) } : {}),
      ...(typeof date === "string" && date in DATES ? { date: date as keyof typeof DATES } : {}),
      ...(typeof sort === "string" && sort in SORTS ? { sort: sort as keyof typeof SORTS } : {}),
    };
  },
  component: Requests,
});

const ORDER: Record<keyof typeof SORTS, (a: BookingRow, b: BookingRow) => number> = {
  newest: () => 0,
  oldest: (a, b) => a.booking.createdAt.localeCompare(b.booking.createdAt),
  date: (a, b) => a.when.date.localeCompare(b.when.date) || a.when.start - b.when.start,
  customer: (a, b) => a.customer.name.localeCompare(b.customer.name),
};

function Requests() {
  const { ws, today } = useWorkspace();
  const { status, service, date, sort } = Route.useSearch();
  const navigate = Route.useNavigate();
  const q = useLocation({ select: (location) => location.state.q ?? "" });
  const set = (change: { [K in keyof Filters]?: Filters[K] | undefined }, text = q) =>
    void navigate({
      search: (current) =>
        Object.fromEntries(
          Object.entries({ ...current, ...change }).filter(([, value]) => value),
        ) as Filters,
      state: text ? { q: text } : {},
      replace: true,
      resetScroll: false,
    });

  const inRange = (day: string) =>
    date === undefined ||
    (date === "past"
      ? day < today
      : day >= today && day <= addDays(today, { today: 0, week: 6, month: 29 }[date]));
  const all = bookingRows(ws);
  const rows = all
    .filter(
      (row) =>
        (!status || STATUS[row.booking.status].stage === status) &&
        (!service || row.booking.lines.some((line) => line.refId === service)) &&
        inRange(row.when.date) &&
        bookingMatches(row, q),
    )
    .sort(ORDER[sort ?? "newest"]);
  const setStage = (stage: Stage | "all") => set({ status: stage === "all" ? undefined : stage });

  return (
    <>
      <PageTitle
        title="Requests"
        intro="Every booking request, and what to do next."
        actions={<Tabs of="Requests" current="/demo/crm/bookings" />}
      />
      <Card>
        <div className="flex flex-col gap-3 p-3 sm:p-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="max-md:hidden">
            <Segments label="Status" options={STAGES} value={status ?? "all"} onChange={setStage} />
          </div>
          <div className="grid gap-3 max-sm:grid-cols-1 max-md:grid-cols-2 xl:w-72">
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <input
                type="search"
                aria-label="Search requests"
                placeholder="Name, vehicle or reference"
                value={q}
                onChange={(e) => set({}, e.target.value.slice(0, 80))}
                className={cn(inputClass, "pl-9")}
              />
            </div>
            <select
              aria-label="Status"
              value={status ?? "all"}
              onChange={(e) => setStage(e.target.value as Stage)}
              className={cn(inputClass, "md:hidden")}
            >
              {STAGES.map(({ value, label }) => (
                <option key={value} value={value}>
                  {value === "all" ? "All statuses" : label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <details open={Boolean(service || date || sort)} className="border-t border-line">
          <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 px-4 text-[0.8125rem] sm:px-5">
            <span role="status" className="text-muted-foreground">
              {rows.length} of {all.length} requests
            </span>
            <span className="font-medium text-info-ink">More filters</span>
          </summary>
          <div className="grid gap-3 px-3 pt-1 pb-4 sm:grid-cols-3 sm:px-4">
            <Field label="Service">
              {(props) => (
                <select
                  {...props}
                  value={service ?? ""}
                  onChange={(e) => set({ service: e.target.value })}
                  className={inputClass}
                >
                  <option value="">All services</option>
                  {ws.services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <Field label="Date">
              {(props) => (
                <select
                  {...props}
                  value={date ?? ""}
                  onChange={(e) => set({ date: e.target.value as keyof typeof DATES })}
                  className={inputClass}
                >
                  <option value="">Any date</option>
                  {Object.entries(DATES).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <Field label="Sort by">
              {(props) => (
                <select
                  {...props}
                  value={sort ?? ""}
                  onChange={(e) => set({ sort: e.target.value as keyof typeof SORTS })}
                  className={inputClass}
                >
                  {Object.entries(SORTS).map(([value, label]) => (
                    <option key={value} value={value === "newest" ? "" : value}>
                      {label}
                    </option>
                  ))}
                </select>
              )}
            </Field>
          </div>
        </details>
        <div className="border-t border-line">
          {rows.length === 0 ? (
            <Empty
              icon={ClipboardList}
              title="No requests match"
              action={
                <Button
                  variant="secondary"
                  onClick={() =>
                    set(
                      { status: undefined, service: undefined, date: undefined, sort: undefined },
                      "",
                    )
                  }
                >
                  Show all requests
                </Button>
              }
            >
              Try another status or a shorter search.
            </Empty>
          ) : (
            <BookingsTable rows={rows} caption="Requests" />
          )}
        </div>
      </Card>
    </>
  );
}
