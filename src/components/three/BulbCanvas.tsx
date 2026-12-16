"use client";

import { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import {
  ChartNoAxesCombined,
  CodeXml,
  Database,
  Globe,
  Laptop,
  MessageSquareMore,
} from "lucide-react";
import { BulbAnimation } from "./BulbAnimation";
import { BulbLighting } from "./BulbLighting";
import { BulbModel } from "./BulbModel";
import { CityScene } from "./city/CityScene";
import { cityLabels } from "./city/cityRig";

/**
 * What the connected rooftops stand for. Pinned to the scene by CityScene,
 * and hidden on phones, where they would crowd the smaller town.
 */
const ICONS = [
  CodeXml,
  Laptop,
  Globe,
  Database,
  ChartNoAxesCombined,
  MessageSquareMore,
];

interface BulbCanvasProps {
  /** Render frames only while the hero is on screen and the tab is visible. */
  active: boolean;
  /** Called once the WebGL context exists and the scene is mounted. */
  onReady: () => void;
}

function isLowPowerDevice() {
  const cores = navigator.hardwareConcurrency ?? 8;
  const small = window.matchMedia("(max-width: 767px)").matches;
  return small && cores <= 4;
}

export default function BulbCanvas({ active, onReady }: BulbCanvasProps) {
  const [quality, setQuality] = useState(() =>
    isLowPowerDevice()
      ? { dpr: 1.25, bloom: false, dense: false }
      : {
          dpr: Math.min(window.devicePixelRatio || 1, 1.75),
          bloom: true,
          dense: true,
        },
  );

  // The bulb draws first; the town is built once the browser has a free moment.
  const [townReady, setTownReady] = useState(false);
  useEffect(() => {
    if ("requestIdleCallback" in window) {
      const id = requestIdleCallback(() => setTownReady(true), { timeout: 600 });
      return () => cancelIdleCallback(id);
    }
    const id = setTimeout(() => setTownReady(true), 120);
    return () => clearTimeout(id);
  }, []);

  return (
    <div className="relative size-full">
      <Canvas
        flat
        dpr={quality.dpr}
        frameloop={active ? "always" : "never"}
        camera={{ fov: 30, near: 0.1, far: 60, position: [0, -1.1, 12.2] }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
        onCreated={onReady}
        style={{ touchAction: "pan-y" }}
      >
        <PerformanceMonitor
          onDecline={() =>
            setQuality((current) => ({ ...current, dpr: 1, bloom: false }))
          }
        />
        <BulbLighting />
        {townReady && <CityScene dense={quality.dense} />}
        <BulbModel />
        <BulbAnimation bloom={quality.bloom} />
        {quality.bloom && (
          <EffectComposer multisampling={0}>
            <Bloom
              mipmapBlur
              intensity={1.05}
              radius={0.72}
              luminanceThreshold={0.62}
              luminanceSmoothing={0.25}
            />
          </EffectComposer>
        )}
      </Canvas>
      {ICONS.map((Icon, index) => (
        <div
          key={index}
          ref={(node) => {
            cityLabels[index] = node;
          }}
          style={{ opacity: 0 }}
          className="pointer-events-none absolute left-0 top-0 hidden size-9 items-center justify-center rounded-[10px] border border-primary-light/45 bg-black/55 text-primary-light shadow-[0_0_14px_rgba(255,129,38,0.35)] backdrop-blur-sm will-change-transform sm:flex"
        >
          <Icon aria-hidden className="size-[18px]" strokeWidth={1.75} />
        </div>
      ))}
    </div>
  );
}
