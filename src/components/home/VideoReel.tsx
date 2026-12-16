"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Volume2, VolumeX } from "lucide-react";

/** The large layout, where the frame stays on screen and grows on scroll. */
const PINNED =
  "(min-width: 1025px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)";
const SOUND_LEVEL = 0.8;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/**
 * One line that comes in from the left, wraps the frame and leaves on the
 * right. `side` -1 goes over the top of the frame, 1 goes underneath.
 */
function streamPath(
  stageWidth: number,
  frame: { left: number; top: number; width: number; height: number },
  gap: number,
  radius: number,
  side: 1 | -1,
) {
  const left = frame.left - gap;
  const right = frame.left + frame.width + gap;
  const edge =
    side < 0 ? frame.top - gap : frame.top + frame.height + gap;
  const entry = frame.top + frame.height * (side < 0 ? 0.46 : 0.54);
  // The two bends on each side must fit between the entry and the edge.
  const r = Math.min(radius, Math.abs(edge - entry) / 2);
  const toward = r * side;

  return [
    `M ${Math.min(0, left - r)} ${entry}`,
    `H ${left - r}`,
    `Q ${left} ${entry} ${left} ${entry + toward}`,
    `V ${edge - toward}`,
    `Q ${left} ${edge} ${left + r} ${edge}`,
    `H ${right - r}`,
    `Q ${right} ${edge} ${right} ${edge - toward}`,
    `V ${entry + toward}`,
    `Q ${right} ${entry} ${right + r} ${entry}`,
    `H ${Math.max(stageWidth, right + r)}`,
  ].join(" ");
}

/**
 * The introduction video. On large screens the frame grows as the page
 * scrolls, and two orange lines hug its edge as it does; elsewhere it sits in
 * the normal page flow. With reduced motion only the poster is shown.
 * Layout and line styles are under "Video reel" in globals.css.
 */
export function VideoReel() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const linesRef = useRef<SVGSVGElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hasPlayedWithSound = useRef(false);
  const [soundOn, setSoundOn] = useState(false);

  // Scroll progress and line geometry.
  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const frame = frameRef.current;
    const lines = linesRef.current;
    if (!section || !stage || !frame || !lines) return;

    const pinned = window.matchMedia(PINNED);
    const paths = lines.querySelectorAll<SVGPathElement>("path[data-side]");
    let request = 0;

    /** Wraps the lines around the frame at the size it has right now. */
    const drawStreams = () => {
      const stageBox = stage.getBoundingClientRect();
      const frameBox = frame.getBoundingClientRect();
      const box = {
        left: frameBox.left - stageBox.left,
        top: frameBox.top - stageBox.top,
        width: frameBox.width,
        height: frameBox.height,
      };
      const gap = pinned.matches ? 26 : 10;
      // Same centre as the frame's own corners, which scale with it.
      const scale = frameBox.width / frame.offsetWidth;
      const corner =
        parseFloat(getComputedStyle(frame).borderTopLeftRadius) * scale;

      paths.forEach((path) => {
        const side = path.dataset.side === "top" ? -1 : 1;
        path.setAttribute(
          "d",
          streamPath(stageBox.width, box, gap, corner + gap, side),
        );
      });
    };

    const update = () => {
      request = 0;
      const { top, height } = section.getBoundingClientRect();
      const travel = height - window.innerHeight;
      // Full size at 80% of the way, so it holds before the page moves on.
      const progress =
        pinned.matches && travel > 0 ? clamp01(-top / (travel * 0.8)) : 1;
      const value = progress.toFixed(4);
      if (value === section.style.getPropertyValue("--p")) return;
      section.style.setProperty("--p", value);
      drawStreams();
    };

    const onScroll = () => {
      if (!request) request = requestAnimationFrame(update);
    };

    const onResize = () => {
      update();
      drawStreams();
    };

    const observer = new ResizeObserver(onResize);
    observer.observe(stage);
    observer.observe(frame);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(request);
    };
  }, []);

  // Load and play only near the viewport; fade the sound out when it leaves.
  useEffect(() => {
    const video = videoRef.current;
    const frame = frameRef.current;
    if (!video || !frame) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const nearby = new IntersectionObserver(
      ([entry]) => {
        // A refused play() leaves the poster in place.
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { rootMargin: "200px" },
    );

    const inView = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && !video.muted) setSoundOn(false);
    });

    nearby.observe(frame);
    inView.observe(frame);

    return () => {
      nearby.disconnect();
      inView.disconnect();
      gsap.killTweensOf(video);
      video.pause();
      video.muted = true;
      setSoundOn(false);
    };
  }, []);

  // Fade towards whatever the switch says.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!soundOn && video.muted) return;

    const fade = gsap.to(video, {
      volume: soundOn ? SOUND_LEVEL : 0,
      duration: soundOn ? 0.9 : 0.5,
      ease: "power1.out",
      onComplete: () => {
        if (!soundOn) video.muted = true;
      },
    });
    return () => {
      fade.kill();
    };
  }, [soundOn]);

  const toggleSound = async () => {
    const video = videoRef.current;
    if (!video) return;
    if (soundOn) {
      setSoundOn(false);
      return;
    }

    if (video.muted) video.volume = 0;
    video.muted = false;
    // The first time, start over so the whole introduction is heard.
    if (!hasPlayedWithSound.current) video.currentTime = 0;
    try {
      await video.play();
      hasPlayedWithSound.current = true;
      setSoundOn(true);
    } catch {
      // The browser refused sound: carry on silently.
      video.muted = true;
      video.play().catch(() => {});
    }
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Nexium44 introduction video"
      className="reel"
    >
      <div ref={stageRef} className="reel-stage">
        <svg ref={linesRef} aria-hidden className="reel-lines">
          {(["top", "bottom"] as const).map((side) => (
            <g key={side}>
              <path data-side={side} className="reel-line" />
              <path
                data-side={side}
                pathLength={1}
                className="reel-pulse"
              />
            </g>
          ))}
        </svg>

        <div ref={frameRef} className="reel-frame scope-dark">
          <video
            ref={videoRef}
            muted
            loop
            playsInline
            preload="none"
            poster="/videos/nexium44-intro-poster.webp"
            aria-label="Nexium44 makes websites and software: websites, online stores, custom software, web apps, design and support, with examples of our work."
            className="block size-full object-cover"
          >
            <source
              src="/videos/nexium44-intro-1080.mp4"
              type="video/mp4"
              media="(prefers-reduced-motion: no-preference) and (min-width: 1025px)"
            />
            <source
              src="/videos/nexium44-intro-540.mp4"
              type="video/mp4"
              media="(prefers-reduced-motion: no-preference)"
            />
          </video>

          <button
            type="button"
            onClick={toggleSound}
            className="reel-sound absolute bottom-3 right-3 inline-flex h-11 items-center gap-2.5 rounded-full border border-foreground/15 bg-deep/80 pl-3.5 pr-4 text-sm text-foreground backdrop-blur-md transition-colors duration-300 hover:border-foreground/40 hover:bg-deep motion-reduce:hidden md:bottom-5 md:right-5"
          >
            {soundOn ? (
              <Volume2 aria-hidden className="size-4 text-primary-light" />
            ) : (
              <VolumeX aria-hidden className="size-4" />
            )}
            {soundOn ? "Turn sound off" : "Turn sound on"}
          </button>
        </div>
      </div>
    </section>
  );
}
