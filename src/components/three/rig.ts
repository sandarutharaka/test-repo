import type {
  Group,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PointLight,
  ShaderMaterial,
  SpriteMaterial,
} from "three";

/**
 * Handles to the parts of the bulb that change every frame.
 * BulbModel and BulbLighting attach them through the callback refs below; BulbAnimation
 * drives them. The hero renders a single bulb, so one registry is enough.
 */
interface BulbParts {
  /** Rotates about the cable's anchor point for the suspended sway. */
  swing: Group | null;
  /** Rotates the bulb about its own vertical axis. */
  spin: Group | null;
  tube: MeshStandardMaterial | null;
  glass: MeshPhysicalMaterial | null;
  rim: ShaderMaterial | null;
  halo: SpriteMaterial | null;
  light: PointLight | null;
  /** Pull cord: hangs from its top end and stays vertical as the lamp swings. */
  cord: Group | null;
  /** The cord itself, stretched along y while it is being pulled. */
  cordLine: Mesh | null;
  /** The grip at the end of the cord. */
  cordHandle: Group | null;
}

export const bulbParts: BulbParts = {
  swing: null,
  spin: null,
  tube: null,
  glass: null,
  rim: null,
  halo: null,
  light: null,
  cord: null,
  cordLine: null,
  cordHandle: null,
};

const setter =
  <K extends keyof BulbParts>(key: K) =>
  (node: BulbParts[K]) => {
    bulbParts[key] = node;
  };

/** Stable callback refs, one per part. */
export const attachSwing = setter("swing");
export const attachSpin = setter("spin");
export const attachTube = setter("tube");
export const attachGlass = setter("glass");
export const attachRim = setter("rim");
export const attachHalo = setter("halo");
export const attachLight = setter("light");
export const attachCord = setter("cord");
export const attachCordLine = setter("cordLine");
export const attachCordHandle = setter("cordHandle");

/** Height of the cable's anchor above the socket, just outside the frame. */
export const PIVOT_Y = 7;

/** Centre of the glass globe, where the light appears to come from. */
export const GLOW_CENTER_Y = -1.38;

/** Pull cord: where it hangs from, its resting length and how far it stretches. */
export const CORD_X = 1.12;
export const CORD_TOP = 0.5;
export const CORD_LENGTH = 2.05;
export const CORD_STRETCH = 0.15;
