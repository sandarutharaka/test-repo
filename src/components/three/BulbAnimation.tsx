"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { bulbLight } from "@/lib/bulbStore";
import {
  CORD_LENGTH,
  CORD_STRETCH,
  GLOW_CENTER_Y,
  PIVOT_Y,
  bulbParts,
} from "./rig";

const FOV_TAN = (fov: number) => Math.tan(THREE.MathUtils.degToRad(fov / 2));

/** Pendulum feel: about a 2.4 second swing that dies away over a few seconds. */
const SWING_STIFFNESS = 7;
const SWING_DAMPING = 0.85;
const SWING_LIMIT = 0.115;

/**
 * Per-frame driver. Reads the shared lighting values and writes them straight
 * to materials, lights and transforms. No React state is involved.
 */
export function BulbAnimation({
  bloom,
}: {
  /** When bloom is off the sprite halo carries more of the glow. */
  bloom: boolean;
}) {
  const reducedMotion = useMemo(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );
  const smooth = useRef({ hover: 0, pointerX: 0 });

  useFrame(({ clock, camera, size }, delta) => {
    const t = clock.elapsedTime;
    const dt = Math.min(delta, 0.1);
    const s = smooth.current;

    s.hover = THREE.MathUtils.damp(s.hover, bulbLight.hover, 5, dt);
    s.pointerX = THREE.MathUtils.damp(
      s.pointerX,
      bulbLight.pointerX * bulbLight.hover,
      3.5,
      dt,
    );

    // Lighting
    const base = bulbLight.intensity;
    const breath = reducedMotion
      ? 0
      : Math.sin(t * 1.25) * 0.03 + Math.sin(t * 0.63 + 1.3) * 0.018;
    const glow = base * (1 + breath + s.hover * 0.22);

    if (bulbParts.tube) bulbParts.tube.emissiveIntensity = glow;
    if (bulbParts.glass) bulbParts.glass.emissiveIntensity = glow * 0.16;
    if (bulbParts.rim) bulbParts.rim.uniforms.uIntensity.value = glow * 0.85;
    if (bulbParts.halo) {
      const k = Math.min(1.2, glow) * (bloom ? 0.22 : 0.5);
      bulbParts.halo.color.setRGB(k, k * 0.3, k * 0.06);
    }
    if (bulbParts.light) bulbParts.light.intensity = glow * 2.4;

    // Click push: a damped pendulum about the cable's anchor.
    if (reducedMotion) {
      bulbLight.swing = 0;
      bulbLight.swingVelocity = 0;
    } else {
      bulbLight.swingVelocity +=
        (-SWING_STIFFNESS * bulbLight.swing -
          SWING_DAMPING * bulbLight.swingVelocity) *
        dt;
      bulbLight.swing = THREE.MathUtils.clamp(
        bulbLight.swing + bulbLight.swingVelocity * dt,
        -SWING_LIMIT,
        SWING_LIMIT,
      );
      if (
        Math.abs(bulbLight.swing) < 0.0002 &&
        Math.abs(bulbLight.swingVelocity) < 0.0002
      ) {
        bulbLight.swing = 0;
        bulbLight.swingVelocity = 0;
      }
    }

    // Suspended movement: a degree or so of idle sway, plus the push.
    if (bulbParts.swing) {
      const sway = reducedMotion ? 0 : 1;
      bulbParts.swing.rotation.z =
        sway * Math.sin(t * 0.55) * 0.014 + s.pointerX * 0.01 + bulbLight.swing;
      bulbParts.swing.rotation.x = sway * Math.cos(t * 0.41) * 0.008;
    }
    // Pull cord: stays vertical while the lamp swings, and stretches on a pull.
    if (bulbParts.cord && bulbParts.swing) {
      bulbParts.cord.rotation.z = -bulbParts.swing.rotation.z * 0.9;
    }
    const stretch = 1 + bulbLight.pull * CORD_STRETCH;
    if (bulbParts.cordLine) bulbParts.cordLine.scale.y = stretch;
    if (bulbParts.cordHandle)
      bulbParts.cordHandle.position.y = -CORD_LENGTH * stretch;

    if (bulbParts.spin) {
      const drift = reducedMotion ? 0 : Math.sin(t * 0.21) * 0.16;
      bulbParts.spin.rotation.y = 0.42 + drift + s.pointerX * 0.5;
    }

    // Keep the bulb and the town below it in frame at any canvas shape.
    // The camera sits a little above the hilltop, so the hill shows its edge.
    const cam = camera as THREE.PerspectiveCamera;
    const compact = size.width < 560;
    const viewHeight = compact ? 7.4 : 7.8;
    const viewWidth = compact ? 5.6 : 6.2;
    const targetY = compact ? -2.9 : -2.55;
    const tan = FOV_TAN(cam.fov);
    const aspect = size.width / Math.max(1, size.height);
    const z = Math.max(viewHeight / (2 * tan), viewWidth / (2 * tan * aspect));
    if (Math.abs(cam.position.z - z) > 0.001) {
      cam.position.set(0, targetY + 1.5, z);
      cam.lookAt(0, targetY, 0);
    }

    // Tell the hero how far the bulb has moved, so its CSS glow can follow.
    const visibleWidth = 2 * tan * cam.position.z * aspect;
    bulbLight.swingShift =
      (Math.sin(bulbLight.swing) * (PIVOT_Y - GLOW_CENTER_Y)) / visibleWidth;
  });

  return null;
}
