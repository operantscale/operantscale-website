import { createFileRoute, Link } from "@tanstack/react-router";
import {
  CalendarCheck,
  CalendarClock,
  CheckCheck,
  FileText,
  MessageSquareText,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { CancelDialog, TimeDialog } from "@/components/demo/booking-actions";
import { DueText, FollowUpActions } from "@/components/demo/follow-up-actions";
import { MessageDialog } from "@/components/demo/message-dialog";
import { ActivityList, MessageList, NotesList, PhotoGrid } from "@/components/demo/records";
import {
  Badge,
  Button,
  demoButton,
  Facts,
  inputClass,
  PageTitle,
  Panel,
} from "@/components/demo/ui";
import { useWorkspace } from "@/components/demo/workspace";
import { FOLLOW_UP_TEXT } from "@/lib/demo/actions";
import { SIZES, sumMinutes, sumPrice, VEHICLE_TYPES } from "@/lib/demo/catalogue";
import { act } from "@/lib/demo/client";
import { isLocked, isOpen } from "@/lib/demo/model";
import { formatDuration, formatSlot } from "@/lib/demo/schedule";
import {
  activityOf,
  bookingRows,
  followUpRows,
  QUOTE,
  quoteStatus,
  STATUS,
  vehicleName,
} from "@/lib/demo/views";
import { cn } from "@/lib/utils";
import { NotInDemo } from "@/components/demo/not-in-demo";

export const Route = createFileRoute("/demo/crm/bookings/$bookingId")({ component: BookingPage });

const PREFERS = {
  email: "Email",
  phone: "Phone call",
  sms: "Text message",
  whatsapp: "WhatsApp",
};
const text = "font-medium text-info-ink underline-offset-2 hover:underline";

function BookingPage() {
  const { bookingId } = Route.useParams();
  const { ws, now, today, money } = useWorkspace();
  const [open, setOpen] = useState<"confirm" | "move" | "cancel" | "message" | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const row = bookingRows(ws).find((r) => r.booking.id === bookingId);
  if (!row) return <NotInDemo what="booking" to="/demo/crm/bookings" />;

  const { booking, customer, vehicle, quote } = row;
  const status = STATUS[booking.status];
  const followUps = followUpRows(ws, now).filter(
    (f) => f.booking.id === booking.id && f.followUp.status === "pending",
  );
  const run = async (name: string, action: Parameters<typeof act>[0], done: string) => {
    setPending(name);
    await act(action, { done });
    setPending(null);
  };
  const quoteState = quote ? QUOTE[quoteStatus(quote, today)] : null;
  const close = () => setOpen(null);

  return (
    <>
      <PageTitle
        back={{ to: "/demo/crm/bookings", label: "All bookings" }}
        title={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            {customer.name}
            <Badge tone={status.tone}>{status.label}</Badge>
          </span>
        }
        intro={`${booking.ref}, ${vehicleName(vehicle)}`}
        actions={
          <>
            {isOpen(booking) && (
              <Button onClick={() => setOpen("confirm")}>
                <CalendarCheck aria-hidden="true" className="size-4" />
                Confirm booking
              </Button>
            )}
            {booking.status === "confirmed" && (
              <Button
                pending={pending === "complete"}
                onClick={() =>
                  void run("complete", { type: "complete_booking", bookingId }, "Booking completed")
                }
              >
                <CheckCheck aria-hidden="true" className="size-4" />
                Mark completed
              </Button>
            )}
            {!isLocked(booking) && (
              <Button variant="secondary" onClick={() => setOpen("move")}>
                <CalendarClock aria-hidden="true" className="size-4" />
                Reschedule
              </Button>
            )}
            <Button variant="secondary" onClick={() => setOpen("message")}>
              <MessageSquareText aria-hidden="true" className="size-4" />
              Message
            </Button>
            {!isLocked(booking) && (
              <Button variant="ghost" onClick={() => setOpen("cancel")}>
                <XCircle aria-hidden="true" className="size-4" />
                Cancel
              </Button>
            )}
            {booking.status === "cancelled" && (
              <Button
                variant="secondary"
                pending={pending === "reopen"}
                onClick={() =>
                  void run(
                    "reopen",
                    { type: "set_status", bookingId, status: "under_review" },
                    "Booking reopened",
                  )
                }
              >
                <RotateCcw aria-hidden="true" className="size-4" />
                Reopen
              </Button>
            )}
          </>
        }
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="grid gap-5">
          <Panel title="Appointment">
            <div className="p-4 sm:p-5">
              <Facts
                className="sm:grid-cols-3"
                items={[
                  ["Requested", formatSlot(booking.requested)],
                  [
                    "Confirmed",
                    booking.confirmed ? (
                      <span className="font-medium">{formatSlot(booking.confirmed)}</span>
                    ) : (
                      <span className="text-muted-foreground">Not confirmed yet</span>
                    ),
                  ],
                  ["Expected work", formatDuration(row.when.minutes)],
                ]}
              />
              {isOpen(booking) && (
                <div className="mt-5 max-w-xs">
                  <label htmlFor="status" className="mb-1.5 block font-medium">
                    Status
                  </label>
                  <select
                    id="status"
                    value={booking.status}
                    disabled={pending === "status"}
                    onChange={(e) =>
                      void run(
                        "status",
                        {
                          type: "set_status",
                          bookingId,
                          status: e.target.value as "under_review",
                        },
                        "Status changed",
                      )
                    }
                    className={inputClass}
                  >
                    {/* The first two only show where the booking is; other steps lead there. */}
                    {(["new", "quote_sent"] as const).map(
                      (s) =>
                        booking.status === s && (
                          <option key={s} value={s} disabled>
                            {STATUS[s].label}
                          </option>
                        ),
                    )}
                    {(["under_review", "awaiting_quote", "awaiting_confirmation"] as const).map(
                      (s) => (
                        <option key={s} value={s}>
                          {STATUS[s].label}
                        </option>
                      ),
                    )}
                  </select>
                </div>
              )}
            </div>
          </Panel>

          <Panel
            title="Services and price"
            action={
              quote ? (
                <Link
                  to="/demo/crm/quotes/$quoteId"
                  params={{ quoteId: quote.id }}
                  className={cn(text, "inline-flex min-h-11 items-center pointer-fine:min-h-9")}
                >
                  Open quote {quote.ref}
                </Link>
              ) : isOpen(booking) ? (
                <Link
                  to="/demo/crm/quotes/new"
                  search={{ booking: booking.id }}
                  className={demoButton("secondary", "px-3")}
                >
                  <FileText aria-hidden="true" className="size-4" />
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
                  <dt>Estimate at request</dt>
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
                Sample prices, for illustration. Estimated work:{" "}
                {formatDuration(sumMinutes(booking.lines))}.
              </p>
            </div>
          </Panel>

          <Panel title="Vehicle">
            <div className="p-4 sm:p-5">
              <Facts
                className="sm:grid-cols-3"
                items={[
                  ["Make and model", `${vehicle.make} ${vehicle.model}`],
                  ["Year", vehicle.year],
                  ["Type", VEHICLE_TYPES.find((t) => t.id === vehicle.type)?.label],
                  ["Size", SIZES.find((s) => s.id === vehicle.size)?.label],
                  ...(vehicle.notes ? [["Condition", vehicle.notes] as const] : []),
                ]}
              />
              <h3 className="mt-5 mb-2.5 font-medium">Photos</h3>
              {booking.photos.length > 0 ? (
                <PhotoGrid photos={booking.photos} />
              ) : (
                <p className="text-muted-foreground">No photos were added to this request.</p>
              )}
            </div>
          </Panel>

          <Panel title="Messages">
            <MessageList messages={ws.messages.filter((m) => m.bookingId === booking.id)} />
          </Panel>
        </div>

        <div className="grid gap-5 md:max-xl:grid-cols-2">
          <Panel
            title="Customer"
            action={
              <Link
                to="/demo/crm/customers/$customerId"
                params={{ customerId: customer.id }}
                className={cn(text, "inline-flex min-h-11 items-center pointer-fine:min-h-9")}
              >
                Open record
              </Link>
            }
          >
            <div className="p-4 sm:p-5">
              <Facts
                items={[
                  ["Phone", customer.phone],
                  ["Prefers", PREFERS[customer.preference]],
                  ["Email", customer.email, "wide"],
                ]}
              />
            </div>
          </Panel>
          {followUps.length > 0 && (
            <Panel title="Follow-ups">
              <ul>
                {followUps.map((followUp) => (
                  <li
                    key={followUp.followUp.id}
                    className="border-t border-line px-4 py-3 first:border-t-0 sm:px-5"
                  >
                    <p className="font-medium">{FOLLOW_UP_TEXT[followUp.followUp.type]}</p>
                    <div className="flex items-center justify-between gap-2 text-[0.8125rem]">
                      <DueText row={followUp} />
                      <FollowUpActions row={followUp} />
                    </div>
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
          <Panel title="Activity">
            <div className="p-4 sm:p-5">
              <ActivityList items={activityOf(ws, { bookingId: booking.id })} />
            </div>
          </Panel>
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
