/*
 * Where demo workspaces and their photos live. Every call takes the owner's hashed session key, so
 * there is no way to ask for a record without saying whose it is. Production uses two Supabase
 * tables that only the server can reach and that hold nothing but demo data (see the
 * demo_workspaces migration). Without Supabase settings, a local run keeps everything in memory.
 */
import type { Workspace } from "./model.ts";

export type Stored = { workspace: Workspace; version: number };
export type StoredPhoto = { type: string; base64: string };

export type Store = {
  /** The workspace, or null when there is none or it has expired. */
  load(owner: string): Promise<Stored | null>;
  create(owner: string, workspace: Workspace): Promise<void>;
  /** Saves only if nothing else was saved since `version` was read; false means try again. */
  save(owner: string, version: number, workspace: Workspace): Promise<boolean>;
  putPhoto(owner: string, id: string, photo: StoredPhoto): Promise<void>;
  getPhoto(owner: string, id: string): Promise<StoredPhoto | null>;
  /** Deletes one photo, or all of the owner's photos. */
  deletePhotos(owner: string, id?: string): Promise<void>;
  /** Deletes every expired workspace, with its photos. */
  sweep(): Promise<void>;
};

/* ---------- Memory: local development and tests ---------- */

type Memory = { workspaces: Map<string, Stored>; photos: Map<string, StoredPhoto> };
const shared = globalThis as typeof globalThis & { __demoStore?: Memory };

function memoryStore(): Store {
  const { workspaces, photos } = (shared.__demoStore ??= {
    workspaces: new Map(),
    photos: new Map(),
  });
  const expired = (stored: Stored) => Date.parse(stored.workspace.expiresAt) <= Date.now();
  const drop = (owner: string) => {
    for (const key of photos.keys()) if (key.startsWith(`${owner}/`)) photos.delete(key);
  };
  return {
    load: async (owner) => {
      const stored = workspaces.get(owner);
      return stored && !expired(stored) ? stored : null;
    },
    create: async (owner, workspace) => void workspaces.set(owner, { workspace, version: 1 }),
    save: async (owner, version, workspace) => {
      if (workspaces.get(owner)?.version !== version) return false;
      workspaces.set(owner, { workspace, version: version + 1 });
      return true;
    },
    putPhoto: async (owner, id, photo) => void photos.set(`${owner}/${id}`, photo),
    getPhoto: async (owner, id) => photos.get(`${owner}/${id}`) ?? null,
    deletePhotos: async (owner, id) => {
      if (id) photos.delete(`${owner}/${id}`);
      else drop(owner);
    },
    sweep: async () => {
      for (const [owner, stored] of workspaces)
        if (expired(stored)) {
          workspaces.delete(owner);
          drop(owner);
        }
    },
  };
}

/* ---------- Supabase ---------- */

function supabaseStore(url: string, key: string): Store {
  const request = async (path: string, init: RequestInit = {}, prefer = "return=minimal") => {
    const response = await fetch(`${url.replace(/\/$/, "")}/rest/v1/${path}`, {
      ...init,
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        Prefer: prefer,
      },
      signal: AbortSignal.timeout(8_000),
    });
    // The path holds the hashed session key, so only the table name is logged.
    if (!response.ok)
      throw new Error(`Demo store: ${path.split("?")[0]} answered ${response.status}`);
    return response;
  };
  const rows = async <T>(path: string) => (await (await request(path)).json()) as T[];
  const eq = encodeURIComponent;
  const now = () => encodeURIComponent(new Date().toISOString());

  return {
    load: async (owner) => {
      const [row] = await rows<{ state: Workspace; version: number }>(
        `demo_workspaces?id=eq.${eq(owner)}&expires_at=gt.${now()}&select=state,version`,
      );
      return row ? { workspace: row.state, version: row.version } : null;
    },
    create: async (owner, workspace) => {
      await request("demo_workspaces", {
        method: "POST",
        body: JSON.stringify({ id: owner, state: workspace, expires_at: workspace.expiresAt }),
      });
    },
    save: async (owner, version, workspace) => {
      const response = await request(
        `demo_workspaces?id=eq.${eq(owner)}&version=eq.${version}&select=version`,
        {
          method: "PATCH",
          body: JSON.stringify({
            state: workspace,
            version: version + 1,
            expires_at: workspace.expiresAt,
            updated_at: new Date().toISOString(),
          }),
        },
        "return=representation",
      );
      return ((await response.json()) as unknown[]).length === 1;
    },
    putPhoto: async (owner, id, photo) => {
      await request("demo_photos", {
        method: "POST",
        body: JSON.stringify({
          id,
          workspace_id: owner,
          content_type: photo.type,
          data: photo.base64,
        }),
      });
    },
    getPhoto: async (owner, id) => {
      const [row] = await rows<{ content_type: string; data: string }>(
        `demo_photos?workspace_id=eq.${eq(owner)}&id=eq.${eq(id)}&select=content_type,data`,
      );
      return row ? { type: row.content_type, base64: row.data } : null;
    },
    deletePhotos: async (owner, id) => {
      const one = id ? `&id=eq.${eq(id)}` : "";
      await request(`demo_photos?workspace_id=eq.${eq(owner)}${one}`, { method: "DELETE" });
    },
    sweep: async () => {
      // Photos go with their workspace (on delete cascade).
      await request(`demo_workspaces?expires_at=lt.${now()}`, { method: "DELETE" });
    },
  };
}

export function getStore(): Store {
  const url = process.env["SUPABASE_URL"]?.trim();
  const key = process.env["SUPABASE_SERVICE_ROLE_KEY"]?.trim();
  if (url && key) return supabaseStore(url, key);
  // Memory is not shared between Vercel's instances, so a visitor's records would come and go.
  if (process.env["VERCEL"]) throw new Error("Demo store: Supabase settings are missing");
  return memoryStore();
}
