import { createServerFn } from "@tanstack/react-start";
import { getRequestIP } from "@tanstack/react-start/server";
import { z } from "zod";

import { sendAdminNotification, sendUserConfirmation } from "./email-service";
import { CONTACT_TOPICS } from "./site";
import { isRateLimited, MIN_FILL_TIME_MS } from "./spam";

/* ------------------------------------------------------------------ */
/* Input cleaning                                                      */
/* ------------------------------------------------------------------ */

// Control characters (except tab and line breaks) never belong in a form field.
const CONTROL_CHARACTERS =
  // eslint-disable-next-line no-control-regex -- matching control characters is the point
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u200B-\u200F\u2028\u2029\uFEFF]/g;

const cleanLine = (value: string) =>
  value.replace(CONTROL_CHARACTERS, "").replace(/\s+/g, " ").trim();

const cleanText = (value: string) =>
  value
    .replace(CONTROL_CHARACTERS, "")
    .replace(/\r\n?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

const PROFILE_ERROR =
  "Enter a website like mydetailing.com or an Instagram handle like @mydetailing";

/**
 * Accepts a full URL, a bare domain ("mydetailing.com"), an Instagram handle
 * ("@mydetailing") or "instagram.com/mydetailing" and returns an https URL.
 * Returns null for anything that does not look like a real address.
 */
export function normaliseProfile(input: string): string | null {
  const value = input.trim();
  if (!value) return null;

  const handle = /^@([A-Za-z0-9._]{1,30})$/.exec(value);
  if (handle) return `https://www.instagram.com/${handle[1]}/`;

  if (/\s/.test(value)) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(value) ? value : `https://${value}`;

  let url: URL;
  try {
    url = new URL(withScheme);
  } catch {
    return null;
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (url.username || url.password) return null;
  // A real public host: labels of letters, digits and hyphens, ending in a 2+ letter TLD.
  if (!/^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(url.hostname)) return null;
  return url.toString();
}

const PHONE_ERROR = "Enter a phone number like +1 555 000 0000, or leave this empty";

/* ------------------------------------------------------------------ */
/* Schema (shared by the browser and the server)                       */
/* ------------------------------------------------------------------ */

const line = (max: number, tooLong: string) =>
  z.string().default("").transform(cleanLine).pipe(z.string().max(max, tooLong));

export const discoverySchema = z.object({
  fullName: z
    .string()
    .default("")
    .transform(cleanLine)
    .pipe(
      z
        .string()
        .min(1, "Please enter your name")
        .min(2, "Please enter your full name")
        .max(100, "Please keep your name under 100 characters"),
    ),
  workEmail: z
    .string()
    .default("")
    .transform(cleanLine)
    .pipe(
      z
        .string()
        .min(1, "Please enter your email address")
        .max(254, "That email address is too long")
        // Checked only once the address is present and short enough, so the first message stays the most useful one.
        .pipe(z.email("Enter an email address like name@example.com")),
    ),
  businessName: z
    .string()
    .default("")
    .transform(cleanLine)
    .pipe(
      z
        .string()
        .min(1, "Please enter your business name")
        .max(150, "Please keep the business name under 150 characters"),
    ),
  phone: line(30, PHONE_ERROR).pipe(
    z.string().refine((value) => !value || /^\+?[\d\s().-]{6,}$/.test(value), PHONE_ERROR),
  ),
  profile: line(200, "Please keep the address under 200 characters").transform((value, ctx) => {
    if (!value) return "";
    const url = normaliseProfile(value);
    if (!url) {
      ctx.addIssue({ code: "custom", message: PROFILE_ERROR });
      return z.NEVER;
    }
    return url;
  }),
  // Several topics may be picked; stored and emailed as one comma-separated line.
  helpTopic: z
    .array(z.enum(CONTACT_TOPICS), { error: "Please choose from the options shown" })
    .min(1, "Choose at least one, or pick Not Sure Yet")
    .max(CONTACT_TOPICS.length, "Please choose from the options shown")
    .transform((topics) => [...new Set(topics)].join(", ")),
  additionalContext: z
    .string()
    .default("")
    .transform(cleanText)
    .pipe(z.string().max(2000, "Please keep this under 2,000 characters")),
  /** Honeypot: hidden from people, so anything typed here came from a bot. */
  company_url_confirm: z.string().max(500).default(""),
  /** Milliseconds between the form appearing and being sent. */
  elapsedMs: z.number().int().nonnegative().max(1e10),
});

export type DiscoveryFormInput = z.input<typeof discoverySchema>;
export type DiscoveryInput = z.output<typeof discoverySchema>;
export type DiscoverySubmissionResult = { ok: true; emailDeliverySucceeded: boolean };

/**
 * The only messages the server ever sends to visitors. The page shows one of
 * these, or its own generic message for anything else.
 */
export const SUBMISSION_MESSAGES = {
  generic: "We couldn't send your message just now. Please try again.",
  tooFast: "That was quicker than we expected. Please wait a few seconds and send it again.",
  rateLimited: "We've received several messages from you in a short time. Please try again later.",
} as const;

class VisitorError extends Error {}

/* ------------------------------------------------------------------ */
/* Storage                                                             */
/* ------------------------------------------------------------------ */

function getRequiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

function loadLocalEnvironment(): void {
  // Nitro can execute a server function in a worker whose process environment
  // was created before Vite loaded `.env`. Load it again for local development;
  // deployed environments continue to use their platform-provided variables.
  if (process.env["NODE_ENV"] === "production") return;

  try {
    process.loadEnvFile();
  } catch {
    // A local `.env` file is optional for source control and CI. The required
    // variable check below provides the actionable error when it is absent.
  }
}

async function insertDiscoveryRequest(data: DiscoveryInput): Promise<void> {
  const supabaseUrl = getRequiredEnv("SUPABASE_URL");
  const serviceRoleKey = getRequiredEnv("SUPABASE_SERVICE_ROLE_KEY");
  let response: Response;

  try {
    response = await fetch(`${supabaseUrl.replace(/\/$/, "")}/rest/v1/discovery_requests`, {
      method: "POST",
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      // Column names predate the current form; the migration is unchanged. The table has no phone
      // column, so the number leads the details text.
      body: JSON.stringify({
        full_name: data.fullName,
        work_email: data.workEmail,
        agency_name: data.businessName,
        agency_website: data.profile || null,
        primary_challenge: data.helpTopic,
        additional_context:
          [data.phone && `Phone / WhatsApp: ${data.phone}`, data.additionalContext]
            .filter(Boolean)
            .join("\n") || null,
      }),
    });
  } catch (error) {
    console.error("Supabase network error:", error);
    throw new VisitorError(SUBMISSION_MESSAGES.generic);
  }

  if (!response.ok) {
    console.error("Supabase insert failed:", {
      status: response.status,
      details: await response.text().catch(() => ""),
    });
    throw new VisitorError(SUBMISSION_MESSAGES.generic);
  }
}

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
  .handler(async ({ data }): Promise<DiscoverySubmissionResult> => {
    try {
      // Bots fill every field. Pretend it worked so they do not adapt, but store and send nothing.
      if (data.company_url_confirm) return { ok: true, emailDeliverySucceeded: false };

      if (data.elapsedMs < MIN_FILL_TIME_MS) throw new VisitorError(SUBMISSION_MESSAGES.tooFast);

      // Vercel sets X-Forwarded-For itself, so it is safe to read here.
      if (isRateLimited(getRequestIP({ xForwardedFor: true }) ?? "unknown"))
        throw new VisitorError(SUBMISSION_MESSAGES.rateLimited);

      loadLocalEnvironment();
      getRequiredEnv("SUPABASE_URL");
      getRequiredEnv("SUPABASE_SERVICE_ROLE_KEY");
      getRequiredEnv("RESEND_API_KEY");

      // Storage is the source of truth: no email is attempted until it succeeds.
      await insertDiscoveryRequest(data);

      const emailData = {
        fullName: data.fullName,
        workEmail: data.workEmail,
        businessName: data.businessName,
        phone: data.phone || undefined,
        profileUrl: data.profile || undefined,
        helpTopic: data.helpTopic,
        additionalContext: data.additionalContext || undefined,
        submittedAt: new Date(),
      };

      const adminEmailResult = await sendAdminNotification(emailData);
      if (!adminEmailResult.success)
        console.error("Admin email failed after saving request:", adminEmailResult.error);

      const userEmailResult = await sendUserConfirmation(emailData);
      if (!userEmailResult.success)
        console.error("Confirmation email failed after saving request:", userEmailResult.error);

      return {
        ok: true,
        // This anonymous status lets the client count a completed conversion
        // without ever sending lead data to Google Analytics.
        emailDeliverySucceeded: adminEmailResult.success && userEmailResult.success,
      };
    } catch (error) {
      // Only our own visitor-safe messages leave the server; never config or database details.
      if (error instanceof VisitorError) throw new Error(error.message);
      console.error("Enquiry submission failed:", error);
      throw new Error(SUBMISSION_MESSAGES.generic);
    }
  });
