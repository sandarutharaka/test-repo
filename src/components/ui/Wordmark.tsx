import { cn } from "@/lib/cn";

export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "font-display text-[1.375rem] font-semibold tracking-[-0.04em]",
        className,
      )}
    >
      <span className="text-foreground">Nexium</span>
      <span className="text-primary">44</span>
    </span>
  );
}
