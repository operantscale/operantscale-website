import { useState } from "react";
import { TEMPLATE_TEXT } from "@/lib/demo/actions";
import { act } from "@/lib/demo/client";
import { MESSAGE_TEMPLATES, type Channel, type MessageTemplate } from "@/lib/demo/model";
import { draftMessage, type BookingRow } from "@/lib/demo/views";
import { cn } from "@/lib/utils";
import { Button, Dialog, Empty, Field, inputClass, Problem } from "./ui";
import { useWorkspace } from "./workspace";
import { Plug } from "lucide-react";

export const CHANNELS: Record<Channel, string> = {
  email: "Email",
  sms: "Text message",
  whatsapp: "WhatsApp",
};

/**
 * Shows what a message to the customer would say and records it in their history. Nothing is ever
 * sent. For a quote it also marks the quote as sent.
 */
export function MessageDialog({
  row,
  template: first,
  quoteId,
  onClose,
}: {
  row: BookingRow;
  template: MessageTemplate;
  /** Set to mark this quote as sent when the message is recorded. */
  quoteId?: string;
  onClose: () => void;
}) {
  const { ws } = useWorkspace();
  const channels = (Object.keys(CHANNELS) as Channel[]).filter((c) => ws.settings.channels[c]);
  const prefers = row.customer.preference === "phone" ? "sms" : row.customer.preference;
  const [channel, setChannel] = useState<Channel | undefined>(
    channels.includes(prefers) ? prefers : channels[0],
  );
  const [template, setTemplate] = useState(first);
  const [body, setBody] = useState(() => draftMessage(ws, row, first));
  const [pending, setPending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const send = async () => {
    if (!channel) return;
    setPending(true);
    setProblem(null);
    const result = await act(
      quoteId
        ? { type: "send_quote", quoteId, channel, body }
        : { type: "record_message", bookingId: row.booking.id, channel, template, body },
      {
        quiet: true,
        done: quoteId
          ? "Quote marked as sent. No message left this demo."
          : "Message recorded. Nothing was sent.",
      },
    );
    setPending(false);
    if (result.ok) onClose();
    else setProblem(result.message);
  };

  return (
    <Dialog
      title={quoteId ? "Send quote (simulated)" : "Message customer (simulated)"}
      intro={`To ${row.customer.name}. This is a preview: no message leaves the demo.`}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button pending={pending} disabled={!channel} onClick={() => void send()}>
            {quoteId ? "Mark quote as sent" : "Record in history"}
          </Button>
        </>
      }
    >
      {channels.length === 0 ? (
        <Empty icon={Plug} title="No channels are switched on">
          Turn on email, text messages or WhatsApp under Settings, Integrations first.
        </Empty>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Channel">
              {(props) => (
                <select
                  {...props}
                  value={channel}
                  onChange={(e) => setChannel(e.target.value as Channel)}
                  className={inputClass}
                >
                  {channels.map((c) => (
                    <option key={c} value={c}>
                      {CHANNELS[c]}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            {!quoteId && (
              <Field label="Message">
                {(props) => (
                  <select
                    {...props}
                    value={template}
                    onChange={(e) => {
                      const next = e.target.value as MessageTemplate;
                      setTemplate(next);
                      setBody(draftMessage(ws, row, next));
                    }}
                    className={inputClass}
                  >
                    {MESSAGE_TEMPLATES.map((t) => (
                      <option key={t} value={t}>
                        {TEMPLATE_TEXT[t]}
                      </option>
                    ))}
                  </select>
                )}
              </Field>
            )}
          </div>
          <Field label="Text">
            {(props) => (
              <textarea
                {...props}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={8}
                maxLength={1500}
                className={cn(inputClass, "py-2.5 leading-relaxed")}
              />
            )}
          </Field>
          {template === "deposit" && (
            <p className="text-[0.8125rem] text-muted-foreground">
              Payments are not connected in this demo, so no deposit is requested or taken.
            </p>
          )}
          {problem && <Problem>{problem}</Problem>}
        </div>
      )}
    </Dialog>
  );
}
