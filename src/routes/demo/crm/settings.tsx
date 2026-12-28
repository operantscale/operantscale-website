import { createFileRoute } from "@tanstack/react-router";
import { useSettings } from "@/components/demo/settings-form";
import { Field, inputClass, PageTitle, Panel, Switch } from "@/components/demo/ui";
import { Tabs } from "@/components/demo/tabs";
import type { DayHours, Settings } from "@/lib/demo/model";
import { formatTime } from "@/lib/demo/schedule";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/demo/crm/settings")({ component: BookingSettings });

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONDAY_FIRST = [1, 2, 3, 4, 5, 6, 0];
const TIMES = Array.from({ length: 48 }, (_, n) => n * 30);

function BookingSettings() {
  const { form, set, bar } = useSettings(
    "hours",
    "slotStep",
    "bufferMinutes",
    "capacity",
    "minNoticeHours",
    "maxDaysAhead",
    "holdRequests",
  );
  const setDay = (day: number, change: Partial<DayHours>) =>
    set({ hours: form.hours.map((h, index) => (index === day ? { ...h, ...change } : h)) });
  const choose = <K extends keyof typeof form & keyof Settings>(
    key: K,
    label: string,
    hint: string,
    options: readonly (readonly [number, string])[],
  ) => (
    <Field label={label} hint={hint}>
      {(props) => (
        <select
          {...props}
          value={Number(form[key])}
          onChange={(e) => set({ [key]: Number(e.target.value) } as never)}
          className={inputClass}
        >
          {options.map(([value, text]) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </select>
      )}
    </Field>
  );

  return (
    <>
      <PageTitle
        title="Settings"
        intro="These decide which times customers can choose. Appointments that are already booked stay where they are."
        actions={<Tabs of="Settings" current="/demo/crm/settings" />}
      />
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Panel title="Opening hours">
          <ul>
            {MONDAY_FIRST.map((day) => {
              const hours = form.hours[day];
              const name = DAYS[day] ?? "";
              if (!hours) return null;
              return (
                <li
                  key={day}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 border-t border-line px-4 py-2.5 first:border-t-0 sm:grid-cols-[11rem_minmax(0,1fr)] sm:px-5"
                >
                  <Switch
                    label={name}
                    checked={!hours.closed}
                    onChange={(open) => setDay(day, { closed: !open })}
                  />
                  {hours.closed ? (
                    <span className="flex min-h-10 items-center text-muted-foreground max-sm:hidden">
                      Closed
                    </span>
                  ) : (
                    <div className="flex items-center gap-2 max-sm:col-span-2">
                      {(["open", "close"] as const).map((end) => (
                        <select
                          key={end}
                          aria-label={`${name} ${end === "open" ? "opening" : "closing"} time`}
                          value={hours[end]}
                          onChange={(e) => setDay(day, { [end]: Number(e.target.value) })}
                          className={cn(inputClass, "min-w-0")}
                        >
                          {TIMES.filter((t) =>
                            end === "open" ? t < hours.close : t > hours.open,
                          ).map((t) => (
                            <option key={t} value={t}>
                              {formatTime(t)}
                            </option>
                          ))}
                        </select>
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </Panel>
        <Panel title="Availability">
          <div className="grid gap-5 p-4 sm:grid-cols-2 sm:p-5">
            {choose("capacity", "Vehicles at the same time", "How many jobs can overlap.", [
              [1, "1 vehicle"],
              [2, "2 vehicles"],
              [3, "3 vehicles"],
              [4, "4 vehicles"],
              [5, "5 vehicles"],
            ])}
            {choose("bufferMinutes", "Time between jobs", "For clean-up and handover.", [
              [0, "None"],
              [15, "15 minutes"],
              [30, "30 minutes"],
              [45, "45 minutes"],
              [60, "1 hour"],
            ])}
            {choose("slotStep", "Start times every", "Spacing of the times offered.", [
              [15, "15 minutes"],
              [30, "30 minutes"],
              [60, "1 hour"],
            ])}
            {choose("minNoticeHours", "Notice needed", "The soonest a customer can book.", [
              [0, "None"],
              [2, "2 hours"],
              [4, "4 hours"],
              [24, "1 day"],
              [48, "2 days"],
            ])}
            {choose("maxDaysAhead", "Bookable ahead", "The furthest a customer can book.", [
              [14, "2 weeks"],
              [30, "30 days"],
              [45, "45 days"],
              [90, "90 days"],
            ])}
          </div>
          <div className="border-t border-line px-4 py-2.5 sm:px-5">
            <Switch
              label="Hold requested times"
              hint="A requested time is kept for that customer until you confirm or cancel it."
              checked={form.holdRequests}
              onChange={(holdRequests) => set({ holdRequests })}
            />
          </div>
        </Panel>
      </div>
      {bar}
    </>
  );
}
