"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  Boxes,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  LogOut,
  Users,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Wordmark } from "@/components/ui/Wordmark";
import { authClient } from "@/lib/authClient";
import { initials, roleLabels, type Member } from "@/lib/members";
import { cn } from "@/lib/cn";

const nav = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, ownerOnly: false },
  { href: "/admin/messages", label: "Messages", icon: Inbox, ownerOnly: false },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban, ownerOnly: false },
  { href: "/admin/products", label: "Products", icon: Boxes, ownerOnly: false },
  { href: "/admin/members", label: "Members", icon: Users, ownerOnly: true },
];

/** The signed-in member. Opens the account page. */
function AccountLink({
  member,
  compact = false,
}: {
  member: Member;
  compact?: boolean;
}) {
  const pathname = usePathname();
  const active = pathname.startsWith("/admin/account");

  return (
    <Link
      href="/admin/account"
      aria-current={active ? "page" : undefined}
      aria-label={`Your account: ${member.name}, ${roleLabels[member.role]}`}
      className={cn(
        "flex items-center gap-3 rounded-xl transition-colors duration-200",
        compact ? "p-1" : "p-2.5",
        active ? "bg-foreground/10" : "hover:bg-foreground/5",
      )}
    >
      <span
        aria-hidden
        className="grid size-10 shrink-0 place-items-center rounded-full bg-[image:var(--gradient-cta)] text-sm font-semibold text-ink"
      >
        {initials(member.name)}
      </span>
      {!compact && (
        <span className="min-w-0">
          <span className="block truncate text-[0.9375rem] font-medium">
            {member.name}
          </span>
          <span className="block truncate text-sm text-muted">
            {roleLabels[member.role]}
          </span>
        </span>
      )}
    </Link>
  );
}

function SignOutButton() {
  const [busy, setBusy] = useState(false);

  async function handleSignOut() {
    setBusy(true);
    await authClient.signOut().catch(() => null);
    // A full page load, so nothing from the signed-in pages stays in memory.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full reload is intended when the session changes
    window.location.assign("/admin/login");
  }

  return (
    <button
      type="button"
      disabled={busy}
      onClick={handleSignOut}
      aria-label="Sign out"
      title="Sign out"
      className="grid size-11 shrink-0 place-items-center rounded-full border border-foreground/15 text-foreground transition-colors duration-300 hover:border-foreground/40"
    >
      <LogOut aria-hidden className="size-[18px]" strokeWidth={1.9} />
    </button>
  );
}

export function AdminShell({
  member,
  unread,
  children,
}: {
  /** Checked on the server before this renders. */
  member: Member;
  /** Unread contact messages. */
  unread: number;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const links = nav.filter((item) => !item.ownerOnly || member.role === "owner");

  return (
    <div className="flex min-h-svh flex-1 flex-col lg:flex-row">
      <aside className="border-b border-line bg-deep lg:sticky lg:top-0 lg:flex lg:h-svh lg:w-64 lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-5 py-4 lg:px-6 lg:py-6">
          <Link href="/admin" aria-label="Nexium44 admin, overview">
            <Wordmark />
            <span className="ml-2 text-sm text-muted">Admin</span>
          </Link>
          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggle />
            <SignOutButton />
            <AccountLink member={member} compact />
          </div>
        </div>

        <nav aria-label="Admin" className="px-3 pb-3 lg:flex-1 lg:pb-0">
          <ul className="flex gap-1 overflow-x-auto lg:flex-col">
            {links.map(({ href, label, icon: Icon }) => {
              const active =
                href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-11 items-center gap-3 rounded-xl px-3.5 text-[0.9375rem] whitespace-nowrap transition-colors duration-200",
                      active
                        ? "bg-foreground/10 font-medium text-foreground"
                        : "text-muted hover:bg-foreground/5 hover:text-foreground",
                    )}
                  >
                    <Icon
                      aria-hidden
                      className="size-[18px]"
                      strokeWidth={1.7}
                    />
                    {label}
                    {href === "/admin/messages" && unread > 0 && (
                      <span className="ml-auto rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-ink">
                        {unread}
                        <span className="sr-only"> unread</span>
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="hidden border-t border-line lg:block">
          <div className="px-3 pt-3">
            <AccountLink member={member} />
          </div>
          <div className="flex items-center justify-between px-6 py-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors duration-200 hover:text-foreground"
            >
              View website
              <ArrowUpRight aria-hidden className="size-4" />
            </Link>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <SignOutButton />
            </div>
          </div>
        </div>
      </aside>

      <main id="main" className="min-w-0 flex-1 px-5 py-8 md:px-10 md:py-12">
        <div className="mx-auto max-w-[62rem]">{children}</div>
      </main>
    </div>
  );
}
