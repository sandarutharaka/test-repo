import Image from "next/image";
import { User } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { founders } from "@/data/founders";
import type { Founder } from "@/types";

function FounderCard({ founder }: { founder: Founder }) {
  return (
    <figure
      data-reveal="mask"
      className="group relative aspect-[4/5] overflow-hidden rounded-[28px] border border-line bg-surface"
    >
      {founder.image ? (
        <Image
          src={founder.image.src}
          alt={founder.image.alt}
          fill
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"
          style={{ objectPosition: founder.image.objectPosition }}
          className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <div
          role="img"
          aria-label={`Photograph of ${founder.name} to be added`}
          className="absolute inset-0 grid place-items-center bg-[image:var(--gradient-card)]"
        >
          <User aria-hidden className="size-16 text-line" strokeWidth={1} />
        </div>
      )}

      {/* Warm wash and bottom shade for the caption */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(10,8,6,0.92)_0%,rgba(10,8,6,0.45)_24%,transparent_48%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_45%_at_50%_100%,rgba(244,91,25,0.3),transparent_70%)] opacity-60 transition-opacity duration-700 group-hover:opacity-100"
      />

      <figcaption className="absolute inset-x-0 bottom-0 p-6 md:p-8">
        <p className="font-display text-[clamp(1.75rem,2.6vw,2.25rem)] font-medium leading-none tracking-[-0.035em] text-ivory">
          {founder.name}
        </p>
        <p className="mt-2 text-[0.9375rem] text-ivory/75">{founder.role}</p>
      </figcaption>
    </figure>
  );
}

interface FoundersSectionProps {
  /** On /about: drops the goal line and the link back to this page. */
  brief?: boolean;
}

export function FoundersSection({ brief = false }: FoundersSectionProps) {
  return (
    <section aria-labelledby="founders-title" className="section">
      <div className="shell grid gap-y-12 lg:grid-cols-12 lg:gap-x-10">
        <Reveal className="lg:col-span-4 lg:self-end lg:pb-2">
          <h2
            id="founders-title"
            data-reveal
            className="display-section lg:text-[clamp(2.5rem,3.9vw,3.5rem)]"
          >
            The People Behind Nexium44.
          </h2>
          <p data-reveal className="lead mt-7">
            Two founders with a shared passion for technology, creativity and
            building meaningful digital solutions.
          </p>
          {!brief && (
            <>
              <p data-reveal className="lead mt-4">
                We started Nexium44 with a simple goal: to make quality digital
                solutions accessible to businesses of all sizes.
              </p>
              <div data-reveal className="mt-9">
                <Button href="/about" variant="outline">
                  Get to Know Us
                </Button>
              </div>
            </>
          )}
        </Reveal>

        <Reveal className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
          {founders.map((founder) => (
            <FounderCard key={founder.name} founder={founder} />
          ))}
        </Reveal>
      </div>
    </section>
  );
}
