import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import type { Slot, Workspace } from "@/lib/demo/model";
import {
  addDays,
  daysBetween,
  formatDate,
  formatDuration,
  formatTime,
  hasFreeSlot,
  planSegments,
  shopTime,
  slotsOn,
  timezoneLabel,
  weekdayOf,
} from "@/lib/demo/schedule";
import { cn } from "@/lib/utils";
import { IconButton } from "./ui";

const monthStart = (date: string) => `${date.slice(0, 7)}-01`;
const nextMonth = (month: string) => monthStart(addDays(month, 32));

/**
 * Day and time chooser, used by the booking form and by the shop when it confirms or moves an
 * appointment. It only offers what the workspace's hours, capacity and existing bookings allow.
 */
export function SlotPicker({
  ws,
  minutes,
  value,
  onChange,
  except,
  customer = false,
}: {
  ws: Workspace;
  minutes: number;
  value: Slot | null;
  onChange: (slot: Slot) => void;
  /** The booking being moved; its own time counts as free. */
  except?: string;
  /** Applies the notice period and booking window customers have to respect. */
  customer?: boolean;
}) {
  const [now] = useState(() => new Date());
  const today = shopTime(ws.settings.timezone, now).date;
  const last = addDays(today, customer ? ws.settings.maxDaysAhead : 180);
  const check = useMemo(() => ({ customer, ...(except ? { except } : {}) }), [customer, except]);

  const first = useMemo(() => {
    for (let date = today; date <= last; date = addDays(date, 1))
      if (hasFreeSlot(ws, date, minutes, now, check)) return date;
    return today;
  }, [ws, minutes, now, check, today, last]);
  const [picked, setPicked] = useState<string | null>(null);
  const day = picked ?? (value && value.date >= today ? value.date : first);
  const [shownMonth, setShownMonth] = useState<string | null>(null);
  const month = shownMonth ?? monthStart(day);

  const days = useMemo(
    () =>
      Array.from({ length: daysBetween(month, nextMonth(month)) }, (_, index) => {
        const date = addDays(month, index);
        const open = date >= today && date <= last && hasFreeSlot(ws, date, minutes, now, check);
        return { date, open };
      }),
    [month, ws, minutes, now, check, today, last],
  );
  const slots = slotsOn(ws, day, minutes, now, check);
  const segments = value ? planSegments(ws.settings, value, minutes) : null;
  const end = segments?.at(-1);

  return (
    <div>
      <div className="grid gap-6 sm:grid-cols-[17.5rem_minmax(0,1fr)]">
        <div>
          <div className="flex items-center justify-between">
            <p aria-live="polite" className="pl-1 font-medium">
              {formatDate(month, { month: "long", year: "numeric" })}
            </p>
            <div className="flex">
              <IconButton
                label="Previous month"
                icon={ChevronLeft}
                disabled={month <= monthStart(today)}
                onClick={() => setShownMonth(monthStart(addDays(month, -1)))}
              />
              <IconButton
                label="Next month"
                icon={ChevronRight}
                disabled={nextMonth(month) > last}
                onClick={() => setShownMonth(nextMonth(month))}
              />
            </div>
          </div>
          <div
            aria-hidden="true"
            className="mt-1 grid grid-cols-7 text-center text-[0.75rem] text-muted-foreground"
          >
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((name) => (
              <span key={name} className="py-1.5">
                {name}
              </span>
            ))}
          </div>
          <div role="group" aria-label="Day" className="grid grid-cols-7 gap-1">
            {days.map(({ date, open }, index) => (
              <button
                key={date}
                type="button"
                disabled={!open}
                aria-pressed={date === day}
                aria-label={formatDate(date, { weekday: "long", month: "long", day: "numeric" })}
                onClick={() => setPicked(date)}
                style={index === 0 ? { gridColumnStart: weekdayOf(date) + 1 } : undefined}
                className={cn(
                  "h-11 rounded-md text-[0.875rem] transition-colors duration-200 pointer-fine:h-9",
                  date === day && open
                    ? "bg-accent font-medium text-white"
                    : open
                      ? "bg-selected font-medium text-info-ink hover:bg-[#d6e5ff]"
                      : "text-[#8593a6]",
                )}
              >
                {Number(date.slice(8))}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="flex min-h-11 items-center font-medium pointer-fine:min-h-10">
            {formatDate(day, { weekday: "long", month: "long", day: "numeric" })}
          </p>
          {slots.length === 0 ? (
            <p className="mt-2 text-muted-foreground">
              No start time fits this work on that day. Choose a highlighted day.
            </p>
          ) : (
            <div
              role="group"
              aria-label="Start time"
              className="mt-2 grid grid-cols-3 gap-2 p-0.5 sm:max-h-[17rem] sm:overflow-y-auto"
            >
              {slots.map(({ start, free }) => {
                const on = value?.date === day && value.start === start;
                return (
                  <button
                    key={start}
                    type="button"
                    disabled={!free}
                    aria-pressed={on}
                    onClick={() => onChange({ date: day, start })}
                    className={cn(
                      "min-h-11 rounded-md border text-[0.8125rem] font-medium transition-colors duration-200 pointer-fine:min-h-10",
                      on
                        ? "border-accent bg-accent text-white"
                        : free
                          ? "border-border hover:border-accent hover:bg-selected"
                          : "border-transparent bg-secondary font-normal text-[#76859a] line-through",
                    )}
                  >
                    {formatTime(start)}
                    {!free && <span className="sr-only"> not available</span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
      <p className="mt-4 text-[0.8125rem] text-muted-foreground">
        {value && end
          ? `Takes about ${formatDuration(minutes)}, until ${
              end.date === value.date ? "" : `${formatDate(end.date)}, `
            }${formatTime(end.end)}. `
          : `Takes about ${formatDuration(minutes)}. `}
        Times are in {timezoneLabel(ws.settings.timezone)}.
      </p>
    </div>
  );
}
