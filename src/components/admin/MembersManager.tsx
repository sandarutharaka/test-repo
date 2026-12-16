"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Trash2, UserPlus } from "lucide-react";
import {
  MIN_PASSWORD_LENGTH,
  initials,
  isEmail,
  memberRoles,
  roleDescriptions,
  roleLabels,
  type Member,
  type MemberRole,
} from "@/lib/members";
import { addMember, removeMember } from "@/server/actions/members";
import { cn } from "@/lib/cn";
import {
  AdminHeader,
  Field,
  SAVE_FAILED,
  StatusMessage,
  buttonClass,
  inputClass,
} from "./AdminUI";

type Errors = Partial<Record<"name" | "email" | "password" | "form", string>>;

function MemberForm({
  members,
  onDone,
}: {
  members: Member[];
  onDone: (message: string | null) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<MemberRole>("editor");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Errors>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const cleanEmail = email.trim().toLowerCase();

    const next: Errors = {};
    if (!name.trim()) next.name = "Enter the member's name.";
    if (!cleanEmail) next.email = "Enter the member's email address.";
    else if (!isEmail(cleanEmail))
      next.email = "Enter an email address like name@example.com.";
    else if (members.some((member) => member.email === cleanEmail))
      next.email = "A member with this email address already exists.";
    if (password.length < MIN_PASSWORD_LENGTH)
      next.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
    setErrors(next);

    if (Object.keys(next).length > 0) {
      requestAnimationFrame(() =>
        form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
      );
      return;
    }

    setBusy(true);
    const result = await addMember({
      name: name.trim(),
      email: cleanEmail,
      role,
      password,
    }).catch(() => null);
    setBusy(false);
    if (!result?.ok) {
      setErrors(result?.errors ?? { form: SAVE_FAILED });
      return;
    }
    onDone(`Added ${name.trim()} (${roleLabels[role]}).`);
  }

  return (
    <>
      <AdminHeader
        title="Add member"
        description="Give someone else access to this dashboard."
      />

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-8 max-w-[34rem] space-y-7"
      >
        <Field label="Name" error={errors.name}>
          {(ids) => (
            <input
              {...ids}
              type="text"
              autoComplete="off"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={inputClass}
            />
          )}
        </Field>

        <Field label="Email address" error={errors.email}>
          {(ids) => (
            <input
              {...ids}
              type="email"
              autoComplete="off"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@example.com"
              className={inputClass}
            />
          )}
        </Field>

        <fieldset>
          <legend className="text-sm font-medium">Role</legend>
          <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
            {memberRoles.map((item) => (
              <label
                key={item}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors duration-200",
                  role === item
                    ? "border-primary bg-surface"
                    : "border-line hover:border-muted/60",
                )}
              >
                <input
                  type="radio"
                  name="role"
                  value={item}
                  checked={role === item}
                  onChange={() => setRole(item)}
                  className="mt-1 size-4 accent-[var(--primary)]"
                />
                <span>
                  <span className="text-sm font-medium">{roleLabels[item]}</span>
                  <span className="block text-sm text-muted">
                    {roleDescriptions[item]}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <Field
          label="Temporary password"
          hint={`At least ${MIN_PASSWORD_LENGTH} characters. The member can change it from their account page.`}
          error={errors.password}
        >
          {(ids) => (
            <input
              {...ids}
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={inputClass}
            />
          )}
        </Field>

        {errors.form && (
          <p role="alert" className="text-sm text-red-500">
            {errors.form}
          </p>
        )}

        <div className="flex flex-wrap gap-3 border-t border-line pt-7">
          <button type="submit" disabled={busy} className={buttonClass.primary}>
            Add member
          </button>
          <button
            type="button"
            className={buttonClass.outline}
            onClick={() => onDone(null)}
          >
            Cancel
          </button>
        </div>
      </form>
    </>
  );
}

function MemberRow({
  member,
  isYou,
  onDelete,
}: {
  member: Member;
  isYou: boolean;
  onDelete: () => void;
}) {
  const [confirming, setConfirming] = useState(false);

  return (
    <li className="flex flex-col gap-4 border-b border-line py-5 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <span
          aria-hidden
          className="grid size-11 shrink-0 place-items-center rounded-full bg-foreground/10 text-sm font-semibold"
        >
          {initials(member.name)}
        </span>
        <div className="min-w-0">
          <p className="truncate font-display text-lg font-medium tracking-[-0.02em]">
            {member.name}
            {isYou && (
              <span className="ml-2.5 rounded-full border border-line px-2 py-0.5 align-middle font-sans text-xs font-normal text-muted">
                You
              </span>
            )}
          </p>
          <p className="mt-0.5 truncate text-sm text-muted">
            {member.email || "No email address added"}
          </p>
        </div>
      </div>

      <p className="text-sm text-muted sm:w-20">{roleLabels[member.role]}</p>

      <div className="sm:flex sm:min-w-10 sm:justify-end">
        {isYou ? null : confirming ? (
          <div className="flex items-center gap-3">
            <p className="text-sm">Remove {member.name}?</p>
            <button
              type="button"
              onClick={onDelete}
              className={cn(buttonClass.danger, "h-10 px-4")}
            >
              Remove
              <span className="sr-only"> {member.name}</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className={cn(buttonClass.outline, "h-10 px-4")}
            >
              Keep
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            aria-label={`Remove ${member.name}`}
            className="grid size-10 place-items-center rounded-full border border-foreground/25 text-muted transition-colors duration-200 hover:border-red-500 hover:text-red-500"
          >
            <Trash2 aria-hidden className="size-4" />
          </button>
        )}
      </div>
    </li>
  );
}

export function MembersManager({
  members,
  you,
}: {
  members: Member[];
  you: Member;
}) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (adding) {
    return (
      <MemberForm
        members={members}
        onDone={(result) => {
          if (result) router.refresh();
          setMessage(result);
          setAdding(false);
          window.scrollTo({ top: 0 });
        }}
      />
    );
  }

  return (
    <>
      <AdminHeader
        title="Members"
        description="People who can use this dashboard."
      >
        <button
          type="button"
          className={buttonClass.primary}
          onClick={() => {
            setAdding(true);
            window.scrollTo({ top: 0 });
          }}
        >
          <UserPlus aria-hidden className="size-4" strokeWidth={2.2} />
          Add member
        </button>
      </AdminHeader>

      <StatusMessage message={message} />

      <ul className="mt-2">
        {members.map((member) => (
          <MemberRow
            key={member.id}
            member={member}
            isYou={member.id === you.id}
            onDelete={async () => {
              const result = await removeMember(member.id).catch(() => null);
              setMessage(
                result?.ok
                  ? `Removed ${member.name}.`
                  : ((result && !result.ok && result.errors.form) || SAVE_FAILED),
              );
              router.refresh();
            }}
          />
        ))}
      </ul>

      <p className="mt-6 max-w-[52ch] text-sm text-muted">
        You cannot remove your own account. To change your name, email address
        or password, open your account page.
      </p>
    </>
  );
}
