"use server";

import "server-only";
import { refresh } from "next/cache";
import { audit } from "../audit";
import { messageCollection, toObjectId } from "../messages";
import { requireMember } from "../session";

export async function setMessageRead(id: string, read: boolean) {
  await requireMember();
  const _id = toObjectId(id);
  if (!_id || typeof read !== "boolean") return { ok: false };
  const result = await messageCollection().updateOne({ _id }, { $set: { read } });
  refresh();
  return { ok: result.matchedCount === 1 };
}

export async function deleteMessage(id: string) {
  const member = await requireMember();
  const _id = toObjectId(id);
  if (!_id) return { ok: false };
  const result = await messageCollection().deleteOne({ _id });
  if (result.deletedCount === 1) await audit(member, "message.delete", id);
  refresh();
  return { ok: result.deletedCount === 1 };
}
