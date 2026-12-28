/* Windows that change a booking. Used on the booking page and in the calendar. */
import { useState } from "react";
import { agreedLines, FOLLOW_UP_TEXT } from "@/lib/demo/actions";
import { sumMinutes } from "@/lib/demo/catalogue";
import { act } from "@/lib/demo/client";
import type { Booking, Slot } from "@/lib/demo/model";
import { addDays, checkSlot, formatSlot } from "@/lib/demo/schedule";
import type { FollowUpRow } from "@/lib/demo/views";
import { SlotPicker } from "./slot-picker";
import { Button, Dialog, Field, inputClass, Problem } from "./ui";
import { useWorkspace } from "./workspace";

/** Confirms a booking, or moves one. The server checks the chosen time once more. */
export function TimeDialog({
  booking,
  mode,
  onClose,
}: {
  booking: Booking;
  mode: "confirm" | "move";
  onClose: () => void;
}) {
  const { ws, now } = useWorkspace();
  const minutes = sumMinutes(agreedLines(ws, booking)) || booking.requested.minutes;
  const current = booking.confirmed ?? booking.requested;
  const check = checkSlot(ws, current, minutes, now, { except: booking.id });
  const currentProblem = "problem" in check ? check.problem : null;
  const [slot, setSlot] = useState<Slot | null>(
    currentProblem ? null : { date: current.date, start: current.start },
  );
  const [problem, setProblem] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const save = async () => {
    if (!slot) return;
    setPending(true);
    const result = await act(
      {
        type: mode === "confirm" ? "confirm_booking" : "reschedule_booking",
        bookingId: booking.id,
        slot,
      },
      {
        quiet: true,
        done: `${mode === "confirm" ? "Appointment confirmed" : "Moved"} for ${formatSlot(slot)}`,
      },
    );
    setPending(false);
    if (result.ok) return onClose();
    setProblem(result.message);
    if (result.code === "slot") setSlot(null);
  };
  return (
    <Dialog
      title={
        mode === "confirm"
          ? "Confirm appointment"
          : booking.status === "confirmed"
            ? "Move appointment"
            : "Change requested time"
      }
      intro={`${booking.confirmed ? "Booked for" : "The customer asked for"} ${formatSlot(current)}.`}
      onClose={onClose}
      wide
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button pending={pending} disabled={!slot} onClick={() => void save()}>
            {slot
              ? `${mode === "confirm" ? "Confirm" : "Move to"} ${formatSlot(slot)}`
              : "Choose a time"}
          </Button>
        </>
      }
    >
      {(problem ?? (currentProblem && !slot)) && (
        <div className="mb-4">
          <Problem>{problem ?? currentProblem}</Problem>
        </div>
      )}
      <SlotPicker
        ws={ws}
        minutes={minutes}
        value={slot}
        onChange={(next) => {
          setSlot(next);
          setProblem(null);
        }}
        except={booking.id}
      />
    </Dialog>
  );
}

export function CancelDialog({ booking, onClose }: { booking: Booking; onClose: () => void }) {
  const [reason, setReason] = useState("");
  const [pending, setPending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const save = async () => {
    setPending(true);
    const result = await act(
      { type: "cancel_booking", bookingId: booking.id, reason },
      { quiet: true, done: "Request cancelled" },
    );
    setPending(false);
    if (result.ok) onClose();
    else setProblem(result.message);
  };
  return (
    <Dialog
      title={`Cancel ${booking.ref}?`}
      intro="Its time becomes free again and its open tasks are closed. You can reopen the request later."
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Keep request
          </Button>
          <Button variant="danger" pending={pending} onClick={() => void save()}>
            Cancel request
          </Button>
        </>
      }
    >
      <Field label="Reason" optional error={problem ?? undefined}>
        {(props) => (
          <input
            {...props}
            value={reason}
            maxLength={200}
            onChange={(e) => setReason(e.target.value)}
            className={inputClass}
          />
        )}
      </Field>
    </Dialog>
  );
}

/** Gives a task another date. */
export function DateDialog({ row, onClose }: { row: FollowUpRow; onClose: () => void }) {
  const { today } = useWorkspace();
  const [due, setDue] = useState(row.overdue ? addDays(today, 1) : row.followUp.due);
  const [pending, setPending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const save = async () => {
    setPending(true);
    const result = await act(
      { type: "reschedule_follow_up", followUpId: row.followUp.id, due },
      { quiet: true, done: "Task rescheduled" },
    );
    setPending(false);
    if (result.ok) onClose();
    else setProblem(result.message);
  };
  return (
    <Dialog
      title="Reschedule task"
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
