import { createFileRoute, useLocation } from "@tanstack/react-router";
import { ClipboardList, Search } from "lucide-react";
import { BookingsTable } from "@/components/demo/bookings-table";
import { Button, Card, Empty, inputClass, PageTitle } from "@/components/demo/ui";
import { useWorkspace } from "@/components/demo/workspace";
import { BOOKING_STATUSES, type BookingStatus } from "@/lib/demo/model";
import { addDays } from "@/lib/demo/schedule";
import { bookingMatches, bookingRows, STATUS, type BookingRow } from "@/lib/demo/views";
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
  date: "Appointment date",
  customer: "Customer name",
  amount: "Highest amount",
} as const;

declare module "@tanstack/react-router" {
  interface HistoryState {
    q?: string;
  }
}

type Filters = {
  status?: BookingStatus;
  service?: string;
  date?: keyof typeof DATES;
  sort?: keyof typeof SORTS;
};

/**
 * Filters live in the address, so going back from a booking returns to the same list. The search
 * text can be a customer's name, so it lives in the history entry instead: never in a URL or log.
 */
export const Route = createFileRoute("/demo/crm/bookings/")({
  validateSearch: (search: Record<string, unknown>): Filters => {
    const { status, service, date, sort } = search;
    return {
      ...(BOOKING_STATUSES.includes(status as BookingStatus)
        ? { status: status as BookingStatus }
        : {}),
      ...(typeof service === "string" && service ? { service: service.slice(0, 64) } : {}),
      ...(typeof date === "string" && date in DATES ? { date: date as keyof typeof DATES } : {}),
      ...(typeof sort === "string" && sort in SORTS ? { sort: sort as keyof typeof SORTS } : {}),
    };
  },
  component: Bookings,
});

const ORDER: Record<keyof typeof SORTS, (a: BookingRow, b: BookingRow) => number> = {
  newest: () => 0,
  oldest: (a, b) => a.booking.createdAt.localeCompare(b.booking.createdAt),
  date: (a, b) => a.when.date.localeCompare(b.when.date) || a.when.start - b.when.start,
  customer: (a, b) => a.customer.name.localeCompare(b.customer.name),
  amount: (a, b) => b.amount - a.amount,
};

function Bookings() {
  const { ws, today } = useWorkspace();
  const filters = Route.useSearch();
  const navigate = Route.useNavigate();
  const { status, service, date, sort = "newest" } = filters;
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
        (!status || row.booking.status === status) &&
        (!service || row.booking.lines.some((line) => line.refId === service)) &&
        inRange(row.when.date) &&
        bookingMatches(row, q),
    )
    .sort(ORDER[sort]);
  const filtered = Boolean(q || status || service || date);

  return (
    <>
      <PageTitle title="Bookings" intro="Every request, from first enquiry to finished job." />
      <Card>
        <div className="grid grid-cols-2 gap-2.5 p-3 sm:p-4 lg:grid-cols-[minmax(12rem,1.6fr)_repeat(4,minmax(8rem,1fr))]">
          <div className="relative max-lg:col-span-2">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="search"
              aria-label="Search bookings"
              placeholder="Name, vehicle or reference"
              value={q}
              onChange={(e) => set({}, e.target.value.slice(0, 80))}
              className={cn(inputClass, "pl-9")}
            />
          </div>
          <select
            aria-label="Status"
            value={status ?? ""}
            onChange={(e) => set({ status: e.target.value as BookingStatus })}
            className={inputClass}
          >
            <option value="">All statuses</option>
            {BOOKING_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS[s].label}
              </option>
            ))}
          </select>
          <select
            aria-label="Appointment date"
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
          <select
            aria-label="Service"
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
          <select
            aria-label="Sort by"
            value={sort}
            onChange={(e) => set({ sort: e.target.value as keyof typeof SORTS })}
            className={inputClass}
          >
            {Object.entries(SORTS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex min-h-11 items-center justify-between gap-3 border-t border-line px-4 text-[0.8125rem] text-muted-foreground sm:px-5">
          <p role="status">
            {rows.length} of {all.length} bookings
          </p>
          {filtered && (
            <Button
              variant="ghost"
              className="-mr-3 px-3 text-[0.8125rem] text-info-ink"
              onClick={() => set({ status: undefined, service: undefined, date: undefined }, "")}
            >
              Clear filters
            </Button>
          )}
        </div>
        {rows.length === 0 ? (
          <div className="border-t border-line">
            <Empty icon={ClipboardList} title="No bookings match">
              Change or clear the filters to see more.
            </Empty>
          </div>
        ) : (
          <BookingsTable rows={rows} caption="Bookings" />
        )}
      </Card>
    </>
  );
}
