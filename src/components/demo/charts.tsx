import { useId, useState } from "react";
import { formatDate } from "@/lib/demo/schedule";
import type { Count } from "@/lib/demo/views";
import { cn } from "@/lib/utils";

/*
 * One measure per chart, so one colour and no legend. The numbers are always readable without the
 * colour or a pointer: bars carry their value, and columns have a table behind them.
 */

/** Horizontal bars for named groups, each with its value at the end. */
export function BarList({ items, unit }: { items: readonly Count[]; unit: string }) {
  const most = Math.max(1, ...items.map((item) => item.value));
  return (
    <ul className="space-y-3">
      {items.map(({ label, value }) => (
        <li key={label}>
          <div className="flex justify-between gap-3 text-[0.8125rem]">
            <span>{label}</span>
            <span className="font-medium tabular-nums">
              {value}
              <span className="sr-only"> {unit}</span>
            </span>
          </div>
          <div aria-hidden="true" className="mt-1.5 h-2 rounded-r bg-secondary">
            <div
              className="h-full rounded-r bg-accent transition-[width] duration-300 ease-[var(--ease-out)]"
              style={{ width: `${(value / most) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

const day: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" };

/** Weekly columns. Pointing at or focusing the chart reads out one week at a time. */
export function WeeklyColumns({ items, unit }: { items: readonly Count[]; unit: string }) {
  const id = useId();
  const [active, setActive] = useState<number | null>(null);
  const most = Math.max(1, ...items.map((item) => item.value));
  const top = most <= 4 ? most : Math.ceil(most / 2) * 2;
  const shown = active === null ? undefined : items[active];
  const middle = Math.floor((items.length - 1) / 2);
  return (
    <div>
      <p id={id} aria-live="polite" className="min-h-5 text-[0.8125rem] text-muted-foreground">
        {shown ? (
          <>
            Week of {formatDate(shown.label, day)}:{" "}
            <span className="font-medium text-foreground tabular-nums">
              {shown.value} {unit}
            </span>
          </>
        ) : (
          `Weekly ${unit}. Pick a week to see its number.`
        )}
      </p>
      <div className="mt-3 grid grid-cols-[1.5rem_minmax(0,1fr)] gap-2">
        <div
          aria-hidden="true"
          className="flex h-40 flex-col justify-between text-right text-[0.75rem] leading-none text-muted-foreground tabular-nums"
        >
          <span>{top}</span>
          <span>0</span>
        </div>
        <div
          role="group"
          aria-label={`Weekly ${unit}. Use the arrow keys to read each week.`}
          aria-describedby={id}
          tabIndex={0}
          onKeyDown={(event) => {
            const move = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
            if (!move) return;
            event.preventDefault();
            setActive((now) =>
              Math.min(
                items.length - 1,
                Math.max(0, (now ?? (move > 0 ? -1 : items.length)) + move),
              ),
            );
          }}
          onBlur={() => setActive(null)}
          onPointerLeave={(event) => event.pointerType === "mouse" && setActive(null)}
          className="flex h-40 items-end border-y border-line border-b-border"
        >
          {items.map((item, index) => (
            <div
              key={item.label}
              onPointerEnter={() => setActive(index)}
              onPointerDown={() => setActive(index)}
              className="flex h-full min-w-0 flex-1 items-end justify-center px-px"
            >
              <div
                className={cn(
                  "w-full max-w-6 rounded-t transition-[background-color,height] duration-200",
                  active === null || active === index ? "bg-accent" : "bg-[#a9c8ff]",
                )}
                style={{ height: `${(item.value / top) * 100}%` }}
              />
            </div>
          ))}
        </div>
        <span />
        <div
          aria-hidden="true"
          className="flex justify-between text-[0.75rem] text-muted-foreground"
        >
          {[0, middle, items.length - 1]
            .filter((n, index, all) => all.indexOf(n) === index)
            .map((n) => (
              <span key={n}>{formatDate(items[n]?.label ?? "", day)}</span>
            ))}
        </div>
      </div>
      <details className="mt-3 text-[0.8125rem]">
        <summary className="inline-flex min-h-9 cursor-pointer items-center rounded-md text-muted-foreground hover:text-foreground">
          Show as a table
        </summary>
        <table className="mt-1 w-full max-w-xs">
          <thead>
            <tr className="text-muted-foreground">
              <th scope="col" className="py-1 text-left font-normal">
                Week of
              </th>
              <th scope="col" className="py-1 text-right font-normal first-letter:uppercase">
                {unit}
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.label} className="border-t border-line">
                <td className="py-1">{formatDate(item.label, day)}</td>
                <td className="py-1 text-right tabular-nums">{item.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
