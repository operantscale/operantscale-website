import { Resend } from "resend";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

export interface TrialApplicationData {
  fullName: string;
  workEmail: string;
  businessName: string;
  /** Empty when not given, like the answers below. */
  phone: string;
  /** Town, city or service area, as typed. */
  location: string;
  /** Normalised URLs. */
  website: string;
  social: string;
  services: string;
  bookingMethod: string;
  /** Other services they ticked, as one line. Not part of the trial. */
  interests: string;
  message: string;
}

export interface EmailResult {
  success: boolean;
  messageId?: string;
  error?: unknown;
}

/* -------------------------------------------------------------------------- */
/* Environment                                                                */
/* -------------------------------------------------------------------------- */

const ADMIN_EMAIL = "sabeeh@operantscale.com";

function getResend(): Resend | null {
  const apiKey = process.env["RESEND_API_KEY"]?.trim();
  if (!apiKey) {
    console.error("RESEND_API_KEY is not configured.");
    return null;
  }
  return new Resend(apiKey);
}

function getFromEmail(): string {
  return process.env["RESEND_FROM_EMAIL"]?.trim() || "OperantScale <noreply@operantscale.com>";
}

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, (character) => map[character] ?? character);
}

/** Escaped text with line breaks kept. */
function escapeMultiline(text: string): string {
  return escapeHtml(text).replace(/\n/g, "<br>");
}

/** Returns the URL only if it is a plain http(s) address, so nothing else is ever linked. */
function safeHttpUrl(value: string | undefined): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

/** Email subjects are plain text: no line breaks, sensible length. */
function subjectText(text: string): string {
  return text.replace(/[\r\n\t]+/g, " ").slice(0, 120);
}

function field(label: string, valueHtml: string): string {
  return `
      <tr>
        <td style="padding:14px 0;border-top:1px solid #e3e8ee;vertical-align:top;width:34%;color:#53657a;font-size:13px;">${escapeHtml(label)}</td>
        <td style="padding:14px 0;border-top:1px solid #e3e8ee;vertical-align:top;color:#05162a;font-size:15px;word-break:break-word;">${valueHtml}</td>
      </tr>`;
}

function emailLink(address: string): string {
  return `<a href="mailto:${escapeHtml(address)}" style="color:#0066ff;">${escapeHtml(address)}</a>`;
}

/** A link for a plain http(s) address, "Not provided" for anything else. */
function webLink(value: string | undefined): string {
  const url = safeHttpUrl(value);
  return url
    ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" style="color:#0066ff;">${escapeHtml(url)}</a>`
    : "Not provided";
}

function layout(title: string, body: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background:#faf9f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#05162a;line-height:1.6;">
  <div style="max-width:600px;margin:0 auto;padding:32px 24px;">
    <p style="margin:0 0 28px;font-size:14px;font-weight:600;letter-spacing:-0.01em;">OperantScale</p>
    ${body}
    <p style="margin:40px 0 0;padding-top:20px;border-top:1px solid #e3e8ee;font-size:12px;color:#53657a;">
      OperantScale, websites and business systems for auto detailing businesses.<br>
      <a href="https://operantscale.com" style="color:#0066ff;">operantscale.com</a>
    </p>
  </div>
</body>
</html>`;
}

async function send(
  message: Parameters<Resend["emails"]["send"]>[0],
  label: string,
): Promise<EmailResult> {
  const resend = getResend();
  if (!resend) return { success: false, error: "Email service is not configured" };

  try {
    const { data: result, error } = await resend.emails.send(message);
    if (error) {
      console.error(`Resend ${label} error:`, error);
      return { success: false, error };
    }
    return { success: true, ...(result?.id ? { messageId: result.id } : {}) };
  } catch (error) {
    console.error(`Unexpected ${label} error:`, error);
    return { success: false, error };
  }
}

/* -------------------------------------------------------------------------- */
/* Free trial application                                                     */
/* -------------------------------------------------------------------------- */

export async function sendTrialNotification(data: TrialApplicationData): Promise<EmailResult> {
  const title = `Free trial application from ${data.fullName}`;
  const rows = [
    field("Name", escapeHtml(data.fullName)),
    field("Business", escapeHtml(data.businessName)),
    field("Email", emailLink(data.workEmail)),
    field("Location or service area", escapeHtml(data.location)),
    field("Phone / WhatsApp", escapeHtml(data.phone || "Not provided")),
    field("Website", webLink(data.website)),
    field("Instagram or Facebook", webLink(data.social)),
    field("Services offered", escapeHtml(data.services || "Not provided")),
    field("Customers book through", escapeHtml(data.bookingMethod || "Not provided")),
    field("Also interested in (not in the trial)", escapeHtml(data.interests || "Not provided")),
    field("Message", data.message ? escapeMultiline(data.message) : "Not provided"),
    field("Received", escapeHtml(new Date().toISOString())),
  ].join("");

  return send(
    {
      from: getFromEmail(),
      to: ADMIN_EMAIL,
      replyTo: data.workEmail,
      subject: subjectText(`${title} (${data.businessName})`),
      html: layout(
        title,
        `<h1 style="margin:0 0 8px;font-size:22px;font-weight:500;line-height:1.3;">${escapeHtml(title)}</h1>
    <p style="margin:0 0 24px;color:#53657a;font-size:14px;">Sent from the application form on operantscale.com. Reply to this email to answer them directly.</p>
    <table role="presentation" style="width:100%;border-collapse:collapse;">${rows}</table>`,
      ),
    },
    "trial notification",
  );
}

export async function sendTrialConfirmation(data: TrialApplicationData): Promise<EmailResult> {
  const firstName = data.fullName.split(/\s+/)[0] || data.fullName;

  // Only the first name is repeated, never free text, so this email cannot carry someone else's
  // message to a stranger. The interests come from a fixed list.
  return send(
    {
      from: getFromEmail(),
      to: data.workEmail,
      replyTo: ADMIN_EMAIL,
      subject: "We've received your free trial application | OperantScale",
      html: layout(
        "We've received your free trial application",
        `<h1 style="margin:0 0 20px;font-size:22px;font-weight:500;line-height:1.3;">Thanks, ${escapeHtml(firstName)}. Your free trial application has been received.</h1>
    <p style="margin:0 0 16px;font-size:15px;">We'll review your business details and contact you with the next steps.</p>
    <p style="margin:0 0 16px;font-size:15px;">The trial covers a professional landing page, an online booking system and a basic CRM. Your seven days start when your setup is ready, not today. No payment details are needed.</p>${
      data.interests
        ? `
    <p style="margin:0 0 16px;font-size:15px;">You also told us you're interested in: ${escapeHtml(data.interests)}. This is separate from the trial, and we'll discuss it with you when we reply.</p>`
        : ""
    }
    <p style="margin:0 0 16px;font-size:15px;">If you have a logo or photos of your work, you can send them by replying to this email.</p>
    <p style="margin:24px 0 0;font-size:15px;">Sabeeh<br><span style="color:#53657a;">OperantScale</span></p>`,
      ),
    },
    "trial confirmation",
  );
}
