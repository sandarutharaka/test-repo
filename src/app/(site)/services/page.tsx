import type { Metadata } from "next";
import { ContactSection } from "@/components/home/ContactSection";
import { FAQSection } from "@/components/home/FAQSection";
import { ProcessSection } from "@/components/home/ProcessSection";
import { PageHero } from "@/components/pages/PageHero";
import { ServiceDetail } from "@/components/pages/ServiceDetail";
import { Button } from "@/components/ui/Button";
import { services } from "@/data/services";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Website development, e-commerce, custom software, UI/UX design, web applications and website maintenance from Nexium44.",
};

export default function ServicesPage() {
  return (
    <main id="main" className="flex-1">
      <PageHero
        title="Websites, online stores and software for your business."
        lead="Six services that cover a digital project from the first design to support after launch. Take one on its own, or let us handle the whole project."
      >
        <Button href="/contact">Start Your Project</Button>
        <Button href="/pricing" variant="outline">
          See Pricing
        </Button>
      </PageHero>

      <section aria-label="Our services" className="section pb-0!">
        <div className="shell [&>article:first-child]:border-t-0 [&>article:first-child]:pt-0">
          {services.map((service, index) => (
            <ServiceDetail
              key={service.id}
              service={service}
              flip={index % 2 === 1}
            />
          ))}
        </div>
      </section>

      <ProcessSection />
      <div className="pt-[clamp(5rem,10vw,9rem)]">
        <FAQSection />
      </div>
      <ContactSection />
    </main>
  );
}
