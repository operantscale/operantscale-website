/*
 * The browser's copy of the visitor's workspace. The server holds the real one: every change is
 * sent there, and its answer replaces this copy, so all screens always show the same records.
 */
import { useEffect, useSyncExternalStore } from "react";
import { trackEvent, trackEventOnce } from "@/lib/analytics";
import type { DemoActionInput } from "./actions";
import type { DemoResult, Workspace } from "./model";
import {
  openDemo,
  removeDemoPhoto,
  resetDemo,
  runDemoAction,
  uploadDemoPhoto,
} from "./session.functions";

export type Toast = { id: number; text: string; bad: boolean };
type State = {
  workspace: Workspace | null;
  /** Set when the workspace could not be opened. */
  problem: string | null;
  toasts: readonly Toast[];
  /** Goes up on every reset, so open forms start over. */
  resets: number;
};

const START: State = { workspace: null, problem: null, toasts: [], resets: 0 };
let state = START;
const listeners = new Set<() => void>();
const update = (next: Partial<State>) => {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
};
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const useDemoState = () =>
  useSyncExternalStore(
    subscribe,
    () => state,
    () => START,
  );

let toastId = 0;
export function dismissToast(id: number) {
  update({ toasts: state.toasts.filter((toast) => toast.id !== id) });
}
export function showToast(text: string, bad = false) {
  const id = ++toastId;
  update({ toasts: [...state.toasts.slice(-2), { id, text, bad }] });
  setTimeout(() => dismissToast(id), bad ? 8_000 : 4_500);
}

const NO_CONNECTION: DemoResult = {
  ok: false,
  code: "unavailable",
  message: "The demo didn't respond. Check your connection and try again.",
};

// Requests run one after another, so an older answer can never replace a newer one.
let queue: Promise<unknown> = Promise.resolve();
function send(request: () => Promise<DemoResult>): Promise<DemoResult> {
  const next = queue.then(async () => {
    const result = await request().catch(() => NO_CONNECTION);
    if (result.ok) update({ workspace: result.workspace, problem: null });
    return result;
  });
  queue = next;
  return next;
}

const open = () =>
  send(() =>
    openDemo({ data: { timezone: Intl.DateTimeFormat().resolvedOptions().timeZone ?? "UTC" } }),
  );

export async function openWorkspace(): Promise<void> {
  const result = await open();
  if (!result.ok) update({ problem: result.message });
}

/** Brings the copy up to date after a refused change: a taken slot, or a workspace that expired. */
async function recover(result: DemoResult): Promise<DemoResult> {
  if (!result.ok && (result.code === "expired" || result.code === "slot")) {
    await open();
    if (result.code === "expired") update({ resets: state.resets + 1 });
  }
  return result;
}

/**
 * Sends one change. Problems are shown as a toast unless the caller shows them itself, and
 * `done` is the toast for success.
 */
export async function act(
  action: DemoActionInput,
  { done, quiet = false }: { done?: string; quiet?: boolean } = {},
): Promise<DemoResult> {
  const result = await recover(await send(() => runDemoAction({ data: action })));
  if (!result.ok) {
    if (!quiet || result.code === "expired") showToast(result.message, true);
  } else if (done) showToast(done);
  return result;
}

export async function resetWorkspace(): Promise<boolean> {
  const result = await recover(await send(() => resetDemo()));
  if (!result.ok && result.code !== "expired") {
    showToast(result.message, true);
    return false;
  }
  update({ resets: state.resets + 1 });
  trackEvent("demo_reset");
  showToast("Demo reset. The sample records are back.");
  return true;
}

export const uploadPhoto = async (name: string, base64: string) =>
  recover(await send(() => uploadDemoPhoto({ data: { name, base64 } })));
export const removePhoto = (id: string) => send(() => removeDemoPhoto({ data: { id } }));

/** Opens the workspace for a demo screen and refreshes it when the visitor comes back to the tab. */
export function useOpenWorkspace(area: "booking" | "crm") {
  useEffect(() => {
    void openWorkspace();
    trackEventOnce("demo_opened", { area });
    if (area === "crm") trackEventOnce("demo_crm_opened");
    let last = Date.now();
    const onFocus = () => {
      if (document.visibilityState !== "visible" || Date.now() - last < 5_000) return;
      last = Date.now();
      void open();
    };
    document.addEventListener("visibilitychange", onFocus);
    return () => document.removeEventListener("visibilitychange", onFocus);
  }, [area]);
}
