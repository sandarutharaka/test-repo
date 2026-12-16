/** Shared by the dashboard screens. No data lives here, only labels and checks. */

export const memberRoles = ["owner", "editor"] as const;
export type MemberRole = (typeof memberRoles)[number];

export const roleLabels: Record<MemberRole, string> = {
  owner: "Owner",
  editor: "Editor",
};

export const roleDescriptions: Record<MemberRole, string> = {
  owner: "Can manage members, messages, projects and products.",
  editor: "Can manage messages, projects and products.",
};

export interface Member {
  id: string;
  name: string;
  email: string;
  role: MemberRole;
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters =
    parts.length > 1
      ? parts[0][0] + parts[parts.length - 1][0]
      : parts[0]?.slice(0, 2);
  return (letters ?? "?").toUpperCase();
}

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/** Keep in step with src/server/authOptions.ts, which enforces it. */
export const MIN_PASSWORD_LENGTH = 10;
