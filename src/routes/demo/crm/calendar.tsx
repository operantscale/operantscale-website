import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { TimeDialog } from "@/components/demo/booking-actions";
import {
  Badge,
  Button,
  Card,
  demoButton,
  Dialog,
  Facts,
  IconButton,
  PageTitle,
  Segments,
} from "@/components/demo/ui";
import { useWorkspace } from "@/components/demo/workspace";
import { isLocked, type BookingStatus } from "@/lib/demo/model";
import {
  addDays,
  formatDate,
  formatSlot,
  formatTime,
  shopTime,
  timezoneLabel,
  weekdayOf,
} from "@/lib/demo/schedule";
import { calendarEvents, STATUS, vehicleName, type CalendarEvent } from "@/lib/demo/views";
import { cn } from "@/lib/utils";

type View = "day" | "week" | "month";
const VIEWS: readonly { value: View; label: string }[] = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

export const Route = createFileRoute("/demo/crm/calendar")({
  validateSearch: (search: Record<string, unknown>): { view?: View; date?: string } => ({
    ...(VIEWS.some((v) => v.value === search["view"]) ? { view: search["view"] as View } : {}),
    ...(typeof search["date"] === "string" && /^\d{4}-\d{2}-\d{2}$/.test(search["date"])
      ? { date: search["date"] }
      : {}),
  }),
  component: Calendar,
});

const tone = (status: BookingStatus) =>
  status === "confirmed"
    ? "border-l-accent bg-[#dfeaff] hover:bg-[#d0e0ff]"
    : status === "completed"
      ? "border-l-success bg-success-soft hover:bg-[#d8eee0]"
      : "border-l-warning bg-warning-soft hover:bg-[#fae7ca]";
const weekStart = (date: string) => addDays(date, -((weekdayOf(date) + 6) % 7));
const HOUR = 52;

