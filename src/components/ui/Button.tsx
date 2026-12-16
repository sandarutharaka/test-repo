import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "outline" | "contrast";
type Size = "md" | "lg";

interface ButtonProps {
  href: string;
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  arrow?: boolean;
  className?: string;
  onClick?: () => void;
}

const variants: Record<Variant, string> = {
  // Dark text on orange keeps contrast above 4.5:1.
  primary:
    "bg-[image:var(--gradient-cta)] text-ink shadow-[0_10px_40px_-12px_rgba(244,91,25,0.65)] hover:brightness-110",
  outline:
    "border border-foreground/25 text-foreground hover:border-foreground/60 hover:bg-foreground/5",
  // Ivory on dark surfaces, espresso on light ones.
  contrast: "bg-contrast text-contrast-fg hover:opacity-90",
};

const sizes: Record<Size, string> = {
  md: "h-11 px-5 text-sm",
  lg: "h-13 px-7 text-[0.9375rem]",
};

export function Button({
  href,
  children,
  variant = "primary",
  size = "lg",
  arrow = true,
  className,
  onClick,
}: ButtonProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "group/btn inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap",
        "transition duration-300 ease-out hover:scale-[1.025] active:scale-[0.98]",
        variants[variant],
        sizes[size],
        className,
      )}
    >
      {children}
      {arrow && (
        <ArrowUpRight
          aria-hidden
          className="size-4 transition-transform duration-300 ease-out group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
          strokeWidth={2.25}
        />
      )}
    </Link>
  );
}
