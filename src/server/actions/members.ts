"use server";

import "server-only";
import { headers } from "next/headers";
import { refresh } from "next/cache";
import { z } from "zod";
import { audit } from "../audit";
import { getAuth } from "../auth";
import { underLimit } from "../rateLimit";
import { requireMember, requireOwner } from "../session";
import { email as emailSchema, fieldErrors, memberInput } from "../validation";

export type MemberResult =
  | { ok: true }
  | { ok: false; errors: Record<string, string> };

const fail = (form: string): MemberResult => ({ ok: false, errors: { form } });
const TOO_MANY = fail("Too many attempts. Wait a few minutes and try again.");

const errorCode = (error: unknown) =>
  (error as { body?: { code?: string } })?.body?.code ?? "";

/** Owner only: gives someone access to the dashboard. */
export async function addMember(input: unknown): Promise<MemberResult> {
  const owner = await requireOwner();
  if (!(await underLimit("members", owner.id, 20, 60 * 60))) return TOO_MANY;

  const parsed = memberInput.safeParse(input);
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };
  const { name, email, password, role } = parsed.data;

  try {
    await getAuth().api.createUser({
      body: { name, email, password, role },
      headers: await headers(),
    });
  } catch (error) {
    if (errorCode(error).includes("USER_ALREADY_EXISTS")) {
      return {
        ok: false,
        errors: { email: "A member with this email address already exists." },
      };
    }
    console.error("Adding member failed:", error);
    return fail("The member could not be added. Please try again.");
  }
  await audit(owner, "member.add", `${email} (${role})`);
  refresh();
  return { ok: true };
}

/** Owner only: removes a member and signs them out everywhere. */
export async function removeMember(userId: unknown): Promise<MemberResult> {
  const owner = await requireOwner();
  if (typeof userId !== "string" || !/^[A-Za-z0-9_-]{1,64}$/.test(userId)) {
    return fail("That member could not be found.");
  }
  // You stay, so the dashboard always keeps at least one owner.
  if (userId === owner.id) return fail("You cannot remove your own account.");

  try {
    const auth = getAuth();
    const requestHeaders = await headers();
    await auth.api.revokeUserSessions({ body: { userId }, headers: requestHeaders });
    await auth.api.removeUser({ body: { userId }, headers: requestHeaders });
  } catch (error) {
    console.error("Removing member failed:", error);
    return fail("The member could not be removed. Please try again.");
  }
  await audit(owner, "member.remove", userId);
  refresh();
  return { ok: true };
}

const profileInput = z.object({
  name: memberInput.shape.name,
  email: emailSchema,
  currentPassword: z.string().max(128).optional(),
});

/** Changes your own name or email. A new email needs your password. */
export async function updateProfile(input: unknown): Promise<MemberResult> {
  const member = await requireMember();
  if (!(await underLimit("profile", member.id, 10, 60 * 60))) return TOO_MANY;

  const parsed = profileInput.safeParse(input);
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };
  const { name, email, currentPassword } = parsed.data;
  const emailChanged = email !== member.email.toLowerCase();

  try {
    const auth = getAuth();
    const context = await auth.$context;
    if (emailChanged) {
      if (!currentPassword) {
        return {
          ok: false,
          errors: { currentPassword: "Enter your password to change your email address." },
        };
      }
      try {
        await auth.api.verifyPassword({
          body: { password: currentPassword },
          headers: await headers(),
        });
      } catch {
        return {
          ok: false,
          errors: { currentPassword: "That is not your current password." },
        };
      }
      if (await context.internalAdapter.findUserByEmail(email)) {
        return {
          ok: false,
          errors: { email: "Another member already uses this email address." },
        };
      }
    }
    await context.internalAdapter.updateUser(member.id, { name, email });
  } catch (error) {
    console.error("Profile update failed:", error);
    return fail("Your profile could not be saved. Please try again.");
  }
  await audit(member, emailChanged ? "profile.email" : "profile.update");
  refresh();
  return { ok: true };
}
