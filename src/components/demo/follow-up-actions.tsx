import { CalendarClock, Check, MessageSquareText } from "lucide-react";
import { useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { FOLLOW_UP_TEXT } from "@/lib/demo/actions";
import { act } from "@/lib/demo/client";
import { addDays, formatDate } from "@/lib/demo/schedule";
import { FOLLOW_UP_MESSAGE, type FollowUpRow } from "@/lib/demo/views";
import { MessageDialog } from "./message-dialog";
import { Button, Dialog, Field, IconButton, inputClass, Problem } from "./ui";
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
  return (
    <div className="relative flex shrink-0 items-center gap-1">
      <IconButton
        label={`Message: ${about}`}
        icon={MessageSquareText}
        onClick={() => setOpen("message")}
      />
      <IconButton
        label={`Change date: ${about}`}
        icon={CalendarClock}
        onClick={() => setOpen("date")}
      />
      <Button
        variant="secondary"
        pending={pending}
        aria-label={`Mark done: ${about}`}
        className="px-3"
        onClick={async () => {
          setPending(true);
          const result = await act(
            { type: "complete_follow_up", followUpId: row.followUp.id },
            { done: "Follow-up completed" },
          );
          if (result.ok) trackEvent("demo_follow_up_completed", { kind: row.followUp.type });
          setPending(false);
        }}
      >
        {!pending && <Check aria-hidden="true" className="size-4" />}
        Done
      </Button>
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

function DateDialog({ row, onClose }: { row: FollowUpRow; onClose: () => void }) {
  const { today } = useWorkspace();
  const [due, setDue] = useState(row.overdue ? addDays(today, 1) : row.followUp.due);
  const [pending, setPending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const save = async () => {
    setPending(true);
    const result = await act(
      { type: "reschedule_follow_up", followUpId: row.followUp.id, due },
      { quiet: true, done: "Follow-up date changed" },
    );
    setPending(false);
    if (result.ok) onClose();
    else setProblem(result.message);
  };
  return (
    <Dialog
      title="Change follow-up date"
      intro={`${FOLLOW_UP_TEXT[row.followUp.type]}, ${row.customer.name}`}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button pending={pending} onClick={() => void save()}>
            Save date
          </Button>
        </>
      }
    >
      <Field label="Due date">
        {(props) => (
          <input
            {...props}
            type="date"
            min={today}
            value={due}
            onChange={(e) => setDue(e.target.value)}
            className={inputClass}
          />
        )}
      </Field>
      {problem && (
        <div className="mt-4">
          <Problem>{problem}</Problem>
        </div>
      )}
    </Dialog>
  );
}
