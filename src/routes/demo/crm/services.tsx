import { createFileRoute } from "@tanstack/react-router";
import { Pencil, Plus } from "lucide-react";
import { useState } from "react";
import {
  Badge,
  Button,
  Dialog,
  Field,
  IconButton,
  inputClass,
  PageTitle,
  Panel,
  Problem,
  Switch,
} from "@/components/demo/ui";
import { useWorkspace } from "@/components/demo/workspace";
import { priceFor, SIZES } from "@/lib/demo/catalogue";
import { act } from "@/lib/demo/client";
import type { Addon, Service } from "@/lib/demo/model";
import { formatDuration } from "@/lib/demo/schedule";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/demo/crm/services")({ component: Services });

const newService = (kind: Service["kind"]): Service => ({
  id: "",
  kind,
  name: "",
  description: "",
  basePrice: 0,
  minutes: 120,
  sizes: SIZES.map((s) => s.id),
  addonIds: [],
  includes: [],
  quoteFirst: false,
  active: true,
});
const newAddon: Addon = { id: "", name: "", price: 0, minutes: 30, active: true };

function Services() {
  const { ws, money } = useWorkspace();
  const [service, setService] = useState<Service | null>(null);
  const [addon, setAddon] = useState<Addon | null>(null);
  const item = (
    key: string,
    name: string,
    active: boolean,
    detail: string,
    price: string,
    edit: () => void,
  ) => (
    <li
      key={key}
      className="flex items-center gap-3 border-t border-line py-2.5 pr-2 pl-4 first:border-t-0 sm:pr-3 sm:pl-5"
    >
      <div className="min-w-0 flex-1">
        <p className={cn("font-medium", !active && "text-muted-foreground")}>
          {name} {!active && <Badge tone="neutral">Not offered</Badge>}
        </p>
        <p className="text-[0.8125rem] text-muted-foreground">{detail}</p>
      </div>
      <span className="tabular-nums">{price}</span>
      <IconButton label={`Edit ${name}`} icon={Pencil} onClick={edit} />
    </li>
  );
  const list = (kind: Service["kind"]) =>
    ws.services
      .filter((s) => s.kind === kind)
      .map((s) =>
        item(
          s.id,
          s.name,
          s.active,
          kind === "package"
            ? `${s.includes.map((id) => ws.services.find((x) => x.id === id)?.name).join(" and ")}, ${formatDuration(s.minutes)}`
            : `${formatDuration(s.minutes)}${s.quoteFirst ? ", price confirmed after seeing the vehicle" : ""}`,
          `from ${money(s.basePrice)}`,
          () => setService(s),
        ),
      );

  return (
    <>
      <PageTitle
        title="Services & Packages"
        intro="The booking form uses this list. Changes apply to new requests; earlier bookings keep the price they were made with."
      />
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Panel
          title="Services"
          action={
            <Button
              variant="secondary"
              className="px-3"
              onClick={() => setService(newService("service"))}
            >
              <Plus aria-hidden="true" className="size-4" />
              Add service
            </Button>
          }
        >
          <ul>{list("service")}</ul>
        </Panel>
        <div className="grid gap-5">
          <Panel
            title="Packages"
            action={
              <Button
                variant="secondary"
                className="px-3"
                onClick={() => setService(newService("package"))}
              >
                <Plus aria-hidden="true" className="size-4" />
                Add package
              </Button>
            }
          >
            <ul>{list("package")}</ul>
          </Panel>
          <Panel
            title="Add-ons"
            action={
              <Button variant="secondary" className="px-3" onClick={() => setAddon(newAddon)}>
                <Plus aria-hidden="true" className="size-4" />
                Add add-on
              </Button>
            }
          >
            <ul>
              {ws.addons.map((a) =>
                item(a.id, a.name, a.active, formatDuration(a.minutes), money(a.price), () =>
                  setAddon(a),
                ),
              )}
            </ul>
          </Panel>
          <p className="text-[0.8125rem] text-muted-foreground">
            All prices are illustrative samples.
          </p>
        </div>
      </div>
      {service && <ServiceDialog service={service} onClose={() => setService(null)} />}
      {addon && <AddonDialog addon={addon} onClose={() => setAddon(null)} />}
    </>
  );
}

const number = (value: string) => value.replace(/[^\d.]/g, "");
const toNumber = (value: string) => (value.trim() === "" ? Number.NaN : Number(value));

