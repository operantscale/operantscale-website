/*
 * The one MongoDB connection of the server. It is opened by the first query and shared by every
 * request this instance handles.
 */
import { MongoClient, type Db } from "mongodb";

const DATABASE = "operantscale";
const shared = globalThis as typeof globalThis & { __mongo?: MongoClient };

export function getDb(uri: string): Db {
  shared.__mongo ??= new MongoClient(uri, {
    // The free cluster allows 500 connections across all instances.
    maxPoolSize: 5,
    maxIdleTimeMS: 30_000,
    serverSelectionTimeoutMS: 8_000,
    connectTimeoutMS: 8_000,
    socketTimeoutMS: 10_000,
    ignoreUndefined: true,
  });
  return shared.__mongo.db(DATABASE);
}