function Calendar() {
  const { ws, now, today } = useWorkspace();
  const { view = "week", date = today } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [opened, setOpened] = useState<string | null>(null);
  const [moving, setMoving] = useState<string | null>(null);
  const events = calendarEvents(ws);
  const go = (next: { view?: View; date?: string }) =>
    void navigate({ search: { view, date, ...next }, replace: true, resetScroll: false });

  const month = `${date.slice(0, 7)}-01`;
  const days =
    view === "day"
      ? [date]
      : view === "week"
        ? Array.from({ length: 7 }, (_, n) => addDays(weekStart(date), n))
        : Array.from({ length: 42 }, (_, n) => addDays(weekStart(month), n));
  const step = (by: 1 | -1) =>
    go({
      date:
        view === "day"
          ? addDays(date, by)
          : view === "week"
            ? addDays(date, 7 * by)
            : by === 1
              ? addDays(month, 32).slice(0, 8) + "01"
              : addDays(month, -1).slice(0, 8) + "01",
    });
  const title =
    view === "day"
      ? formatDate(date, { weekday: "long", month: "long", day: "numeric" })
      : view === "month"
        ? formatDate(month, { month: "long", year: "numeric" })
        : `${formatDate(days[0] ?? date, { month: "short", day: "numeric" })} to ${formatDate(days[6] ?? date, { month: "short", day: "numeric", year: "numeric" })}`;
  const event = [...events.values()].flat().find((e) => e.booking.id === opened);
  const movingBooking = ws.bookings.find((b) => b.id === moving);

  return (
    <>
      <PageTitle
        title="Calendar"
        intro={`Appointments and requested times, in ${timezoneLabel(ws.settings.timezone)}.`}
        actions={
          <Segments
            label="Calendar view"
            options={VIEWS}
            value={view}
            onChange={(next) => go({ view: next })}
          />
        }
      />
      <Card>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-line px-2 py-2 sm:px-4">
          <IconButton label={`Previous ${view}`} icon={ChevronLeft} onClick={() => step(-1)} />
          <IconButton label={`Next ${view}`} icon={ChevronRight} onClick={() => step(1)} />
          <h2 aria-live="polite" className="text-[0.9375rem] font-medium">
            {title}
          </h2>
          <Button
            variant="secondary"
            className="ml-auto px-3"
            disabled={date === today}
            onClick={() => go({ date: today })}
          >
            Today
          </Button>
        </div>
        {view === "month" ? (
          <MonthGrid
            days={days}
            month={month}
            events={events}
            onOpen={setOpened}
            onDay={(day) => go({ view: "day", date: day })}
          />
        ) : (
          <>
            {/* Seven columns don't fit a phone, so the week becomes a list of days there. */}
            <TimeGrid
              days={days}
              events={events}
              onOpen={setOpened}
              onDay={(day) => go({ view: "day", date: day })}
              className={view === "week" ? "max-lg:hidden" : ""}
              nowAt={shopTime(ws.settings.timezone, now)}
            />
            {view === "week" && (
              <Agenda days={days} events={events} onOpen={setOpened} className="lg:hidden" />
            )}
          </>
        )}
        <ul className="flex flex-wrap gap-x-5 gap-y-1 border-t border-line px-4 py-3 text-[0.8125rem] text-muted-foreground sm:px-5">
          {(
            [
              ["bg-warning", "Requested, not confirmed"],
              ["bg-accent", "Confirmed"],
              ["bg-success", "Completed"],
            ] as const
          ).map(([dot, label]) => (
            <li key={label} className="flex items-center gap-2">
              <span aria-hidden="true" className={cn("size-2 rounded-full", dot)} />
              {label}
            </li>
          ))}
        </ul>
      </Card>

      {event && !moving && (
        <Dialog
          title={event.customer.name}
          intro={event.booking.ref}
          onClose={() => setOpened(null)}
          footer={
            <>
              {!isLocked(event.booking) && (
                <Button variant="secondary" onClick={() => setMoving(event.booking.id)}>
                  Reschedule
                </Button>
              )}
              <Link
                to="/demo/crm/bookings/$bookingId"
                params={{ bookingId: event.booking.id }}
                className={demoButton()}
              >
                Open booking
              </Link>
            </>
          }
        >
          <Facts
            items={[
              [
                "Status",
                <Badge key="status" tone={STATUS[event.booking.status].tone}>
                  {STATUS[event.booking.status].label}
                </Badge>,
              ],
              [event.booking.confirmed ? "Appointment" : "Requested time", formatSlot(event.when)],
              ["Vehicle", vehicleName(event.vehicle)],
              ["Service", event.services],
            ]}
          />
        </Dialog>
      )}
      {movingBooking && (
        <TimeDialog
          booking={movingBooking}
          mode="move"
          onClose={() => {
            setMoving(null);
            setOpened(null);
          }}
        />
      )}
    </>
  );
}

type GridProps = {
  days: readonly string[];
  events: Map<string, CalendarEvent[]>;
  onOpen: (bookingId: string) => void;
};

const describe = (event: CalendarEvent) =>
  `${formatTime(event.start)}, ${event.customer.name}, ${vehicleName(event.vehicle)}, ${event.services}, ${STATUS[event.booking.status].label}`;

/** Puts overlapping appointments side by side. */
function columns(list: readonly CalendarEvent[]) {
  const ends: number[] = [];
  const placed = list.map((event) => {
    const free = ends.findIndex((end) => end <= event.start);
    const column = free === -1 ? ends.length : free;
    ends[column] = event.end;
    return { event, column };
  });
  return { placed, count: Math.max(1, ends.length) };
}

