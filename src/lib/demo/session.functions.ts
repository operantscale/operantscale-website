/*
 * The demo's server functions. None accepts a session or workspace id from the browser, so there
 * is nothing to change in a request to reach someone else's records.
 */
import { createServerFn } from "@tanstack/react-start";
import { randomUUID } from "node:crypto";
import {
  actionSchema,
  addUpload,
  applyAction,
  removeUpload,
  type DemoActionInput,
} from "./actions";
import { DemoError, PHOTO_LIMITS } from "./model";
import { isTimezone } from "./schedule";
import { createWorkspace } from "./seed";
import {
  BUSY,
  change,
  clientIp,
  currentOwner,
  EXPIRED,
  guarded,
  imageType,
  renewSession,
  startSession,
  tooManyActions,
  tooManyPhotos,
  tooManySessions,
} from "./session.server";
import { getStore } from "./store.server";

/* ---------- Functions ---------- */

/** Opens the visitor's workspace, or makes one with the sample records. */
export const openDemo = createServerFn({ method: "POST" })
  .validator((input: { timezone: string }) => ({
    timezone:
      typeof input?.timezone === "string" &&
      input.timezone.length < 64 &&
      isTimezone(input.timezone)
        ? input.timezone
        : "UTC",
  }))
  .handler(({ data }) =>
    guarded(async () => {
      const store = getStore();
      const owner = currentOwner();
      const stored = owner ? await store.load(owner) : null;
      if (stored?.workspace.schema === 1)
        return { ok: true, workspace: stored.workspace, id: null };

      if (tooManySessions(clientIp())) return BUSY;
      await store.sweep();
      const workspace = createWorkspace(data.timezone, new Date());
      await store.create(startSession(), workspace);
      return { ok: true, workspace, id: null };
    }),
  );

export const runDemoAction = createServerFn({ method: "POST" })
  .validator((input: DemoActionInput) => {
    // Bounds the work before zod looks at it; the largest real action is far smaller.
    if (JSON.stringify(input ?? null).length > 20_000) throw new Error("Request is too large");
    return input;
  })
  .handler(({ data }) =>
    guarded(async () => {
      const owner = currentOwner();
      if (!owner) return EXPIRED;
      if (tooManyActions(owner)) return BUSY;
      const action = actionSchema.parse(data);
      return change(owner, (workspace) => applyAction(workspace, action, new Date()));
    }),
  );

/** Puts the sample records back and deletes the visitor's records and photos. */
export const resetDemo = createServerFn({ method: "POST" }).handler(() =>
  guarded(async () => {
    const owner = currentOwner();
    if (!owner) return EXPIRED;
    if (tooManyActions(owner)) return BUSY;
    const result = await change(owner, (before) => ({
      workspace: createWorkspace(before.settings.timezone, new Date()),
      id: null,
    }));
    if (result.ok) {
      await getStore().deletePhotos(owner);
      renewSession();
    }
    return result;
  }),
);

/* ---------- Photos ---------- */

export const uploadDemoPhoto = createServerFn({ method: "POST" })
  .validator((input: { name: string; base64: string }) => {
    if (typeof input?.name !== "string" || typeof input.base64 !== "string")
      throw new Error("Invalid photo");
    if (input.name.length > 300 || input.base64.length > PHOTO_LIMITS.bytes * 1.4)
      throw new Error("Photo is too large");
    return { name: input.name, base64: input.base64 };
  })
  .handler(({ data }) =>
    guarded(async () => {
      const owner = currentOwner();
      if (!owner) return EXPIRED;
      if (tooManyPhotos(owner)) return BUSY;
      const bytes = Buffer.from(data.base64, "base64");
      const type = imageType(bytes);
      if (!type) throw new DemoError("Add a JPG, PNG or WebP photo.");
      if (bytes.length > PHOTO_LIMITS.bytes)
        throw new DemoError("That photo is too large. Try a smaller one.");

      const store = getStore();
      const id = randomUUID();
      // The list of uploads enforces the limits, so the file is stored only once it has a place.
      const result = await change(owner, (workspace) => ({
        workspace: addUpload(workspace, { id, name: data.name }, new Date()),
        id,
      }));
      if (!result.ok) return result;
      try {
        await store.putPhoto(owner, id, { type, base64: bytes.toString("base64") });
      } catch (error) {
        await change(owner, (ws) => ({ workspace: removeUpload(ws, id) ?? ws, id: null }));
        throw error;
      }
      return result;
    }),
  );

export const removeDemoPhoto = createServerFn({ method: "POST" })
  .validator((input: { id: string }) => {
    if (typeof input?.id !== "string" || input.id.length > 64) throw new Error("Invalid photo");
    return { id: input.id };
  })
  .handler(({ data }) =>
    guarded(async () => {
      const owner = currentOwner();
      if (!owner) return EXPIRED;
      if (tooManyActions(owner)) return BUSY;
      let removed = false;
      const result = await change(owner, (workspace) => {
        const next = removeUpload(workspace, data.id);
        removed = next !== null;
        return { workspace: next ?? workspace, id: null };
      });
      if (result.ok && removed) await getStore().deletePhotos(owner, data.id);
      return result;
    }),
  );
