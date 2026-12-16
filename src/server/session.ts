import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "./auth";
import type { Role } from "./authOptions";
import { env } from "./env";

export interface SessionMember {
  id: string;
  name: string;
  email: string;
  role: Role;
}

/**
 * The signed-in member, checked against the database on every request.
 * This is the only place that decides who is signed in: every dashboard page
 * and every server action calls it (through the helpers below).
 */
export const getMember = cache(async (): Promise<SessionMember | null> => {
  if (!env.hasDatabase) return null;
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) return null;
  const user = session.user as typeof session.user & {
    role?: string | null;
    banned?: boolean | null;
  };
  if (user.banned) return null;
  // Anything that is not exactly "owner" gets the lower role.
  const role: Role = user.role === "owner" ? "owner" : "editor";
  return { id: user.id, name: user.name, email: user.email, role };
});

export async function requireMember() {
  const member = await getMember();
  if (!member) redirect("/admin/login");
  return member;
}

export async function requireOwner() {
  const member = await requireMember();
  if (member.role !== "owner") redirect("/admin");
  return member;
}
