import type { CSSProperties } from "react";

/** Where each soft bubble sits, as a share of the whole page. Keep the list short. */
const BUBBLES = [
  { top: "13%", left: "-7rem", size: "24rem", tint: "var(--primary)", delay: "0s" },
  { top: "34%", right: "-9rem", size: "28rem", tint: "var(--amber)", delay: "-7s" },
  { top: "55%", left: "6%", size: "18rem", tint: "var(--primary-light)", delay: "-13s" },
  { top: "74%", right: "4%", size: "22rem", tint: "var(--primary)", delay: "-4s" },
  { top: "91%", left: "-6rem", size: "20rem", tint: "var(--amber)", delay: "-10s" },
];

function vars(size: string, tint: string): CSSProperties {
  return { "--bubble-size": size, "--bubble-tint": tint } as CSSProperties;
}

/**
 * A few blurred bubbles behind the page. They are plain gradients, so they
 * cost no images, no script and no blur filter.
 */
export function Bubbles() {
  return (
    <div className="bubbles" aria-hidden>
      {BUBBLES.map(({ size, tint, delay, ...place }) => (
        <span
          key={place.top}
          className="bubble"
          style={{ ...place, ...vars(size, tint), animationDelay: delay }}
        />
      ))}
    </div>
  );
}
