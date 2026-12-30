import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { cleanLine } from "./clean";
import { sendTrialConfirmation, sendTrialNotification } from "./email-service";
import {
  addressField,
  businessNameField,
  emailField,
  fullNameField,
  line,
  paragraph,
  PHONE_PATTERN,
  spamFields,
  SUBMISSION_MESSAGES,
  type SubmissionResult,
} from "./form-fields";
import { TRIAL_SERVICES } from "./free-trial";
import { BOOKING_METHODS, INTERESTS, TRIAL_TOPIC, type InterestId } from "./site";
import { receiveSubmission } from "./submissions.server";
import { trialRecordId } from "./trial.server";

/*
 * The site's one application form: the 7-day free trial, plus the other services someone may be
 * interested in. It is stored with the other enquiries, marked
 * `type: "free_trial"`, and follows the same spam checks and order: save first, then email.
 */

const PHONE_ERROR = "Enter a phone number like +1 555 000 0000, or leave this empty";
const CHOICE_ERROR = "Please choose from the options shown";
const INTEREST_IDS = INTERESTS.map(({ id }) => id) as [InterestId, ...InterestId[]];

export const TRIAL_LIMITS = { message: 1000 } as const;

export const trialSchema = z.object({
  fullName: fullNameField,
  businessName: businessNameField,
  workEmail: emailField,
  // Town, region or service area, in the applicant's own words.
  location: z
    .string()
    .default("")
    .transform(cleanLine)
    .pipe(
      z
        .string()
        .min(1, "Please enter your town, city or service area")
        .max(150, "Please keep this under 150 characters"),
    ),
  website: addressField("Enter a link like mydetailing.com, or leave this empty"),
  // A link or an Instagram handle.
  social: addressField(
    "Enter a link like facebook.com/mydetailing or a handle like @mydetailing, or leave this empty",
  ),
  phone: line(30, PHONE_ERROR).pipe(
    z.string().refine((value) => !value || PHONE_PATTERN.test(value), PHONE_ERROR),
  ),
  // Stored and emailed as one line, always in the same order.
  services: z
    .array(z.enum(TRIAL_SERVICES), { error: CHOICE_ERROR })
    .max(TRIAL_SERVICES.length, CHOICE_ERROR)
    .default([])
    .transform((chosen) => TRIAL_SERVICES.filter((service) => chosen.includes(service)).join(", ")),
  bookingMethod: z
    .string()
    .default("")
    .refine(
      (value) => value === "" || (BOOKING_METHODS as readonly string[]).includes(value),
      CHOICE_ERROR,
    ),
  // Interest only: none of these is part of the trial. Stored as their labels, in one line.
  interests: z
    .array(z.enum(INTEREST_IDS), { error: CHOICE_ERROR })
    .max(INTERESTS.length, CHOICE_ERROR)
    .default([])
    .transform((chosen) =>
      INTERESTS.filter(({ id }) => chosen.includes(id))
        .map(({ label }) => label)
        .join(", "),
    ),
  message: paragraph(TRIAL_LIMITS.message),
  ...spamFields,
});

export type TrialFormInput = z.input<typeof trialSchema>;

/**
 * Cheap checks on the server before zod sees the input, so an oversized list costs nothing
 * (added for GHSA-mrhx-c7xc-m3w5, kept as defence in depth; see docs/security.md).
 */
export function assertBoundedInput(input: unknown): void {
  if (typeof input !== "object" || input === null || Array.isArray(input))
    throw new Error(SUBMISSION_MESSAGES.generic);
  const lists = { services: TRIAL_SERVICES.length, interests: INTERESTS.length };
  for (const [name, max] of Object.entries(lists)) {
    const value = (input as Record<string, unknown>)[name];
    if (value !== undefined && (!Array.isArray(value) || value.length > max))
      throw new Error(SUBMISSION_MESSAGES.generic);
  }
}

export const submitTrialApplication = createServerFn({ method: "POST" })
  .validator((input: TrialFormInput) => {
    assertBoundedInput(input);
    return trialSchema.parse(input);
  })
  .handler(({ data }): Promise<SubmissionResult> => {
    const { company_url_confirm, elapsedMs, ...application } = data;
    return receiveSubmission({
      company_url_confirm,
      elapsedMs,
      record: {
        _id: trialRecordId(application),
        type: "free_trial",
        fullName: application.fullName,
        workEmail: application.workEmail,
        businessName: application.businessName,
        phone: application.phone || null,
        website: application.website || null,
        // Older records have no location, social, bookingMethod (trial) or interests.
        location: application.location,
        social: application.social || null,
        topics: TRIAL_TOPIC,
        interests: application.interests || null,
        services: application.services || null,
        bookingMethod: application.bookingMethod || null,
        message: application.message || null,
      },
      notifyOwner: () => sendTrialNotification(application),
      confirmToVisitor: () => sendTrialConfirmation(application),
    });
  });