/** Saves through the server, which checks every value, and shows its answer in the window. */
function useSave(onClose: () => void) {
  const [pending, setPending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const save = async (action: Parameters<typeof act>[0], done: string) => {
    setPending(true);
    const result = await act(action, { quiet: true, done });
    setPending(false);
    if (result.ok) onClose();
    else setProblem(result.message);
  };
  return { pending, problem, setProblem, save };
}

function Checks({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: readonly { id: string; label: string }[];
  value: readonly string[];
  onChange: (value: string[]) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-1.5 font-medium">{legend}</legend>
      <div className="grid gap-x-4 sm:grid-cols-2">
        {options.map(({ id, label }) => (
          <label key={id} className="flex min-h-10 cursor-pointer items-center gap-2.5">
            <input
              type="checkbox"
              checked={value.includes(id)}
              onChange={() =>
                onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id])
              }
              className="size-[1.125rem] accent-[var(--accent)]"
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function ServiceDialog({ service, onClose }: { service: Service; onClose: () => void }) {
  const { ws, money } = useWorkspace();
  const isPackage = service.kind === "package";
  const [form, setForm] = useState({
    ...service,
    basePrice: service.id ? String(service.basePrice) : "",
    minutes: String(service.minutes),
  });
  const { pending, problem, setProblem, save } = useSave(onClose);
  const set = (change: Partial<typeof form>) => {
    setForm({ ...form, ...change });
    setProblem(null);
  };
  const word = isPackage ? "package" : "service";
  const base = Number(form.basePrice) || 0;
  return (
    <Dialog
      title={service.id ? `Edit ${service.name}` : `Add a ${word}`}
      onClose={onClose}
      wide
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            pending={pending}
            onClick={() =>
              void save(
                {
                  type: "save_service",
                  service: {
                    ...form,
                    id: service.id || null,
                    basePrice: toNumber(form.basePrice),
                    minutes: toNumber(form.minutes),
                  },
                },
                service.id ? "Changes saved" : `${isPackage ? "Package" : "Service"} added`,
              )
            }
          >
            Save {word}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <Field label="Name">
          {(props) => (
            <input
              {...props}
              value={form.name}
              maxLength={60}
              onChange={(e) => set({ name: e.target.value })}
              className={inputClass}
            />
          )}
        </Field>
        <Field label="Description" optional>
          {(props) => (
            <textarea
              {...props}
              value={form.description}
              rows={2}
              maxLength={240}
              onChange={(e) => set({ description: e.target.value })}
              className={cn(inputClass, "py-2.5")}
            />
          )}
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label={`Starting price (${ws.settings.currency})`}
            hint={
              base > 0
                ? SIZES.slice(1)
                    .map((s) => `${s.label} ${money(priceFor({ basePrice: base }, s.id))}`)
                    .join(", ")
                : "For a small vehicle. Larger sizes are worked out from it."
            }
          >
            {(props) => (
              <input
                {...props}
                inputMode="decimal"
                value={form.basePrice}
                onChange={(e) => set({ basePrice: number(e.target.value) })}
                className={inputClass}
              />
            )}
          </Field>
          <Field label="Duration in minutes" hint={formatDuration(Number(form.minutes) || 0)}>
            {(props) => (
              <input
                {...props}
                inputMode="numeric"
                value={form.minutes}
                onChange={(e) => set({ minutes: e.target.value.replace(/\D/g, "") })}
                className={inputClass}
              />
            )}
          </Field>
        </div>
        {isPackage && (
          <Checks
            legend="Services in this package"
            options={ws.services
              .filter((s) => s.kind === "service")
              .map((s) => ({ id: s.id, label: s.name }))}
            value={form.includes}
            onChange={(includes) => set({ includes })}
          />
        )}
        <Checks
          legend="Offered for"
          options={SIZES.map((s) => ({ id: s.id, label: `${s.label} vehicles` }))}
          value={form.sizes}
          onChange={(sizes) => set({ sizes: sizes as Service["sizes"] })}
        />
        <Checks
          legend="Add-ons customers can choose"
          options={ws.addons.map((a) => ({ id: a.id, label: a.name }))}
          value={form.addonIds}
          onChange={(addonIds) => set({ addonIds })}
        />
        <div className="space-y-1 border-t border-line pt-3">
          <Switch
            label="Price needs confirming"
            hint="The form shows the price as a starting point."
            checked={form.quoteFirst}
            onChange={(quoteFirst) => set({ quoteFirst })}
          />
          <Switch
            label="Offered in the booking form"
            checked={form.active}
            onChange={(active) => set({ active })}
          />
        </div>
        {problem && <Problem>{problem}</Problem>}
      </div>
    </Dialog>
  );
}

function AddonDialog({ addon, onClose }: { addon: Addon; onClose: () => void }) {
  const { ws } = useWorkspace();
  const [form, setForm] = useState({
    ...addon,
    price: addon.id ? String(addon.price) : "",
    minutes: String(addon.minutes),
  });
  const { pending, problem, setProblem, save } = useSave(onClose);
  const set = (change: Partial<typeof form>) => {
    setForm({ ...form, ...change });
    setProblem(null);
  };
  return (
    <Dialog
      title={addon.id ? `Edit ${addon.name}` : "Add an add-on"}
      intro={addon.id ? undefined : "After saving, tick it on the services it belongs to."}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            pending={pending}
            onClick={() =>
              void save(
                {
                  type: "save_addon",
                  addon: {
                    ...form,
                    id: addon.id || null,
                    price: toNumber(form.price),
                    minutes: toNumber(form.minutes),
                  },
                },
                addon.id ? "Changes saved" : "Add-on added",
              )
            }
          >
            Save add-on
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <Field label="Name">
          {(props) => (
            <input
              {...props}
              value={form.name}
              maxLength={60}
              onChange={(e) => set({ name: e.target.value })}
              className={inputClass}
            />
          )}
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label={`Price (${ws.settings.currency})`}>
            {(props) => (
              <input
                {...props}
                inputMode="decimal"
                value={form.price}
                onChange={(e) => set({ price: number(e.target.value) })}
                className={inputClass}
              />
            )}
          </Field>
          <Field label="Minutes">
            {(props) => (
              <input
                {...props}
                inputMode="numeric"
                value={form.minutes}
                onChange={(e) => set({ minutes: e.target.value.replace(/\D/g, "") })}
                className={inputClass}
              />
            )}
          </Field>
        </div>
        <Switch
          label="Offered in the booking form"
          checked={form.active}
          onChange={(active) => set({ active })}
        />
        {problem && <Problem>{problem}</Problem>}
      </div>
    </Dialog>
  );
}
