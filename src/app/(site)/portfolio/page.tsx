import type { Metadata } from "next";
import { ContactSection } from "@/components/home/ContactSection";
import { PageHero } from "@/components/pages/PageHero";
import { Button } from "@/components/ui/Button";
import { ProjectTile } from "@/components/ui/ProjectTile";
import { Reveal } from "@/components/ui/Reveal";
import { getProjects } from "@/server/content";
import type { Project } from "@/types";

export const metadata: Metadata = {
  title: "Portfolio",
  description:
    "Examples of the websites, online stores and software Nexium44 builds.",
  // The projects listed are samples. Remove once real work is added.
  robots: { index: false, follow: true },
};

export default async function PortfolioPage() {
  const projects = await getProjects();
  /** Pairs of tiles, so each row reveals together as it scrolls into view. */
  const rows = projects.reduce<Project[][]>((acc, project, index) => {
    if (index % 2 === 0) acc.push([project]);
    else acc[acc.length - 1].push(project);
    return acc;
  }, []);
  const hasSamples = projects.some((project) => project.sample);
  const hasConcepts = projects.some((project) => project.concept);

  return (
    <main id="main" className="flex-1">
      <PageHero
        title="The kind of work we do."
        lead="Websites, online stores and business systems, built around what each business needs."
      >
        <Button href="/contact">Start Your Project</Button>
        <Button href="/services" variant="outline">
          Our Services
        </Button>
      </PageHero>

      <section aria-label="Projects" className="section">
        <div className="shell">
          {(hasSamples || hasConcepts) && (
            <p className="mb-10 max-w-[44rem] text-muted md:mb-14">
              {hasSamples &&
                "Projects marked Sample are examples of what we build. "}
              {hasConcepts &&
                "Projects marked Concept are websites we designed ourselves, not client work."}
            </p>
          )}
          <div className="space-y-14 md:space-y-20">
            {rows.map((row) => (
              <Reveal
                key={row[0].slug}
                className="grid gap-x-8 gap-y-14 md:grid-cols-2 lg:gap-x-12"
              >
                {row.map((project) => (
                  <ProjectTile key={project.slug} project={project} />
                ))}
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <ContactSection />
    </main>
  );
}
