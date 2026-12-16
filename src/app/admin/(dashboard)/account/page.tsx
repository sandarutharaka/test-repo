import type { Metadata } from "next";
import { AccountManager } from "@/components/admin/AccountManager";
import { requireMember } from "@/server/session";

export const metadata: Metadata = { title: "Account" };

export default async function Page() {
  return <AccountManager member={await requireMember()} />;
}
