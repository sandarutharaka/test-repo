"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";
import gsap from "gsap";
import { bulbLight, bulbStore } from "@/lib/bulbStore";

/**
 * Owns the bulb's lighting timeline and keeps the hero's CSS glow in step
 * with the 3D scene by writing the shared intensity to `--bulb`.
 *
 * Returns `start`, to be called once the bulb is on screen.
 */
export function useBulbLighting(panelRef: RefObject<HTMLElement | null>) {
  const started = useRef(false);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  /** True while the startup sequence itself is flipping the switch. */
  const fromTimeline = useRef(false);

  const apply = useCallback(() => {
    panelRef.current?.style.setProperty(
      "--bulb",
      bulbLight.intensity.toFixed(3),
    );
  }, [panelRef]);

  const start = useCallback(() => {
    if (started.current) return;
    started.current = true;

    const switchOn = () => {
      fromTimeline.current = true;
      bulbStore.set(true);
      fromTimeline.current = false;
    };

    const tl = gsap.timeline({ onUpdate: apply });
    timeline.current = tl;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // No flicker: a single calm fade up.
      tl.call(switchOn).to(bulbLight, {
        intensity: 1,
        duration: 1.2,
        ease: "power1.inOut",
      });
      return;
    }

    tl
      // 0.60 - 0.85s: one brief, dim flicker
      .to(bulbLight, { intensity: 0.5, duration: 0.07, ease: "power1.out" }, 0.6)
      .to(bulbLight, { intensity: 0.4, duration: 0.12, ease: "none" }, 0.67)
      // 0.85 - 1.25s: off again
      .to(bulbLight, { intensity: 0, duration: 0.09, ease: "power2.in" }, 0.85)
      // 1.25 - 2.20s: gradual power-on
      .call(switchOn, undefined, 1.25)
      .to(
        bulbLight,
        { intensity: 1.1, duration: 0.95, ease: "power2.inOut" },
        1.25,
      )
      // 2.20 - 3.00s: settle
      .to(bulbLight, { intensity: 1, duration: 0.8, ease: "sine.out" }, 2.2);
  }, [apply]);

  useEffect(() => {
    // User toggles: abandon the startup sequence and ease to the new state.
    const unsubscribe = bulbStore.subscribe(() => {
      if (fromTimeline.current) return;
      started.current = true;
      timeline.current?.kill();
      gsap.to(bulbLight, {
        intensity: bulbStore.getSnapshot() ? 1 : 0,
        duration: 0.75,
        ease: "power2.out",
        overwrite: true,
        onUpdate: apply,
      });
    });

    // If the scene never reports ready, light the hero anyway.
    const safety = window.setTimeout(start, 5000);

    // Mirror the bulb's sideways swing into CSS so the glow travels with it.
    let lastShift = 0;
    const syncSwing = () => {
      if (bulbLight.swingShift === lastShift) return;
      lastShift = bulbLight.swingShift;
      panelRef.current?.style.setProperty("--swing", lastShift.toFixed(4));
    };
    gsap.ticker.add(syncSwing);

    return () => {
      unsubscribe();
      window.clearTimeout(safety);
      gsap.ticker.remove(syncSwing);
      timeline.current?.kill();
      timeline.current = null;
      gsap.killTweensOf(bulbLight);
      bulbLight.intensity = 0;
      bulbLight.hover = 0;
      bulbLight.swing = 0;
      bulbLight.swingVelocity = 0;
      bulbLight.swingShift = 0;
      bulbStore.set(false);
      started.current = false;
    };
  }, [apply, start, panelRef]);

  return start;
}
