import { useEffect, useRef, useState, type FormEvent } from "react";
import type { z } from "zod";

import { trackEvent } from "./analytics";
import { SUBMISSION_MESSAGES, type SubmissionResult } from "./form-fields";

/*
 * State, validation, sending and analytics for a form that ends in an enquiry. The form supplies
 * its own fields, schema and server function.
 */

const KNOWN_MESSAGES = new Set<string>(Object.values(SUBMISSION_MESSAGES));

/** Answers sent for the spam checks. */
export type SpamAnswers = { company_url_confirm: string; elapsedMs: number };

type Answer = string | readonly string[];

export function useSiteForm<Values extends { [Name in keyof Values]: Answer }>({
  formName,
  service,
  initial,
  labels,
  schema,
  send,
}: {
  /** Sent with every analytics event. No answer ever is. */
  formName: string;
  /** Service named in the link that led here, if any. Sent with the events; not an answer. */
  service?: string | undefined;
  initial: Values;
  /** Visible label of each field, in the order the fields appear. */
  labels: Record<keyof Values & string, string>;
  schema: z.ZodType;
  send: (values: Values, spam: SpamAnswers) => Promise<SubmissionResult>;
}) {
  type Name = keyof Values & string;
  const about = { form_name: formName, ...(service ? { service } : {}) };
  type Errors = Partial<Record<Name, string | undefined>>;

  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [showSummary, setShowSummary] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "failed" | "sent">("idle");
  const [failure, setFailure] = useState("");
  const [confirmationSent, setConfirmationSent] = useState(false);

  const honeypotRef = useRef<HTMLInputElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const shownAt = useRef(0);
  const started = useRef(false);
  // State is a render behind, so a fast double click needs this to send only once.
  const sending = useRef(false);

  useEffect(() => {
    shownAt.current = Date.now();
  }, []);

  const names = Object.keys(labels) as Name[];

  const validate = (candidate: Values): Errors => {
    const result = schema.safeParse({ ...candidate, elapsedMs: 0 });
    const found: Errors = {};
    for (const issue of result.error?.issues ?? []) {
      const name = names.find((key) => key === issue.path[0]);
      if (name && !found[name]) found[name] = issue.message;
    }
    return found;
  };

  const update = <N extends Name>(name: N, value: Values[N]) => {
    const next = { ...values, [name]: value };
    setValues(next);
    // Once a field shows an error, re-check it as the visitor types so it clears when fixed.
    if (errors[name]) setErrors((current) => ({ ...current, [name]: validate(next)[name] }));
  };

  const onBlur = (name: Name) => {
    // Empty required fields are flagged on submit, not while tabbing through.
    if (!String(values[name]).trim() && !errors[name]) return;
    setErrors((current) => ({ ...current, [name]: validate(values)[name] }));
  };

  const onFocusCapture = () => {
    if (started.current) return;
    started.current = true;
    trackEvent("form_start", about);
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending.current) return;

    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setShowSummary(true);
      // Wait for the summary to render, then move focus to it.
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }

    const retrying = status === "failed";
    const honeypot = honeypotRef.current?.value ?? "";
    setShowSummary(false);
    setFailure("");
    sending.current = true;
    setStatus("sending");
    trackEvent("form_submit", about);

    try {
      const response = await send(values, {
        company_url_confirm: honeypot,
        elapsedMs: Math.max(0, Date.now() - shownAt.current),
      });
      if (!response?.ok) throw new Error(SUBMISSION_MESSAGES.generic);
      // The server also answers ok to a filled honeypot, which is no lead, and to details it already
      // had, which were counted before. After a failed attempt they were not: only the reply was lost.
      if (!honeypot && (!response.duplicate || retrying)) trackEvent("generate_lead", about);
      if (response.emailDeliverySucceeded) {
        // Primary GA4 key event. No personal data is sent.
        trackEvent("form_success", about);
      }
      setConfirmationSent(response.emailDeliverySucceeded);
      setStatus("sent");
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      setFailure(KNOWN_MESSAGES.has(message) ? message : SUBMISSION_MESSAGES.generic);
      setStatus("failed");
    } finally {
      sending.current = false;
    }
  };

  return {
    values,
    setValues,
    errors,
    labels,
    update,
    onBlur,
    /** Fields to list in the error summary, in page order. Empty until a send was stopped. */
    summary: showSummary ? names.filter((name) => errors[name]) : [],
    status,
    failure,
    confirmationSent,
    honeypotRef,
    summaryRef,
    formProps: { onSubmit, onFocusCapture, noValidate: true },
  };
}
