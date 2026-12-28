import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarCheck, CalendarClock, MessageSquareText, XCircle } from "lucide-react";
import { useState } from "react";
import { CancelDialog, TimeDialog } from "@/components/demo/booking-actions";
import { DueText, FollowUpActions } from "@/components/demo/follow-up-actions";
import { MessageDialog } from "@/components/demo/message-dialog";
import { ActionBar, NextActionButton } from "@/components/demo/next-action";
import { NotInDemo } from "@/components/demo/not-in-demo";
import { ActivityList, MessageList, NotesList, PhotoGrid } from "@/components/demo/records";
import { Badge, Button, demoButton, Facts, Fold, PageTitle, Panel } from "@/components/demo/ui";
import { useWorkspace } from "@/components/demo/workspace";
import { FOLLOW_UP_TEXT } from "@/lib/demo/actions";
import { SIZES, sumMinutes, sumPrice, VEHICLE_TYPES } from "@/lib/demo/catalogue";
import { isLocked, isOpen } from "@/lib/demo/model";
import { formatDuration, formatSlot } from "@/lib/demo/schedule";
import {
  activityOf,
  bookingRows,
  followUpRows,
  nextAction,
  PREFERS,
  QUOTE,
  quoteStatus,
  STATUS,
  vehicleName,
  type Stage,
} from "@/lib/demo/views";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/demo/crm/bookings/$bookingId")({ component: RequestPage });

const text =
  "inline-flex min-h-11 items-center font-medium text-info-ink underline-offset-2 hover:underline pointer-fine:min-h-9";

/** How far a request has come. A cancelled one has left the path, so it shows none. */
function Progress({ stage, label }: { stage: Stage; label: string }) {
  const path: Stage[] = ["new", "reviewing", "quote_sent", "confirmed", "completed"];
  const at = path.indexOf(stage);
  if (at === -1) return null;
  return (
    <div>
      <div aria-hidden="true" className="grid grid-cols-5 gap-1">
        {path.map((s, index) => (
          <span
            key={s}
            className={cn(
              "h-1.5 rounded-full transition-colors duration-200",
              index <= at ? "bg-accent" : "bg-[#dbe3ee]",
            )}
          />
        ))}
      </div>
      <p className="mt-2 text-[0.8125rem] text-muted-foreground">
        Step {at + 1} of {path.length}: {label}
      </p>
    </div>
  );
}

