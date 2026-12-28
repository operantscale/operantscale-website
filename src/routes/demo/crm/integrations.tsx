import { createFileRoute } from "@tanstack/react-router";
import { CreditCard, Mail, MessageCircle, MessageSquareText, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { CHANNELS } from "@/components/demo/message-dialog";
import { Badge, Card, PageTitle, Switch } from "@/components/demo/ui";
import { Tabs } from "@/components/demo/tabs";
import { useWorkspace } from "@/components/demo/workspace";
import { act } from "@/lib/demo/client";
import type { Channel } from "@/lib/demo/model";

export const Route = createFileRoute("/demo/crm/integrations")({ component: Integrations });

const CHANNEL_INFO: readonly { id: Channel; icon: LucideIcon; body: string }[] = [
  { id: "email", icon: Mail, body: "Quotes, confirmations and after-service check-ins." },
  { id: "sms", icon: MessageSquareText, body: "Short reminders and confirmations." },
  { id: "whatsapp", icon: MessageCircle, body: "Conversations with customers who prefer it." },
];

function Integrations() {
  const { ws } = useWorkspace();
  const [pending, setPending] = useState(false);
  const toggle = async (id: Channel, on: boolean) => {
    if (pending) return;
    setPending(true);
    await act(
      { type: "save_settings", settings: { channels: { ...ws.settings.channels, [id]: on } } },
      { done: `${CHANNELS[id]} previews ${on ? "on" : "off"}` },
    );
    setPending(false);
  };
  const head = (Icon: LucideIcon, name: string, badge: string) => (
    <div className="flex items-start justify-between gap-3">
      <span
        aria-hidden="true"
        className="grid size-10 place-items-center rounded-lg bg-selected text-accent"
      >
        <Icon className="size-5" />
      </span>
      <Badge tone="neutral">{badge}</Badge>
      <h2 className="sr-only">{name}</h2>
    </div>
  );
  return (
    <>
      <PageTitle
        title="Settings"
        intro="Integrations. Everything here is simulated: you can preview and record messages, but nothing leaves this demo."
        actions={<Tabs of="Settings" current="/demo/crm/integrations" />}
      />
      <div className="grid gap-4 md:grid-cols-2">
        {CHANNEL_INFO.map(({ id, icon, body }) => (
          <Card key={id} className="p-5">
            {head(icon, CHANNELS[id], "Simulated")}
            <p aria-hidden="true" className="mt-4 text-[1rem] font-medium">
              {CHANNELS[id]}
            </p>
            <p className="mt-0.5 text-muted-foreground">{body}</p>
            <div className="mt-3 border-t border-line pt-2">
              <Switch
                label={`Offer ${CHANNELS[id]} previews`}
                checked={ws.settings.channels[id]}
                onChange={(on) => void toggle(id, on)}
              />
            </div>
          </Card>
        ))}
        <Card className="p-5">
          {head(CreditCard, "Payments and deposits", "Not connected")}
          <p aria-hidden="true" className="mt-4 text-[1rem] font-medium">
            Payments and deposits
          </p>
          <p className="mt-0.5 text-muted-foreground">
            The demo never asks for card details and never takes money. You can preview a deposit
            request from any customer request, under Message customer.
          </p>
        </Card>
      </div>
      <p className="mt-5 max-w-[70ch] text-[0.8125rem] text-muted-foreground">
        In a real project, which services can be connected depends on the tools your business uses.
        We check that before it becomes part of the scope.
      </p>
    </>
  );
}
