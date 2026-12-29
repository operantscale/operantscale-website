/*
 * The customer's side of the demo: a five-step booking request. Prices and free times shown here
 * come from the visitor's workspace, and the server works both out again before it saves anything.
 */
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, CalendarCheck, Check, ShieldCheck, Sparkles } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { z } from "zod";
import { trackEvent, trackEventOnce } from "@/lib/analytics";
import { contactSchema, vehicleSchema } from "@/lib/demo/actions";
import {
  buildLines,
  priceFor,
  SIZES,
  sumMinutes,
  sumPrice,
  VEHICLE_TYPES,
} from "@/lib/demo/catalogue";
import { act, useDemoState } from "@/lib/demo/client";
import {
  RETENTION_HOURS,
  type ContactPreference,
  type Photo,
  type Size,
  type Slot,
  type VehicleType,
  type Workspace,
} from "@/lib/demo/model";
import { checkSlot, formatDuration, formatSlot, timezoneLabel } from "@/lib/demo/schedule";
import { formatMoney, vehicleName } from "@/lib/demo/views";
import { cn } from "@/lib/utils";
import { BookingPhotos } from "./booking-photos";
import { LoadProblem } from "./load-problem";
import { SlotPicker } from "./slot-picker";
import { Button, Card, demoButton, Facts, Field, inputClass, Problem, Skeleton } from "./ui";

const STEPS = ["Vehicle", "Services", "Date and time", "Your details", "Review"] as const;
const TITLES = [
  "What are we working on?",
  "What does it need?",
  "When suits you?",
  "How can we reach you?",
  "Check your request",
] as const;

type Draft = {
  requestKey: string;
  type: VehicleType | null;
  size: Size;
  make: string;
  model: string;
  year: string;
  vehicleNotes: string;
  serviceIds: string[];
  addonIds: string[];
  slot: Slot | null;
  name: string;
  email: string;
  phone: string;
  preference: ContactPreference;
  notes: string;
  photos: readonly Photo[];
};
const emptyDraft = (): Draft => ({
  requestKey: "",
  type: null,
  size: "medium",
  make: "",
  model: "",
  year: "",
  vehicleNotes: "",
  serviceIds: [],
  addonIds: [],
  slot: null,
  name: "",
  email: "",
  phone: "",
  preference: "email",
  notes: "",
  photos: [],
});

const SAMPLE_VEHICLE = {
  type: "suv",
  size: "large",
  make: "Volvo",
  model: "XC60",
  year: "2022",
  vehicleNotes: "Light swirl marks on the hood.",
} satisfies Partial<Draft>;
const SAMPLE_CONTACT = {
  name: "Jamie Sample",
  email: "jamie.sample@example.com",
  phone: "555-0148",
  preference: "email",
  notes: "I can drop the car off the evening before.",
} satisfies Partial<Draft>;

const DRAFT_KEY = "os_demo_draft";
type Saved = { draft: Draft; step: number; reached: number };
function readDraft(): Saved | null {
  try {
    return JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? "null") as Saved | null;
  } catch {
    return null;
  }
}
function writeDraft(saved: Saved | null) {
  try {
    if (saved) sessionStorage.setItem(DRAFT_KEY, JSON.stringify(saved));
    else sessionStorage.removeItem(DRAFT_KEY);
  } catch {
    // Storage is blocked: the form still works, it just starts empty after a refresh.
  }
}

const vehicleInput = (draft: Draft) => ({
  type: draft.type as VehicleType,
  size: draft.size,
  make: draft.make,
  model: draft.model,
  year: Number(draft.year) || 0,
  notes: draft.vehicleNotes,
});
const contactInput = ({ name, email, phone, preference }: Draft) => ({
  name,
  email,
  phone,
  preference,
});
type Errors = Record<string, string | undefined>;
function errorsFrom(result: z.ZodSafeParseResult<unknown>): Errors {
  if (result.success) return {};
  const errors: Errors = {};
  for (const issue of result.error.issues) errors[String(issue.path[0])] ??= issue.message;
  return errors;
}

