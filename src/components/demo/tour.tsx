/* The welcome card on Home and the optional tour. Neither blocks the CRM behind it. */
import { useNavigate } from "@tanstack/react-router";
import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { Button, IconButton } from "./ui";

const STEPS = [
  {
    to: "/demo/crm/bookings",
    title: "Requests",
    text: "Every booking request arrives here. Open one to see the customer, the vehicle and what to do next.",
  },
  {
    to: "/demo/crm/quotes",
    title: "Quotes",
    text: "Each quote belongs to a request. See which ones are drafts and which are waiting for an answer.",
  },
  {
    to: "/demo/crm/calendar",
    title: "Calendar",
    text: "Confirmed appointments and requested times by day, week or month. Open one to move it.",
  },
  {
    to: "/demo/crm/customers",
    title: "Customers",
    text: "One record per person, with their vehicles, appointments, quotes and notes.",
  },
  {
    to: "/demo/crm/follow-ups",
    title: "Tasks & Reminders",
    text: "Who to get back to, and when. Mark a task done or give it another date.",
  },
] as const;

export function Welcome({ onStart, onTour }: { onStart: () => void; onTour: () => void }) {
  return (
    <section
      aria-label="Welcome"
      className="demo-in mb-6 flex flex-col gap-4 rounded-xl bg-frame p-5 text-white md:flex-row md:items-center md:justify-between md:gap-8"
    >
      <div>
        <p className="text-[1.0625rem] font-semibold">Welcome to the OperantScale CRM demo.</p>
        <p className="mt-1 max-w-[60ch] text-[#c3d0e0]">
          Explore how a detailing business can organize booking requests, customers, quotes and
          appointments in one place.
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        <Button onClick={onStart} className="max-sm:flex-1">
          Start exploring
        </Button>
        <Button
          variant="ghost"
          onClick={onTour}
          className="border border-white/25 text-white hover:bg-white/10 hover:text-white max-sm:flex-1"
        >
          Show me around
        </Button>
      </div>
    </section>
  );
}

export function Tour({ step, onStep }: { step: number; onStep: (step: number | null) => void }) {
  const navigate = useNavigate();
  const title = useRef<HTMLHeadingElement>(null);
  const current = STEPS[step];
  const to = current?.to;
  useEffect(() => {
    if (!to) return;
    void navigate({ to }).then(() => title.current?.focus());
  }, [navigate, to]);
  if (!current) return null;
  const last = step === STEPS.length - 1;
  return (
    <section
      aria-label="Tour"
      onKeyDown={(event) => event.key === "Escape" && onStep(null)}
      className="demo-in fixed right-4 bottom-[calc(5rem+var(--consent-height,0px))] left-4 z-40 rounded-xl border border-border bg-card p-4 shadow-[0_24px_60px_-20px_rgb(5_22_42/0.5)] sm:left-auto sm:w-[22rem] lg:right-6 lg:bottom-[calc(1.5rem+var(--consent-height,0px))]"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[0.8125rem] text-muted-foreground">
            {step + 1} of {STEPS.length}
          </p>
          <h2 ref={title} tabIndex={-1} className="font-semibold outline-none">
            {current.title}
          </h2>
        </div>
        <IconButton
          label="End tour"
          icon={X}
          onClick={() => onStep(null)}
          className="-mt-1.5 -mr-1.5"
        />
      </div>
      <p className="mt-1 text-muted-foreground">{current.text}</p>
      <div className="mt-4 flex justify-end gap-2">
        {step > 0 && (
          <Button variant="secondary" onClick={() => onStep(step - 1)}>
            Back
          </Button>
        )}
        <Button onClick={() => onStep(last ? null : step + 1)}>{last ? "Finish" : "Next"}</Button>
      </div>
    </section>
  );
}
