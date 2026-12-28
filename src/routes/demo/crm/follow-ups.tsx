import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCheck } from "lucide-react";
import { useState } from "react";
import { DueText, FollowUpActions } from "@/components/demo/follow-up-actions";
import { MessageList } from "@/components/demo/records";
import { Card, Dialog, Empty, inputClass, PageTitle, Segments } from "@/components/demo/ui";
import { useWorkspace } from "@/components/demo/workspace";
import { FOLLOW_UP_TEXT } from "@/lib/demo/actions";
import { FOLLOW_UP_TYPES, type FollowUpType } from "@/lib/demo/model";
import { followUpRows, vehicleName, type FollowUpRow } from "@/lib/demo/views";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/demo/crm/follow-ups")({ component: FollowUps });

type Show = "due" | "upcoming" | "closed";

function FollowUps() {
  const { ws, now } = useWorkspace();
  const [show, setShow] = useState<Show>("due");
  const [type, setType] = useState<FollowUpType | "">("");
  const [history, setHistory] = useState<FollowUpRow | null>(null);
  const group = (r: FollowUpRow): Show =>
    r.followUp.status !== "pending" ? "closed" : r.dueNow ? "due" : "upcoming";
  const all = followUpRows(ws, now).filter((r) => !type || r.followUp.type === type);
  const count = (s: Show) => all.filter((r) => group(r) === s).length;
  const rows = all.filter((r) => group(r) === show);
  if (show === "closed")
    rows.sort((a, b) => (b.followUp.resolvedAt ?? "").localeCompare(a.followUp.resolvedAt ?? ""));

  return (
    <>
      <PageTitle
        title="Follow-ups"
        intro="Created and closed by the bookings themselves: a new request, a sent quote or a finished job each plan the next one."
      />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Segments
          label="Show follow-ups"
          value={show}
          onChange={setShow}
          options={[
            { value: "due", label: `Due (${count("due")})` },
            { value: "upcoming", label: `Upcoming (${count("upcoming")})` },
            { value: "closed", label: `Closed (${count("closed")})` },
          ]}
        />
        <select
          aria-label="Follow-up type"
          value={type}
          onChange={(e) => setType(e.target.value as FollowUpType | "")}
          className={cn(inputClass, "sm:w-64")}
        >
          <option value="">All types</option>
          {FOLLOW_UP_TYPES.map((t) => (
            <option key={t} value={t}>
              {FOLLOW_UP_TEXT[t]}
            </option>
          ))}
        </select>
      </div>
      <Card>
        {rows.length === 0 ? (
          <Empty icon={CheckCheck} title={show === "due" ? "Nothing is due" : "Nothing here"}>
            {show === "due" ? "New ones appear here on their due date." : "Try another type."}
          </Empty>
        ) : (
          <ul>
            {rows.map((r) => (
              <li
                key={r.followUp.id}
                className="grid gap-x-5 gap-y-1 border-t border-line px-4 py-3.5 first:border-t-0 sm:px-5 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1.3fr)_9rem_auto] md:items-center"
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
                <div className="flex flex-wrap items-center gap-1 md:justify-end">
                  <button
                    type="button"
                    onClick={() => setHistory(r)}
                    className="min-h-11 rounded-md px-2.5 text-[0.8125rem] font-medium text-info-ink hover:bg-secondary pointer-fine:min-h-10"
                  >
                    History<span className="sr-only"> with {r.customer.name}</span>
                  </button>
                  <FollowUpActions row={r} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
      {history && (
        <Dialog
          title={`Messages with ${history.customer.name}`}
          intro="Simulated messages recorded for this customer."
          onClose={() => setHistory(null)}
          wide
        >
          <div className="rounded-lg border border-line">
            <MessageList
              messages={ws.messages.filter((m) => m.customerId === history.customer.id)}
            />
          </div>
        </Dialog>
      )}
    </>
  );
}