export function BookingApp() {
  const { workspace: ws, problem: loadProblem, resets } = useDemoState();
  // A reset starts the form over.
  return <Form key={resets} ws={ws} loadProblem={loadProblem} fresh={resets > 0} />;
}

function Form({
  ws,
  loadProblem,
  fresh,
}: {
  ws: Workspace | null;
  loadProblem: string | null;
  fresh: boolean;
}) {
  const [draft, setDraft] = useState(emptyDraft);
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [problem, setProblem] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [sentId, setSentId] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const ready = useRef(false);

  // Restored after mounting, because the server renders the empty form.
  useEffect(() => {
    const saved = fresh ? null : readDraft();
    if (fresh) writeDraft(null);
    if (saved) {
      setDraft({ ...emptyDraft(), ...saved.draft });
      setStep(saved.step);
      setReached(saved.reached);
    }
    ready.current = true;
  }, [fresh]);
  useEffect(() => {
    if (ready.current && !sentId) writeDraft({ draft, step, reached });
  }, [draft, step, reached, sentId]);

  const set = (change: Partial<Draft>) => {
    setDraft((current) => ({ ...current, ...change }));
    setErrors((current) => {
      const next = { ...current };
      for (const key of Object.keys(change)) delete next[key];
      return next;
    });
    setProblem(null);
  };

  // Prices come only from the visitor's workspace, which may differ from the samples.
  const money = (amount: number) => formatMoney(amount, ws?.settings.currency ?? "USD");
  const lines = useMemo(
    () => (ws ? buildLines(ws, draft.size, draft.serviceIds, draft.addonIds) : []),
    [ws, draft.size, draft.serviceIds, draft.addonIds],
  );
  const minutes = sumMinutes(lines);
  const total = sumPrice(lines);
  const quoteFirst =
    ws?.services.some((s) => s.quoteFirst && lines.some((line) => line.refId === s.id)) ?? false;
  const slotIsFree =
    ws !== null &&
    draft.slot !== null &&
    minutes > 0 &&
    "appointment" in checkSlot(ws, draft.slot, minutes, new Date(), { customer: true });

  const goTo = (next: number) => {
    setStep(next);
    setReached((most) => Math.max(most, next));
    setErrors({});
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    });
  };
  const show = (found: Errors) => {
    setErrors(found);
    requestAnimationFrame(() =>
      document.querySelector<HTMLElement>("#booking-step [aria-invalid=true]")?.focus(),
    );
  };

  const validate = (): boolean => {
    if (step === 0) {
      const found = errorsFrom(vehicleSchema.safeParse(vehicleInput(draft)));
      if (found["type"]) setProblem(found["type"]);
      show(found);
      return Object.keys(found).length === 0;
    }
    if (step === 1 && !lines.some((l) => l.kind === "service")) {
      setProblem("Choose at least one service to continue.");
      return false;
    }
    if (step === 2 && !slotIsFree) {
      setProblem("Choose a day and a start time to continue.");
      return false;
    }
    if (step === 3) {
      const found = errorsFrom(contactSchema.safeParse(contactInput(draft)));
      show(found);
      return Object.keys(found).length === 0;
    }
    return true;
  };

  const next = () => {
    trackEventOnce("demo_booking_started");
    if (validate()) goTo(step + 1);
  };

  const submit = async () => {
    if (sending || !draft.slot) return;
    setSending(true);
    setProblem(null);
    // One key per request, kept through retries, so a repeated send can't make a second booking.
    const requestKey = draft.requestKey || crypto.randomUUID();
    if (!draft.requestKey) setDraft((current) => ({ ...current, requestKey }));
    const result = await act(
      {
        type: "submit_booking",
        requestKey,
        vehicle: vehicleInput(draft),
        serviceIds: draft.serviceIds,
        addonIds: draft.addonIds,
        slot: draft.slot,
        contact: contactInput(draft),
        notes: draft.notes,
        photoIds: draft.photos.map((photo) => photo.id),
        shownTotal: total,
      },
      { quiet: true },
    );
    setSending(false);
    if (result.ok) {
      writeDraft(null);
      setSentId(result.id);
      // For a visitor who accepted analytics on the last step: a sent request was also started.
      trackEventOnce("demo_booking_started");
      trackEvent("demo_booking_submitted");
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    if (result.code === "slot") goTo(2);
    setProblem(result.message);
  };

  if (sentId && ws)
    return (
      <Confirmation
        ws={ws}
        bookingId={sentId}
        onAgain={() => {
          setDraft(emptyDraft());
          setStep(0);
          setReached(0);
          setSentId(null);
        }}
      />
    );

  const summary = (
    <Summary
      vehicle={
        draft.make && draft.model ? `${draft.year} ${draft.make} ${draft.model}`.trim() : null
      }
      lines={lines}
      minutes={minutes}
      total={total}
      quoteFirst={quoteFirst}
      slot={slotIsFree ? draft.slot : null}
      money={money}
    />
  );
  const isLast = step === STEPS.length - 1;
  const forward = (className?: string) =>
    isLast ? (
      <Button
        pending={sending}
        disabled={uploading}
        onClick={() => void submit()}
        className={className}
      >
        {sending ? "Sending request" : "Send booking request"}
      </Button>
    ) : (
      <Button disabled={uploading || (step > 0 && !ws)} onClick={next} className={className}>
        Continue
        <ArrowRight aria-hidden="true" className="size-4" />
      </Button>
    );

  return (
    <div className="mx-auto w-full max-w-[72rem] px-4 pt-6 pb-[calc(2.5rem+var(--consent-height,0px))] sm:px-6 sm:pt-9">
      <h1 className="text-[1.5rem] leading-tight font-semibold sm:text-[1.75rem]">
        Request a detailing appointment
      </h1>
      <p className="mt-1.5 max-w-[60ch] text-muted-foreground">
        This is what a detailing customer sees. Services and prices are illustrative samples.
      </p>

      {loadProblem && <LoadProblem message={loadProblem} />}
      <Progress step={step} reached={reached} onPick={goTo} />

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-6">
        <Card id="booking-step" aria-labelledby="step-title" className="p-4 sm:p-6">
          <div key={step} className="demo-in">
            <h2
              id="step-title"
              ref={heading}
              tabIndex={-1}
              className="text-[1.125rem] font-semibold focus:outline-none sm:text-[1.25rem]"
            >
              {TITLES[step]}
            </h2>
            {step === 0 && <VehicleStep draft={draft} set={set} errors={errors} />}
            {step === 1 &&
              (ws ? (
                <ServicesStep draft={draft} set={set} catalogue={ws} money={money} />
              ) : (
                <Skeleton className="mt-5 h-72" />
              ))}
            {step === 2 &&
              (ws ? (
                <div className="mt-5">
                  <SlotPicker
                    ws={ws}
                    minutes={minutes}
                    value={slotIsFree ? draft.slot : null}
                    onChange={(slot) => set({ slot })}
                    customer
                  />
                </div>
              ) : (
                <Skeleton className="mt-5 h-72" />
              ))}
            {step === 3 && (
              <DetailsStep
                draft={draft}
                set={set}
                errors={errors}
                photos={
                  <BookingPhotos
                    photos={draft.photos}
                    onChange={(update) =>
                      setDraft((current) => ({ ...current, photos: update(current.photos) }))
                    }
                    onBusy={setUploading}
                  />
                }
              />
            )}
            {step === 4 && ws && (
              <ReviewStep draft={draft} ws={ws} lines={lines} total={total} onEdit={goTo} />
            )}
          </div>
          {problem && (
            <div className="mt-5">
              <Problem>{problem}</Problem>
            </div>
          )}
          <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-5 max-lg:hidden">
            {step > 0 ? (
              <Button variant="ghost" onClick={() => goTo(step - 1)} className="-ml-3">
                <ArrowLeft aria-hidden="true" className="size-4" />
                Back
              </Button>
            ) : (
              <span />
            )}
            {forward()}
          </div>
        </Card>
        <aside aria-label="Booking summary" className="sticky top-20 max-lg:hidden">
          {summary}
        </aside>
      </div>

      {/* Phones and tablets: the price and the next step stay in reach. While the cookie notice is
          open they end the form instead: two pinned bars leave too little of it in view. */}
      <div className="sticky bottom-0 z-20 [[data-consent-open]_&]:static -mx-4 mt-5 border-t border-border bg-card/95 px-4 py-3 shadow-[0_-10px_24px_-18px_rgb(5_22_42/0.4)] backdrop-blur-sm sm:-mx-6 sm:px-6 lg:hidden">
        <div className="flex items-center gap-2">
          {step > 0 && (
            <Button
              variant="secondary"
              aria-label="Back"
              onClick={() => goTo(step - 1)}
              className="px-3"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
            </Button>
          )}
          <div className="min-w-0 flex-1 pl-1">
            {lines.length > 0 ? (
              <>
                <p className="truncate text-[0.75rem] text-muted-foreground">
                  {quoteFirst ? "Starting from" : "Estimated total"}
                </p>
                <p className="text-[1.0625rem] leading-tight font-semibold tabular-nums">
                  {money(total)}
                </p>
              </>
            ) : (
              <p className="text-[0.8125rem] leading-snug text-muted-foreground">
                Price appears once you choose a service
              </p>
            )}
          </div>
          {forward("px-5")}
        </div>
      </div>
    </div>
  );
}

