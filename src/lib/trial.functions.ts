import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { sendTrialConfirmation, sendTrialNotification } from "./email-service";
import {
  addressField,
  businessNameField,
  emailField,
  fullNameField,
  line,
  normaliseProfile,
  paragraph,
  PHONE_PATTERN,
  spamFields,
  type SubmissionResult,
} from "./form-fields";
import { TRIAL_TOPIC } from "./site";
import { receiveSubmission } from "./submissions.server";
import { trialRecordId } from "./trial.server";

/*
 * The 7-day free trial application. It is stored with the other enquiries, marked
 * `type: "free_trial"`, and follows the same spam checks and order: save first, then email.
 */

const PHONE_ERROR = "Enter a phone number like +1 555 000 0000";

export const TRIAL_LIMITS = { services: 500, about: 1000, requirements: 2000 } as const;

export const trialSchema = z.object({
  fullName: fullNameField,
  businessName: businessNameField,
  workEmail: emailField,
  phone: line(30, PHONE_ERROR).pipe(
    z.string().min(1, "Please enter a phone or WhatsApp number").regex(PHONE_PATTERN, PHONE_ERROR),
  ),
  website: addressField("Enter a website like mydetailing.com, or leave this empty", (value) =>
    value.startsWith("@") ? null : normaliseProfile(value),
  ),
  social: addressField(
    "Enter a handle like @mydetailing or a link like facebook.com/mydetailing, or leave this empty",
  ),
  services: paragraph(TRIAL_LIMITS.services, "Please list the services you offer"),
  about: paragraph(TRIAL_LIMITS.about, "Please tell us a little about your business"),
  requirements: paragraph(TRIAL_LIMITS.requirements),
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
        phone: application.phone,
        website: application.website || null,
        social: application.social || null,
        topics: TRIAL_TOPIC,
        services: application.services,
        message: application.about,
        requirements: application.requirements || null,
      },
      notifyOwner: () => sendTrialNotification(application),
      confirmToVisitor: () => sendTrialConfirmation(application),
    });
  });
