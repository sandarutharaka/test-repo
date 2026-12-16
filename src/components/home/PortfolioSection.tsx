import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { ProjectStage } from "@/components/home/ProjectStage";
import { Reveal } from "@/components/ui/Reveal";
import { getProjects } from "@/server/content";

/** Shown until real projects are added in the dashboard. */
function PortfolioPending() {
  return (
    <Reveal className="mt-12 md:mt-16">
      <div
        data-reveal
        className="relative grid overflow-hidden rounded-[28px] border border-line bg-[image:var(--gradient-card)] lg:grid-cols-12"
      >
        <div className="relative z-10 flex flex-col justify-end p-8 md:p-12 lg:col-span-5 lg:min-h-[440px] lg:p-14">
          <h3 className="display-sub">
            Project showcases are being prepared.
          </h3>
          <p className="mt-4 max-w-[38ch] text-muted">
            We&rsquo;re putting together case studies of our work. They will
            appear here once they are ready.
          </p>
          <div className="mt-8">
            <Button href="/portfolio" variant="outline">
              View All Projects
            </Button>
          </div>
        </div>

        {/* Illustrative mockup. Replace with real project screenshots. */}
        <div className="relative order-first aspect-[3/2] lg:order-none lg:col-span-7 lg:aspect-auto lg:min-h-[460px]">
          <div className="absolute inset-2.5 overflow-hidden rounded-[20px] bg-ink">
            <Image
              src="/images/portfolio/showcase.webp"
              alt="Illustration of website designs shown on a laptop, a tablet and a phone"
              fill
              sizes="(min-width: 1024px) 55vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </Reveal>
  );
}

export async function PortfolioSection() {
  /** Samples stay on /portfolio, where a note explains them. */
  const homeProjects = (await getProjects()).filter(
    (project) => !project.sample,
  );
  const hasProjects = homeProjects.length > 0;

  return (
    <section
      id="portfolio"
      aria-labelledby="portfolio-title"
      className="section scroll-mt-10"
    >
      <div className="shell">
        <Reveal className="grid gap-6 lg:grid-cols-12 lg:gap-10">
          <h2
            id="portfolio-title"
            data-reveal
            className="display-section lg:col-span-6"
          >
            Ideas Brought to Life.
          </h2>
          <div className="lg:col-span-5 lg:col-start-8 lg:pt-3">
            <p data-reveal className="lead">
              Explore our work across website development, software solutions
              and digital product design.
            </p>
            <p data-reveal className="lead mt-4">
              Each project reflects our commitment to thoughtful design,
              practical functionality and attention to detail.
            </p>
          </div>
        </Reveal>

        {!hasProjects && <PortfolioPending />}
      </div>

      {hasProjects && (
        <Reveal className="mt-10 md:mt-12">
          <ProjectStage projects={homeProjects} />
        </Reveal>
      )}
    </section>
  );
}
