"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Mail, MailOpen, Trash2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { deleteMessage, setMessageRead } from "@/server/actions/messages";
import type { InboxMessage } from "@/server/messages";
import {
  AdminHeader,
  EmptyList,
  SAVE_FAILED,
  StatusMessage,
  buttonClass,
} from "./AdminUI";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function MessageCard({
  message,
  onChanged,
}: {
  message: InboxMessage;
  onChanged: (status: string) => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  async function run(task: () => Promise<{ ok: boolean }>, done: string) {
    setBusy(true);
    const result = await task().catch(() => null);
    setBusy(false);
    onChanged(result?.ok ? done : SAVE_FAILED);
  }

  return (
    <li
      className={cn(
        "rounded-2xl border p-5 md:p-6",
        message.read ? "border-line" : "border-primary/60 bg-surface",
      )}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="font-display text-lg font-medium tracking-[-0.02em]">
          {message.name}
          {!message.read && (
            <span className="ml-2.5 rounded-full bg-primary px-2 py-0.5 align-middle font-sans text-xs font-semibold text-ink">
              New
            </span>
          )}
        </p>
        <time dateTime={message.createdAt} className="text-sm text-muted">
          {dateFormat.format(new Date(message.createdAt))}
        </time>
      </div>

      <p className="mt-1 text-sm text-muted">
        <a
          href={`mailto:${message.email}`}
          className="underline decoration-line underline-offset-4 hover:decoration-primary"
        >
          {message.email}
        </a>
        {message.phone && <span className="ml-3">{message.phone}</span>}
        {message.service && <span className="ml-3">{message.service}</span>}
      </p>

      <p className="mt-4 max-w-[70ch] whitespace-pre-wrap break-words">
        {message.message}
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <a
          href={`mailto:${message.email}?subject=${encodeURIComponent("Re: your enquiry to Nexium44")}`}
          className={cn(buttonClass.outline, "h-10 px-4")}
        >
          Reply by email
        </a>
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            run(
              () => setMessageRead(message.id, !message.read),
              message.read ? "Marked as unread." : "Marked as read.",
            )
          }
          className={cn(buttonClass.outline, "h-10 px-4")}
        >
          {message.read ? (
            <Mail aria-hidden className="size-3.5" />
          ) : (
            <MailOpen aria-hidden className="size-3.5" />
          )}
          {message.read ? "Mark unread" : "Mark read"}
        </button>

        {confirming ? (
          <>
            <p className="ml-1 text-sm">Delete this message?</p>
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                run(() => deleteMessage(message.id), "Message deleted.")
              }
              className={cn(buttonClass.danger, "h-10 px-4")}
            >
              Delete
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className={cn(buttonClass.outline, "h-10 px-4")}
            >
              Keep
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            aria-label={`Delete message from ${message.name}`}
            className="grid size-10 place-items-center rounded-full border border-foreground/25 text-muted transition-colors duration-200 hover:border-red-500 hover:text-red-500"
          >
            <Trash2 aria-hidden className="size-4" />
          </button>
        )}

        {!message.emailed && (
          <p className="ml-auto text-xs text-muted">Email copy not sent</p>
        )}
      </div>
    </li>
  );
}

export function InboxManager({ messages }: { messages: InboxMessage[] }) {
  const router = useRouter();
  const [status, setStatus] = useState<string | null>(null);
  const unread = messages.filter((message) => !message.read).length;

  return (
    <>
      <AdminHeader
        title="Messages"
        description={
          messages.length === 0
            ? "Messages sent from the contact form."
            : `Messages sent from the contact form. ${unread} unread of ${messages.length}.`
        }
      />
      <StatusMessage message={status} />

      {messages.length === 0 ? (
        <EmptyList>
          No messages yet. They will appear here when someone uses the contact
          form.
        </EmptyList>
      ) : (
        <ul className="mt-8 space-y-4">
          {messages.map((message) => (
            <MessageCard
              key={message.id}
              message={message}
              onChanged={(result) => {
                setStatus(result);
                router.refresh();
              }}
            />
          ))}
        </ul>
      )}
    </>
  );
}
