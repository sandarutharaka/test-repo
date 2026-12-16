import "server-only";
import { MongoClient, type Db } from "mongodb";
import { env } from "./env";

/**
 * One MongoDB connection for the whole server. It is kept on `globalThis` so
 * hot reloads in development and repeated calls on serverless hosts reuse it
 * instead of opening a new connection each time.
 */
const store = globalThis as typeof globalThis & {
  __nexiumMongo?: { client: MongoClient; indexes?: Promise<void> };
};

export function getClient() {
  if (!store.__nexiumMongo) {
    const client = new MongoClient(env.mongoUri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8000,
      retryWrites: true,
    });
    // A client whose connection failed stays closed for good. Forget it, so
    // the next request starts a new one instead of failing until a restart.
    client.on("topologyClosed", () => {
      if (store.__nexiumMongo?.client === client) {
        store.__nexiumMongo = undefined;
      }
    });
    store.__nexiumMongo = { client };
  }
  return store.__nexiumMongo.client;
}

export function getDb(): Db {
  return getClient().db(env.mongoDbName);
}

export const collections = {
  projects: "projects",
  products: "products",
  messages: "messages",
  audit: "audit",
  limits: "limits",
} as const;

/** Creates the indexes once per server start. Safe to call on every request. */
export function ensureIndexes() {
  const state = store.__nexiumMongo ?? { client: getClient() };
  store.__nexiumMongo = state;
  state.indexes ??= (async () => {
    const db = getDb();
    await Promise.all([
      db.collection(collections.projects).createIndex({ slug: 1 }, { unique: true }),
      db.collection(collections.products).createIndex({ slug: 1 }, { unique: true }),
      db.collection(collections.messages).createIndex({ createdAt: -1 }),
      db.collection(collections.audit).createIndex({ at: -1 }),
      // Old audit entries are removed after a year.
      db.collection(collections.audit).createIndex(
        { at: 1 },
        { expireAfterSeconds: 60 * 60 * 24 * 365, name: "audit_ttl" },
      ),
      // Rate-limit counters remove themselves when their window ends.
      db.collection(collections.limits).createIndex(
        { expiresAt: 1 },
        { expireAfterSeconds: 0 },
      ),
    ]);
  })().catch((error) => {
    state.indexes = undefined;
    throw error;
  });
  return state.indexes;
}
