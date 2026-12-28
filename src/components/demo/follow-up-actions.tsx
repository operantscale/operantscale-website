import { CalendarClock, Check, MessageSquareText } from "lucide-react";
import { useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { FOLLOW_UP_TEXT } from "@/lib/demo/actions";
import { act } from "@/lib/demo/client";
import { formatDate } from "@/lib/demo/schedule";
import { FOLLOW_UP_MESSAGE, type FollowUpRow } from "@/lib/demo/views";
import { DateDialog } from "./booking-actions";
import { MessageDialog } from "./message-dialog";
import { NextActionButton } from "./next-action";
import { Button, IconButton } from "./ui";
import { useWorkspace } from "./workspace";

export function DueText({ row }: { row: FollowUpRow }) {
  const { today } = useWorkspace();
  const { due, status } = row.followUp;
  if (status === "done") return <span className="text-success-ink">Completed</span>;
  if (status === "closed") return <span className="text-muted-foreground">No longer needed</span>;
  if (row.overdue) return <span className="text-danger-ink">Overdue, {formatDate(due)}</span>;
  if (due === today) return <span className="text-warning-ink">Due today</span>;
  return <span>{formatDate(due)}</span>;
}

export function FollowUpActions({ row }: { row: FollowUpRow }) {
  const [open, setOpen] = useState<"message" | "date" | null>(null);
  const [pending, setPending] = useState(false);
  const about = `${FOLLOW_UP_TEXT[row.followUp.type].toLowerCase()}, ${row.customer.name}`;
  if (row.followUp.status !== "pending") return null;
  // Reviewing or confirming the request is what completes these two.
  const step = row.followUp.type === "new_enquiry" || row.followUp.type === "confirmation";
  return (
    <div className="relative flex shrink-0 flex-wrap items-center gap-1">
      {step ? (
        <NextActionButton row={row} variant="secondary" className="px-3 text-info-ink" />
      ) : (
        <Button
          variant="secondary"
          aria-label={`Message: ${about}`}
          className="px-3"
          onClick={() => setOpen("message")}
        >
          <MessageSquareText aria-hidden="true" className="size-4" />
          Message
        </Button>
      )}
      <IconButton
        label={`Reschedule: ${about}`}
        icon={CalendarClock}
        onClick={() => setOpen("date")}
      />
      {!step && (
        <Button
          variant="secondary"
          pending={pending}
          aria-label={`Mark done: ${about}`}
          className="px-3"
          onClick={async () => {
            setPending(true);
            const result = await act(
              { type: "complete_follow_up", followUpId: row.followUp.id },
              { done: "Task completed" },
            );
            if (result.ok) trackEvent("demo_follow_up_completed", { kind: row.followUp.type });
            setPending(false);
          }}
        >
          {!pending && <Check aria-hidden="true" className="size-4" />}
          Done
        </Button>
      )}
      {open === "message" && (
        <MessageDialog
          row={row}
          template={FOLLOW_UP_MESSAGE[row.followUp.type]}
          onClose={() => setOpen(null)}
        />
      )}
      {open === "date" && <DateDialog row={row} onClose={() => setOpen(null)} />}
    </div>
  );
}
