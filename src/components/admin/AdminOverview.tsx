"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Download } from "lucide-react";
import type { Product, Project } from "@/types";
import { AdminHeader, StatusMessage, buttonClass } from "./AdminUI";

function downloadJson(filename: string, data: unknown) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function Summary({
  title,
  href,
  count,
  samples,
  items,
}: {
  title: string;
  href: string;
  count: number;
  samples: number;
  items: { slug: string; name: string; image: string }[];
}) {
  return (
    <section
      aria-label={title}
      className="rounded-[22px] border border-line bg-[image:var(--gradient-card)] p-6 md:p-7"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-sm text-muted">{title}</h2>
          <p className="mt-2 font-display text-5xl font-medium leading-none tracking-[-0.045em]">
            {count}
          </p>
          <p className="mt-2.5 text-sm text-muted">
            {samples === 0
              ? "None marked as sample"
              : `${samples} marked as sample`}
          </p>
        </div>
        <Link href={href} className={buttonClass.outline}>
          Manage
          <span className="sr-only"> {title.toLowerCase()}</span>
        </Link>
      </div>

      {items.length > 0 && (
        <ul className="mt-6 space-y-3 border-t border-line pt-5">
          {items.map((item) => (
            <li key={item.slug} className="flex items-center gap-3">
              <div className="relative aspect-[16/10] w-14 shrink-0 overflow-hidden rounded-md border border-line bg-surface">
                <Image
                  src={item.image}
                  alt=""
                  fill
                  unoptimized
                  sizes="56px"
                  className="object-cover"
                />
              </div>
              <span className="truncate text-[0.9375rem]">{item.name}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export interface ActivityEntry {
  /** ISO date. */
  at: string;
  byName: string;
  action: string;
  target?: string;
}

const activityDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

export function AdminOverview({
  projects,
  products,
  unread,
  activity,
}: {
  projects: Project[];
  products: Product[];
  unread: number;
  /** Recent changes. Empty for editors, who do not see the log. */
  activity: ActivityEntry[];
}) {
  const [message, setMessage] = useState<string | null>(null);

  return (
    <>
      <AdminHeader
        title="Overview"
        description="Add and edit the projects and products shown on the Nexium44 website."
      />

      {unread > 0 && (
        <p className="mt-6 rounded-xl border border-primary/60 bg-surface px-4 py-3 text-sm">
          You have {unread} unread {unread === 1 ? "message" : "messages"}.{" "}
          <Link
            href="/admin/messages"
            className="font-medium underline decoration-line underline-offset-4 hover:decoration-primary"
          >
            Open messages
          </Link>
        </p>
      )}

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <Summary
          title="Projects"
          href="/admin/projects"
          count={projects.length}
          samples={projects.filter((project) => project.sample).length}
          items={projects.slice(0, 4).map((project) => ({
            slug: project.slug,
            name: project.name,
            image: project.image.src,
          }))}
        />
        <Summary
          title="Products"
          href="/admin/products"
          count={products.length}
          samples={products.filter((product) => product.sample).length}
          items={products.slice(0, 4).map((product) => ({
            slug: product.slug,
            name: product.name,
            image: product.screenshot.src,
          }))}
        />
      </div>

      <section aria-labelledby="data-title" className="mt-10">
        <h2
          id="data-title"
          className="font-display text-xl font-medium tracking-[-0.02em]"
        >
          Data
        </h2>
        <p className="mt-1.5 max-w-[56ch] text-sm text-muted">
          Download all projects and products as a file, to keep as a backup.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            className={buttonClass.outline}
            onClick={() => {
              downloadJson("nexium44-content.json", { projects, products });
              setMessage("Downloaded nexium44-content.json.");
            }}
          >
            <Download aria-hidden className="size-4" />
            Download data
          </button>

        </div>
        <StatusMessage message={message} />
      </section>

      {activity.length > 0 && (
        <section aria-labelledby="activity-title" className="mt-10">
          <h2
            id="activity-title"
            className="font-display text-xl font-medium tracking-[-0.02em]"
          >
            Recent changes
          </h2>
          <ul className="mt-4 divide-y divide-line border-y border-line text-sm">
            {activity.map((entry, index) => (
              <li
                key={`${entry.at}-${index}`}
                className="flex flex-wrap gap-x-4 gap-y-1 py-3"
              >
                <time dateTime={entry.at} className="w-28 shrink-0 text-muted">
                  {activityDate.format(new Date(entry.at))}
                </time>
                <span className="w-28 shrink-0 truncate">{entry.byName}</span>
                <span className="min-w-0 flex-1 truncate text-muted">
                  {entry.action}
                  {entry.target ? `: ${entry.target}` : ""}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
