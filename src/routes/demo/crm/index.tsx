import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  CheckCheck,
  ClipboardList,
  FileClock,
  Inbox,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { BookingsTable } from "@/components/demo/bookings-table";
import { WeeklyColumns } from "@/components/demo/charts";
import { DueText, FollowUpActions } from "@/components/demo/follow-up-actions";
import { ActivityList } from "@/components/demo/records";
import { Badge, Empty, PageTitle, Panel } from "@/components/demo/ui";
import { useWorkspace } from "@/components/demo/workspace";
import { FOLLOW_UP_TEXT } from "@/lib/demo/actions";
import { formatDate, formatTime, timezoneLabel } from "@/lib/demo/schedule";
import {
  activityOf,
  appointmentsOn,
  bookingRows,
  followUpRows,
  kpis,
  report,
  STATUS,
  vehicleName,
} from "@/lib/demo/views";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/demo/crm/")({ component: Overview });

const more =
  "inline-flex min-h-11 min-w-11 items-center justify-end gap-1 text-[0.8125rem] font-medium text-info-ink hover:underline pointer-fine:min-h-9";

function Kpi({
  icon: Icon,
  label,
  value,
  note,
  children,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  note: string;
  /** The link that opens the records behind the number. */
  children: (className: string, content: ReactNode) => ReactNode;
}) {
  return children(
    "group flex flex-col rounded-xl border border-border bg-card p-4 shadow-[var(--card-shadow)] transition-[border-color] duration-200 hover:border-accent sm:p-5",
    <>
      <span className="flex flex-1 items-start justify-between gap-2">
        <span className="text-[0.8125rem] leading-snug text-muted-foreground sm:text-[0.875rem]">
          {label}
        </span>
        <Icon aria-hidden="true" className="size-[1.125rem] shrink-0 text-accent" />
      </span>
      <span key={value} className="demo-in mt-2 block text-[1.75rem] leading-none font-semibold">
        {value}
      </span>
      <span className="mt-2 block text-[0.8125rem] text-muted-foreground">{note}</span>
    </>,
  );
}

function Overview() {
  const { ws, now, today } = useWorkspace();
  const k = kpis(ws, now);
  const schedule = appointmentsOn(ws, today);
  const pending = followUpRows(ws, now).filter((row) => row.followUp.status === "pending");
  const due = pending.filter((row) => row.dueNow);
  const list = (due.length > 0 ? due : pending).slice(0, 5);
  const trend = report(ws, now, 84).volume;

  return (
    <>
      <PageTitle
        title="Overview"
        intro={`${formatDate(today, { weekday: "long", month: "long", day: "numeric" })}, ${timezoneLabel(ws.settings.timezone)}.`}
      />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Kpi icon={Inbox} label="New enquiries" value={k.newEnquiries} note="Not reviewed yet">
          {(className, content) => (
            <Link to="/demo/crm/bookings" search={{ status: "new" }} className={className}>
              {content}
            </Link>
          )}
        </Kpi>
        <Kpi
          icon={CalendarCheck}
          label="Confirmed bookings"
          value={k.confirmed}
          note="Still to be done"
        >
          {(className, content) => (
            <Link to="/demo/crm/bookings" search={{ status: "confirmed" }} className={className}>
              {content}
            </Link>
          )}
        </Kpi>
        <Kpi
          icon={FileClock}
          label="Quotes awaiting response"
          value={k.quotesWaiting}
          note="Sent, no answer yet"
        >
          {(className, content) => (
            <Link to="/demo/crm/quotes" search={{ status: "waiting" }} className={className}>
              {content}
            </Link>
          )}
        </Kpi>
        <Kpi
          icon={CalendarDays}
          label="Today's appointments"
          value={k.today}
          note="Confirmed or completed"
        >
          {(className, content) => (
            <Link to="/demo/crm/calendar" search={{ view: "day" }} className={className}>
              {content}
            </Link>
          )}
        </Kpi>
      </div>

      <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <div className="grid gap-5">
          <Panel
            title="Recent bookings"
            action={
              <Link to="/demo/crm/bookings" className={more}>
                All bookings <ArrowRight aria-hidden="true" className="size-3.5" />
              </Link>
            }
          >
            {ws.bookings.length === 0 ? (
              <Empty icon={ClipboardList} title="No bookings yet" />
            ) : (
              <BookingsTable rows={bookingRows(ws).slice(0, 6)} brief caption="Recent bookings" />
            )}
          </Panel>
          <Panel
            title="Booking requests, last 12 weeks"
            action={
              <Link to="/demo/crm/reports" className={more}>
                Reports <ArrowRight aria-hidden="true" className="size-3.5" />
              </Link>
            }
          >
            <div className="p-4 sm:p-5">
              <WeeklyColumns items={trend} unit="requests" />
            </div>
          </Panel>
        </div>

        <div className="grid gap-5 md:max-xl:grid-cols-2">
          <Panel title="Today's schedule">
            {schedule.length === 0 ? (
              <Empty icon={CalendarDays} title="Nothing booked today">
                Confirmed appointments for today appear here.
              </Empty>
            ) : (
              <ol>
                {schedule.map((row) => (
                  <li key={row.booking.id} className="border-t border-line first:border-t-0">
                    <Link
                      to="/demo/crm/bookings/$bookingId"
                      params={{ bookingId: row.booking.id }}
                      className="flex gap-4 px-4 py-3.5 transition-colors duration-200 hover:bg-background sm:px-5"
                    >
                      <span className="w-[4.5rem] shrink-0 font-medium tabular-nums">
                        {formatTime(row.start)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium">{row.customer.name}</span>
                        <span className="block text-[0.8125rem] text-muted-foreground">
                          {vehicleName(row.vehicle)}, {row.services}
                        </span>
                      </span>
                      <Badge tone={STATUS[row.booking.status].tone}>
                        {STATUS[row.booking.status].label}
                      </Badge>
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </Panel>
          <Panel
            title={due.length > 0 ? "Follow-ups due" : "Next follow-ups"}
            action={
              <Link to="/demo/crm/follow-ups" className={more}>
                All <ArrowRight aria-hidden="true" className="size-3.5" />
              </Link>
            }
          >
            {list.length === 0 ? (
              <Empty icon={CheckCheck} title="You're up to date" />
            ) : (
              <ul>
                {list.map((row, index) => (
                  <li
                    key={row.followUp.id}
                    className={cn("px-4 py-3.5 sm:px-5", index > 0 && "border-t border-line")}
                  >
                    <p className="font-medium">{FOLLOW_UP_TEXT[row.followUp.type]}</p>
                    <p className="text-[0.8125rem] text-muted-foreground">
                      <Link
                        to="/demo/crm/bookings/$bookingId"
                        params={{ bookingId: row.booking.id }}
                        className="underline underline-offset-2 hover:text-foreground"
                      >
                        {row.customer.name}, {row.booking.ref}
                      </Link>
                    </p>
                    <div className="mt-1 flex items-center justify-between gap-3 text-[0.8125rem]">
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
              <ActivityList items={activityOf(ws).slice(0, 7)} linked />
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
