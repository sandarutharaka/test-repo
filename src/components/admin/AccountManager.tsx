"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/authClient";
import {
  MIN_PASSWORD_LENGTH,
  isEmail,
  roleDescriptions,
  roleLabels,
  type Member,
} from "@/lib/members";
import { updateProfile } from "@/server/actions/members";
import {
  AdminHeader,
  Field,
  SAVE_FAILED,
  StatusMessage,
  buttonClass,
  inputClass,
} from "./AdminUI";

function focusFirstInvalid(form: HTMLFormElement) {
  requestAnimationFrame(() =>
    form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
  );
}

function ProfileForm({ member }: { member: Member }) {
  const router = useRouter();
  const [name, setName] = useState(member.name);
  const [email, setEmail] = useState(member.email);
  const [currentPassword, setCurrentPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);

  const cleanEmail = email.trim().toLowerCase();
  const emailChanged = cleanEmail !== member.email.toLowerCase();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    const next: Record<string, string> = {};
    if (!name.trim()) next.name = "Enter your name.";
    if (!isEmail(cleanEmail))
      next.email = "Enter an email address like name@example.com.";
    else if (emailChanged && !currentPassword)
      next.currentPassword = "Enter your password to change your email address.";
    setErrors(next);
    if (Object.keys(next).length > 0) {
      setMessage(null);
      focusFirstInvalid(form);
      return;
    }

    setBusy(true);
    const result = await updateProfile({
      name: name.trim(),
      email: cleanEmail,
      ...(emailChanged ? { currentPassword } : {}),
    }).catch(() => null);
    setBusy(false);

    if (!result?.ok) {
      const found = result?.errors ?? { form: SAVE_FAILED };
      setErrors(found);
      setMessage(found.form ?? null);
      focusFirstInvalid(form);
      return;
    }
    setCurrentPassword("");
    setMessage("Profile saved.");
    router.refresh();
  }

  return (
    <section aria-labelledby="profile-title">
      <h2
        id="profile-title"
        className="font-display text-xl font-medium tracking-[-0.02em]"
      >
        Profile
      </h2>
      <p className="mt-1.5 text-sm text-muted">
        {roleLabels[member.role]}. {roleDescriptions[member.role]}
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-6">
        <Field label="Name" error={errors.name}>
          {(ids) => (
            <input
              {...ids}
              type="text"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={inputClass}
            />
          )}
        </Field>
        <Field
          label="Email address"
          hint="You sign in with this."
          error={errors.email}
        >
          {(ids) => (
            <input
              {...ids}
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={inputClass}
            />
          )}
        </Field>
        {emailChanged && (
          <Field
            label="Your password"
            hint="Needed to change the email address you sign in with."
            error={errors.currentPassword}
          >
            {(ids) => (
              <input
                {...ids}
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                className={inputClass}
              />
            )}
          </Field>
        )}
        <button type="submit" disabled={busy} className={buttonClass.primary}>
          Save profile
        </button>
        <StatusMessage message={message} />
      </form>
    </section>
  );
}

function PasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<{
    current?: string;
    next?: string;
    confirm?: string;
  }>({});
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    const found: typeof errors = {};
    if (!current) found.current = "Enter your current password.";
    if (next.length < MIN_PASSWORD_LENGTH)
      found.next = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
    else if (next === current)
      found.next = "Choose a password different from the current one.";
    if (confirm !== next) found.confirm = "The two passwords do not match.";
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setMessage(null);
      focusFirstInvalid(form);
      return;
    }

    setBusy(true);
    const { error } = await authClient
      .changePassword({
        currentPassword: current,
        newPassword: next,
        // Signs out every other device that was using the old password.
        revokeOtherSessions: true,
      })
      .catch(() => ({ error: { status: 0 } }));
    setBusy(false);

    if (error) {
      if (error.status === 429)
        setMessage("Too many attempts. Wait a minute, then try again.");
      else if (error.status === 0 || error.status >= 500) setMessage(SAVE_FAILED);
      else {
        setMessage(null);
        setErrors({ current: "That is not your current password." });
        focusFirstInvalid(form);
      }
      return;
    }
    setCurrent("");
    setNext("");
    setConfirm("");
    setMessage("Password changed. Other devices have been signed out.");
  }

  return (
    <section aria-labelledby="password-title">
      <h2
        id="password-title"
        className="font-display text-xl font-medium tracking-[-0.02em]"
      >
        Change password
      </h2>
      <p className="mt-1.5 text-sm text-muted">
        Enter your current password, then the new one.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-6">
        <Field label="Current password" error={errors.current}>
          {(ids) => (
            <input
              {...ids}
              type="password"
              autoComplete="current-password"
              value={current}
              onChange={(event) => setCurrent(event.target.value)}
              className={inputClass}
            />
          )}
        </Field>
        <Field
          label="New password"
          hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
          error={errors.next}
        >
          {(ids) => (
            <input
              {...ids}
              type="password"
              autoComplete="new-password"
              value={next}
              onChange={(event) => setNext(event.target.value)}
              className={inputClass}
            />
          )}
        </Field>
        <Field label="Confirm new password" error={errors.confirm}>
          {(ids) => (
            <input
              {...ids}
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              className={inputClass}
            />
          )}
        </Field>
        <button type="submit" disabled={busy} className={buttonClass.primary}>
          Change password
        </button>
        <StatusMessage message={message} />
      </form>
    </section>
  );
}

export function AccountManager({ member }: { member: Member }) {
  return (
    <>
      <AdminHeader
        title="Account"
        description="Your own name, email address and password."
      />
      <div className="mt-9 max-w-[34rem] space-y-12">
        <ProfileForm key={`${member.name}|${member.email}`} member={member} />
        <div className="border-t border-line pt-10">
          <PasswordForm />
        </div>
      </div>
    </>
  );
}
