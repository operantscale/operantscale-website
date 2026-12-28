/* The one step a request needs next: the same button on Home, in the task list and on the request. */
import { Link, useNavigate } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { act } from "@/lib/demo/client";
import { followUpRows, nextAction, type BookingRow } from "@/lib/demo/views";
import { cn } from "@/lib/utils";
import { DateDialog, TimeDialog } from "./booking-actions";
import { Button, demoButton } from "./ui";
import { useWorkspace } from "./workspace";

export function NextActionButton({
  row,
  variant = "primary",
  className,
}: {
  row: BookingRow;
  variant?: "primary" | "secondary";
  className?: string;
}) {
  const { ws, now } = useWorkspace();
  const navigate = useNavigate();
  const [open, setOpen] = useState<"time" | "date" | null>(null);
  const [pending, setPending] = useState(false);
  const { booking, customer, quote } = row;
  const next = nextAction(ws, row, now);
  const task = followUpRows(ws, now).find(
    (f) => f.booking.id === booking.id && f.followUp.status === "pending",
  );
  const run = async (action: Parameters<typeof act>[0], done: string) => {
    setPending(true);
    const result = await act(action, { done });
    setPending(false);
    return result.ok;
  };

  let button: ReactNode = null;
  if (next) {
    const content = (
      <>
        {next.label}
        <span className="sr-only">, {customer.name}</span>
      </>
    );
    if (next.kind === "quote")
      button = quote ? (
        <Link
          to="/demo/crm/quotes/$quoteId"
          params={{ quoteId: quote.id }}
          className={demoButton(variant, className)}
        >
          {content}
        </Link>
      ) : (
        <Link
          to="/demo/crm/quotes/new"
          search={{ booking: booking.id }}
          className={demoButton(variant, className)}
        >
          {content}
        </Link>
      );
    else {
      const click = {
        review: async () => {
          const ok = await run(
            { type: "set_status", bookingId: booking.id, status: "under_review" },
            "Request marked as reviewing",
          );
          if (ok)
            void navigate({
              to: "/demo/crm/bookings/$bookingId",
              params: { bookingId: booking.id },
            });
        },
        reopen: () =>
          run(
            { type: "set_status", bookingId: booking.id, status: "under_review" },
            "Request reopened",
          ),
        complete: () => run({ type: "complete_booking", bookingId: booking.id }, "Job completed"),
        confirm: () => setOpen("time"),
        follow_up: () => setOpen("date"),
      }[next.kind];
      button = (
        <Button
          variant={variant}
          pending={pending}
          className={className ?? ""}
          onClick={() => void click()}
        >
          {content}
        </Button>
      );
    }
  }
  return (
    <>
      {button}
      {open === "time" && (
        <TimeDialog booking={booking} mode="confirm" onClose={() => setOpen(null)} />
      )}
      {open === "date" && task && <DateDialog row={task} onClose={() => setOpen(null)} />}
    </>
  );
}

/** Keeps the main action of a page in reach: fixed to the bottom of a phone, in place elsewhere. */
export function ActionBar({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "flex gap-2 empty:hidden max-lg:fixed max-lg:inset-x-0 max-lg:bottom-[var(--consent-height,0px)] max-lg:z-20 max-lg:border-t max-lg:border-border max-lg:bg-card max-lg:px-4 max-lg:pt-3 max-lg:pb-[calc(0.75rem+env(safe-area-inset-bottom))] [&>*]:flex-1",
        className,
      )}
    >
      {children}
    </div>
  );
}
