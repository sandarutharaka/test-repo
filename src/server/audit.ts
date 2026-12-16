import "server-only";
import { collections, getDb } from "./db";

export interface AuditEntry {
  at: Date;
  /** Member id, or "system". */
  by: string;
  byName: string;
  action: string;
  target?: string;
}

/** Records who changed what. Never throws: a failed log must not block a save. */
export async function audit(
  member: { id: string; name: string },
  action: string,
  target?: string,
) {
  try {
    await getDb()
      .collection<AuditEntry>(collections.audit)
      .insertOne({
        at: new Date(),
        by: member.id,
        byName: member.name,
        action,
        ...(target ? { target } : {}),
      });
  } catch (error) {
    console.error("Audit log failed:", error);
  }
}

/** Latest entries, newest first. Call only after requireOwner(). */
export async function listAudit(limit = 15) {
  const docs = await getDb()
    .collection<AuditEntry>(collections.audit)
    .find({}, { projection: { _id: 0, by: 0 } })
    .sort({ at: -1 })
    .limit(limit)
    .toArray();
  return docs.map((doc) => ({
    at: doc.at.toISOString(),
    byName: doc.byName,
    action: doc.action,
    ...(doc.target ? { target: doc.target } : {}),
  }));
}
