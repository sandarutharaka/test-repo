"use client";

import dynamic from "next/dynamic";
import { useRef, useSyncExternalStore, type CSSProperties } from "react";
import { Power } from "lucide-react";
import {
  BulbErrorBoundary,
  BulbFallback,
} from "@/components/three/BulbFallback";
import { Button } from "@/components/ui/Button";
import { useBulbLighting } from "@/hooks/useBulbLighting";
import { useStageActive } from "@/hooks/useStageActive";
import { bulbStore } from "@/lib/bulbStore";
import { cn } from "@/lib/cn";
import { hasWebGL } from "@/lib/webgl";

// Three.js needs a browser, so the scene is loaded client-side only.
const BulbCanvas = dynamic(() => import("@/components/three/BulbCanvas"), {
  ssr: false,
  loading: () => null,
});

const noopSubscribe = () => () => {};
const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;
const line = (index: number) => ({ "--i": index }) as CSSProperties;

export function Hero() {
  const panelRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const startLighting = useBulbLighting(panelRef);
  const active = useStageActive(stageRef);
  const isOn = useSyncExternalStore(
    bulbStore.subscribe,
    bulbStore.getSnapshot,
    bulbStore.getServerSnapshot,
  );
  const webgl = useSyncExternalStore(noopSubscribe, hasWebGL, () => true);

  const fallback = <BulbFallback onReady={startLighting} />;

  return (
    <section aria-labelledby="hero-title" className="px-3 pt-3 md:px-5 md:pt-5">
      <div
        ref={panelRef}
        className="hero-panel scope-dark relative isolate overflow-hidden rounded-[28px] border border-line/70 md:rounded-[34px] lg:h-[calc(100svh-2.5rem)] lg:max-h-[1000px] lg:min-h-[560px]"
      >
        <div className="hero-ambient" aria-hidden />

        <div className="shell pointer-events-none relative z-10 lg:h-full">
          <div className="pointer-events-auto flex flex-col pt-32 md:pt-36 lg:h-full lg:w-[58%] lg:pb-[clamp(1.25rem,4svh,2.75rem)] lg:pt-[clamp(6.25rem,14svh,9rem)]">
            <div className="lg:my-auto">
              <h1 id="hero-title" className="display-hero whitespace-nowrap">
                <span className="block overflow-hidden pb-[0.04em]">
                  <span className="hero-line" style={line(0)}>
                    We build
                  </span>
                </span>
                <span className="block overflow-hidden pb-[0.04em]">
                  <span className="hero-line" style={line(1)}>
                    digital
                  </span>
                </span>
                <span className="block overflow-hidden pb-[0.04em] pr-[0.12em]">
                  <span className="hero-line accent" style={line(2)}>
                    experiences.
                  </span>
                </span>
              </h1>

              <p
                className="hero-fade lead mt-7 max-w-[34rem] md:mt-8 lg:mt-[clamp(0.625rem,calc(7svh_-_2rem),2rem)]"
                style={delay(620)}
              >
                We design and develop modern websites, custom software and
                digital solutions that help businesses grow, operate smarter
                and stand out online.
              </p>

              <div
                className="hero-fade mt-9 flex flex-col gap-3 sm:flex-row sm:items-center lg:mt-[clamp(0.875rem,calc(8svh_-_2.25rem),2.25rem)]"
                style={delay(760)}
              >
                <Button href="/contact">Start a Project</Button>
                <Button href="/#portfolio" variant="outline" arrow={false}>
                  Explore Our Work
                </Button>
              </div>
            </div>

            <div
              className="hero-fade mt-12 flex max-w-[30rem] flex-col gap-2 border-t border-foreground/10 pt-6 sm:flex-row sm:items-end sm:gap-5 lg:mt-[clamp(0.875rem,calc(8svh_-_2.25rem),2.25rem)] lg:pt-[clamp(0.625rem,calc(5svh_-_1.5rem),1.5rem)]"
              style={delay(920)}
            >
              <p className="leading-tight">
                <span className="block text-sm text-muted">
                  Websites starting from
                </span>
                <span className="mt-1.5 block whitespace-nowrap font-display text-[2rem] font-medium tracking-[-0.04em] text-foreground md:text-[2.25rem]">
                  Rs. 12,000
                </span>
              </p>
              <p className="pb-1.5 text-sm sm:max-w-[14rem] leading-snug text-muted">
                Landing pages and personal portfolios.
              </p>
            </div>
          </div>
        </div>

        {/* 3D stage: below the copy on small screens, right half on desktop.
            The mask fades the scene's glow out at the edge that meets the copy. */}
        <div
          ref={stageRef}
          className="relative -mt-2 h-[440px] sm:h-[540px] lg:absolute lg:inset-y-0 lg:right-0 lg:mt-0 lg:h-auto lg:w-1/2"
        >
          <div className="hero-spot" aria-hidden />
          <div
            aria-hidden
            className="absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent,black_16%)] lg:[mask-image:linear-gradient(to_right,transparent,black_18%)]"
          >
            {webgl ? (
              <BulbErrorBoundary fallback={fallback}>
                <BulbCanvas active={active} onReady={startLighting} />
              </BulbErrorBoundary>
            ) : (
              fallback
            )}
          </div>
        </div>

        {/* The scene's story in words: it swaps when the bulb is switched. */}
        <p
          className="hero-fade pointer-events-none absolute bottom-4 left-4 z-20 grid max-w-[calc(100%-11rem)] items-center rounded-2xl border border-foreground/12 bg-deep/50 px-3.5 py-2 text-xs leading-snug text-muted backdrop-blur-md md:bottom-6 md:left-6 md:text-sm lg:left-[75%] lg:w-max lg:max-w-none lg:-translate-x-1/2 lg:rounded-full lg:px-4 lg:py-2.5 lg:text-center"
          style={delay(1400)}
        >
          <span
            aria-hidden={isOn}
            className={cn(
              "col-start-1 row-start-1 transition-opacity duration-700",
              isOn ? "opacity-0" : "opacity-100",
            )}
          >
            Without a website, your business is in the dark.
          </span>
          <span
            aria-hidden={!isOn}
            className={cn(
              "col-start-1 row-start-1 transition-opacity duration-700",
              isOn ? "opacity-100 delay-500" : "opacity-0",
            )}
          >
            <span className="text-primary-light">We light it up</span>, so
            customers can find you.
          </span>
        </p>

        <button
          type="button"
          aria-pressed={isOn}
          onClick={() => bulbStore.toggle()}
          className="hero-fade absolute bottom-4 right-4 z-20 inline-flex h-11 items-center gap-2.5 rounded-full border border-foreground/12 bg-deep/50 pl-3.5 pr-4 text-sm text-muted backdrop-blur-md transition-colors duration-300 hover:border-foreground/30 hover:text-foreground md:bottom-6 md:right-6"
          style={delay(1400)}
        >
          <Power
            aria-hidden
            className={cn(
              "size-4 transition-colors duration-500",
              isOn ? "text-primary-light" : "text-muted",
            )}
            strokeWidth={2.25}
          />
          {isOn ? "Lights on" : "Light it up"}
        </button>
      </div>
    </section>
  );
}
