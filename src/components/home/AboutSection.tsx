import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";

export function AboutSection() {
  return (
    <section
      aria-labelledby="about-title"
      className="section relative overflow-hidden"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_60%_at_100%_70%,rgba(164,59,13,0.2),rgba(74,30,12,0.1)_40%,transparent_72%)]"
      />
      <Reveal className="shell relative grid gap-y-10 lg:grid-cols-12 lg:gap-x-10">
        <h2
          id="about-title"
          data-reveal
          className="display-section lg:col-span-7 lg:text-[clamp(3.5rem,6.2vw,5.5rem)]"
        >
          Your Vision.
          <br />
          <span className="accent">Our Expertise.</span>
        </h2>

        <div className="lg:col-span-5 lg:col-start-8 lg:pt-[clamp(4rem,6.4vw,6rem)]">
          <p
            data-reveal
            className="font-display text-xl font-medium leading-snug tracking-[-0.02em] text-foreground md:text-2xl"
          >
            Nexium44 is a software development company focused on building
            modern, reliable and user-friendly digital solutions.
          </p>
          <p data-reveal className="lead mt-6">
            We combine creative design with technology to help startups, small
            businesses and growing companies bring their ideas to life. From
            your first website to a complete business management system, we
            build solutions tailored to your needs.
          </p>
          <div data-reveal className="mt-9">
            <Button href="/about" variant="outline">
              More About Us
            </Button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
