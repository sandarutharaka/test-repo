"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SampleTag, VisitLink } from "@/components/ui/ProjectCard";
import { projectHref } from "@/data/portfolio";
import { cn } from "@/lib/cn";
import type { Project } from "@/types";

/** Horizontal travel, in pixels, that counts as a swipe. */
const SWIPE = 40;

const roundButton =
  "grid size-11 place-items-center rounded-full border border-foreground/25 text-foreground transition-colors duration-300 hover:border-foreground/60 hover:bg-foreground/5";

/**
 * Shows every project in one screen: the current one large in the middle, its
 * neighbours peeking in at the sides. It moves on by itself, and the filling
 * bar is the clock: when its CSS animation ends, the next project comes up.
 * With reduced motion the bar never runs, so nothing moves on its own.
 */
export function ProjectStage({ projects }: { projects: Project[] }) {
  const count = projects.length;
  const stageRef = useRef<HTMLDivElement>(null);
  const swipeStart = useRef<number | null>(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.35 },
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const move = (step: number) =>
    setActive((current) => (current + step + count) % count);

  /** Places to the right (+) or left (-) of the centre, the short way round. */
  const offsetOf = (index: number) => {
    const ahead = (index - active + count) % count;
    return ahead > count / 2 ? ahead - count : ahead;
  };

  const running = playing && !held && inView;

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Projects"
      onFocus={(event) => {
        // Only keyboard focus holds it; a mouse click should not.
        if (event.target.matches(":focus-visible")) setHeld(true);
      }}
      onBlur={() => setHeld(false)}
    >
      <div
        ref={stageRef}
        className="project-stage"
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") setHeld(true);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") setHeld(false);
        }}
        onPointerDown={(event) => {
          if (event.pointerType !== "mouse") swipeStart.current = event.clientX;
        }}
        onPointerUp={(event) => {
          if (swipeStart.current === null) return;
          const travel = event.clientX - swipeStart.current;
          swipeStart.current = null;
          if (Math.abs(travel) > SWIPE) move(travel < 0 ? 1 : -1);
        }}
        onPointerCancel={() => {
          swipeStart.current = null;
        }}
      >
        {projects.map((project, index) => {
          const offset = offsetOf(index);
          const distance = Math.abs(offset);
          return (
            // The sides are a mouse shortcut; the buttons below do the same job.
            <div
              key={project.slug}
              aria-hidden={offset !== 0}
              onClick={offset === 0 ? undefined : () => setActive(index)}
              className={cn(
                "project-slide",
                offset !== 0 && "cursor-pointer",
                distance > 2 && "pointer-events-none opacity-0",
              )}
              style={
                {
                  "--offset": offset,
                  "--distance": Math.min(distance, 3),
                } as CSSProperties
              }
            >
              <Image
                src={project.image.src}
                alt={project.image.alt}
                width={project.image.width}
                height={project.image.height}
                sizes="(min-width: 1024px) 1000px, 84vw"
                draggable={false}
                className="size-full object-cover object-top"
              />
            </div>
          );
        })}
      </div>

      <div className="shell mt-6 md:mt-8">
        <div className="mx-auto flex max-w-md gap-2">
          {projects.map((project, index) => (
            <button
              key={project.slug}
              type="button"
              aria-label={`Show ${project.name}`}
              aria-current={index === active}
              onClick={() => setActive(index)}
              className="group/dot flex h-6 flex-1 items-center"
            >
              <span className="block h-[3px] w-full overflow-hidden rounded-full bg-foreground/20 transition-colors group-hover/dot:bg-foreground/40">
                {index === active && (
                  <span
                    className="project-clock"
                    style={{
                      animationPlayState: running ? "running" : "paused",
                    }}
                    onAnimationEnd={() => move(1)}
                  />
                )}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-5 grid gap-8 md:mt-6 lg:grid-cols-12 lg:gap-10">
          {/* All texts share one cell, so the page never changes height. */}
          <div
            className="grid lg:col-span-7"
            aria-live={running ? "off" : "polite"}
          >
            {projects.map((project, index) => (
              <article
                key={project.slug}
                className={cn(
                  "col-start-1 row-start-1 transition duration-500 ease-out",
                  index !== active && "invisible translate-y-3 opacity-0",
                )}
              >
                <p className="text-sm text-accent-small">
                  {project.category}
                  {project.concept && <SampleTag label="Concept" />}
                </p>
                <h3 className="display-sub mt-2">{project.name}</h3>
                <p className="mt-3 max-w-[60ch] text-muted">
                  {project.description}
                </p>
                <div className="mt-5 flex flex-wrap gap-x-7 gap-y-3 text-[0.9375rem] font-medium">
                  {project.hasDetailPage && (
                    <Link
                      href={projectHref(project.slug)}
                      className="text-foreground underline decoration-line underline-offset-8 transition-colors duration-300 hover:decoration-primary"
                    >
                      View case study
                      <span className="sr-only">: {project.name}</span>
                    </Link>
                  )}
                  {project.liveUrl && (
                    <VisitLink href={project.liveUrl} name={project.name} />
                  )}
                </div>
              </article>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4 lg:col-span-5 lg:justify-end lg:self-start lg:pt-2">
            <div className="flex gap-2">
              <button
                type="button"
                aria-label="Previous project"
                onClick={() => move(-1)}
                className={roundButton}
              >
                <ChevronLeft aria-hidden className="size-5" />
              </button>
              <button
                type="button"
                aria-label={playing ? "Pause slideshow" : "Play slideshow"}
                onClick={() => setPlaying(!playing)}
                className={cn(roundButton, "motion-reduce:hidden")}
              >
                {playing ? (
                  <Pause aria-hidden className="size-4" />
                ) : (
                  <Play aria-hidden className="size-4" />
                )}
              </button>
              <button
                type="button"
                aria-label="Next project"
                onClick={() => move(1)}
                className={roundButton}
              >
                <ChevronRight aria-hidden className="size-5" />
              </button>
            </div>
            <Button href="/portfolio" variant="outline">
              View All Projects
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
