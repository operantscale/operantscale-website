/*
 * What happens to a validated form on the server: spam checks, storage, then email. Shared by the
 * contact form and the free trial application, which differ only in what they save and send.
 */
import { getRequestIP } from "@tanstack/react-start/server";

import type { EmailResult } from "./email-service";
import { SUBMISSION_MESSAGES, type SubmissionResult } from "./form-fields";
import { getDb } from "./mongo.server";
import { isRateLimited, MIN_FILL_TIME_MS } from "./spam";

class VisitorError extends Error {}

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

/** Saves one record. Returns false when a record with the same `_id` is already there. */
async function insertEnquiry(record: Record<string, unknown>): Promise<boolean> {
  try {
    await getDb(getRequiredEnv("MONGODB_URI"))
      .collection("enquiries")
      .insertOne({ ...record, createdAt: new Date() });
    return true;
  } catch (error) {
    if ((error as { code?: unknown } | null)?.code === 11000) return false;
    // Only the kind of error: a driver error can hold the enquiry or the server's address.
    console.error("Saving the enquiry failed:", error instanceof Error ? error.name : "unknown");
    throw new VisitorError(SUBMISSION_MESSAGES.generic);
  }
}

export async function receiveSubmission({
  company_url_confirm,
  elapsedMs,
  record,
  notifyOwner,
  confirmToVisitor,
}: {
  company_url_confirm: string;
  elapsedMs: number;
  /** Stored in `enquiries`. Give it an `_id` to make repeats of the same record count once. */
  record: Record<string, unknown>;
  notifyOwner: () => Promise<EmailResult>;
  confirmToVisitor: () => Promise<EmailResult>;
}): Promise<SubmissionResult> {
  try {
    // Bots fill every field. Pretend it worked so they do not adapt, but store and send nothing.
    if (company_url_confirm) return { ok: true, emailDeliverySucceeded: false };

    if (elapsedMs < MIN_FILL_TIME_MS) throw new VisitorError(SUBMISSION_MESSAGES.tooFast);

    // Vercel sets X-Forwarded-For itself, so it is safe to read here.
    if (isRateLimited(getRequestIP({ xForwardedFor: true }) ?? "unknown"))
      throw new VisitorError(SUBMISSION_MESSAGES.rateLimited);

    loadLocalEnvironment();
    getRequiredEnv("MONGODB_URI");
    getRequiredEnv("RESEND_API_KEY");

    // Storage is the source of truth: no email is attempted until it succeeds.
    const saved = await insertEnquiry(record);
    if (!saved) return { ok: true, emailDeliverySucceeded: false, duplicate: true };

    const adminEmailResult = await notifyOwner();
    if (!adminEmailResult.success)
      console.error("Admin email failed after saving request:", adminEmailResult.error);

    const userEmailResult = await confirmToVisitor();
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
}
