import { createHash } from "node:crypto";

/**
 * The same details sent twice on one day (UTC) get the same id, so a resent form is stored,
 * emailed and counted once. Any changed answer makes a new application.
 */
export function trialRecordId(application: Record<string, string>, now = new Date()): string {
  const answers = Object.entries(application)
    .map(([name, value]) => [name, name === "workEmail" ? value.toLowerCase() : value])
    .sort(([a = ""], [b = ""]) => a.localeCompare(b));
  return createHash("sha256")
    .update(JSON.stringify([now.toISOString().slice(0, 10), answers]))
    .digest("hex");
}
