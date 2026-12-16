"use client";

import { useActionState, useEffect, useRef } from "react";
import { ArrowUpRight, CircleCheck } from "lucide-react";
import { sendMessage, type ContactState } from "@/server/actions/contact";
import { cn } from "@/lib/cn";

const inputClass =
  "w-full rounded-xl border border-line bg-surface px-4 py-3.5 text-foreground placeholder:text-muted/60 transition-colors duration-200 hover:border-muted/60 focus:border-primary focus:outline-none aria-[invalid=true]:border-red-500";

const initial: ContactState = { ok: false };

function Field({
  name,
  label,
  optional,
  error,
  children,
}: {
  name: string;
  label: string;
  optional?: boolean;
  error?: string;
  children: (props: {
    id: string;
    name: string;
    "aria-invalid": boolean;
    "aria-describedby": string | undefined;
  }) => React.ReactNode;
}) {
  const id = `contact-${name}`;
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
        {optional && <span className="ml-2 font-normal text-muted">Optional</span>}
      </label>
      <div className="mt-2.5">
        {children({
          id,
          name,
          "aria-invalid": Boolean(error),
          "aria-describedby": error ? `${id}-error` : undefined,
        })}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}

export function ContactForm({ services }: { services: string[] }) {
  const [state, action, pending] = useActionState(sendMessage, initial);
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const errors = state.errors ?? {};

  useEffect(() => {
    if (state.ok) doneRef.current?.focus();
    else if (state.errors)
      formRef.current
        ?.querySelector<HTMLElement>('[aria-invalid="true"]')
        ?.focus();
  }, [state]);

  if (state.ok) {
    return (
      <div
        ref={doneRef}
        tabIndex={-1}
        role="status"
        className="rounded-[26px] border border-line bg-[image:var(--gradient-card)] p-8 outline-none md:p-12"
      >
        <CircleCheck aria-hidden className="size-9 text-accent" strokeWidth={1.5} />
        <h2 className="display-sub mt-6">Thank you. Your message is with us.</h2>
        <p className="lead mt-4 max-w-[42ch]">
          We read every message and will reply to the email address you gave,
          usually within one working day.
        </p>
      </div>
    );
  }

  return (
    <form ref={formRef} action={action} noValidate className="space-y-6">
      {errors.form && (
        <p role="alert" className="rounded-xl border border-red-500/60 px-4 py-3 text-sm">
          {errors.form}
        </p>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <Field name="name" label="Your name" error={errors.name}>
          {(props) => (
            <input {...props} type="text" autoComplete="name" maxLength={80} className={inputClass} />
          )}
        </Field>
        <Field name="email" label="Email address" error={errors.email}>
          {(props) => (
            <input {...props} type="email" autoComplete="email" maxLength={254} className={inputClass} />
          )}
        </Field>
        <Field name="phone" label="Phone or WhatsApp" optional error={errors.phone}>
          {(props) => (
            <input {...props} type="tel" autoComplete="tel" maxLength={30} className={inputClass} />
          )}
        </Field>
        <Field name="service" label="What do you need?" optional error={errors.service}>
          {(props) => (
            <select {...props} defaultValue="" className={inputClass}>
              <option value="">Not sure yet</option>
              {services.map((service) => (
                <option key={service}>{service}</option>
              ))}
            </select>
          )}
        </Field>
      </div>

      <Field name="message" label="About your project" error={errors.message}>
        {(props) => (
          <textarea {...props} rows={6} maxLength={4000} className={cn(inputClass, "resize-y")} />
        )}
      </Field>

      {/* Spam trap: hidden from people and from screen readers. */}
      <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-13 items-center justify-center gap-2 rounded-full bg-[image:var(--gradient-cta)] px-7 text-[0.9375rem] font-semibold text-ink shadow-[0_10px_40px_-12px_rgba(244,91,25,0.65)] transition duration-300 hover:brightness-110 disabled:opacity-60"
      >
        {pending ? "Sending…" : "Send message"}
        <ArrowUpRight aria-hidden className="size-4" strokeWidth={2.2} />
      </button>
    </form>
  );
}
