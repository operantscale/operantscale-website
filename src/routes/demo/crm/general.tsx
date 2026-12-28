import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ResetDialog } from "@/components/demo/reset-dialog";
import { useSettings } from "@/components/demo/settings-form";
import { Button, Field, inputClass, PageTitle, Panel } from "@/components/demo/ui";
import { Tabs } from "@/components/demo/tabs";
import { useWorkspace } from "@/components/demo/workspace";
import { RETENTION_HOURS } from "@/lib/demo/model";
import { formatMoment } from "@/lib/demo/views";

export const Route = createFileRoute("/demo/crm/general")({ component: GeneralSettings });

function GeneralSettings() {
  const { ws } = useWorkspace();
  const { form, set, bar } = useSettings(
    "workspaceName",
    "currency",
    "timezone",
    "quoteValidDays",
    "repeatServiceDays",
  );
  const [resetting, setResetting] = useState(false);
  const zones = useMemo(
    () => [...new Set([ws.settings.timezone, "UTC", ...Intl.supportedValuesOf("timeZone")])].sort(),
    [ws.settings.timezone],
  );
  return (
    <>
      <PageTitle
        title="Settings"
        intro="Business information and preferences, used by the booking form and the CRM."
        actions={<Tabs of="Settings" current="/demo/crm/general" />}
      />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="grid gap-5">
          <Panel title="Business information">
            <div className="grid gap-5 p-4 sm:grid-cols-2 sm:p-5">
              <Field
                label="Business name"
                hint="Signs the message previews."
                className="sm:col-span-2"
              >
                {(props) => (
                  <input
                    {...props}
                    value={form.workspaceName}
                    maxLength={60}
                    onChange={(e) => set({ workspaceName: e.target.value })}
                    className={inputClass}
                  />
                )}
              </Field>
              <Field label="Timezone" hint="All appointment times are in this timezone.">
                {(props) => (
                  <select
                    {...props}
                    value={form.timezone}
                    onChange={(e) => set({ timezone: e.target.value })}
                    className={inputClass}
                  >
                    {zones.map((zone) => (
                      <option key={zone}>{zone}</option>
                    ))}
                  </select>
                )}
              </Field>
              <Field label="Currency" hint="Changes the symbol. Amounts are not converted.">
                {(props) => (
                  <select
                    {...props}
                    value={form.currency}
                    onChange={(e) => set({ currency: e.target.value })}
                    className={inputClass}
                  >
                    {["USD", "EUR", "GBP", "CAD", "AUD"].map((code) => (
                      <option key={code}>{code}</option>
                    ))}
                  </select>
                )}
              </Field>
            </div>
          </Panel>
          <Panel title="Preferences">
            <div className="grid gap-5 p-4 sm:grid-cols-2 sm:p-5">
              <Field label="Quotes are valid for" hint="Sent quotes expire after this.">
                {(props) => (
                  <select
                    {...props}
                    value={form.quoteValidDays}
                    onChange={(e) => set({ quoteValidDays: Number(e.target.value) })}
                    className={inputClass}
                  >
                    {[7, 14, 30, 60].map((days) => (
                      <option key={days} value={days}>
                        {days} days
                      </option>
                    ))}
                  </select>
                )}
              </Field>
              <Field label="Repeat-service reminder" hint="Planned this long after a finished job.">
                {(props) => (
                  <select
                    {...props}
                    value={form.repeatServiceDays}
                    onChange={(e) => set({ repeatServiceDays: Number(e.target.value) })}
                    className={inputClass}
                  >
                    {[30, 60, 90, 180].map((days) => (
                      <option key={days} value={days}>
                        {days} days
                      </option>
                    ))}
                  </select>
                )}
              </Field>
            </div>
          </Panel>
        </div>
        <Panel title="Your demo data">
          <div className="space-y-3 p-4 sm:p-5">
            <p>
              This workspace is private to this browser. It is deleted {RETENTION_HOURS} hours after
              it was created, on{" "}
              <span className="font-medium">{formatMoment(ws, ws.expiresAt)}</span>, together with
              any photos you uploaded.
            </p>
            <p className="text-muted-foreground">
              Resetting deletes your records and photos now and brings the sample records back.
            </p>
            <Button variant="secondary" onClick={() => setResetting(true)}>
              Reset demo
            </Button>
          </div>
        </Panel>
      </div>
      {bar}
      {resetting && <ResetDialog onClose={() => setResetting(false)} />}
    </>
  );
}
