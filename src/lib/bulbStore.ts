import gsap from "gsap";

/**
 * Shared lighting state for the hero bulb.
 *
 * `bulbLight` holds the per-frame values. GSAP tweens them, the Three.js scene
 * reads them inside useFrame, and the hero mirrors `intensity` into a CSS
 * variable. None of that goes through React state.
 *
 * `bulbStore` holds the on/off switch, which changes rarely and is what the
 * accessible toggle button subscribes to.
 */
export const bulbLight = {
  /** 0 = off, 1 = settled on. May briefly overshoot during power-on. */
  intensity: 0,
  /** 1 while the pointer is over the bulb. */
  hover: 0,
  /** Pointer position over the canvas, -1 to 1. */
  pointerX: 0,
  /** Pendulum angle from a click push, in radians. Positive swings right. */
  swing: 0,
  /** Angular speed of that swing, in radians per second. */
  swingVelocity: 0,
  /** The bulb's sideways offset as a fraction of the stage width, for the CSS glow. */
  swingShift: 0,
  /** How far the pull cord is drawn down: 0 at rest, 1 fully pulled. */
  pull: 0,
};

/** Largest speed a push can build up to, so repeated clicks stay in frame. */
const MAX_SWING_VELOCITY = 0.34;

/**
 * Nudges the hanging bulb sideways. The pendulum itself is simulated in
 * BulbAnimation. direction: 1 pushes right, -1 pushes left.
 */
export function pushBulb(direction: 1 | -1) {
  const next = bulbLight.swingVelocity + direction * 0.27;
  bulbLight.swingVelocity = Math.max(
    -MAX_SWING_VELOCITY,
    Math.min(MAX_SWING_VELOCITY, next),
  );
}

type Listener = () => void;

let isOn = false;
const listeners = new Set<Listener>();

export const bulbStore = {
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot: () => isOn,
  getServerSnapshot: () => false,
  set(next: boolean) {
    if (isOn === next) return;
    isOn = next;
    listeners.forEach((listener) => listener());
  },
  toggle() {
    bulbStore.set(!isOn);
  },
};

let pulling = false;

/**
 * The pull is tweened on its own object and copied across. The on/off fade
 * tweens bulbLight with overwrite, which would otherwise cancel the pull.
 */
const cord = { pull: 0 };
const syncPull = () => {
  bulbLight.pull = cord.pull;
};

/**
 * Pulls the cord: it stretches down, the light switches at the bottom of the
 * pull, then the cord springs back. The stretch is drawn in BulbAnimation.
 */
export function pullCord() {
  if (pulling) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    bulbStore.toggle();
    return;
  }

  pulling = true;
  gsap
    .timeline({
      onUpdate: syncPull,
      onComplete: () => {
        pulling = false;
        cord.pull = 0;
        syncPull();
      },
    })
    .to(cord, { pull: 1, duration: 0.16, ease: "power2.out" })
    .call(() => {
      bulbStore.toggle();
      // The tug drags the lamp a little towards the cord.
      bulbLight.swingVelocity += 0.06;
    })
    .to(cord, { pull: 0, duration: 0.95, ease: "elastic.out(1, 0.32)" });
}
