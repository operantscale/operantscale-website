import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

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
  type SubmissionResult,
} from "./form-fields";
import { TRIAL_SERVICES } from "./free-trial";
import { TRIAL_TOPIC } from "./site";
import { receiveSubmission } from "./submissions.server";
import { trialRecordId } from "./trial.server";

/*
 * The 7-day free trial application. It is stored with the other enquiries, marked
 * `type: "free_trial"`, and follows the same spam checks and order: save first, then email.
 */

const PHONE_ERROR = "Enter a phone number like +1 555 000 0000, or leave this empty";
const SERVICES_ERROR = "Please choose from the options shown";

export const TRIAL_LIMITS = { message: 1000 } as const;

export const trialSchema = z.object({
  fullName: fullNameField,
  businessName: businessNameField,
  workEmail: emailField,
  // A website or a social profile: many detailers only have the latter.
  website: addressField(
    "Enter a link like mydetailing.com or a handle like @mydetailing, or leave this empty",
  ),
  phone: line(30, PHONE_ERROR).pipe(
    z.string().refine((value) => !value || PHONE_PATTERN.test(value), PHONE_ERROR),
  ),
  // Stored and emailed as one line, always in the same order.
  services: z
    .array(z.enum(TRIAL_SERVICES), { error: SERVICES_ERROR })
    .max(TRIAL_SERVICES.length, SERVICES_ERROR)
    .default([])
    .transform((chosen) => TRIAL_SERVICES.filter((service) => chosen.includes(service)).join(", ")),
  message: paragraph(TRIAL_LIMITS.message),
  ...spamFields,
});

export type TrialFormInput = z.input<typeof trialSchema>;

export const submitTrialApplication = createServerFn({ method: "POST" })
  .validator((input: TrialFormInput) => trialSchema.parse(input))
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
        topics: TRIAL_TOPIC,
        services: application.services || null,
        message: application.message || null,
      },
      notifyOwner: () => sendTrialNotification(application),
      confirmToVisitor: () => sendTrialConfirmation(application),
    });
  });
