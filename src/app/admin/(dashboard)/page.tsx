import type { Metadata } from "next";
import { AdminOverview } from "@/components/admin/AdminOverview";
import { listAudit } from "@/server/audit";
import { listProducts, listProjects } from "@/server/content";
import { countUnread } from "@/server/messages";
import { requireMember } from "@/server/session";

export const metadata: Metadata = {
  // The layout's title template only reaches nested routes.
  title: { absolute: "Overview | Nexium44 Admin" },
};

export default async function Page() {
  const member = await requireMember();
  const [projects, products, unread, activity] = await Promise.all([
    listProjects(),
    listProducts(),
    countUnread(),
    member.role === "owner" ? listAudit() : [],
  ]);
  return (
    <AdminOverview
      projects={projects}
      products={products}
      unread={unread}
      activity={activity}
    />
  );
}
