"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowLeft } from "lucide-react";
import { Wordmark } from "@/components/ui/Wordmark";
import { authClient } from "@/lib/authClient";
import { isEmail } from "@/lib/members";
import { Field, buttonClass, inputClass } from "./AdminUI";
import { cn } from "@/lib/cn";

function focusFirstInvalid(form: HTMLFormElement) {
  requestAnimationFrame(() =>
    form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
  );
}

function SignInForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    form?: string;
  }>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const cleanEmail = email.trim().toLowerCase();

    const next: typeof errors = {};
    if (!cleanEmail) next.email = "Enter your email address.";
    else if (!isEmail(cleanEmail))
      next.email = "Enter an email address like name@example.com.";
    if (!password) next.password = "Enter your password.";
    setErrors(next);
    if (Object.keys(next).length > 0) {
      focusFirstInvalid(form);
      return;
    }

    setBusy(true);
    const { error } = await authClient.signIn
      .email({ email: cleanEmail, password })
      .catch(() => ({ error: { status: 0 } }));

    if (error) {
      setBusy(false);
      setErrors({
        form:
          error.status === 429
            ? "Too many attempts. Wait a minute, then try again."
            : error.status === 0 || error.status >= 500
              ? "Sign-in is not available right now. Please try again shortly."
              : // One message for a wrong email and a wrong password, so it
                // does not reveal which email addresses have an account.
                "The email address or password is incorrect.",
      });
      return;
    }
    // A full page load, so the dashboard is fetched with the new session.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full reload is intended when the session changes
    window.location.assign("/admin");
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {errors.form && (
        <p
          role="alert"
          className="rounded-xl border border-red-500/60 px-4 py-3 text-sm"
        >
          {errors.form}
        </p>
      )}
      <Field label="Email address" error={errors.email}>
        {(ids) => (
          <input
            {...ids}
            type="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={inputClass}
          />
        )}
      </Field>
      <Field label="Password" error={errors.password}>
        {(ids) => (
          <input
            {...ids}
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={inputClass}
          />
        )}
      </Field>
      <button
        type="submit"
        disabled={busy}
        className={cn(buttonClass.primary, "h-12 w-full")}
      >
        Sign in
      </button>
    </form>
  );
}

export function LoginScreen() {
  return (
    <main
      id="main"
      className="scope-dark relative isolate flex min-h-svh flex-1 flex-col items-center justify-center overflow-hidden bg-deep px-5 py-12"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-[35%] -z-10 mx-auto aspect-square w-[min(160%,1100px)] rounded-full bg-[radial-gradient(circle,rgba(244,91,25,0.34)_0%,rgba(164,59,13,0.16)_34%,rgba(74,30,12,0.06)_54%,transparent_70%)]"
      />

      <div className="w-full max-w-[26rem]">
        <p className="text-center">
          <Wordmark className="text-[1.75rem]" />
          <span className="ml-2 text-muted">Admin</span>
        </p>

        <div className="mt-8 rounded-[26px] border border-line bg-background/70 p-7 backdrop-blur-md sm:p-9">
          <h1 className="font-display text-[1.75rem] font-medium leading-tight tracking-[-0.035em]">
            Sign in
          </h1>
          <p className="mt-2 text-[0.9375rem] text-muted">
            Sign in to manage messages, projects, products and members.
          </p>
          <div className="mt-7">
            <SignInForm />
          </div>
        </div>

        <p className="mt-6 text-center text-sm">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-muted transition-colors duration-200 hover:text-foreground"
          >
            <ArrowLeft aria-hidden className="size-4" />
            Back to the website
          </Link>
        </p>
      </div>
    </main>
  );
}
