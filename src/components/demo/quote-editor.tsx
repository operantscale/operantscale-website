import { Link, useNavigate } from "@tanstack/react-router";
import { Pencil, Plus, Send, Trash2 } from "lucide-react";
import { useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { priceFor, sumPrice } from "@/lib/demo/catalogue";
import { act } from "@/lib/demo/client";
import { ADJUSTMENT, isOpen, type Line } from "@/lib/demo/model";
import { formatDate } from "@/lib/demo/schedule";
import {
  nextAction,
  QUOTE,
  quoteStatus,
  STATUS,
  vehicleName,
  type BookingRow,
} from "@/lib/demo/views";
import { cn } from "@/lib/utils";
import { MessageDialog } from "./message-dialog";
import { ActionBar, NextActionButton } from "./next-action";
import {
  Badge,
  Button,
  Facts,
  Field,
  IconButton,
  inputClass,
  PageTitle,
  Panel,
  Problem,
} from "./ui";
import { useWorkspace } from "./workspace";

type Row = Pick<Line, "id" | "kind" | "refId" | "name"> & { price: string };
type Adjust = "none" | "discount" | "extra";

/** Makes or changes the quote of one request, and simulates sending and answering it. */
export function QuoteEditor({ row }: { row: BookingRow }) {
  const { ws, now, today, money } = useWorkspace();
  const navigate = useNavigate();
  const { booking, customer, vehicle, quote } = row;
  const saved = quote?.lines ?? booking.lines;
  const adjusted = saved.find((line) => line.kind === "custom" && line.name === ADJUSTMENT);
  const [lines, setLines] = useState<Row[]>(() =>
    saved
      .filter((line) => line !== adjusted)
      .map(({ id, kind, refId, name, price }) => ({ id, kind, refId, name, price: String(price) })),
  );
  const [adjust, setAdjust] = useState<Adjust>(
    adjusted ? (adjusted.price < 0 ? "discount" : "extra") : "none",
  );
  const [amount, setAmount] = useState(adjusted ? String(Math.abs(adjusted.price)) : "");
  const [notes, setNotes] = useState(quote?.notes ?? "");
  const [editing, setEditing] = useState(false);
  const [changed, setChanged] = useState(!quote);
  const [pending, setPending] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const state = quote ? quoteStatus(quote, today) : "draft";
  const editable = isOpen(booking);
  const waiting = editable && (state === "sent" || state === "viewed");
  const used = new Set(lines.map((line) => line.refId));
  const adjustment =
    adjust === "none" ? 0 : (Number(amount) || 0) * (adjust === "discount" ? -1 : 1);
  const total = sumPrice(lines.map((line) => ({ price: Number(line.price) || 0 }))) + adjustment;
  const touched = () => {
    setChanged(true);
    setProblem(null);
  };
  const update = (next: Row[]) => {
    setLines(next);
    touched();
  };
  const edit = (id: string, change: Partial<Row>) =>
    update(lines.map((line) => (line.id === id ? { ...line, ...change } : line)));

  const add = (value: string) => {
    const id = crypto.randomUUID();
    if (value === "custom")
      return update([...lines, { id, kind: "custom", refId: null, name: "", price: "" }]);
    const service = ws.services.find((s) => s.id === value);
    const addon = ws.addons.find((a) => a.id === value);
    if (service)
      update([
        ...lines,
        {
          id,
          kind: "service",
          refId: service.id,
          name: service.name,
          price: String(priceFor(service, vehicle.size)),
        },
      ]);
    else if (addon)
      update([
        ...lines,
        { id, kind: "addon", refId: addon.id, name: addon.name, price: String(addon.price) },
      ]);
  };

  const save = async () => {
    if (lines.some((line) => line.price.trim() === "" || Number.isNaN(Number(line.price)))) {
      setEditing(true);
      return setProblem("Enter a price for every line. Use 0 for anything free.");
    }
    if (adjust !== "none" && !(Number(amount) > 0))
      return setProblem("Enter the amount of the adjustment, or choose no adjustment.");
    if (total < 0) return setProblem("The discount is larger than the price.");
    setPending("save");
    const result = await act(
      {
        type: "save_quote",
        bookingId: booking.id,
        lines: [
          ...lines.map(({ kind, refId, name, price }) => ({
            kind,
            refId,
            name,
            price: Number(price),
          })),
          ...(adjustment
            ? [{ kind: "custom" as const, refId: null, name: ADJUSTMENT, price: adjustment }]
            : []),
        ],
        notes,
      },
      { quiet: true, done: quote ? "Quote saved" : "Quote created" },
    );
    setPending(null);
    if (!result.ok) return setProblem(result.message);
    if (!quote && result.id) {
      trackEvent("demo_quote_created");
      void navigate({
        to: "/demo/crm/quotes/$quoteId",
        params: { quoteId: result.id },
        replace: true,
      });
    }
  };
  const answer = async (kind: "viewed" | "accepted" | "declined") => {
    if (!quote) return;
    setPending(kind);
    await act(
      { type: "answer_quote", quoteId: quote.id, answer: kind },
      { done: `Quote marked as ${kind}` },
    );
    setPending(null);
  };

  return (
    <>
      <PageTitle
        back={{ to: "/demo/crm/quotes", label: "All quotes" }}
        title={
          <span className="flex flex-wrap items-center gap-3">
            {quote ? `Quote ${quote.ref}` : "New quote"}
            <Badge tone={QUOTE[state].tone}>{quote ? QUOTE[state].label : "Not saved"}</Badge>
          </span>
        }
        intro={`${customer.name}, ${vehicleName(vehicle)}`}
        actions={
          <ActionBar>
            {editable && changed ? (
              <Button pending={pending === "save"} onClick={() => void save()}>
                {quote ? "Save changes" : "Create quote"}
              </Button>
            ) : editable && !waiting && state !== "accepted" ? (
              <Button onClick={() => setSending(true)}>
                <Send aria-hidden="true" className="size-4" />
                {quote?.sentAt ? "Send again" : "Send quote"}
              </Button>
            ) : waiting ? null : (
              <NextActionButton row={row} />
            )}
          </ActionBar>
        }
      />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="grid gap-5 md:max-xl:grid-cols-2 md:max-xl:only:grid-cols-1 xl:col-start-2 xl:row-start-1">
          {waiting && (
            <Panel title="Customer's answer (simulated)">
              <div className="p-4 sm:p-5">
                <p className="text-muted-foreground">
                  In this demo you answer for the customer. An accepted quote still needs its
                  appointment confirmed.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    pending={pending === "accepted"}
                    disabled={changed}
                    onClick={() => void answer("accepted")}
                  >
                    Accept quote
                  </Button>
                  <Button
                    variant="secondary"
                    pending={pending === "declined"}
                    disabled={changed}
                    onClick={() => void answer("declined")}
                  >
                    Decline
                  </Button>
                  {state === "sent" && (
                    <Button
                      variant="ghost"
                      pending={pending === "viewed"}
                      disabled={changed}
                      onClick={() => void answer("viewed")}
                    >
                      Mark viewed
                    </Button>
                  )}
                </div>
              </div>
            </Panel>
          )}
          <Panel title="The request">
            <div className="p-4 sm:p-5">
              <Facts
                items={[
                  [
                    "Request",
                    <Link
                      key="booking"
                      to="/demo/crm/bookings/$bookingId"
                      params={{ bookingId: booking.id }}
                      className="font-medium text-info-ink hover:underline"
                    >
                      {booking.ref}
                    </Link>,
                  ],
                  [
                    "Status",
                    <Badge key="status" tone={STATUS[booking.status].tone}>
                      {STATUS[booking.status].label}
                    </Badge>,
                  ],
                  [
                    "Customer",
                    <Link
                      key="customer"
                      to="/demo/crm/customers/$customerId"
                      params={{ customerId: customer.id }}
                      className="font-medium text-info-ink hover:underline"
                    >
                      {customer.name}
                    </Link>,
                  ],
                  ["Estimate at request", money(sumPrice(booking.lines))],
                  ...(quote?.validUntil
                    ? [["Quote valid until", formatDate(quote.validUntil)] as const]
                    : []),
                ]}
              />
              {!waiting && (
                <p className="mt-4 text-[0.8125rem] text-muted-foreground">
                  {nextAction(ws, row, now)?.hint}
                </p>
              )}
            </div>
          </Panel>
        </div>

        <Panel
          title="Services and price"
          className="xl:col-start-1 xl:row-start-1"
          action={
            editable && (
              <Button
                variant="secondary"
                className="px-3"
                aria-expanded={editing}
                onClick={() => setEditing(!editing)}
              >
                <Pencil aria-hidden="true" className="size-4" />
                {editing ? "Done editing" : "Edit services"}
              </Button>
            )
          }
        >
          <div className="p-4 sm:p-5">
            <ul className={editing ? "space-y-3" : "space-y-2.5"}>
              {lines.map((line, index) =>
                editing ? (
                  <li
                    key={line.id}
                    className="grid grid-cols-[minmax(0,1fr)_6.5rem_auto] items-center gap-2"
                  >
                    {line.kind === "custom" ? (
                      <input
                        aria-label={`Line ${index + 1} description`}
                        placeholder="Describe the work"
                        value={line.name}
                        maxLength={80}
                        onChange={(e) => edit(line.id, { name: e.target.value })}
                        className={inputClass}
                      />
                    ) : (
                      <span>
                        {line.name}
                        {line.kind === "addon" && (
                          <span className="text-muted-foreground"> (add-on)</span>
                        )}
                      </span>
                    )}
                    <input
                      aria-label={`Price for ${line.name || `line ${index + 1}`} in ${ws.settings.currency}`}
                      inputMode="decimal"
                      value={line.price}
                      onChange={(e) =>
                        edit(line.id, { price: e.target.value.replace(/[^\d.]/g, "") })
                      }
                      className={cn(inputClass, "text-right tabular-nums")}
                    />
                    <IconButton
                      label={`Remove ${line.name || `line ${index + 1}`}`}
                      icon={Trash2}
                      onClick={() => update(lines.filter((l) => l.id !== line.id))}
                    />
                  </li>
                ) : (
                  <li key={line.id} className="flex justify-between gap-4">
                    <span>
                      {line.name}
                      {line.kind === "addon" && (
                        <span className="text-muted-foreground"> (add-on)</span>
                      )}
                    </span>
                    <span className="tabular-nums">{money(Number(line.price))}</span>
                  </li>
                ),
              )}
              {!editable && adjusted && (
                <li className="flex justify-between gap-4">
                  <span>{adjusted.name}</span>
                  <span className="tabular-nums">{money(adjusted.price)}</span>
                </li>
              )}
            </ul>
            {editing && (
              <div className="relative mt-3 max-w-xs">
                <Plus
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-accent"
                />
                <select
                  aria-label="Add a line"
                  value=""
                  onChange={(e) => add(e.target.value)}
                  className={cn(inputClass, "pl-9")}
                >
                  <option value="" disabled>
                    Add a service or add-on
                  </option>
                  <optgroup label="Services">
                    {ws.services
                      .filter((s) => s.active && !used.has(s.id))
                      .map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                  </optgroup>
                  <optgroup label="Add-ons">
                    {ws.addons
                      .filter((a) => a.active && !used.has(a.id))
                      .map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name}
                        </option>
                      ))}
                  </optgroup>
                  <option value="custom">Something else</option>
                </select>
              </div>
            )}
            {editable && (
              <div className="mt-5 grid grid-cols-[minmax(0,1fr)_8rem] items-end gap-3 border-t border-line pt-4 sm:max-w-md">
                <Field label="Price adjustment" optional>
                  {(props) => (
                    <select
                      {...props}
                      value={adjust}
                      onChange={(e) => {
                        setAdjust(e.target.value as Adjust);
                        touched();
                      }}
                      className={inputClass}
                    >
                      <option value="none">No adjustment</option>
                      <option value="discount">Discount</option>
                      <option value="extra">Extra charge</option>
                    </select>
                  )}
                </Field>
                {adjust !== "none" && (
                  <input
                    aria-label={`Adjustment amount in ${ws.settings.currency}`}
                    inputMode="decimal"
                    placeholder="Amount"
                    value={amount}
                    onChange={(e) => {
                      setAmount(e.target.value.replace(/[^\d.]/g, ""));
                      touched();
                    }}
                    className={cn(inputClass, "text-right tabular-nums")}
                  />
                )}
              </div>
            )}
            <p className="mt-4 flex items-baseline justify-between border-t border-line pt-4 font-semibold">
              <span>Total</span>
              <span className="text-[1.25rem] tabular-nums">{money(total)}</span>
            </p>
            <div className="mt-5">
              {editable ? (
                <Field label="Note to the customer" optional>
                  {(props) => (
                    <textarea
                      {...props}
                      value={notes}
                      rows={3}
                      maxLength={1000}
                      onChange={(e) => {
                        setNotes(e.target.value);
                        touched();
                      }}
                      className={cn(inputClass, "py-2.5")}
                    />
                  )}
                </Field>
              ) : (
                notes && <p className="whitespace-pre-line">{notes}</p>
              )}
            </div>
            {problem && (
              <div className="mt-4">
                <Problem>{problem}</Problem>
              </div>
            )}
            {quote?.sentAt && editable && changed && (
              <p className="mt-4 text-[0.8125rem] text-muted-foreground">
                Saving turns this back into a draft, so it has to be sent again.
              </p>
            )}
            {!editable && (
              <p className="mt-4 text-[0.8125rem] text-muted-foreground">
                The request is {booking.status}, so its quote can no longer change.
              </p>
            )}
          </div>
        </Panel>
      </div>
      {sending && quote && (
        <MessageDialog
          row={row}
          template="quote"
          quoteId={quote.id}
          onClose={() => setSending(false)}
        />
      )}
    </>
  );
}
