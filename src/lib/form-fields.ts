import { z } from "zod";

import { cleanLine, cleanText } from "./clean";

/*
 * Field rules shared by the site's forms (contact and free trial), in the browser and on the server.
 */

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

export const line = (max: number, tooLong: string) =>
  z.string().default("").transform(cleanLine).pipe(z.string().max(max, tooLong));

/** Several lines of text. With `missing` the field is required. */
export const paragraph = (max: number, missing?: string) =>
  z
    .string()
    .default("")
    .transform(cleanText)
    .pipe(
      z
        .string()
        .min(missing ? 1 : 0, missing)
        .max(max, `Please keep this under ${max.toLocaleString("en")} characters`),
    );

export const fullNameField = z
  .string()
  .default("")
  .transform(cleanLine)
  .pipe(
    z
      .string()
      .min(1, "Please enter your name")
      .min(2, "Please enter your full name")
      .max(100, "Please keep your name under 100 characters"),
  );

export const emailField = z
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
  );

export const businessNameField = z
  .string()
  .default("")
  .transform(cleanLine)
  .pipe(
    z
      .string()
      .min(1, "Please enter your business name")
      .max(150, "Please keep the business name under 150 characters"),
  );

export const PHONE_PATTERN = /^\+?[\d\s().-]{6,}$/;

/** An optional web address, stored as an https URL. */
export const addressField = (invalid: string, normalise = normaliseProfile) =>
  line(200, "Please keep the address under 200 characters").transform((value, ctx) => {
    if (!value) return "";
    const url = normalise(value);
    if (!url) {
      ctx.addIssue({ code: "custom", message: invalid });
      return z.NEVER;
    }
    return url;
  });

/** Spam checks every form sends along with its answers. */
export const spamFields = {
  /** Honeypot: hidden from people, so anything typed here came from a bot. */
  company_url_confirm: z.string().max(500).default(""),
  /** Milliseconds between the form appearing and being sent. */
  elapsedMs: z.number().int().nonnegative().max(1e10),
};

export type SubmissionResult = {
  ok: true;
  emailDeliverySucceeded: boolean;
  /** The same details were already received today, so this is not a new lead. */
  duplicate?: boolean;
};

/**
 * The only messages the server ever sends to visitors. The page shows one of
 * these, or its own generic message for anything else.
 */
export const SUBMISSION_MESSAGES = {
  generic: "We couldn't send your message just now. Please try again.",
  tooFast: "That was quicker than we expected. Please wait a few seconds and send it again.",
  rateLimited: "We've received several messages from you in a short time. Please try again later.",
} as const;
