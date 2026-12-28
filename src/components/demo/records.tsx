/* Pieces shown on both booking and customer pages: history, notes, messages and photos. */
import { Link } from "@tanstack/react-router";
import { MessageSquareText } from "lucide-react";
import { useState } from "react";
import { TEMPLATE_TEXT } from "@/lib/demo/actions";
import { act } from "@/lib/demo/client";
import type { Activity, Message, Note, Photo } from "@/lib/demo/model";
import { formatMoment } from "@/lib/demo/views";
import { cn } from "@/lib/utils";
import { CHANNELS } from "./message-dialog";
import { Button, Dialog, Empty, Field, inputClass } from "./ui";
import { useWorkspace } from "./workspace";

export function ActivityList({
  items,
  linked = false,
}: {
  items: readonly Activity[];
  /** Adds the customer's name and a link to the booking, for lists that mix several. */
  linked?: boolean;
}) {
  const { ws } = useWorkspace();
  if (items.length === 0) return <p className="text-muted-foreground">Nothing has happened yet.</p>;
  return (
    <ol>
      {items.map((item, index) => {
        const booking = ws.bookings.find((b) => b.id === item.bookingId);
        const customer = ws.customers.find((c) => c.id === item.customerId);
        return (
          <li key={item.id} className="relative flex gap-3 pb-4 last:pb-0">
            {index < items.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute top-3 left-[0.21875rem] h-full w-px bg-border"
              />
            )}
            <span
              aria-hidden="true"
              className={cn(
                "relative mt-1.5 size-2 shrink-0 rounded-full",
                item.by === "customer" ? "bg-accent" : "bg-[#93a4b8]",
              )}
            />
            <div className="min-w-0">
              <p>{item.text}</p>
              <p className="text-[0.8125rem] text-muted-foreground">
                {linked && booking && (
                  <>
                    <Link
                      to="/demo/crm/bookings/$bookingId"
                      params={{ bookingId: booking.id }}
                      className="underline underline-offset-2 hover:text-foreground"
                    >
                      {customer?.name}, {booking.ref}
                    </Link>
                    {". "}
                  </>
                )}
                {item.by === "customer" ? "Customer, " : "Shop, "}
                {formatMoment(ws, item.at)}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function NotesList({
  notes,
  customerId,
  bookingId,
}: {
  notes: readonly Note[];
  customerId: string;
  bookingId: string | null;
}) {
  const { ws } = useWorkspace();
  const [text, setText] = useState("");
  const [pending, setPending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const add = async () => {
    setPending(true);
    const result = await act(
      { type: "add_note", customerId, bookingId, text },
      { quiet: true, done: "Note added" },
    );
    setPending(false);
    setProblem(result.ok ? null : result.message);
    if (result.ok) setText("");
  };
  return (
    <div className="space-y-4">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void add();
        }}
      >
        <Field
          label="Add an internal note"
          hint="Only the shop sees this."
          error={problem ?? undefined}
        >
          {(props) => (
            <textarea
              {...props}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setProblem(null);
              }}
              rows={2}
              maxLength={1000}
              className={cn(inputClass, "py-2.5")}
            />
          )}
        </Field>
        <Button type="submit" variant="secondary" pending={pending} className="mt-2.5">
          Add note
        </Button>
      </form>
      {notes.length > 0 && (
        <ul className="space-y-2.5">
          {[...notes].reverse().map((note) => (
            <li key={note.id} className="rounded-lg bg-background px-3.5 py-3">
              <p className="break-words whitespace-pre-line">{note.text}</p>
              <p className="mt-1 text-[0.8125rem] text-muted-foreground">
                {formatMoment(ws, note.at)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function MessageList({ messages }: { messages: readonly Message[] }) {
  const { ws } = useWorkspace();
  if (messages.length === 0)
    return (
      <Empty icon={MessageSquareText} title="No messages recorded">
        Message previews you record appear here. The demo never sends them.
      </Empty>
    );
  return (
    <ul>
      {[...messages].reverse().map((message) => (
        <li key={message.id} className="border-t border-line px-4 py-3 first:border-t-0 sm:px-5">
          <details>
            <summary className="flex min-h-9 cursor-pointer list-none flex-wrap items-center justify-between gap-x-3">
              <span className="font-medium underline-offset-2 hover:underline">
                {TEMPLATE_TEXT[message.template]}
              </span>
              <span className="text-[0.8125rem] text-muted-foreground">
                {CHANNELS[message.channel]}, simulated, {formatMoment(ws, message.at)}
              </span>
            </summary>
            <p className="mt-2 rounded-lg bg-background px-3.5 py-3 break-words whitespace-pre-line">
              {message.body}
            </p>
          </details>
        </li>
      ))}
    </ul>
  );
}

export function PhotoGrid({ photos }: { photos: readonly Photo[] }) {
  const [shown, setShown] = useState<Photo | null>(null);
  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {photos.map((photo) => (
          <li key={photo.id}>
            <button
              type="button"
              onClick={() => setShown(photo)}
              aria-label={`Open ${photo.name}`}
              className="block w-full overflow-hidden rounded-lg"
            >
              <img
                src={photo.src}
                alt=""
                width={320}
                height={240}
                loading="lazy"
                className="aspect-[4/3] w-full bg-secondary object-cover transition-transform duration-300 hover:scale-[1.03]"
              />
            </button>
          </li>
        ))}
      </ul>
      {shown && (
        <Dialog title={shown.name} onClose={() => setShown(null)} wide>
          <img
            src={shown.src}
            alt={shown.name}
            className="max-h-[65dvh] w-full rounded-lg object-contain"
          />
        </Dialog>
      )}
    </>
  );
}
