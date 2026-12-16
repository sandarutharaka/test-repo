import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ContactSection } from "@/components/home/ContactSection";
import { FoundersSection } from "@/components/home/FoundersSection";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { PageHero } from "@/components/pages/PageHero";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { services } from "@/data/services";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Nexium44 is a software development company in Sri Lanka, founded by Sandaru and Nadula to make quality digital solutions accessible to businesses of all sizes.",
};

export default function AboutPage() {
  return (
    <main id="main" className="flex-1">
      <PageHero
        title="Quality digital solutions, within reach of every business."
        lead="Nexium44 is a software development company in Sri Lanka, founded by Sandaru and Nadula. We design and build websites, online stores and custom software."
      >
        <Button href="/contact">Start Your Project</Button>
        <Button href="/services" variant="outline">
          Our Services
        </Button>
      </PageHero>

      <section aria-labelledby="story-title" className="section">
        <Reveal className="shell grid gap-y-8 lg:grid-cols-12 lg:gap-x-10">
          <h2
            id="story-title"
            data-reveal
            className="display-section lg:col-span-5"
          >
            Why we started Nexium44.
          </h2>
          <div className="lg:col-span-6 lg:col-start-7">
            <p
              data-reveal
              className="font-display text-xl font-medium leading-snug tracking-[-0.02em] text-foreground md:text-2xl"
            >
              We started with a simple goal: to make quality digital solutions
              accessible to businesses of all sizes.
            </p>
            <p data-reveal className="lead mt-6">
              A good website or a well-built system should not be limited to
              large companies. We combine creative design with technology to
              help startups, small businesses and growing companies bring their
              ideas to life.
            </p>
            <p data-reveal className="lead mt-4">
              From your first website to a complete business management
              system, we build each solution around what your business actually
              needs, and we stay available after it goes live.
            </p>
          </div>
        </Reveal>
      </section>

      <section
        aria-labelledby="build-title"
        className="section border-y border-line/70 bg-deep"
      >
        <div className="shell grid gap-y-10 lg:grid-cols-12 lg:gap-x-10">
          <Reveal className="lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <h2 id="build-title" data-reveal className="display-section">
                What we build.
              </h2>
              <p data-reveal className="lead mt-6 max-w-[28rem]">
                Everything a business needs to get online and run its work
                digitally.
              </p>
            </div>
          </Reveal>

          <Reveal stagger={0.06} className="lg:col-span-6 lg:col-start-7">
            <ul className="border-t border-line">
              {services.map((service) => (
                <li key={service.id} data-reveal className="border-b border-line">
                  <Link
                    href={`/services#${service.id}`}
                    className="group flex items-center justify-between gap-6 py-6 md:py-7"
                  >
                    <span className="card-title transition-colors duration-300 group-hover:text-accent">
                      {service.title}
                    </span>
                    <ArrowUpRight
                      aria-hidden
                      className="size-5 shrink-0 text-muted transition duration-300 ease-out group-hover:rotate-45 group-hover:text-accent"
                      strokeWidth={1.75}
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <FoundersSection brief />
      <WhyChooseUs />
      <ContactSection />
    </main>
  );
}