function Progress({
  step,
  reached,
  onPick,
}: {
  step: number;
  reached: number;
  onPick: (step: number) => void;
}) {
  return (
    <nav aria-label="Booking steps" className="mt-6">
      <p className="-mb-1 text-[0.8125rem] font-medium sm:hidden">
        Step {step + 1} of {STEPS.length}: {STEPS[step]}
      </p>
      <ol className="grid grid-cols-5 gap-1.5 sm:gap-3">
        {STEPS.map((name, index) => {
          const done = index < step;
          const current = index === step;
          return (
            <li key={name}>
              <button
                type="button"
                disabled={index > reached || current}
                aria-current={current ? "step" : undefined}
                aria-label={`Step ${index + 1}: ${name}${done ? ", done" : ""}`}
                onClick={() => onPick(index)}
                className="group flex min-h-11 w-full pointer-fine:min-h-8 flex-col justify-center gap-2 text-left sm:justify-start"
              >
                <span className="block h-1 w-full overflow-hidden rounded-full bg-[#d5deea]">
                  <span
                    className={cn(
                      "block h-full origin-left rounded-full bg-accent transition-transform duration-300 ease-[var(--ease-out)]",
                      index > step && "scale-x-0",
                    )}
                  />
                </span>
                <span
                  className={cn(
                    "flex items-center gap-1.5 text-[0.8125rem] max-sm:hidden",
                    current ? "font-medium" : "text-muted-foreground",
                    index <= reached && !current && "group-hover:text-foreground",
                  )}
                >
                  {done && <Check aria-hidden="true" className="size-3.5 text-accent" />}
                  {name}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

type StepProps = { draft: Draft; set: (change: Partial<Draft>) => void; errors: Errors };

function SampleButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={demoButton("ghost", "-ml-3 px-3 text-info-ink")}
    >
      <Sparkles aria-hidden="true" className="size-4" />
      {children}
    </button>
  );
}

const choice =
  "relative block h-full cursor-pointer rounded-xl border border-border bg-card transition-[border-color,background-color,box-shadow] duration-200 hover:border-input has-checked:border-accent has-checked:bg-selected has-checked:shadow-[0_0_0_1px_var(--accent)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring";

function VehicleStep({ draft, set, errors }: StepProps) {
  return (
    <>
      <SampleButton onClick={() => set(SAMPLE_VEHICLE)}>Fill in a sample vehicle</SampleButton>
      <fieldset className="mt-3">
        <legend className="mb-2 font-medium">Vehicle type</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
          {VEHICLE_TYPES.map(({ id, label, size, image }) => (
            <label key={id} className={cn(choice, "overflow-hidden")}>
              <input
                type="radio"
                name="vehicle-type"
                value={id}
                checked={draft.type === id}
                onChange={() => set({ type: id, size })}
                className="sr-only"
              />
              <img
                src={image}
                alt=""
                width={480}
                height={300}
                className="aspect-[8/5] w-full object-cover"
              />
              <span className="block px-3 py-2.5 text-[0.875rem] font-medium">{label}</span>
              {draft.type === id && (
                <span
                  aria-hidden="true"
                  className="demo-in absolute top-2 right-2 grid size-6 place-items-center rounded-full bg-accent text-white"
                >
                  <Check className="size-3.5" />
                </span>
              )}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-[1fr_1fr_7rem]">
        <Field label="Make" error={errors["make"]}>
          {(props) => (
            <input
              {...props}
              value={draft.make}
              onChange={(e) => set({ make: e.target.value })}
              placeholder="BMW"
              maxLength={40}
              className={inputClass}
            />
          )}
        </Field>
        <Field label="Model" error={errors["model"]}>
          {(props) => (
            <input
              {...props}
              value={draft.model}
              onChange={(e) => set({ model: e.target.value })}
              placeholder="X5"
              maxLength={40}
              className={inputClass}
            />
          )}
        </Field>
        <Field label="Year" error={errors["year"]} className="max-sm:col-span-2">
          {(props) => (
            <input
              {...props}
              value={draft.year}
              onChange={(e) => set({ year: e.target.value.replace(/\D/g, "").slice(0, 4) })}
              inputMode="numeric"
              placeholder="2021"
              className={inputClass}
            />
          )}
        </Field>
      </div>
      <fieldset className="mt-6">
        <legend className="mb-2 font-medium">Vehicle size</legend>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {SIZES.map(({ id, label, hint }) => (
            <label key={id} className={cn(choice, "px-3.5 py-3")}>
              <input
                type="radio"
                name="vehicle-size"
                value={id}
                checked={draft.size === id}
                onChange={() => set({ size: id })}
                className="sr-only"
              />
              <span className="block font-medium">{label}</span>
              <span className="block text-[0.8125rem] leading-snug text-muted-foreground">
                {hint}
              </span>
            </label>
          ))}
        </div>
        <p className="mt-2 text-[0.8125rem] text-muted-foreground">
          Set from the vehicle type. It affects the price, so change it if it doesn't fit.
        </p>
      </fieldset>
      <Field
        label="Anything to know about its condition"
        optional
        error={errors["notes"]}
        className="mt-6"
      >
        {(props) => (
          <textarea
            {...props}
            value={draft.vehicleNotes}
            onChange={(e) => set({ vehicleNotes: e.target.value })}
            rows={2}
            maxLength={300}
            className={cn(inputClass, "py-2.5")}
          />
        )}
      </Field>
    </>
  );
}

function ServicesStep({
  draft,
  set,
  catalogue,
  money,
}: Omit<StepProps, "errors"> & {
  catalogue: Pick<Workspace, "services" | "addons">;
  money: (amount: number) => string;
}) {
  const offered = catalogue.services.filter((s) => s.active && s.sizes.includes(draft.size));
  const chosen = offered.filter((s) => draft.serviceIds.includes(s.id));
  const covered = new Map(
    chosen.flatMap((s) => s.includes.map((included) => [included, s.name] as const)),
  );
  const addons = catalogue.addons.filter(
    (a) => a.active && chosen.some((s) => !covered.has(s.id) && s.addonIds.includes(a.id)),
  );
  const toggle = (list: string[], id: string) =>
    list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

  return (
    <>
      <p className="mt-1 text-muted-foreground">Choose one or more. Prices are for your size.</p>
      <fieldset className="mt-4">
        <legend className="sr-only">Services</legend>
        <div className="grid gap-3 md:grid-cols-2">
          {offered.map((service) => {
            const within = covered.get(service.id);
            return (
              <label
                key={service.id}
                className={cn(choice, "flex gap-3 p-4", within && "cursor-default bg-secondary")}
              >
                <input
                  type="checkbox"
                  checked={draft.serviceIds.includes(service.id) || within !== undefined}
                  disabled={within !== undefined}
                  onChange={() => set({ serviceIds: toggle(draft.serviceIds, service.id) })}
                  className="mt-0.5 size-[1.125rem] shrink-0 accent-[var(--accent)]"
                />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <span className="font-medium">{service.name}</span>
                    <span className="font-medium tabular-nums">
                      {service.quoteFirst && (
                        <span className="font-normal text-muted-foreground">from </span>
                      )}
                      {money(priceFor(service, draft.size))}
                    </span>
                  </span>
                  <span className="mt-1 block text-[0.8125rem] leading-snug text-muted-foreground">
                    {service.description}
                  </span>
                  <span className="mt-2 block text-[0.8125rem] text-muted-foreground">
                    {within ? `Included in ${within}` : `About ${formatDuration(service.minutes)}`}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
      {addons.length > 0 && (
        <fieldset className="demo-in mt-6">
          <legend className="mb-2 font-medium">Add-ons</legend>
          <div className="grid gap-2 md:grid-cols-2">
            {addons.map((addon) => (
              <label
                key={addon.id}
                className={cn(choice, "flex min-h-12 items-center gap-3 px-4 py-2")}
              >
                <input
                  type="checkbox"
                  checked={draft.addonIds.includes(addon.id)}
                  onChange={() => set({ addonIds: toggle(draft.addonIds, addon.id) })}
                  className="size-[1.125rem] shrink-0 accent-[var(--accent)]"
                />
                <span className="min-w-0 flex-1">{addon.name}</span>
                <span className="font-medium tabular-nums">+{money(addon.price)}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
    </>
  );
}

const PREFERENCES: readonly { id: ContactPreference; label: string }[] = [
  { id: "email", label: "Email" },
  { id: "phone", label: "Phone call" },
  { id: "sms", label: "Text message" },
  { id: "whatsapp", label: "WhatsApp" },
];

function DetailsStep({ draft, set, errors, photos }: StepProps & { photos: ReactNode }) {
  return (
    <>
      <div className="mt-4 flex gap-3 rounded-lg bg-selected px-4 py-3.5 text-[0.8125rem] leading-relaxed">
        <ShieldCheck aria-hidden="true" className="mt-0.5 size-[1.125rem] shrink-0 text-accent" />
        <div>
          <p className="font-medium">This is a demo, so please use made-up details.</p>
          <p className="mt-1">
            What you enter is stored in a private sandbox only you can open. It is deleted{" "}
            {RETENTION_HOURS} hours after it was created, or as soon as you reset the demo, photos
            included. No emails, messages or payments are sent.{" "}
            <Link
              to="/privacy-policy"
              hash="demo"
              className="font-medium text-info-ink underline underline-offset-2"
            >
              Privacy Policy
            </Link>
          </p>
        </div>
      </div>
      <div className="mt-2">
        <SampleButton onClick={() => set(SAMPLE_CONTACT)}>Fill in sample details</SampleButton>
      </div>
      <div className="mt-2 grid gap-4 sm:grid-cols-2">
        <Field label="Full name" error={errors["name"]} className="sm:col-span-2">
          {(props) => (
            <input
              {...props}
              value={draft.name}
              onChange={(e) => set({ name: e.target.value })}
              autoComplete="off"
              maxLength={80}
              className={inputClass}
            />
          )}
        </Field>
        <Field label="Email" error={errors["email"]}>
          {(props) => (
            <input
              {...props}
              type="email"
              value={draft.email}
              onChange={(e) => set({ email: e.target.value })}
              autoComplete="off"
              placeholder="name@example.com"
              maxLength={254}
              className={inputClass}
            />
          )}
        </Field>
        <Field label="Phone" error={errors["phone"]}>
          {(props) => (
            <input
              {...props}
              type="tel"
              value={draft.phone}
              onChange={(e) => set({ phone: e.target.value })}
              autoComplete="off"
              placeholder="555-0100"
              maxLength={30}
              className={inputClass}
            />
          )}
        </Field>
      </div>
      <fieldset className="mt-5">
        <legend className="mb-2 font-medium">How should we contact you?</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {PREFERENCES.map(({ id, label }) => (
            <label
              key={id}
              className={cn(
                choice,
                "grid min-h-11 place-items-center px-2 text-center font-medium",
              )}
            >
              <input
                type="radio"
                name="preference"
                checked={draft.preference === id}
                onChange={() => set({ preference: id })}
                className="sr-only"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <Field label="Notes for the shop" optional className="mt-5">
        {(props) => (
          <textarea
            {...props}
            value={draft.notes}
            onChange={(e) => set({ notes: e.target.value })}
            rows={3}
            maxLength={1000}
            className={cn(inputClass, "py-2.5")}
          />
        )}
      </Field>
      <div className="mt-5">
        <p className="mb-2 font-medium">
          Photos of the vehicle{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </p>
        {photos}
      </div>
    </>
  );
}

type Lines = ReturnType<typeof buildLines>;

function PriceLines({ lines, money }: { lines: Lines; money: (amount: number) => string }) {
  return (
    <ul className="space-y-1.5">
      {lines.map((line) => (
        <li key={line.refId} className="flex justify-between gap-4">
          <span className={cn("min-w-0", line.kind === "addon" && "text-muted-foreground")}>
            {line.name}
          </span>
          <span className="tabular-nums">{money(line.price)}</span>
        </li>
      ))}
    </ul>
  );
}

function ReviewStep({
  draft,
  ws,
  lines,
  total,
  onEdit,
}: {
  draft: Draft;
  ws: Workspace;
  lines: Lines;
  total: number;
  onEdit: (step: number) => void;
}) {
  const money = (amount: number) => formatMoney(amount, ws.settings.currency);
  const type = VEHICLE_TYPES.find((v) => v.id === draft.type)?.label ?? "";
  const size = SIZES.find((s) => s.id === draft.size)?.label ?? "";
  const group = (title: string, step: number, children: ReactNode) => (
    <div className="py-5">
      <div className="mb-2 flex items-center justify-between gap-3">
        <h3 className="font-medium">{title}</h3>
        <button
          type="button"
          onClick={() => onEdit(step)}
          className="-my-2 min-h-11 rounded-md px-2 text-[0.8125rem] font-medium text-info-ink hover:underline pointer-fine:min-h-9"
        >
          Edit<span className="sr-only"> {title.toLowerCase()}</span>
        </button>
      </div>
      {children}
    </div>
  );
  return (
    <div className="mt-1 divide-y divide-line">
      {group(
        "Vehicle",
        0,
        <>
          <p>
            {draft.year} {draft.make} {draft.model}
          </p>
          <p className="text-muted-foreground">
            {type}, {size.toLowerCase()} size
          </p>
          {draft.vehicleNotes && <p className="mt-1">{draft.vehicleNotes}</p>}
        </>,
      )}
      {group(
        "Services and price",
        1,
        <>
          <PriceLines lines={lines} money={money} />
          <p className="mt-3 flex justify-between border-t border-line pt-3 font-semibold">
            <span>Estimated total</span>
            <span className="tabular-nums">{money(total)}</span>
          </p>
        </>,
      )}
      {group(
        "Requested time",
        2,
        <p>
          {draft.slot && formatSlot(draft.slot)}{" "}
          <span className="text-muted-foreground">({timezoneLabel(ws.settings.timezone)})</span>
        </p>,
      )}
      {group(
        "Your details",
        3,
        <>
          <Facts
            items={[
              ["Name", draft.name],
              ["Contact by", PREFERENCES.find((p) => p.id === draft.preference)?.label],
              ["Phone", draft.phone],
              ["Email", draft.email, "wide"],
            ]}
          />
          {draft.notes && <p className="mt-3">{draft.notes}</p>}
          {draft.photos.length > 0 && (
            <ul className="mt-4 grid grid-cols-4 gap-2">
              {draft.photos.map((photo) => (
                <li key={photo.id}>
                  <img
                    src={photo.src}
                    alt={photo.name}
                    width={160}
                    height={120}
                    className="aspect-[4/3] w-full rounded-md object-cover"
                  />
                </li>
              ))}
            </ul>
          )}
        </>,
      )}
      <p className="pt-4 text-[0.8125rem] text-muted-foreground">
        Sending this makes a request. The appointment is only booked once the shop confirms it.
      </p>
    </div>
  );
}

function Summary({
  vehicle,
  lines,
  minutes,
  total,
  quoteFirst,
  slot,
  money,
}: {
  vehicle: string | null;
  lines: Lines;
  minutes: number;
  total: number;
  quoteFirst: boolean;
  slot: Slot | null;
  money: (amount: number) => string;
}) {
  return (
    <Card className="p-5" aria-labelledby="summary-title">
      <h2 id="summary-title" className="text-[0.9375rem] font-medium">
        Your request
      </h2>
      <dl className="mt-3 space-y-3 border-b border-line pb-4">
        <div>
          <dt className="text-[0.8125rem] text-muted-foreground">Vehicle</dt>
          <dd>{vehicle ?? "Not added yet"}</dd>
        </div>
        <div>
          <dt className="text-[0.8125rem] text-muted-foreground">Time</dt>
          <dd>{slot ? formatSlot(slot) : "Not chosen yet"}</dd>
        </div>
      </dl>
      <div aria-live="polite" className="pt-4">
        {lines.length === 0 ? (
          <p className="text-muted-foreground">
            Choose a service and its price for your vehicle appears here.
          </p>
        ) : (
          <>
            <PriceLines lines={lines} money={money} />
            <p className="mt-3 flex items-baseline justify-between border-t border-line pt-3 font-semibold">
              <span>{quoteFirst ? "Starting from" : "Estimated total"}</span>
              <span key={total} className="demo-in text-[1.25rem] tabular-nums">
                {money(total)}
              </span>
            </p>
            <p className="mt-1 text-[0.8125rem] text-muted-foreground">
              About {formatDuration(minutes)} of work.
              {quoteFirst && " The shop confirms the price after seeing the vehicle."}
            </p>
          </>
        )}
      </div>
    </Card>
  );
}

function Confirmation({
  ws,
  bookingId,
  onAgain,
}: {
  ws: Workspace;
  bookingId: string;
  onAgain: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const booking = ws.bookings.find((b) => b.id === bookingId);
  const customer = ws.customers.find((c) => c.id === booking?.customerId);
  const vehicle = ws.vehicles.find((v) => v.id === booking?.vehicleId);
  if (!booking || !customer || !vehicle) return null;
  const money = (amount: number) => formatMoney(amount, ws.settings.currency);
  return (
    <div className="demo-in mx-auto w-full max-w-[40rem] px-4 py-8 sm:px-6 sm:py-14">
      <Card className="p-5 sm:p-8">
        <span
          aria-hidden="true"
          className="sent-pop grid size-12 place-items-center rounded-full bg-success-soft text-success-ink"
        >
          <CalendarCheck className="size-6" />
        </span>
        <h1
          ref={heading}
          tabIndex={-1}
          className="mt-4 text-[1.5rem] leading-tight font-semibold focus:outline-none"
        >
          Request sent
        </h1>
        <p className="mt-2 text-muted-foreground">
          Next, the shop checks the details and confirms the time. In this demo that's you: open the
          CRM to see the request arrive.
        </p>
        <Facts
          className="mt-6 border-y border-line py-5"
          items={[
            [
              "Reference",
              <span key="ref" className="font-semibold">
                {booking.ref}
              </span>,
            ],
            ["Requested time", formatSlot(booking.requested)],
            ["Vehicle", vehicleName(vehicle)],
            ["Name", customer.name],
          ]}
        />
        <div className="py-5">
          <PriceLines lines={booking.lines} money={money} />
          <p className="mt-3 flex justify-between border-t border-line pt-3 font-semibold">
            <span>Estimated total</span>
            <span className="tabular-nums">{money(sumPrice(booking.lines))}</span>
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Link
            to="/demo/crm/bookings/$bookingId"
            params={{ bookingId: booking.id }}
            className={demoButton()}
          >
            See it in the CRM
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
          <Button variant="secondary" onClick={onAgain}>
            Make another request
          </Button>
        </div>
        <p className="mt-5 text-[0.8125rem] text-muted-foreground">
          No email or message was sent, because this is a demo.
        </p>
      </Card>
    </div>
  );
}
