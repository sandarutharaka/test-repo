import { ArrowUpRight } from "lucide-react";

/** Marks placeholder entries so they are not mistaken for client work. */
export function SampleTag({ label = "Sample" }: { label?: string }) {
  return (
    <span className="ml-3 inline-block rounded-full border border-line px-2.5 py-0.5 align-middle text-xs text-muted">
      {label}
    </span>
  );
}

/** Opens a project's live website in a new tab. */
export function VisitLink({ href, name }: { href: string; name: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 text-foreground underline decoration-line underline-offset-8 transition-colors duration-300 hover:decoration-primary"
    >
      Visit website
      <span className="sr-only">
        : {name} (opens in a new tab)
      </span>
      <ArrowUpRight aria-hidden className="size-4" />
    </a>
  );
}
