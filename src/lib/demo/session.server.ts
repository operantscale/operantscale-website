/*
 * Server side of a demo session. A visitor is known only by a random token in an HttpOnly cookie;
 * its SHA-256 hash is the key of their workspace.
 */
import { getCookie, getRequestHost, getRequestIP, setCookie } from "@tanstack/react-start/server";
import { createHash, randomBytes } from "node:crypto";
import { ZodError } from "zod";
import { createRateLimit } from "../spam";
import {
  DemoError,
  RETENTION_HOURS,
  type DemoFailure,
  type DemoResult,
  type Workspace,
} from "./model";
import { getStore, type StoredPhoto } from "./store.server";

const COOKIE = "os_demo";
const MINUTE = 60_000;
export const tooManySessions = createRateLimit(20, 10 * MINUTE);
export const tooManyActions = createRateLimit(90, MINUTE);
export const tooManyPhotos = createRateLimit(30, 10 * MINUTE);

export const EXPIRED: DemoFailure = {
  ok: false,
  code: "expired",
  message: "Your demo has expired, so we've started a new one with fresh sample records.",
};
export const BUSY: DemoFailure = {
  ok: false,
  code: "limit",
  message: "That's a lot of changes in a short time. Wait a minute and try again.",
};

/* ---------- Session ---------- */

const hash = (token: string) => createHash("sha256").update(token).digest("hex");

/** The owner key for this request, or null without a well-formed session cookie. */
export function currentOwner(): string | null {
  const token = getCookie(COOKIE);
  return token && /^[\w-]{43}$/.test(token) ? hash(token) : null;
}

function rememberSession(token: string) {
  const host = getRequestHost().split(":")[0] ?? "";
  setCookie(COOKIE, token, {
    httpOnly: true,
    // Browsers only accept Secure cookies over https; a local run uses http.
    secure: !["localhost", "127.0.0.1"].includes(host),
    sameSite: "lax",
    path: "/",
    maxAge: RETENTION_HOURS * 3600,
  });
}
export function startSession(): string {
  const token = randomBytes(32).toString("base64url");
  rememberSession(token);
  return hash(token);
}

/** Makes the current cookie last as long as a fresh workspace. */
export function renewSession() {
  const token = getCookie(COOKIE);
  if (token) rememberSession(token);
}

export const clientIp = () => getRequestIP({ xForwardedFor: true }) ?? "unknown";

/** Turns anything thrown into a result the page can show; internal details stay in the log. */
export async function guarded(work: () => Promise<DemoResult>): Promise<DemoResult> {
  try {
    return await work();
  } catch (error) {
    if (error instanceof DemoError) return { ok: false, code: error.code, message: error.message };
    if (error instanceof ZodError)
      return {
        ok: false,
        code: "invalid",
        message: error.issues[0]?.message ?? "Check the details and try again.",
      };
    console.error("Demo request failed:", error);
    return {
      ok: false,
      code: "unavailable",
      message: "The demo didn't respond. Check your connection and try again.",
    };
  }
}

/**
 * Reads the workspace, changes it and saves it. When another request saved first, the change is
 * worked out again on the newer records, so two requests for the last free time cannot both win.
 */
export async function change(
  owner: string,
  work: (workspace: Workspace) => { workspace: Workspace; id: string | null },
): Promise<DemoResult> {
  const store = getStore();
  for (let attempt = 0; attempt < 5; attempt++) {
    const stored = await store.load(owner);
    if (!stored) return EXPIRED;
    const next = work(stored.workspace);
    if (await store.save(owner, stored.version, next.workspace)) return { ok: true, ...next };
  }
  throw new Error("Demo workspace is too busy");
}

/** The image type according to the file's own first bytes, whatever its name claims. */
export function imageType(bytes: Uint8Array): StoredPhoto["type"] | null {
  const starts = (at: number, ...expected: number[]) =>
    expected.every((byte, index) => bytes[at + index] === byte);
  if (starts(0, 0xff, 0xd8, 0xff)) return "image/jpeg";
  if (starts(0, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return "image/png";
  if (starts(0, 0x52, 0x49, 0x46, 0x46) && starts(8, 0x57, 0x45, 0x42, 0x50)) return "image/webp";
  return null;
}
