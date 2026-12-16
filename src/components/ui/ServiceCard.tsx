import Image from "next/image";
import Link from "next/link";
import {
  AppWindow,
  ArrowUpRight,
  Blocks,
  Globe,
  PenTool,
  ShoppingBag,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/cn";
import type { Service, ServiceIconName } from "@/types";

const icons: Record<ServiceIconName, LucideIcon> = {
  globe: Globe,
  "shopping-bag": ShoppingBag,
  blocks: Blocks,
  "pen-tool": PenTool,
  "app-window": AppWindow,
  wrench: Wrench,
};

export type ServiceCardTone = "orange" | "ivory" | "dark" | "ember";

const tones: Record<
  ServiceCardTone,
  { card: string; icon: string; text: string; arrow: string }
> = {
  orange: {
    card: "bg-[image:var(--gradient-cta)] text-ink hover:shadow-[0_30px_80px_-30px_rgba(244,91,25,0.7)]",
    icon: "bg-ink/10 text-ink",
    text: "text-ink/80",
    arrow: "bg-ink text-ivory",
  },
  ivory: {
    card: "bg-contrast text-contrast-fg hover:shadow-[0_30px_80px_-40px_rgba(244,91,25,0.45)]",
    icon: "bg-contrast-fg/[0.08] text-contrast-fg",
    text: "text-contrast-fg/70",
    arrow: "bg-contrast-fg text-contrast",
  },
  dark: {
    card: "border border-line bg-[image:var(--gradient-card)] text-foreground hover:border-primary-dark",
    icon: "bg-foreground/[0.06] text-accent-soft",
    text: "text-muted",
    arrow: "border border-line text-foreground group-hover:border-primary group-hover:bg-primary group-hover:text-ink",
  },
  ember: {
    card: "border border-line bg-surface text-foreground hover:border-primary-dark",
    icon: "bg-foreground/[0.06] text-accent-soft",
    text: "text-muted",
    arrow: "border border-line text-foreground group-hover:border-primary group-hover:bg-primary group-hover:text-ink",
  },
};

interface ServiceCardProps {
  service: Service;
  tone: ServiceCardTone;
  /** Larger type and padding for the lead card. */
  featured?: boolean;
  className?: string;
}

export function ServiceCard({
  service,
  tone,
  featured = false,
  className,
}: ServiceCardProps) {
  const Icon = icons[service.icon];
  const style = tones[tone];
  const { image } = service;

  return (
    <Link
      href={`/services#${service.id}`}
      data-reveal
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-[26px] transition duration-500 ease-out hover:-translate-y-1",
        !image && "min-h-[260px] p-7 md:p-8",
        !image && featured && "lg:p-11",
        style.card,
        className,
      )}
    >
      {tone === "ember" && (
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-1/2 -right-1/4 size-[420px] rounded-full bg-[image:var(--gradient-spot)] opacity-70 transition-opacity duration-500 group-hover:opacity-100"
        />
      )}

      {image ? (
        // Picture panel. The images are dark studio renders, so the icon and
        // arrow chips on top of them use fixed colours in both themes.
        <div
          className={cn(
            "relative m-2.5 mb-0 overflow-hidden rounded-[18px] bg-ink",
            featured
              ? "aspect-[16/10] lg:aspect-auto lg:flex-1"
              : "aspect-[21/10]",
          )}
        >
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes={
              featured
                ? "(min-width: 1024px) 56vw, 100vw"
                : "(min-width: 1024px) 40vw, (min-width: 768px) 50vw, 100vw"
            }
            className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]"
          />
          <div className="absolute inset-x-3.5 top-3.5 flex items-start justify-between">
            <span className="grid size-11 place-items-center rounded-2xl border border-ivory/10 bg-ink/55 text-amber backdrop-blur-md">
              <Icon aria-hidden className="size-5" strokeWidth={1.6} />
            </span>
            <span
              aria-hidden
              className="grid size-10 place-items-center rounded-full bg-ivory text-ink transition duration-500 ease-out group-hover:rotate-45"
            >
              <ArrowUpRight className="size-4" strokeWidth={2} />
            </span>
          </div>
        </div>
      ) : (
        <div className="relative flex items-start justify-between">
          <span
            className={cn(
              "grid place-items-center rounded-2xl",
              featured ? "size-14" : "size-12",
              style.icon,
            )}
          >
            <Icon
              aria-hidden
              className={featured ? "size-7" : "size-6"}
              strokeWidth={1.6}
            />
          </span>
          <span
            aria-hidden
            className={cn(
              "grid size-10 place-items-center rounded-full transition duration-500 ease-out group-hover:rotate-45",
              style.arrow,
            )}
          >
            <ArrowUpRight className="size-4" strokeWidth={2} />
          </span>
        </div>
      )}

      <div
        className={cn(
          "relative",
          image ? "p-6 md:p-7" : "mt-auto pt-12",
          image && featured && "lg:p-9",
        )}
      >
        <h3
          className={cn(
            featured
              ? "font-display text-[clamp(2rem,3.6vw,3.25rem)] font-medium leading-[1.02] tracking-[-0.04em]"
              : "card-title",
          )}
        >
          {service.title}
        </h3>
        <p
          className={cn(
            "mt-3 max-w-[44ch]",
            featured && "md:text-lg",
            style.text,
          )}
        >
          {service.description}
        </p>
      </div>
    </Link>
  );
}
