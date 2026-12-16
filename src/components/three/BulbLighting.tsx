"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { GLOW_CENTER_Y, attachLight } from "./rig";

/**
 * Studio lighting for the bulb. The environment is built from local
 * light panels, so no HDRI or external asset is fetched at runtime.
 */
export function BulbLighting() {
  return (
    <>
      <ambientLight intensity={0.1} color="#ffe6d2" />

      {/* Soft key from the upper left */}
      <directionalLight
        position={[-3.5, 4, 6]}
        intensity={0.5}
        color="#fff1e4"
      />

      {/* Warm rim from behind, separates the socket from the dark */}
      <directionalLight
        position={[4.5, 1.5, -5]}
        intensity={1.1}
        color="#ff8a45"
      />

      {/* The bulb's own light. Intensity is driven by BulbAnimation. */}
      <pointLight
        ref={attachLight}
        position={[0, GLOW_CENTER_Y, 0.35]}
        color="#ff7a22"
        intensity={0}
        distance={16}
        decay={1.8}
      />

      <Environment resolution={128} frames={1}>
        <color attach="background" args={["#040302"]} />
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#fff4ea"
          position={[-5, 1.5, 4]}
          scale={[1.1, 7, 1]}
          target={[0, -1, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.3}
          color="#ffb27a"
          position={[5.5, 0, 1.5]}
          scale={[0.7, 5, 1]}
          target={[0, -1, 0]}
        />
        <Lightformer
          form="rect"
          intensity={0.7}
          color="#ffffff"
          position={[0, 6, 2]}
          scale={[5, 1.4, 1]}
          target={[0, -1, 0]}
        />
      </Environment>
    </>
  );
}
