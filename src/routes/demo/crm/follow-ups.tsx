import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCheck } from "lucide-react";
import { DueText, FollowUpActions } from "@/components/demo/follow-up-actions";
import { Card, Empty, Fold, PageTitle, Panel } from "@/components/demo/ui";
import { useWorkspace } from "@/components/demo/workspace";
import { FOLLOW_UP_TEXT } from "@/lib/demo/actions";
import { followUpRows, vehicleName, type FollowUpRow } from "@/lib/demo/views";

export const Route = createFileRoute("/demo/crm/follow-ups")({ component: Tasks });

function Tasks() {
  const { ws, now } = useWorkspace();
  const all = followUpRows(ws, now);
  const open = all.filter((r) => r.followUp.status === "pending");
  const overdue = open.filter((r) => r.overdue);
  const dueToday = open.filter((r) => r.dueNow && !r.overdue);
  const upcoming = open.filter((r) => !r.dueNow);
  const completed = all
    .filter((r) => r.followUp.status !== "pending")
    .sort((a, b) => (b.followUp.resolvedAt ?? "").localeCompare(a.followUp.resolvedAt ?? ""));

  return (
    <>
      <PageTitle title="Tasks & Reminders" intro="Who to get back to, and when." />
      <div className="grid gap-5">
        {open.length === 0 && (
          <Card>
            <Empty icon={CheckCheck} title="You're up to date">
              New tasks appear here as requests, quotes and jobs move along.
            </Empty>
          </Card>
        )}
        {(
          [
            ["Overdue", overdue],
            ["Due today", dueToday],
            ["Upcoming", upcoming],
          ] as const
        ).map(
          ([title, rows]) =>
            rows.length > 0 && (
              <Panel key={title} title={`${title} (${rows.length})`}>
                <TaskList rows={rows} />
              </Panel>
            ),
        )}
        {completed.length > 0 && (
          <Fold title={`Completed (${completed.length})`}>
            <TaskList rows={completed} />
          </Fold>
        )}
      </div>
    </>
  );
}

function TaskList({ rows }: { rows: readonly FollowUpRow[] }) {
  return (
    <ul>
      {rows.map((r) => (
        <li
          key={r.followUp.id}
          className="grid gap-x-5 gap-y-1 border-t border-line px-4 py-3.5 first:border-t-0 sm:px-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1.3fr)_9rem_19rem] lg:items-center"
        >
          <p className="font-medium">{FOLLOW_UP_TEXT[r.followUp.type]}</p>
          <p>
            <Link
              to="/demo/crm/bookings/$bookingId"
              params={{ bookingId: r.booking.id }}
              className="font-medium text-info-ink underline-offset-2 hover:underline"
            >
              {r.customer.name}, {r.booking.ref}
            </Link>
            <span className="block text-[0.8125rem] text-muted-foreground">
              {vehicleName(r.vehicle)}, {r.services}
            </span>
          </p>
          <p className="text-[0.8125rem]">
            <DueText row={r} />
          </p>
          <div className="flex lg:justify-end">
            <FollowUpActions row={r} />
          </div>
        </li>
      ))}
    </ul>
  );
}
