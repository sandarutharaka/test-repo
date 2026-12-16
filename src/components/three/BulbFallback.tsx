"use client";

import { Component, useEffect, type ReactNode } from "react";
import { bulbStore } from "@/lib/bulbStore";

/**
 * Lightweight stand-in used when WebGL is unavailable or the scene fails.
 * Pure CSS, lit by the same --bulb variable as the hero background.
 */
export function BulbFallback({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    onReady();
  }, [onReady]);

  return (
    <div
      className="absolute inset-0 cursor-pointer"
      onClick={() => bulbStore.toggle()}
    >
      <div className="absolute left-1/2 top-0 h-[30%] w-[3px] -translate-x-1/2 bg-[#0c0a09]" />
      <div className="absolute left-1/2 top-[30%] h-16 w-14 -translate-x-1/2 rounded-md bg-gradient-to-r from-[#0b0a09] via-[#221a15] to-[#0b0a09]" />
      <div
        className="absolute left-1/2 top-[calc(30%+3.75rem)] size-44 -translate-x-1/2 rounded-full border border-foreground/10 sm:size-52"
        style={{
          background:
            "radial-gradient(circle at 38% 30%, rgba(255,255,255,0.08), transparent 45%), rgba(29,18,11,0.55)",
          boxShadow: [
            "inset 0 0 0 3px rgba(255,173,85,calc(var(--bulb) * 0.95))",
            "inset 0 0 44px rgba(244,91,25,calc(var(--bulb) * 0.55))",
            "0 0 90px rgba(244,91,25,calc(var(--bulb) * 0.5))",
          ].join(", "),
        }}
      />
    </div>
  );
}

interface BoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

/** Swaps in the fallback if the 3D scene throws while loading or rendering. */
export class BulbErrorBoundary extends Component<
  BoundaryProps,
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
