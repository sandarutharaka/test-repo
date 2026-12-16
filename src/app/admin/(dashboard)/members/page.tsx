import type { Metadata } from "next";
import { MembersManager } from "@/components/admin/MembersManager";
import { listMembers } from "@/server/members";
import { requireOwner } from "@/server/session";

export const metadata: Metadata = { title: "Members" };

export default async function Page() {
  // Editors are sent back to the overview.
  const you = await requireOwner();
  return <MembersManager members={await listMembers()} you={you} />;
}
