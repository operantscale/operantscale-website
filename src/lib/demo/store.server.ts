/*
 * Where demo workspaces and their photos live. Every call takes the owner's hashed session key, so
 * there is no way to ask for a record without saying whose it is. Production uses two MongoDB
 * collections that hold nothing but demo data. Without MONGODB_URI, a local run keeps everything
 * in memory.
 */
import { Binary, type Db } from "mongodb";
import { getDb } from "../mongo.server.ts";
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
  /** Deletes every expired workspace with its photos, where the storage doesn't do so itself. */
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

/* ---------- MongoDB ---------- */

type WorkspaceRow = { _id: string; state: Workspace; version: number; expiresAt: Date };
type PhotoRow = { _id: string; owner: string; type: string; data: Binary; expiresAt: Date };

const collections = (db: Db) => ({
  workspaces: db.collection<WorkspaceRow>("demo_workspaces"),
  photos: db.collection<PhotoRow>("demo_photos"),
});

let indexes: Promise<unknown> | undefined;
/** MongoDB deletes a document by itself, within minutes, once its expiresAt has passed. */
function ensureIndexes(db: Db) {
  const { workspaces, photos } = collections(db);
  indexes ??= Promise.all([
    workspaces.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    photos.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    photos.createIndex({ owner: 1 }),
  ]).catch((error: unknown) => {
    indexes = undefined;
    throw error;
  });
  return indexes;
}

function mongoStore(db: Db): Store {
  const { workspaces, photos } = collections(db);
  return {
    load: async (owner) => {
      const row = await workspaces.findOne({ _id: owner, expiresAt: { $gt: new Date() } });
      return row && { workspace: row.state, version: row.version };
    },
    create: async (owner, workspace) => {
      // Nothing is stored before the indexes that delete it again exist.
      await ensureIndexes(db);
      await workspaces.insertOne({
        _id: owner,
        state: workspace,
        version: 1,
        expiresAt: new Date(workspace.expiresAt),
      });
    },
    save: async (owner, version, workspace) => {
      const { matchedCount } = await workspaces.updateOne(
        { _id: owner, version },
        {
          $set: {
            state: workspace,
            version: version + 1,
            expiresAt: new Date(workspace.expiresAt),
          },
        },
      );
      return matchedCount === 1;
    },
    putPhoto: async (owner, id, { type, base64 }) => {
      // A photo expires together with its workspace.
      const row = await workspaces.findOne({ _id: owner }, { projection: { expiresAt: 1 } });
      if (!row) throw new Error("Demo store: photo without a workspace");
      const data = new Binary(Buffer.from(base64, "base64"));
      await photos.insertOne({ _id: id, owner, type, data, expiresAt: row.expiresAt });
    },
    getPhoto: async (owner, id) => {
      const row = await photos.findOne({ _id: id, owner, expiresAt: { $gt: new Date() } });
      return row && { type: row.type, base64: row.data.toString("base64") };
    },
    deletePhotos: async (owner, id) => {
      await photos.deleteMany(id ? { _id: id, owner } : { owner });
    },
    // The expiry indexes do this.
    sweep: async () => {},
  };
}

export function getStore(): Store {
  const uri = process.env["MONGODB_URI"]?.trim();
  if (uri) return mongoStore(getDb(uri));
  // Memory is not shared between Vercel's instances, so a visitor's records would come and go.
  if (process.env["VERCEL"]) throw new Error("Demo store: MONGODB_URI is missing");
  return memoryStore();
}
