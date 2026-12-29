import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { sendAdminNotification, sendUserConfirmation } from "./email-service";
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
import { BOOKING_METHODS, CONTACT_TOPICS } from "./site";
import { receiveSubmission } from "./submissions.server";

const PROFILE_ERROR =
  "Enter a website like mydetailing.com or an Instagram handle like @mydetailing";
const PHONE_ERROR = "Enter a phone number like +1 555 000 0000, or leave this empty";

/* ------------------------------------------------------------------ */
/* Schema (shared by the browser and the server)                       */
/* ------------------------------------------------------------------ */

export const discoverySchema = z.object({
  fullName: fullNameField,
  workEmail: emailField,
  businessName: businessNameField,
  phone: line(30, PHONE_ERROR).pipe(
    z.string().refine((value) => !value || PHONE_PATTERN.test(value), PHONE_ERROR),
  ),
  profile: addressField(PROFILE_ERROR),
  // Several topics may be picked; stored and emailed as one comma-separated line.
  helpTopic: z
    .array(z.enum(CONTACT_TOPICS), { error: "Please choose from the options shown" })
    .min(1, "Choose at least one, or pick Not Sure Yet")
    .max(CONTACT_TOPICS.length, "Please choose from the options shown")
    .transform((topics) => [...new Set(topics)].join(", ")),
  bookingMethod: z
    .enum(["", ...BOOKING_METHODS], { error: "Please choose from the options shown" })
    .default(""),
  additionalContext: paragraph(2000),
  ...spamFields,
});

export type DiscoveryFormInput = z.input<typeof discoverySchema>;
export type DiscoveryInput = z.output<typeof discoverySchema>;

/* ------------------------------------------------------------------ */
/* Server function                                                     */
/* ------------------------------------------------------------------ */

/**
 * Cheap structural checks that run on the server before zod sees the input.
 *
 * Added for GHSA-mrhx-c7xc-m3w5: zod 3 kept validating every element of an
 * array after its `.max()` failed, so a huge `helpTopic` array built an
 * enormous error. zod 4.6.6+ stops at the limit; this guard stays as defence
 * in depth so the work per request is bounded whatever the zod version.
 * `discoverySchema` still performs all normal field validation afterwards.
 */
export function assertBoundedDiscoveryInput(input: unknown): void {
  if (typeof input !== "object" || input === null || Array.isArray(input))
    throw new Error(SUBMISSION_MESSAGES.generic);

  const topics: unknown = (input as Record<string, unknown>)["helpTopic"];
  if (topics === undefined) return;
  if (!Array.isArray(topics) || topics.length > CONTACT_TOPICS.length)
    throw new Error(SUBMISSION_MESSAGES.generic);
}

export const submitDiscoveryRequest = createServerFn({ method: "POST" })
  .validator((input: DiscoveryFormInput): DiscoveryInput => {
    assertBoundedDiscoveryInput(input);
    return discoverySchema.parse(input);
  })
  .handler(({ data }): Promise<SubmissionResult> => {
    const emailData = {
      fullName: data.fullName,
      workEmail: data.workEmail,
      businessName: data.businessName,
      phone: data.phone || undefined,
      profileUrl: data.profile || undefined,
      helpTopic: data.helpTopic,
      bookingMethod: data.bookingMethod || undefined,
      additionalContext: data.additionalContext || undefined,
      submittedAt: new Date(),
    };

    return receiveSubmission({
      company_url_confirm: data.company_url_confirm,
      elapsedMs: data.elapsedMs,
      record: {
        fullName: data.fullName,
        workEmail: data.workEmail,
        businessName: data.businessName,
        phone: data.phone || null,
        website: data.profile || null,
        topics: data.helpTopic,
        bookingMethod: data.bookingMethod || null,
        message: data.additionalContext || null,
      },
      notifyOwner: () => sendAdminNotification(emailData),
      confirmToVisitor: () => sendUserConfirmation(emailData),
    });
  });
