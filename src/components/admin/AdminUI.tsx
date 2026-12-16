"use client";

import Image from "next/image";
import { useId, useRef, useState, type ReactNode } from "react";
import { ImagePlus, Pencil, Trash2 } from "lucide-react";
import { uploadImage, type UploadedImage } from "@/lib/adminClient";
import { cn } from "@/lib/cn";

export const inputClass =
  "w-full rounded-xl border border-line bg-surface px-4 py-3 text-[0.9375rem] text-foreground placeholder:text-muted/60 transition-colors duration-200 hover:border-muted/60 focus:border-primary focus:outline-none aria-[invalid=true]:border-red-500";

const buttonBase =
  "inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold whitespace-nowrap transition duration-200 disabled:opacity-50";

export const buttonClass = {
  primary: cn(
    buttonBase,
    "bg-[image:var(--gradient-cta)] text-ink hover:brightness-110",
  ),
  outline: cn(
    buttonBase,
    "border border-foreground/25 text-foreground hover:border-foreground/60 hover:bg-foreground/5",
  ),
  danger: cn(buttonBase, "bg-red-600 text-white hover:bg-red-500"),
};

export function AdminHeader({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-5 border-b border-line pb-7 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-[clamp(1.875rem,3vw,2.5rem)] font-medium leading-tight tracking-[-0.04em]">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-[52ch] text-muted">{description}</p>
        )}
      </div>
      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </header>
  );
}

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  /** Receives the ids to wire onto the control. */
  children: (ids: {
    id: string;
    "aria-describedby": string | undefined;
    "aria-invalid": boolean;
  }) => ReactNode;
}

export function Field({ label, hint, error, optional, children }: FieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy =
    [hint && hintId, error && errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
        {optional && (
          <span className="ml-2 font-normal text-muted">Optional</span>
        )}
      </label>
      {hint && (
        <p id={hintId} className="mt-1 text-sm text-muted">
          {hint}
        </p>
      )}
      <div className="mt-2.5">
        {children({
          id,
          "aria-describedby": describedBy,
          "aria-invalid": Boolean(error),
        })}
      </div>
      {error && (
        <p id={errorId} className="mt-2 text-sm text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}

const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;

export function ImageField({
  label,
  hint,
  value,
  error,
  onChange,
}: {
  label: string;
  hint: string;
  value: UploadedImage | null;
  error?: string;
  onChange: (image: UploadedImage) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) {
      setProblem("Choose an image file (JPG, PNG or WebP).");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setProblem("That image is larger than 15 MB. Choose a smaller one.");
      return;
    }
    setBusy(true);
    try {
      onChange(await uploadImage(file));
      setProblem(null);
    } catch {
      setProblem("That image could not be uploaded. Try again, or use a different file.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Field label={label} hint={hint} error={problem ?? error}>
      {(ids) => (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-line bg-surface sm:w-56">
            {value ? (
              <Image
                src={value.src}
                alt=""
                fill
                unoptimized
                sizes="224px"
                className="object-cover"
              />
            ) : (
              <div className="absolute inset-0 grid place-items-center text-muted">
                <ImagePlus aria-hidden className="size-7" strokeWidth={1.4} />
              </div>
            )}
          </div>
          <div>
            <input
              {...ids}
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="peer sr-only"
              onChange={(event) => {
                void handleFile(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
            <button
              type="button"
              tabIndex={-1}
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              className={cn(
                buttonClass.outline,
                "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary",
              )}
            >
              {busy
                ? "Uploading image…"
                : value
                  ? "Replace image"
                  : "Choose image"}
            </button>
          </div>
        </div>
      )}
    </Field>
  );
}

/** One row in a projects or products list, with edit and two-step delete. */
export function EntryRow({
  image,
  name,
  meta,
  label,
  onEdit,
  onDelete,
}: {
  image: string;
  name: string;
  meta: string;
  /** Small tag after the name, e.g. "Concept". */
  label?: string;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [confirming, setConfirming] = useState(false);

  return (
    <li className="flex flex-col gap-4 border-b border-line py-5 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <div className="relative aspect-[16/10] w-24 shrink-0 overflow-hidden rounded-lg border border-line bg-surface">
          <Image
            src={image}
            alt=""
            fill
            unoptimized
            sizes="96px"
            className="object-cover"
          />
        </div>
        <div className="min-w-0">
          <p className="truncate font-display text-lg font-medium tracking-[-0.02em]">
            {name}
          </p>
          <p className="mt-0.5 text-sm text-muted">
            {meta}
            {label && (
              <span className="ml-2.5 rounded-full border border-line px-2 py-0.5 text-xs">
                {label}
              </span>
            )}
          </p>
        </div>
      </div>

      {confirming ? (
        <div className="flex items-center gap-3">
          <p className="text-sm">Delete this entry?</p>
          <button
            type="button"
            onClick={onDelete}
            className={cn(buttonClass.danger, "h-10 px-4")}
          >
            Delete
            <span className="sr-only"> {name}</span>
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
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onEdit}
            className={cn(buttonClass.outline, "h-10 px-4")}
          >
            <Pencil aria-hidden className="size-3.5" />
            Edit
            <span className="sr-only">: {name}</span>
          </button>
          <button
            type="button"
            onClick={() => setConfirming(true)}
            aria-label={`Delete ${name}`}
            className="grid size-10 place-items-center rounded-full border border-foreground/25 text-muted transition-colors duration-200 hover:border-red-500 hover:text-red-500"
          >
            <Trash2 aria-hidden className="size-4" />
          </button>
        </div>
      )}
    </li>
  );
}

export function EmptyList({ children }: { children: ReactNode }) {
  return (
    <div className="mt-8 rounded-2xl border border-dashed border-line px-6 py-14 text-center text-muted">
      {children}
    </div>
  );
}

/** Announces saves and deletes to screen readers and shows them on the page. */
export function StatusMessage({ message }: { message: string | null }) {
  return (
    <p
      role="status"
      aria-live="polite"
      className={cn(
        "mt-6 rounded-xl border border-line bg-surface px-4 py-3 text-sm",
        !message && "sr-only",
      )}
    >
      {message}
    </p>
  );
}

export const SAVE_FAILED =
  "The change could not be saved. Check your connection and try again.";
