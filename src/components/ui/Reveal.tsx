"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Seconds between each [data-reveal] child. */
  stagger?: number;
  /** ScrollTrigger start position. */
  start?: string;
}

/**
 * Reveals its [data-reveal] descendants once, as the block scrolls into view.
 * With no marked descendants it reveals itself.
 *
 *   data-reveal          fade + small rise
 *   data-reveal="mask"   image-style mask reveal
 *
 * Skipped entirely when reduced motion is requested.
 */
export function Reveal({
  children,
  className,
  stagger = 0.09,
  start = "top 84%",
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const all = Array.from(el.querySelectorAll<HTMLElement>("[data-reveal]"));
      const masks = all.filter((node) => node.dataset.reveal === "mask");
      const rises = all.filter((node) => node.dataset.reveal !== "mask");
      const scrollTrigger = { trigger: el, start, once: true };

      if (all.length === 0 || rises.length > 0) {
        // Explicit end values: cards with CSS transitions can report a
        // mid-transition opacity, which a plain from() would adopt as its target.
        gsap.fromTo(
          rises.length > 0 ? rises : el,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.95,
            ease: "power3.out",
            stagger,
            scrollTrigger,
            clearProps: "transform,opacity",
          },
        );
      }

      if (masks.length > 0) {
        gsap.fromTo(
          masks,
          { clipPath: "inset(14% 8% 14% 8% round 28px)", opacity: 0 },
          {
            clipPath: "inset(0% 0% 0% 0% round 28px)",
            opacity: 1,
            duration: 1.25,
            ease: "power3.out",
            stagger: 0.14,
            scrollTrigger,
            clearProps: "clipPath",
          },
        );
      }
    });

    return () => mm.revert();
  }, [stagger, start]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

interface ParallaxProps {
  children?: ReactNode;
  className?: string;
  /** Total travel in percent of the element's own height. */
  amount?: number;
}

/** Slow vertical drift tied to scroll position. Decorative layers only. */
export function Parallax({ children, className, amount = 18 }: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        el,
        { yPercent: amount / 2 },
        {
          yPercent: -amount / 2,
          ease: "none",
          scrollTrigger: {
            trigger: el.parentElement ?? el,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        },
      );
    });

    return () => mm.revert();
  }, [amount]);

  return (
    <div ref={ref} className={className} aria-hidden>
      {children}
    </div>
  );
}
