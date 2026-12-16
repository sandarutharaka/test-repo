import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { ServiceCard, type ServiceCardTone } from "@/components/ui/ServiceCard";
import { services } from "@/data/services";

/** Bento placement per service. Order follows data/services.ts. */
const layout: Record<
  string,
  { tone: ServiceCardTone; className: string; featured?: boolean }
> = {
  "website-development": {
    tone: "orange",
    featured: true,
    className: "md:col-span-2 lg:col-span-7 lg:row-span-2 lg:min-h-[560px]",
  },
  "ecommerce-development": { tone: "ivory", className: "lg:col-span-5" },
  "custom-software-development": { tone: "ember", className: "lg:col-span-5" },
  "ui-ux-design": { tone: "dark", className: "lg:col-span-4" },
  "web-application-development": { tone: "dark", className: "lg:col-span-4" },
  "website-maintenance": {
    tone: "ivory",
    className: "md:col-span-2 lg:col-span-4",
  },
};

export function ServicesSection() {
  return (
    <section aria-labelledby="services-title" className="section">
      <div className="shell">
        <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h2 id="services-title" data-reveal className="display-section">
            What We Do
          </h2>
          <p data-reveal className="lead max-w-[26rem] md:pb-2 md:text-right">
            Everything your business needs to build, grow and succeed online.
          </p>
        </Reveal>

        <Reveal
          stagger={0.07}
          className="mt-12 grid gap-4 md:mt-16 md:grid-cols-2 lg:grid-cols-12 lg:gap-5"
        >
          {services.map((service) => {
            const placement = layout[service.id] ?? {
              tone: "dark" as const,
              className: "lg:col-span-4",
            };
            return (
              <ServiceCard
                key={service.id}
                service={service}
                tone={placement.tone}
                featured={placement.featured}
                className={placement.className}
              />
            );
          })}
        </Reveal>

        <div className="mt-10 flex justify-start md:mt-12">
          <Button href="/services" variant="outline">
            Explore All Services
          </Button>
        </div>
      </div>
    </section>
  );
}
