import Image from "next/image";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/cn";
import type { Service } from "@/types";

interface ServiceDetailProps {
  service: Service;
  /** Puts the picture on the right at desktop widths. */
  flip?: boolean;
}

/** One service on /services: picture, explanation and what it covers. */
export function ServiceDetail({ service, flip = false }: ServiceDetailProps) {
  const titleId = `${service.id}-title`;

  return (
    <article
      id={service.id}
      aria-labelledby={titleId}
      className="scroll-mt-28 border-t border-line py-12 md:py-16 lg:py-20"
    >
      <Reveal className="grid items-center gap-y-9 lg:grid-cols-12 lg:gap-x-12">
        {service.image && (
          <div
            data-reveal="mask"
            className={cn(
              "relative aspect-[3/2] overflow-hidden rounded-[28px] bg-ink lg:col-span-7",
              flip && "lg:order-last",
            )}
          >
            <Image
              src={service.image.src}
              alt={service.image.alt}
              fill
              sizes="(min-width: 1024px) 56vw, 100vw"
              className="object-cover"
            />
          </div>
        )}

        <div className="lg:col-span-5">
          <h2 id={titleId} data-reveal className="display-sub">
            {service.title}
          </h2>
          <p data-reveal className="lead mt-5">
            {service.details}
          </p>

          <ul data-reveal className="mt-7 space-y-3">
            {service.includes.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span
                  aria-hidden
                  className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-foreground/10 text-accent-soft"
                >
                  <Check className="size-3" strokeWidth={3} />
                </span>
                <span className="text-[0.9375rem] leading-snug">{item}</span>
              </li>
            ))}
          </ul>

          <div data-reveal className="mt-9">
            <Button href={`/contact?service=${service.id}`} variant="outline">
              Discuss This Service
            </Button>
          </div>
        </div>
      </Reveal>
    </article>
  );
}
