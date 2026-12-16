import Image from "next/image";
import { SampleTag, VisitLink } from "@/components/ui/ProjectCard";
import type { Project } from "@/types";

/** Compact project card for the /portfolio grid. */
export function ProjectTile({ project }: { project: Project }) {
  const { image } = project;

  return (
    <article data-reveal className="group">
      <div className="overflow-hidden rounded-[26px] border border-line bg-surface">
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes="(min-width: 768px) 46vw, 100vw"
          className="aspect-[16/10] w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.035]"
        />
      </div>
      <p className="mt-6 text-sm text-accent-small">
        {project.category}
        {project.sample && <SampleTag />}
        {project.concept && <SampleTag label="Concept" />}
      </p>
      <h2 className="card-title mt-2.5">{project.name}</h2>
      <p className="mt-2.5 max-w-[48ch] text-muted">{project.description}</p>
      {project.liveUrl && (
        <div className="mt-5 text-[0.9375rem] font-medium">
          <VisitLink href={project.liveUrl} name={project.name} />
        </div>
      )}
    </article>
  );
}
