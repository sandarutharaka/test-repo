import type { Metadata } from "next";
import { InboxManager } from "@/components/admin/InboxManager";
import { listMessages } from "@/server/messages";
import { requireMember } from "@/server/session";

export const metadata: Metadata = { title: "Messages" };

export default async function Page() {
  await requireMember();
  return <InboxManager messages={await listMessages()} />;
}
