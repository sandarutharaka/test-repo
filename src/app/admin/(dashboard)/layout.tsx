import { Suspense, type ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { countUnread } from "@/server/messages";
import { requireMember } from "@/server/session";

/**
 * Checks the session on the server before anything in the dashboard is sent.
 * Each page and each server action checks again for itself, because a layout
 * is not re-run on every navigation.
 */
async function Gate({ children }: { children: ReactNode }) {
  const member = await requireMember();
  const unread = await countUnread().catch(() => 0);
  return (
    <AdminShell member={member} unread={unread}>
      {children}
    </AdminShell>
  );
}

/** Signed-in area. /admin/login sits outside this group, without the shell. */
export default function DashboardLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={null}>
      <Gate>{children}</Gate>
    </Suspense>
  );
}
