import { Reveal } from "@/components/ui/Reveal";
import { processSteps } from "@/data/process";
import { ProcessTimeline } from "./ProcessTimeline";

export function ProcessSection() {
  return (
    <section
      aria-labelledby="process-title"
      className="section border-y border-line/70 bg-deep"
    >
      <div className="shell">
        <Reveal className="max-w-[44rem]">
          <h2 id="process-title" data-reveal className="display-section">
            From Idea to Reality.
          </h2>
          <p data-reveal className="lead mt-5">
            A simple, collaborative process that brings your ideas to life.
          </p>
        </Reveal>

        <div className="mt-14 md:mt-20">
          <ProcessTimeline steps={processSteps} />
        </div>
      </div>
    </section>
  );
}
