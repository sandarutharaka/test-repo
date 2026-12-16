import "server-only";
import { headers } from "next/headers";
import { getAuth } from "./auth";
import type { Role } from "./authOptions";

export interface MemberSummary {
  id: string;
  name: string;
  email: string;
  role: Role;
}

/** Everyone with dashboard access. Call only after requireOwner(). */
export async function listMembers(): Promise<MemberSummary[]> {
  const result = await getAuth().api.listUsers({
    query: { limit: 100, sortBy: "createdAt", sortDirection: "asc" },
    headers: await headers(),
  });
  return result.users.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role === "owner" ? "owner" : "editor",
  }));
}
