import "server-only";
import { ObjectId } from "mongodb";
import { collections, getDb } from "./db";

export interface InboxMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  service?: string;
  message: string;
  /** ISO date. */
  createdAt: string;
  read: boolean;
  /** True when the email copy was delivered to the mail service. */
  emailed: boolean;
}

interface MessageDoc extends Omit<InboxMessage, "id" | "createdAt"> {
  _id: ObjectId;
  createdAt: Date;
}

const messages = () => getDb().collection<MessageDoc>(collections.messages);

/** Newest 200 messages. Call only after checking the session. */
export async function listMessages(): Promise<InboxMessage[]> {
  const docs = await messages().find().sort({ createdAt: -1 }).limit(200).toArray();
  return docs.map(({ _id, createdAt, ...rest }) => ({
    ...rest,
    id: _id.toHexString(),
    createdAt: createdAt.toISOString(),
  }));
}

export const countUnread = () => messages().countDocuments({ read: false });

export const toObjectId = (value: unknown) =>
  typeof value === "string" && /^[a-f0-9]{24}$/.test(value)
    ? new ObjectId(value)
    : null;

export { messages as messageCollection };
