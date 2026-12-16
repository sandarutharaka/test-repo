"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { ProcessStep } from "@/types";

gsap.registerPlugin(ScrollTrigger);

/**
 * Horizontal on desktop, vertical on smaller screens. The connecting line
 * fills with light as the section scrolls through the viewport.
 *
 * The lit state is the CSS default, so the timeline reads correctly with
 * reduced motion or without JavaScript.
 */
export function ProcessTimeline({ steps }: { steps: ProcessStep[] }) {
  const rootRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const fill = root.querySelector<HTMLElement>("[data-fill]");
    const dots = root.querySelectorAll<HTMLElement>("[data-dot]");
    if (!fill) return;

    const build = (axis: "x" | "y") => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          start: axis === "x" ? "top 78%" : "top 72%",
          end: axis === "x" ? "bottom 52%" : "bottom 62%",
          scrub: 0.5,
        },
      });

      tl.fromTo(
        fill,
        axis === "x" ? { scaleX: 0, scaleY: 1 } : { scaleY: 0, scaleX: 1 },
        { scaleX: 1, scaleY: 1, duration: 1 },
        0,
      );
      dots.forEach((dot, index) => {
        tl.fromTo(
          dot,
          { opacity: 0, scale: 0.4 },
          { opacity: 1, scale: 1, duration: 0.06 },
          (index / steps.length) * 0.98,
        );
      });
    };

    const mm = gsap.matchMedia();
    mm.add(
      "(prefers-reduced-motion: no-preference) and (min-width: 1024px)",
      () => build("x"),
    );
    mm.add(
      "(prefers-reduced-motion: no-preference) and (max-width: 1023.98px)",
      () => build("y"),
    );

    return () => mm.revert();
  }, [steps.length]);

  return (
    <ol
      ref={rootRef}
      className="relative grid gap-y-11 lg:grid-cols-5 lg:gap-x-8 lg:gap-y-0"
    >
      {/* Track and its lit fill */}
      <li
        aria-hidden
        className="pointer-events-none absolute bottom-2 left-[7px] top-2 w-px bg-line lg:bottom-auto lg:left-0 lg:right-0 lg:top-[7px] lg:h-px lg:w-auto"
      >
        <span
          data-fill
          className="absolute inset-0 origin-top bg-gradient-to-b from-primary via-primary-light to-amber shadow-[0_0_14px_rgba(244,91,25,0.7)] lg:origin-left lg:bg-gradient-to-r"
        />
      </li>

      {steps.map((step) => (
        <li key={step.title} className="relative pl-10 lg:pl-0 lg:pr-4">
          {/* Unlit socket, with the lit dot layered on top */}
          <span
            aria-hidden
            className="absolute left-0 top-1.5 block size-[15px] rounded-full border border-line bg-background lg:relative lg:top-auto"
          >
            <span
              data-dot
              className="absolute -inset-px rounded-full border border-amber bg-primary-light shadow-[0_0_18px_2px_rgba(244,91,25,0.55)]"
            />
          </span>
          <h3 className="card-title lg:mt-9">{step.title}</h3>
          <p className="mt-3 max-w-[34ch] text-muted">{step.description}</p>
        </li>
      ))}
    </ol>
  );
}