function TimeGrid({
  days,
  events,
  onOpen,
  onDay,
  className,
  nowAt,
}: GridProps & {
  onDay: (day: string) => void;
  className: string;
  nowAt: { date: string; start: number };
}) {
  const { ws, today } = useWorkspace();
  const open = ws.settings.hours.filter((h) => !h.closed);
  const shown = days.flatMap((day) => events.get(day) ?? []);
  const from = Math.floor(
    Math.min(...open.map((h) => h.open), ...shown.map((event) => event.start)) / 60,
  );
  const to = Math.ceil(
    Math.max(...open.map((h) => h.close), ...shown.map((event) => event.end)) / 60,
  );
  const height = (to - from) * HOUR;
  const top = (minutes: number) => ((minutes - from * 60) / 60) * HOUR;
  const template = { gridTemplateColumns: `4rem repeat(${days.length}, minmax(0, 1fr))` };
  return (
    <div className={className}>
      <div className="grid border-b border-line" style={template}>
        <span />
        {days.map((day) => (
          <div key={day} className="border-l border-line p-1 text-center">
            <button
              type="button"
              onClick={() => onDay(day)}
              aria-current={day === today ? "date" : undefined}
              className={cn(
                "min-h-11 rounded-md px-2.5 text-[0.8125rem] pointer-fine:min-h-9 hover:bg-secondary",
                day === today ? "font-semibold text-info-ink" : "text-muted-foreground",
              )}
            >
              {formatDate(day, { weekday: "short", day: "numeric" })}
            </button>
          </div>
        ))}
      </div>
      <div className="relative grid" style={{ ...template, height }}>
        <div aria-hidden="true" className="relative">
          {Array.from({ length: to - from }, (_, n) => (
            <span
              key={n}
              className="absolute right-2 -translate-y-1/2 text-[0.75rem] text-muted-foreground first:translate-y-1"
              style={{ top: n * HOUR }}
            >
              {formatTime((from + n) * 60).replace(":00", "")}
            </span>
          ))}
        </div>
        {days.map((day) => {
          const { placed, count } = columns(events.get(day) ?? []);
          const hours = ws.settings.hours[weekdayOf(day)];
          return (
            <ul
              key={day}
              aria-label={formatDate(day)}
              className={cn(
                "relative border-l border-line",
                (!hours || hours.closed) && "bg-background",
              )}
              style={{
                backgroundImage: `repeating-linear-gradient(to bottom, var(--line) 0 1px, transparent 1px ${HOUR}px)`,
              }}
            >
              {day === nowAt.date && nowAt.start >= from * 60 && nowAt.start <= to * 60 && (
                <li
                  aria-hidden="true"
                  className="absolute inset-x-0 z-10 h-0.5 bg-danger"
                  style={{ top: top(nowAt.start) }}
                />
              )}
              {placed.map(({ event, column }) => (
                <li
                  key={event.booking.id}
                  className="absolute p-0.5"
                  style={{
                    top: top(event.start),
                    height: ((event.end - event.start) / 60) * HOUR,
                    left: `${(column / count) * 100}%`,
                    width: `${100 / count}%`,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onOpen(event.booking.id)}
                    aria-label={describe(event)}
                    title={describe(event)}
                    className={cn(
                      "flex h-full w-full flex-col overflow-hidden rounded-md border-l-[3px] px-2 py-1.5 text-left text-[0.75rem] leading-snug transition-colors duration-200",
                      tone(event.booking.status),
                    )}
                  >
                    <span className="truncate font-medium">{event.customer.name}</span>
                    <span className="truncate">{formatTime(event.start)}</span>
                    <span className="truncate">{vehicleName(event.vehicle)}</span>
                    <span className="truncate">{event.services}</span>
                  </button>
                </li>
              ))}
            </ul>
          );
        })}
      </div>
    </div>
  );
}

function EventRow({ event, onOpen }: { event: CalendarEvent; onOpen: (id: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(event.booking.id)}
      className={cn(
        "flex w-full gap-3 rounded-lg border-l-[3px] px-3 py-2.5 text-left transition-colors duration-200",
        tone(event.booking.status),
      )}
    >
      <span className="w-[4.25rem] shrink-0 font-medium">{formatTime(event.start)}</span>
      <span className="min-w-0">
        <span className="block font-medium">{event.customer.name}</span>
        <span className="block text-[0.8125rem]">
          {vehicleName(event.vehicle)}, {event.services}
        </span>
        <span className="block text-[0.8125rem]">{STATUS[event.booking.status].label}</span>
      </span>
    </button>
  );
}

function Agenda({ days, events, onOpen, className }: GridProps & { className: string }) {
  const { today } = useWorkspace();
  return (
    <ol className={className}>
      {days.map((day) => {
        const list = events.get(day) ?? [];
        return (
          <li key={day} className="border-t border-line px-4 py-3 first:border-t-0">
            <h3
              className={cn(
                "text-[0.8125rem] font-medium",
                day === today ? "text-info-ink" : list.length === 0 && "text-muted-foreground",
              )}
            >
              {formatDate(day)}
              {day === today && ", today"}
              {list.length === 0 && ": nothing booked"}
            </h3>
            {list.length > 0 && (
              <ul className="mt-2 space-y-2">
                {list.map((event) => (
                  <li key={event.booking.id}>
                    <EventRow event={event} onOpen={onOpen} />
                  </li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function MonthGrid({
  days,
  month,
  events,
  onOpen,
  onDay,
}: GridProps & { month: string; onDay: (day: string) => void }) {
  const { today } = useWorkspace();
  return (
    <div>
      <div
        aria-hidden="true"
        className="grid grid-cols-7 border-b border-line text-center text-[0.8125rem] text-muted-foreground"
      >
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((name) => (
          <span key={name} className="py-2">
            {name}
          </span>
        ))}
      </div>
      <ol className="grid grid-cols-7">
        {days.map((day, index) => {
          const list = events.get(day) ?? [];
          const outside = day.slice(0, 7) !== month.slice(0, 7);
          return (
            <li
              key={day}
              className={cn(
                "min-w-0 border-line sm:min-h-28 sm:p-1",
                index % 7 !== 0 && "border-l",
                index > 6 && "border-t",
                outside && "bg-background",
              )}
            >
              <button
                type="button"
                onClick={() => onDay(day)}
                aria-label={`${formatDate(day, { weekday: "long", month: "long", day: "numeric" })}, ${list.length} ${list.length === 1 ? "booking" : "bookings"}`}
                aria-current={day === today ? "date" : undefined}
                className="flex min-h-14 w-full flex-col items-center gap-1 rounded-md py-1.5 text-[0.8125rem] hover:bg-secondary pointer-fine:min-h-8 sm:items-start sm:px-1.5 sm:py-1"
              >
                <span
                  className={cn(
                    "grid size-6 place-items-center rounded-full",
                    day === today && "bg-accent font-medium text-white",
                    outside && day !== today && "text-muted-foreground",
                  )}
                >
                  {Number(day.slice(8))}
                </span>
                {list.length > 0 && (
                  <span aria-hidden="true" className="flex gap-0.5 sm:hidden">
                    {list.slice(0, 3).map((event) => (
                      <span
                        key={event.booking.id}
                        className={cn(
                          "size-1.5 rounded-full",
                          event.booking.status === "confirmed"
                            ? "bg-accent"
                            : event.booking.status === "completed"
                              ? "bg-success"
                              : "bg-warning",
                        )}
                      />
                    ))}
                  </span>
                )}
              </button>
              <ul className="mt-0.5 space-y-1 max-sm:hidden">
                {list.slice(0, 3).map((event) => (
                  <li key={event.booking.id}>
                    <button
                      type="button"
                      onClick={() => onOpen(event.booking.id)}
                      aria-label={describe(event)}
                      title={describe(event)}
                      className={cn(
                        "block min-h-6 w-full truncate rounded border-l-[3px] px-1.5 text-left text-[0.75rem] transition-colors duration-200",
                        tone(event.booking.status),
                      )}
                    >
                      {event.customer.name}
                    </button>
                  </li>
                ))}
                {list.length > 3 && (
                  <li>
                    <button
                      type="button"
                      onClick={() => onDay(day)}
                      className="min-h-6 px-1.5 text-[0.75rem] text-muted-foreground hover:underline"
                    >
                      {list.length - 3} more
                    </button>
                  </li>
                )}
              </ul>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
