import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { collections, ensureIndexes, getDb } from "./db";

interface LimitDoc {
  _id: string;
  count: number;
  expiresAt: Date;
}

/**
 * Counts attempts in MongoDB, so the limit holds across server restarts and
 * across several server instances.
 *
 * Returns true while the caller is under `max` attempts per `windowSeconds`.
 */
export async function underLimit(
  name: string,
  key: string,
  max: number,
  windowSeconds: number,
) {
  await ensureIndexes();
  const windowMs = windowSeconds * 1000;
  const bucket = Math.floor(Date.now() / windowMs);
  // The key is hashed so raw IP addresses are not stored.
  const id = createHash("sha256")
    .update(`${name}:${key}:${bucket}`)
    .digest("hex");

  const doc = await getDb()
    .collection<LimitDoc>(collections.limits)
    .findOneAndUpdate(
      { _id: id },
      {
        $inc: { count: 1 },
        $setOnInsert: { expiresAt: new Date((bucket + 1) * windowMs) },
      },
      { upsert: true, returnDocument: "after" },
    );
  return (doc?.count ?? 1) <= max;
}

/** Best guess at the visitor's address, from the headers a host or proxy sets. */
export async function clientAddress() {
  const list = await headers();
  const forwarded = list.get("x-forwarded-for")?.split(",")[0]?.trim();
  return (
    list.get("cf-connecting-ip") ??
    list.get("x-real-ip") ??
    forwarded ??
    "unknown"
  );
}