function RequestPage() {
  const { bookingId } = Route.useParams();
  const { ws, now, today, money } = useWorkspace();
  const [open, setOpen] = useState<"confirm" | "move" | "cancel" | "message" | null>(null);
  const row = bookingRows(ws).find((r) => r.booking.id === bookingId);
  if (!row) return <NotInDemo what="request" to="/demo/crm/bookings" />;

  const { booking, customer, vehicle, quote } = row;
  const status = STATUS[booking.status];
  const next = nextAction(ws, row, now);
  // Reviewing and confirming are the "Next step" already.
  const tasks = followUpRows(ws, now).filter(
    ({ booking: { id }, followUp: { status, type } }) =>
      id === booking.id &&
      status === "pending" &&
      type !== "new_enquiry" &&
      type !== "confirmation",
  );
  const messages = ws.messages.filter((m) => m.bookingId === booking.id);
  const quoteState = quote ? QUOTE[quoteStatus(quote, today)] : null;
  const close = () => setOpen(null);

  return (
    <>
      <PageTitle
        back={{ to: "/demo/crm/bookings", label: "All requests" }}
        title={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            {customer.name}
            <Badge tone={status.tone}>{status.label}</Badge>
          </span>
        }
        intro={`${booking.ref}, ${vehicleName(vehicle)}`}
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <Panel
          title="Next step"
          className="xl:sticky xl:top-[5.25rem] xl:col-start-2 xl:row-start-1"
        >
          <div className="space-y-4 p-4 sm:p-5">
            <Progress stage={status.stage} label={status.label} />
            <p>{next?.hint ?? "This job is finished and there is nothing left to follow up."}</p>
            <ActionBar>
              <NextActionButton row={row} />
            </ActionBar>
            <details className="group border-t border-line pt-1">
              <summary className="flex min-h-11 cursor-pointer items-center font-medium text-info-ink underline-offset-2 hover:underline">
                More actions
              </summary>
              <div className="grid gap-2 pt-1 *:justify-start">
                <Button variant="secondary" onClick={() => setOpen("message")}>
                  <MessageSquareText aria-hidden="true" className="size-4" />
                  Message customer
                </Button>
                {isOpen(booking) && next?.kind !== "confirm" && (
                  <Button variant="secondary" onClick={() => setOpen("confirm")}>
                    <CalendarCheck aria-hidden="true" className="size-4" />
                    Confirm without waiting for a quote
                  </Button>
                )}
                {!isLocked(booking) && (
                  <Button variant="secondary" onClick={() => setOpen("cancel")}>
                    <XCircle aria-hidden="true" className="size-4" />
                    Cancel request
                  </Button>
                )}
              </div>
            </details>
          </div>
        </Panel>

        <div className="grid min-w-0 gap-5 xl:col-start-1 xl:row-start-1">
          <Panel
            title="Customer"
            action={
              <Link
                to="/demo/crm/customers/$customerId"
                params={{ customerId: customer.id }}
                className={text}
              >
                Open customer
              </Link>
            }
          >
            <div className="p-4 sm:p-5">
              <Facts
                className="sm:grid-cols-3"
                items={[
                  ["Name", customer.name],
                  ["Phone", customer.phone],
                  ["Prefers", PREFERS[customer.preference]],
                  ["Email", customer.email, "wide"],
                ]}
              />
            </div>
          </Panel>

          <Panel title="Vehicle">
            <div className="p-4 sm:p-5">
              <Facts
                className="md:grid-cols-4"
                items={[
                  ["Make and model", `${vehicle.make} ${vehicle.model}`],
                  ["Year", vehicle.year],
                  ["Type", VEHICLE_TYPES.find((t) => t.id === vehicle.type)?.label],
                  ["Size", SIZES.find((s) => s.id === vehicle.size)?.label],
                  ...(vehicle.notes ? [["Condition", vehicle.notes, "wide"] as const] : []),
                ]}
              />
              {booking.photos.length > 0 ? (
                <div className="mt-5">
                  <PhotoGrid photos={booking.photos} />
                </div>
              ) : (
                <p className="mt-4 text-[0.8125rem] text-muted-foreground">
                  No photos were added to this request.
                </p>
              )}
            </div>
          </Panel>

          <Panel
            title="Requested service"
            action={
              quote ? (
                <Link
                  to="/demo/crm/quotes/$quoteId"
                  params={{ quoteId: quote.id }}
                  className={text}
                >
                  Open quote {quote.ref}
                </Link>
              ) : isOpen(booking) ? (
                <Link
                  to="/demo/crm/quotes/new"
                  search={{ booking: booking.id }}
                  className={demoButton("secondary", "px-3")}
                >
                  Create quote
                </Link>
              ) : null
            }
          >
            <div className="p-4 sm:p-5">
              <ul className="space-y-2">
                {booking.lines.map((line) => (
                  <li key={line.id} className="flex justify-between gap-4">
                    <span>
                      {line.name}
                      {line.kind === "addon" && (
                        <span className="text-muted-foreground"> (add-on)</span>
                      )}
                    </span>
                    <span className="tabular-nums">{money(line.price)}</span>
                  </li>
                ))}
              </ul>
              <dl className="mt-4 space-y-1.5 border-t border-line pt-3">
                <div className="flex justify-between gap-4">
                  <dt>Estimated starting price</dt>
                  <dd className="font-medium tabular-nums">{money(sumPrice(booking.lines))}</dd>
                </div>
                {quote && quoteState && (
                  <div className="flex justify-between gap-4">
                    <dt className="flex items-center gap-2">
                      Quote {quote.ref} <Badge tone={quoteState.tone}>{quoteState.label}</Badge>
                    </dt>
                    <dd className="font-semibold tabular-nums">{money(sumPrice(quote.lines))}</dd>
                  </div>
                )}
              </dl>
              {booking.notes && (
                <div className="mt-4 rounded-lg bg-background px-3.5 py-3">
                  <p className="text-[0.8125rem] text-muted-foreground">Note from the customer</p>
                  <p className="mt-0.5 break-words whitespace-pre-line">{booking.notes}</p>
                </div>
              )}
              <p className="mt-3 text-[0.8125rem] text-muted-foreground">
                Sample prices, for illustration.
              </p>
            </div>
          </Panel>

          <Panel
            title="Appointment"
            action={
              !isLocked(booking) && (
                <Button variant="secondary" className="px-3" onClick={() => setOpen("move")}>
                  <CalendarClock aria-hidden="true" className="size-4" />
                  {booking.confirmed ? "Reschedule" : "Change time"}
                </Button>
              )
            }
          >
            <div className="p-4 sm:p-5">
              <Facts
                className="md:grid-cols-3"
                items={[
                  ["Preferred date and time", formatSlot(booking.requested)],
                  [
                    "Confirmed for",
                    booking.confirmed ? (
                      <span className="font-medium">{formatSlot(booking.confirmed)}</span>
                    ) : (
                      <span className="text-warning-ink">Not confirmed yet</span>
                    ),
                  ],
                  ["Estimated work", formatDuration(sumMinutes(booking.lines) || row.when.minutes)],
                ]}
              />
            </div>
          </Panel>

          {tasks.length > 0 && (
            <Panel title="Tasks">
              <ul>
                {tasks.map((task) => (
                  <li
                    key={task.followUp.id}
                    className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-line px-4 py-3 first:border-t-0 sm:px-5"
                  >
                    <p>
                      <span className="block font-medium">
                        {FOLLOW_UP_TEXT[task.followUp.type]}
                      </span>
                      <span className="text-[0.8125rem]">
                        <DueText row={task} />
                      </span>
                    </p>
                    <FollowUpActions row={task} />
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          <Panel title="Internal notes">
            <div className="p-4 sm:p-5">
              <NotesList
                notes={ws.notes.filter((n) => n.bookingId === booking.id)}
                customerId={customer.id}
                bookingId={booking.id}
              />
            </div>
          </Panel>
          <Fold title={`Messages (${messages.length})`}>
            <MessageList messages={messages} />
          </Fold>
          <Fold title="Recent activity">
            <div className="p-4 sm:p-5">
              <ActivityList items={activityOf(ws, { bookingId: booking.id })} />
            </div>
          </Fold>
        </div>
      </div>

      {open === "confirm" && <TimeDialog booking={booking} mode="confirm" onClose={close} />}
      {open === "move" && <TimeDialog booking={booking} mode="move" onClose={close} />}
      {open === "cancel" && <CancelDialog booking={booking} onClose={close} />}
      {open === "message" && (
        <MessageDialog
          row={row}
          template={
            booking.status === "confirmed"
              ? "confirmation"
              : booking.status === "completed"
                ? "after_service"
                : "received"
          }
          onClose={close}
        />
      )}
    </>
  );
}
