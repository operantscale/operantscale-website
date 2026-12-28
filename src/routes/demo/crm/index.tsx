import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, CheckCheck } from "lucide-react";
import type { ReactNode } from "react";
import { DueText, FollowUpActions } from "@/components/demo/follow-up-actions";
import { NextActionButton } from "@/components/demo/next-action";
import { ActivityList } from "@/components/demo/records";
import { Badge, Card, Empty, PageTitle, Panel } from "@/components/demo/ui";
import { useWorkspace } from "@/components/demo/workspace";
import { FOLLOW_UP_TEXT } from "@/lib/demo/actions";
import { formatDate, formatTime, timezoneLabel } from "@/lib/demo/schedule";
import {
  activityOf,
  appointmentsOn,
  attention,
  followUpRows,
  kpis,
  nextAction,
  STATUS,
  vehicleName,
} from "@/lib/demo/views";

export const Route = createFileRoute("/demo/crm/")({ component: Home });

const more =
  "inline-flex min-h-11 min-w-11 items-center justify-end gap-1 text-[0.8125rem] font-medium text-info-ink hover:underline pointer-fine:min-h-9";
/** The tap area reaches past the text on touch screens, without moving anything. */
const nameLink =
  "-my-3 inline-flex min-h-11 min-w-11 items-center font-medium underline-offset-2 hover:underline pointer-fine:my-0 pointer-fine:min-h-6";

/** Figures that open the records they count. */
const figure =
  "flex items-baseline gap-2.5 rounded-lg px-3 py-2.5 transition-colors duration-200 hover:bg-background sm:px-4";
const Figure = ({ value, children }: { value: number; children: ReactNode }) => (
  <>
    <span className="text-[1.375rem] leading-none font-semibold tabular-nums">{value}</span>
    <span className="leading-snug text-muted-foreground">{children}</span>
  </>
);

function Home() {
  const { ws, now, today } = useWorkspace();
  const k = kpis(ws, now);
  const waiting = attention(ws, now);
  const schedule = appointmentsOn(ws, today);
  // A task about a request that is already listed above would show the same work twice.
  const listed = new Set([...waiting, ...schedule].map((row) => row.booking.id));
  const tasks = followUpRows(ws, now)
    .filter((row) => row.followUp.status === "pending" && !listed.has(row.booking.id))
    .slice(0, 4);

  return (
    <>
      <PageTitle
        title="Home"
        intro={`${formatDate(today, { weekday: "long", month: "long", day: "numeric" })}, ${timezoneLabel(ws.settings.timezone)}.`}
      />
      <Card className="grid grid-cols-2 gap-0.5 p-1.5 xl:grid-cols-4">
        <Link to="/demo/crm/bookings" search={{ status: "new" }} className={figure}>
          <Figure value={k.newRequests}>New requests</Figure>
        </Link>
        <Link to="/demo/crm/calendar" search={{ view: "day" }} className={figure}>
          <Figure value={k.today}>Appointments today</Figure>
        </Link>
        <Link to="/demo/crm/quotes" search={{ status: "waiting" }} className={figure}>
          <Figure value={k.quotesWaiting}>Quotes awaiting response</Figure>
        </Link>
        <Link to="/demo/crm/follow-ups" className={figure}>
          <Figure value={k.tasksDue}>Tasks due</Figure>
        </Link>
      </Card>

      <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Panel
          title="Needs your attention"
          action={
            <Link to="/demo/crm/bookings" className={more}>
              All requests <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
          }
        >
          {waiting.length === 0 ? (
            <Empty icon={CheckCheck} title="You're up to date">
              New requests and quotes to follow up appear here.
            </Empty>
          ) : (
            <ul>
              {waiting.slice(0, 7).map((row) => (
                <li
                  key={row.booking.id}
                  className="flex flex-col gap-3 border-t border-line px-4 py-4 first:border-t-0 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-5"
                >
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <Link
                        to="/demo/crm/bookings/$bookingId"
                        params={{ bookingId: row.booking.id }}
                        className={nameLink}
                      >
                        {row.customer.name}
                      </Link>
                      <Badge tone={STATUS[row.booking.status].tone}>
                        {STATUS[row.booking.status].label}
                      </Badge>
                    </p>
                    <p className="mt-1">
                      {row.services}, {vehicleName(row.vehicle)}
                    </p>
                    <p className="mt-0.5 text-[0.8125rem] text-muted-foreground">
                      {nextAction(ws, row, now)?.hint}
                    </p>
                  </div>
                  <NextActionButton
                    row={row}
                    variant="secondary"
                    className="shrink-0 text-info-ink sm:min-w-44"
                  />
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <div className="grid gap-5 md:max-xl:grid-cols-2">
          <Panel title="Today's appointments">
            {schedule.length === 0 ? (
              <Empty icon={CalendarDays} title="Nothing booked today">
                Confirmed appointments for today appear here.
              </Empty>
            ) : (
              <ol>
                {schedule.map((row) => (
                  <li
                    key={row.booking.id}
                    className="flex gap-4 border-t border-line px-4 py-3.5 first:border-t-0 sm:px-5"
                  >
                    <span className="w-[4.25rem] shrink-0 font-medium tabular-nums">
                      {formatTime(row.start)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <Link
                        to="/demo/crm/bookings/$bookingId"
                        params={{ bookingId: row.booking.id }}
                        className={nameLink}
                      >
                        {row.customer.name}
                      </Link>
                      <p className="text-[0.8125rem] text-muted-foreground">
                        {vehicleName(row.vehicle)}, {row.services}
                      </p>
                      {row.booking.status === "confirmed" ? (
                        <NextActionButton
                          row={row}
                          variant="secondary"
                          className="mt-2 px-3 text-info-ink"
                        />
                      ) : (
                        <p className="mt-1.5">
                          <Badge tone="success">Completed</Badge>
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </Panel>
          <Panel
            title="Upcoming tasks"
            action={
              <Link to="/demo/crm/follow-ups" className={more}>
                All tasks <ArrowRight aria-hidden="true" className="size-3.5" />
              </Link>
            }
          >
            {tasks.length === 0 ? (
              <Empty icon={CheckCheck} title="No other tasks" />
            ) : (
              <ul>
                {tasks.map((row) => (
                  <li
                    key={row.followUp.id}
                    className="border-t border-line px-4 py-3 first:border-t-0 sm:px-5"
                  >
                    <p className="font-medium">{FOLLOW_UP_TEXT[row.followUp.type]}</p>
                    <p className="text-[0.8125rem] text-muted-foreground">
                      {row.customer.name}, {vehicleName(row.vehicle)}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 text-[0.8125rem] whitespace-nowrap">
                      <DueText row={row} />
                      <FollowUpActions row={row} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title="Recent activity" className="md:max-xl:col-span-2">
            <div className="px-4 py-4 sm:px-5">
              <ActivityList items={activityOf(ws).slice(0, 5)} linked />
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
