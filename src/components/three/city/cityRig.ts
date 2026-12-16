import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

/**
 * Shared, mutable values for the town under the hero bulb. `progress` runs
 * from 0 (dark) to 1 (lit and connected) and is tweened when the bulb is
 * switched; the scene reads it every frame and writes the uniforms below.
 * No React state is involved.
 */
export const cityState = { progress: 0 };

/** Height of the hilltop, where the clock tower stands. */
export const CITY_Y = -4.75;
/** How small the town is drawn. Everything below is in the town's own units. */
export const CITY_SCALE = 0.9;

/** The hill is the top half of an ellipsoid: this wide and this tall. */
export const HILL_RADIUS = 4.4;
export const HILL_HEIGHT = 1.8;

/** One set of uniform objects, shared by every material in the scene. */
export const cityUniforms = {
  uTime: { value: 0 },
  uProgress: { value: 0 },
  /** Radius the light has reached, measured from the tower. */
  uLight: { value: 0 },
  /** 0 to 1: links, nodes, sparks and icons. */
  uSmart: { value: 0 },
  /** The hero bulb's own brightness, 0 (off) to about 1. */
  uBulb: { value: 0 },
  /** Spark size in pixels at one unit from the camera. */
  uScale: { value: 60 },
  /** Where the bulb hangs, in the town's own space. */
  uLamp: { value: new THREE.Vector3(0, 3.4, 0) },
  /** The hill's radius and height, and the road's sway and turn. */
  uHill: { value: new THREE.Vector2(HILL_RADIUS, HILL_HEIGHT) },
  uRoad: { value: new THREE.Vector2(0.45, 1.1) },
  /** Where the pond is: x, z and radius. */
  uPond: { value: new THREE.Vector3(-1.85, 1.5, 0.3) },
  /** Baked ground detail: red is shadow, green is light from lamps and doors. */
  uMap: { value: null as THREE.Texture | null },
  /** Where a mesh sits in the town. Things that move get their own copy. */
  uLocal: { value: new THREE.Matrix4() },
  uGround: { value: new THREE.Color("#150d08") },
  uWarm: { value: new THREE.Color("#ff8126") },
  uCore: { value: new THREE.Color("#ffcc80") },
};

/** Icon elements, rendered beside the canvas and positioned by the scene. */
export const cityLabels: (HTMLElement | null)[] = [];

export interface Hub {
  x: number;
  y: number;
  z: number;
}

/** Something that travels along the road: a car or a person. */
export interface Mover {
  solids: THREE.BufferGeometry;
  lights: THREE.BufferGeometry | null;
  /** Sideways offset from the middle of the road. */
  lane: number;
  /** 1 travels down the hill, -1 up it. */
  direction: 1 | -1;
  /** Trips along the road per second. */
  speed: number;
  /** Where along the road it starts, 0 to 1. */
  phase: number;
  /** How much it bobs as it goes: people do, cars do not. */
  bob: number;
}

/** The stretch of road movers travel, as distances down the +z slope. */
export const ROAD_START = 0.74;
export const ROAD_END = 3.2;

export interface TownData {
  /** Walls, roofs, trees and posts: position, normal and aColor. */
  solids: THREE.BufferGeometry;
  /** Windows, lamps, clock faces and link nodes: position, uv and aInfo. */
  lights: THREE.BufferGeometry;
  /** Top of the clock tower. */
  towerTop: Hub;
  /** One rooftop in each of six directions around the tower. */
  hubs: Hub[];
  /** Where the icon above each of those rooftops floats. */
  icons: Hub[];
  /** Radius the buildings reach. */
  radius: number;
  /** Cars and people on the road. */
  movers: Mover[];
  /** Chimney tops, where smoke rises from. */
  chimneys: Hub[];
  /** Shadows and pools of light on the ground, sampled by the hill. */
  groundMap: THREE.DataTexture;
}

/** What a light is. Matches the branches in the light shader. */
const WINDOW = 0;
const LAMP = 1;
const CLOCK = 2;
const NODE = 3;

/** What a surface is made of. Matches the patterns in the solid shader. */
const PLAIN = 0;
const WALL = 1;
const ROOF = 2;
const LEAF = 3;

const SECTORS = 6;
const TOWN_RADIUS = 2.8;
/** Connected rooftops are picked near this ring; their icons float on the next. */
const HUB_RING = 1.7;
const ICON_RING = 2.15;
/** How far walls reach below the surface, so nothing floats on the slope. */
const SUNK = 0.3;

const WALLS = ["#9a7250", "#84603f", "#ad8459", "#765841", "#a26e4a", "#8f7a5e"];
const ROOFS = ["#55291a", "#432318", "#6a3216", "#38211a", "#5d3a24"];
const DOORS = ["#3a1f12", "#2c2418", "#4a2a14"];
const SHUTTERS = ["#4b2a17", "#3d3a22", "#5a3018"];
const LEAVES = ["#66702a", "#7d6c20", "#8f5c1a", "#535f28", "#9a661c"];
const PINES = ["#44582a", "#3b4c2c", "#50602a"];
const HEDGE = "#3f4a22";
const STONE = "#5f4a39";
const TRIM = "#b0916c";
const WOOD = "#2a1c12";
const DARK = "#1c130d";
const ROCK = "#4c4138";
const SKIN = "#c79a6b";
const CLOTHES = ["#7a2f16", "#3d4a5a", "#6a5a2a", "#8a6a4a", "#4a3a52"];
const FLOWERS = ["#b5361c", "#c98a1c", "#a8452a", "#c9661c"];
const CHAPEL = "#b39a78";

/** Size of the baked ground map, in pixels each way. */
const MAP_SIZE = 256;

/** Small seeded generator, so the town is the same on every visit. */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Height of the hill's surface at a point, relative to the hilltop. */
export function hillY(x: number, z: number) {
  const d = (x * x + z * z) / (HILL_RADIUS * HILL_RADIUS);
  return HILL_HEIGHT * (Math.sqrt(Math.max(0, 1 - d)) - 1);
}

/** The road winds from the tower down the +z side of the hill. */
const ROAD_SWAY = cityUniforms.uRoad.value.x;
const ROAD_TURN = cityUniforms.uRoad.value.y;
export const roadX = (z: number) => ROAD_SWAY * Math.sin(z * ROAD_TURN);

const T = (x: number, y: number, z: number) =>
  new THREE.Matrix4().makeTranslation(x, y, z);
const RX = (angle: number) => new THREE.Matrix4().makeRotationX(angle);
const RY = (angle: number) => new THREE.Matrix4().makeRotationY(angle);
const RZ = (angle: number) => new THREE.Matrix4().makeRotationZ(angle);
const mul = (first: THREE.Matrix4, ...rest: THREE.Matrix4[]) =>
  rest.reduce((all, next) => all.multiply(next), first.clone());

/** Pushes a round shape in and out a little, so no two crowns match. */
function lumpy(geometry: THREE.BufferGeometry, amount: number, seed: number) {
  const position = geometry.getAttribute("position");
  const p = new THREE.Vector3();
  geometry.computeBoundingSphere();
  const k = 5.2 / (geometry.boundingSphere?.radius || 1);
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i);
    // Depends only on the position, so shared corners stay joined.
    const n =
      Math.sin(p.x * k + seed) *
      Math.sin(p.y * k * 1.3 + seed * 1.7) *
      Math.sin(p.z * k * 0.9 + seed * 0.6);
    p.multiplyScalar(1 + amount * n);
    position.setXYZ(i, p.x, p.y, p.z);
  }
  return geometry;
}

interface Finish {
  /** Brightness multiplier. */
  shade?: number;
  /** Surface pattern: PLAIN, WALL, ROOF or LEAF. */
  kind?: number;
  /** 0 to 1: how much darker the bottom is than the top. */
  fade?: number;
}

/**
 * A small town on a hill: a clock tower in the middle, blocks with shops
 * around it, then houses with gardens, trees and street lamps down the slope.
 *
 * @param dense Fewer buildings and trees when false, for low-power devices.
 */
export function buildTown(dense: boolean): TownData {
  const random = mulberry32(44);
  const pick = (list: string[]) => list[Math.floor(random() * list.length)];
  const range = (min: number, max: number) => min + random() * (max - min);

  let solids: THREE.BufferGeometry[] = [];
  let lights: THREE.BufferGeometry[] = [];
  const color = new THREE.Color();

  /** Builds something into geometry of its own, apart from the town. */
  const apart = (build: () => void) => {
    const town = [solids, lights];
    solids = [];
    lights = [];
    build();
    const made = {
      solids: mergeGeometries(solids),
      lights: lights.length ? mergeGeometries(lights) : null,
    };
    [solids, lights] = town;
    return made;
  };

  // Marks on the ground: soft shadows under things, light spilling from lamps.
  const shadows: { x: number; z: number; r: number; depth: number }[] = [];
  const glows: { x: number; z: number; r: number; power: number }[] = [];
  const chimneys: Hub[] = [];
  /** A point given in a building's own space, as a place on the ground. */
  const groundAt = (base: THREE.Matrix4, x: number, z: number) => {
    const p = new THREE.Vector3(x, 0, z).applyMatrix4(base);
    return { x: p.x, z: p.z };
  };

  /** Adds a shape to the solids, flat shaded and tinted. aColor is rgb, kind. */
  const solid = (
    geometry: THREE.BufferGeometry,
    matrix: THREE.Matrix4,
    tint: string,
    { shade = 1, kind = PLAIN, fade = 0 }: Finish = {},
  ) => {
    const flat = geometry.index ? geometry.toNonIndexed() : geometry;
    flat.applyMatrix4(matrix);
    flat.computeVertexNormals();
    flat.computeBoundingBox();
    const low = flat.boundingBox?.min.y ?? 0;
    const tall = Math.max(1e-4, (flat.boundingBox?.max.y ?? 1) - low);
    color.set(tint).multiplyScalar(shade);

    const position = flat.getAttribute("position");
    const colors = new Float32Array(position.count * 4);
    for (let i = 0; i < position.count; i++) {
      const lift = (position.getY(i) - low) / tall;
      const tone = 1 - fade + fade * 1.6 * lift;
      colors[i * 4] = color.r * tone;
      colors[i * 4 + 1] = color.g * tone;
      colors[i * 4 + 2] = color.b * tone;
      colors[i * 4 + 3] = kind;
    }
    flat.setAttribute("aColor", new THREE.BufferAttribute(colors, 4));
    solids.push(flat);
  };

  /** Adds a shape to the lights. aInfo is seed, kind, distance from the tower. */
  const light = (
    geometry: THREE.BufferGeometry,
    matrix: THREE.Matrix4,
    kind: number,
    distance: number,
  ) => {
    const flat = geometry.index ? geometry.toNonIndexed() : geometry;
    flat.applyMatrix4(matrix);
    flat.deleteAttribute("normal");
    const count = flat.getAttribute("position").count;
    const info = new Float32Array(count * 3);
    const seed = random();
    for (let i = 0; i < count; i++) {
      info[i * 3] = seed;
      info[i * 3 + 1] = kind;
      info[i * 3 + 2] = distance;
    }
    flat.setAttribute("aInfo", new THREE.BufferAttribute(info, 3));
    lights.push(flat);
  };

  /** A box: `at` is the centre of its underside. */
  const box = (
    base: THREE.Matrix4,
    tint: string,
    size: [number, number, number],
    at: [number, number, number],
    finish?: Finish,
  ) => {
    solid(
      new THREE.BoxGeometry(...size),
      mul(base, T(at[0], at[1] + size[1] / 2, at[2])),
      tint,
      finish,
    );
  };

  /**
   * A spot on a wall, looking out of it. `face` is the wall: 0 +z, 1 +x,
   * 2 -z, 3 -x. `along` runs sideways on that wall and `out` is the wall's
   * distance from the building's centre.
   */
  const onWall = (
    base: THREE.Matrix4,
    face: number,
    along: number,
    up: number,
    out: number,
  ) => mul(base, RY((face * Math.PI) / 2), T(along, up, out));

  /** A flat light on a wall. */
  const panel = (
    base: THREE.Matrix4,
    kind: number,
    distance: number,
    face: number,
    along: number,
    up: number,
    out: number,
    size: [number, number],
  ) => {
    light(
      new THREE.PlaneGeometry(...size),
      onWall(base, face, along, up, out + 0.009),
      kind,
      distance,
    );
  };

  /** A window with a frame and a sill, and shutters when a colour is given. */
  const windowAt = (
    base: THREE.Matrix4,
    distance: number,
    face: number,
    along: number,
    up: number,
    out: number,
    size: [number, number],
    shutters?: string,
    flowers = false,
  ) => {
    const spot = onWall(base, face, along, up, out);
    const [w, h] = size;
    if (flowers) {
      box(spot, pick(FLOWERS), [w + 0.02, 0.016, 0.022], [0, -h / 2 - 0.014, 0.02], {
        kind: LEAF,
        shade: 1.5,
      });
    }
    box(spot, WOOD, [w + 0.022, h + 0.022, 0.014], [0, -h / 2 - 0.011, 0]);
    box(spot, TRIM, [w + 0.04, 0.01, 0.026], [0, -h / 2 - 0.02, 0.008], {
      shade: 0.8,
    });
    if (shutters) {
      for (const side of [-1, 1]) {
        box(
          spot,
          shutters,
          [w * 0.36, h, 0.008],
          [side * (w * 0.68 + 0.012), -h / 2, 0.004],
        );
      }
    }
    panel(base, WINDOW, distance, face, along, up, out, size);
  };

  /** A door with a step, a lit fanlight, a small canopy and a lantern. */
  const doorAt = (
    base: THREE.Matrix4,
    distance: number,
    face: number,
    along: number,
    out: number,
    height: number,
    tint: string,
  ) => {
    const spot = onWall(base, face, along, 0, out);
    box(spot, STONE, [0.11, 0.016, 0.05], [0, 0, 0.022]);
    box(spot, WOOD, [0.082, height + 0.036, 0.012], [0, 0, 0]);
    box(spot, tint, [0.062, height, 0.014], [0, 0.012, 0.003]);
    panel(base, WINDOW, distance, face, along, height + 0.026, out, [0.06, 0.018]);
    solid(
      new THREE.BoxGeometry(0.12, 0.01, 0.06),
      mul(spot, T(0, height + 0.06, 0.028), RX(0.4)),
      ROOFS[0],
      { kind: ROOF },
    );
    light(
      new THREE.SphereGeometry(0.009, 6, 5),
      mul(spot, T(0.06, height * 0.8, 0.014)),
      LAMP,
      distance,
    );
    const step = new THREE.Vector3(0, 0, 0.09).applyMatrix4(spot);
    glows.push({ x: step.x, z: step.z, r: 0.16, power: 0.55 });
  };

  /** A small figure: legs, a coat and a head. */
  const person = (matrix: THREE.Matrix4) => {
    box(matrix, DARK, [0.016, 0.03, 0.012], [0, 0, 0], { shade: 1.8 });
    solid(
      new THREE.CylinderGeometry(0.009, 0.012, 0.036, 6),
      mul(matrix, T(0, 0.048, 0)),
      pick(CLOTHES),
    );
    solid(new THREE.SphereGeometry(0.0095, 6, 5), mul(matrix, T(0, 0.076, 0)), SKIN);
  };

  /** Two sloping roof slabs that meet at a ridge running along z. */
  const pitchedRoof = (
    base: THREE.Matrix4,
    width: number,
    length: number,
    rise: number,
    eaves: number,
    tint: string,
  ) => {
    const pitch = Math.atan2(rise, width / 2);
    const run = (width / 2 + 0.06) / Math.cos(pitch);
    const ridge = eaves + rise + 0.012;
    for (const side of [-1, 1]) {
      solid(
        new THREE.BoxGeometry(run, 0.02, length),
        mul(
          base,
          T(
            (side * Math.cos(pitch) * run) / 2,
            ridge - (Math.sin(pitch) * run) / 2,
            0,
          ),
          RZ(-side * pitch),
        ),
        tint,
        { kind: ROOF },
      );
    }
    box(base, tint, [0.026, 0.016, length + 0.01], [0, ridge - 0.002, 0], {
      shade: 0.7,
    });
  };

  /** The triangle of wall under a pitched roof. */
  const gableWall = (
    base: THREE.Matrix4,
    width: number,
    length: number,
    rise: number,
    eaves: number,
    tint: string,
  ) => {
    // A three-sided cylinder on its side is a prism with its ridge along z.
    const prism = new THREE.CylinderGeometry(1, 1, 1, 3, 1);
    prism.rotateX(-Math.PI / 2);
    prism.scale(width / 1.732, rise / 1.5, length);
    solid(prism, mul(base, T(0, eaves + rise / 3, 0)), tint, { kind: WALL });
  };

  /** A rounded clump of leaves: a bush, or one part of a tree's crown. */
  const clump = (
    matrix: THREE.Matrix4,
    size: number,
    tint: string,
    shade: number,
  ) => {
    const leaves = lumpy(
      new THREE.IcosahedronGeometry(size, 1),
      0.22,
      random() * 20,
    );
    solid(leaves, matrix, tint, { kind: LEAF, shade, fade: 0.38 });
  };

  const place = (x: number, z: number, turn: number) =>
    mul(T(x, hillY(x, z), z), RY(turn));

  // Everything placed so far, so nothing overlaps.
  const spots: { x: number; z: number; r: number }[] = [];
  const nearRoad = (x: number, z: number, r: number) =>
    z > 0 && Math.abs(x - roadX(z)) < 0.14 + r;
  const find = (r: number, min: number, max: number) => {
    for (let attempt = 0; attempt < 90; attempt++) {
      const angle = random() * Math.PI * 2;
      const reach = Math.sqrt(range(min * min, max * max));
      const x = Math.cos(angle) * reach;
      const z = Math.sin(angle) * reach;
      if (nearRoad(x, z, r)) continue;
      if (spots.some((s) => Math.hypot(s.x - x, s.z - z) < s.r + r)) continue;
      spots.push({ x, z, r });
      return { x, z };
    }
    return null;
  };

  // Every roof that could carry a link.
  const roofs: Hub[] = [];

  // ---- Clock tower -------------------------------------------------------
  const tower = place(0, 0, Math.PI / 4);
  const shaft = 1.1;
  const belfry = 0.14 + shaft;
  box(tower, STONE, [0.56, 0.05 + SUNK, 0.56], [0, -SUNK, 0], { shade: 0.75 });
  box(tower, STONE, [0.46, 0.05, 0.46], [0, 0.05, 0], { shade: 0.9 });
  box(tower, WALLS[0], [0.32, shaft, 0.32], [0, 0.1, 0], { kind: WALL });
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      // Corner piers, then a pinnacle at each corner of the spire.
      box(tower, STONE, [0.05, shaft, 0.05], [sx * 0.16, 0.1, sz * 0.16]);
      const pinnacle = new THREE.ConeGeometry(0.028, 0.1, 4, 1);
      solid(pinnacle, mul(tower, T(sx * 0.2, belfry + 0.44, sz * 0.2)), STONE);
    }
  }
  for (const y of [0.42, 0.78]) {
    box(tower, TRIM, [0.35, 0.018, 0.35], [0, y, 0], { shade: 0.7 });
  }
  box(tower, TRIM, [0.44, 0.04, 0.44], [0, 0.1 + shaft, 0], { shade: 0.75 });
  box(tower, WALLS[2], [0.37, 0.34, 0.37], [0, belfry, 0], { kind: WALL });
  box(tower, TRIM, [0.47, 0.04, 0.47], [0, belfry + 0.34, 0], { shade: 0.75 });
  const spire = new THREE.ConeGeometry(0.31, 0.46, 4, 1);
  spire.rotateY(Math.PI / 4);
  solid(spire, mul(tower, T(0, belfry + 0.38 + 0.23, 0)), ROOFS[0], {
    kind: ROOF,
  });
  solid(
    new THREE.CylinderGeometry(0.005, 0.005, 0.12, 4),
    mul(tower, T(0, belfry + 0.9, 0)),
    TRIM,
  );
  solid(
    new THREE.SphereGeometry(0.018, 6, 5),
    mul(tower, T(0, belfry + 0.97, 0)),
    TRIM,
    { shade: 1.4 },
  );
  for (let face = 0; face < 4; face++) {
    const clock = onWall(tower, face, 0, belfry + 0.17, 0.185);
    solid(
      new THREE.CylinderGeometry(0.135, 0.135, 0.016, 20).rotateX(Math.PI / 2),
      clock,
      WOOD,
    );
    panel(tower, CLOCK, 0, face, 0, belfry + 0.17, 0.185, [0.24, 0.24]);
    windowAt(tower, 0, face, 0, 0.6, 0.16, [0.07, 0.13]);
    windowAt(tower, 0, face, 0, 0.96, 0.16, [0.07, 0.13]);
    if (face === 0) doorAt(tower, 0, face, 0, 0.16, 0.16, DOORS[0]);
    else windowAt(tower, 0, face, 0, 0.26, 0.16, [0.07, 0.11]);
  }
  const towerTop: Hub = { x: 0, y: belfry + 0.84, z: 0 };
  spots.push({ x: 0, z: 0, r: 0.5 });
  shadows.push({ x: 0, z: 0, r: 0.42, depth: 0.6 });

  // The pond keeps its place before anything else is built.
  const pond = cityUniforms.uPond.value;
  spots.push({ x: pond.x, z: pond.y, r: pond.z + 0.12 });
  for (let i = 0; i < 11; i++) {
    const angle = (i / 11) * Math.PI * 2 + random() * 0.3;
    const x = pond.x + Math.cos(angle) * (pond.z + 0.03);
    const z = pond.y + Math.sin(angle) * (pond.z + 0.03) * 0.8;
    const size = range(0.025, 0.05);
    const stone = lumpy(new THREE.IcosahedronGeometry(size, 0), 0.3, random() * 20);
    stone.scale(1, 0.6, 1);
    solid(stone, mul(T(x, hillY(x, z) + size * 0.2, z), RY(random() * 3)), ROCK, {
      shade: range(0.8, 1.3),
    });
    if (i % 3 === 0) {
      // Reeds at the water's edge.
      for (let k = 0; k < 4; k++) {
        box(
          mul(T(x + k * 0.012 - 0.02, hillY(x, z), z + 0.02), RZ(range(-0.2, 0.2))),
          HEDGE,
          [0.004, range(0.06, 0.1), 0.004],
          [0, 0, 0],
          { shade: 1.3 },
        );
      }
    }
  }

  // ---- Road: lamps, benches and cars -------------------------------------
  const lamp = (x: number, z: number, lean: number) => {
    const base = place(x, z, 0);
    box(base, DARK, [0.034, 0.03 + SUNK, 0.034], [0, -SUNK, 0], { shade: 1.6 });
    solid(
      new THREE.CylinderGeometry(0.007, 0.011, 0.36, 6),
      mul(base, T(0, 0.21, 0)),
      DARK,
      { shade: 1.4 },
    );
    // The arm reaches over the road and the lantern hangs from its end.
    box(base, DARK, [0.07, 0.008, 0.008], [lean * 0.03, 0.385, 0], {
      shade: 1.4,
    });
    const head = mul(base, T(lean * 0.06, 0.33, 0));
    solid(new THREE.ConeGeometry(0.03, 0.022, 6), mul(head, T(0, 0.045, 0)), DARK);
    box(head, DARK, [0.03, 0.006, 0.03], [0, -0.004, 0]);
    light(
      new THREE.SphereGeometry(0.02, 8, 6),
      mul(head, T(0, 0.018, 0)),
      LAMP,
      Math.hypot(x, z),
    );
    spots.push({ x, z, r: 0.07 });
    glows.push({ x: x + lean * 0.06, z, r: 0.36, power: 1 });
  };
  const bench = (x: number, z: number, turn: number) => {
    const base = place(x, z, turn);
    box(base, WOOD, [0.11, 0.008, 0.036], [0, 0.03, 0], { shade: 2.2 });
    box(base, WOOD, [0.11, 0.03, 0.006], [0, 0.04, -0.018], { shade: 2.2 });
    for (const side of [-1, 1]) {
      box(base, DARK, [0.008, 0.03 + SUNK * 0.3, 0.03], [side * 0.045, -SUNK * 0.3, 0]);
    }
    spots.push({ x, z, r: 0.08 });
  };
  for (let i = 0; i < 5; i++) {
    const z = 0.66 + i * 0.5;
    const side = i % 2 ? 1 : -1;
    lamp(roadX(z) + side * 0.2, z, -side);
    if (i % 2 === 0) {
      bench(roadX(z + 0.22) - side * 0.21, z + 0.22, (-side * Math.PI) / 2);
    }
  }
  const movers: Mover[] = [];
  const car = (tint: string) =>
    apart(() => {
      const base = new THREE.Matrix4();
      box(base, tint, [0.07, 0.03, 0.15], [0, 0.014, 0]);
      box(base, tint, [0.062, 0.026, 0.08], [0, 0.044, -0.008], { shade: 0.7 });
      for (const side of [-1, 1]) {
        for (const end of [-1, 1]) {
          solid(
            new THREE.CylinderGeometry(0.014, 0.014, 0.012, 8).rotateZ(Math.PI / 2),
            T(side * 0.036, 0.014, end * 0.045),
            DARK,
          );
        }
        light(
          new THREE.PlaneGeometry(0.016, 0.01),
          T(side * 0.022, 0.032, 0.0755),
          LAMP,
          1.5,
        );
      }
      panel(base, WINDOW, 1.5, 1, -0.008, 0.058, 0.031, [0.06, 0.016]);
      panel(base, WINDOW, 1.5, 3, 0.008, 0.058, 0.031, [0.06, 0.016]);
    });
  movers.push(
    { ...car("#7a2f16"), lane: 0.05, direction: 1, speed: 0.05, phase: 0.1, bob: 0 },
    { ...car("#5d4a36"), lane: -0.05, direction: -1, speed: 0.042, phase: 0.55, bob: 0 },
  );
  // People walking the pavements, and a few standing about.
  const walkers = dense ? 4 : 2;
  for (let i = 0; i < walkers; i++) {
    movers.push({
      ...apart(() => person(new THREE.Matrix4())),
      lane: i % 2 ? 0.15 : -0.15,
      direction: i % 2 ? 1 : -1,
      speed: range(0.012, 0.018),
      phase: (i + random()) / walkers,
      bob: 1,
    });
  }

  // ---- Blocks with a shop on the ground floor ----------------------------
  const blocks = dense ? 6 : 4;
  for (let i = 0; i < blocks; i++) {
    const spot = find(0.33, 0.68, 1.4);
    if (!spot) continue;
    const reach = Math.hypot(spot.x, spot.z);
    const base = place(spot.x, spot.z, Math.atan2(spot.x, spot.z));
    const w = range(0.36, 0.46);
    const d = range(0.3, 0.38);
    const columns = w > 0.41 ? 3 : 2;
    const floors = 2 + Math.floor(random() * 3) - (reach > 1.1 ? 1 : 0);
    const shop = 0.2;
    const storey = 0.21;
    const h = shop + Math.max(1, floors) * storey + 0.03;
    const wall = pick(WALLS);
    const awning = pick(["#8a3a18", "#6a4a20", "#7a2a1a"]);

    box(base, STONE, [w + 0.03, 0.03 + SUNK, d + 0.03], [0, -SUNK, 0], {
      shade: 0.8,
    });
    box(base, wall, [w, h, d], [0, 0, 0], { kind: WALL });
    box(base, TRIM, [w + 0.02, 0.016, d + 0.02], [0, shop - 0.008, 0], {
      shade: 0.7,
    });

    // Shopfront: two wide windows, a door between them and a striped awning.
    for (const side of [-1, 1]) {
      windowAt(base, reach, 0, side * w * 0.28, 0.105, d / 2, [w * 0.3, 0.11]);
    }
    doorAt(base, reach, 0, 0, d / 2, 0.13, pick(DOORS));
    shadows.push({ x: spot.x, z: spot.z, r: 0.3, depth: 0.6 });
    glows.push({ ...groundAt(base, 0, d / 2 + 0.14), r: 0.3, power: 0.8 });
    // Signboard over the awning, with a lit strip.
    box(base, WOOD, [w * 0.56, 0.04, 0.01], [0, shop + 0.012, d / 2], { shade: 1.4 });
    panel(base, WINDOW, reach, 0, 0, shop + 0.032, d / 2 + 0.002, [w * 0.44, 0.012]);
    const stripes = 7;
    for (let k = 0; k < stripes; k++) {
      solid(
        new THREE.BoxGeometry((w + 0.02) / stripes, 0.008, 0.09),
        mul(
          base,
          T(((k + 0.5) / stripes - 0.5) * (w + 0.02), shop - 0.04, d / 2 + 0.04),
          RX(0.42),
        ),
        k % 2 ? TRIM : awning,
      );
    }

    for (let floor = 0; floor < Math.max(1, floors); floor++) {
      const y = shop + floor * storey;
      box(base, TRIM, [w + 0.014, 0.01, d + 0.014], [0, y + storey - 0.02, 0], {
        shade: 0.65,
      });
      for (let face = 0; face < 4; face++) {
        const wide = face % 2 === 0 ? w : d;
        const out = (face % 2 === 0 ? d : w) / 2;
        const count = face % 2 === 0 ? columns : 2;
        for (let column = 0; column < count; column++) {
          const along = ((column + 0.5) / count - 0.5) * wide * 0.88;
          windowAt(base, reach, face, along, y + 0.1, out, [
            (wide * 0.46) / count,
            0.1,
          ]);
          // A balcony under the middle windows of the front.
          if (face === 0 && floor > 0 && column === Math.floor(count / 2)) {
            const ledge = onWall(base, 0, along, y + 0.03, out);
            box(ledge, STONE, [0.12, 0.008, 0.045], [0, 0, 0.022]);
            box(ledge, DARK, [0.12, 0.03, 0.004], [0, 0.008, 0.043], {
              shade: 1.6,
            });
          }
        }
      }
    }

    // Roof: a parapet, a stair hut, a water tank and an aerial.
    for (const side of [-1, 1]) {
      box(base, wall, [w + 0.02, 0.04, 0.016], [0, h, side * (d / 2)], {
        shade: 0.8,
      });
      box(base, wall, [0.016, 0.04, d + 0.02], [side * (w / 2), h, 0], {
        shade: 0.8,
      });
    }
    box(base, wall, [0.11, 0.09, 0.1], [w * 0.2, h, -d * 0.16], {
      shade: 0.85,
      kind: WALL,
    });
    box(base, DARK, [0.13, 0.01, 0.12], [w * 0.2, h + 0.09, -d * 0.16]);
    const tank = mul(base, T(-w * 0.22, h, d * 0.1));
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        box(tank, DARK, [0.006, 0.04, 0.006], [sx * 0.025, 0, sz * 0.025]);
      }
    }
    solid(
      new THREE.CylinderGeometry(0.04, 0.04, 0.06, 8),
      mul(tank, T(0, 0.07, 0)),
      WOOD,
      { shade: 2.4 },
    );
    solid(new THREE.ConeGeometry(0.046, 0.024, 8), mul(tank, T(0, 0.112, 0)), DARK);
    solid(
      new THREE.CylinderGeometry(0.003, 0.003, 0.16, 4),
      mul(base, T(w * 0.34, h + 0.08, d * 0.3)),
      DARK,
      { shade: 2 },
    );
    box(base, DARK, [0.05, 0.004, 0.004], [w * 0.34, h + 0.13, d * 0.3], {
      shade: 2,
    });
    roofs.push({ x: spot.x, y: hillY(spot.x, spot.z) + h + 0.04, z: spot.z });
  }

  // ---- Chapel -------------------------------------------------------------
  const yard = find(0.44, 1.55, 2.3);
  if (yard) {
    const reach = Math.hypot(yard.x, yard.z);
    const base = place(yard.x, yard.z, Math.atan2(yard.x, yard.z));
    const w = 0.32;
    const d = 0.52;
    const h = 0.32;
    const rise = 0.3;
    box(base, STONE, [w + 0.04, 0.03 + SUNK, d + 0.04], [0, -SUNK, 0], { shade: 0.8 });
    box(base, CHAPEL, [w, h, d], [0, 0, 0], { kind: WALL });
    gableWall(base, w, d, rise, h, CHAPEL);
    pitchedRoof(base, w, d + 0.08, rise, h, ROOFS[3]);
    for (const face of [1, 3]) {
      for (const along of [-0.16, 0, 0.16]) {
        windowAt(base, reach, face, along, 0.17, w / 2, [0.045, 0.17]);
        // Buttresses between the windows.
        box(onWall(base, face, along + 0.08, 0, w / 2), STONE, [0.03, h * 0.8, 0.03], [0, 0, 0]);
      }
    }
    windowAt(base, reach, 2, 0, 0.3, d / 2, [0.07, 0.2]);
    // Bell tower at the front, with a spire and a cross.
    const steeple = mul(base, T(0, 0, d / 2 + 0.06));
    box(steeple, STONE, [0.2, 0.03 + SUNK, 0.2], [0, -SUNK, 0], { shade: 0.8 });
    box(steeple, CHAPEL, [0.17, 0.66, 0.17], [0, 0, 0], { kind: WALL, shade: 0.95 });
    box(steeple, TRIM, [0.2, 0.02, 0.2], [0, 0.46, 0], { shade: 0.7 });
    box(steeple, TRIM, [0.2, 0.02, 0.2], [0, 0.66, 0], { shade: 0.7 });
    const cap = new THREE.ConeGeometry(0.14, 0.34, 4, 1);
    cap.rotateY(Math.PI / 4);
    solid(cap, mul(steeple, T(0, 0.85, 0)), ROOFS[3], { kind: ROOF });
    box(steeple, TRIM, [0.008, 0.08, 0.008], [0, 1.01, 0], { shade: 1.3 });
    box(steeple, TRIM, [0.04, 0.008, 0.008], [0, 1.06, 0], { shade: 1.3 });
    doorAt(steeple, reach, 0, 0, 0.085, 0.16, DOORS[1]);
    for (const face of [0, 1, 3]) {
      windowAt(steeple, reach, face, 0, 0.56, 0.085, [0.05, 0.1]);
    }
    windowAt(steeple, reach, 0, 0, 0.34, 0.085, [0.05, 0.08]);
    shadows.push({ x: yard.x, z: yard.z, r: 0.38, depth: 0.6 });
  }

  // ---- Houses with gardens -----------------------------------------------
  const houses = dense ? 13 : 8;
  for (let i = 0; i < houses; i++) {
    const spot = find(0.39, 1.1, TOWN_RADIUS);
    if (!spot) continue;
    const reach = Math.hypot(spot.x, spot.z);
    const turn = Math.atan2(spot.x, spot.z) + range(-0.5, 0.5);
    const base = place(spot.x, spot.z, turn);
    const upstairs = random() > 0.55;
    const wing = random() > 0.5;
    const w = range(0.36, 0.46);
    const d = range(0.4, 0.52);
    const h = upstairs ? range(0.44, 0.5) : range(0.25, 0.3);
    const rise = range(0.18, 0.24);
    const wall = pick(WALLS);
    const roof = pick(ROOFS);
    const shutters = pick(SHUTTERS);
    const front = d / 2;

    box(base, STONE, [w + 0.03, 0.03 + SUNK, d + 0.03], [0, -SUNK, 0], {
      shade: 0.8,
    });
    box(base, wall, [w, h, d], [0, 0, 0], { kind: WALL });
    gableWall(base, w, d, rise, h, wall);
    pitchedRoof(base, w, d + 0.1, rise, h, roof);
    if (upstairs) {
      box(base, TRIM, [w + 0.012, 0.012, d + 0.012], [0, 0.235, 0], {
        shade: 0.65,
      });
    }

    // Chimney, with a cap.
    const stack = h + rise * 0.3;
    box(base, STONE, [0.055, rise * 0.75 + 0.06, 0.055], [w * 0.24, stack, -d * 0.2], {
      kind: WALL,
    });
    box(base, DARK, [0.07, 0.012, 0.07], [w * 0.24, stack + rise * 0.75 + 0.06, -d * 0.2], {
      shade: 1.6,
    });
    const flue = new THREE.Vector3(
      w * 0.24,
      stack + rise * 0.75 + 0.08,
      -d * 0.2,
    ).applyMatrix4(base);
    chimneys.push({ x: flue.x, y: flue.y, z: flue.z });
    shadows.push({ x: spot.x, z: spot.z, r: 0.34, depth: 0.55 });

    // A dormer window in the roof of some houses.
    if (random() > 0.5) {
      const dormer = mul(base, T(-w * 0.27, h + rise * 0.28, d * 0.1));
      box(dormer, wall, [0.085, 0.075, 0.08], [0, 0, 0], { kind: WALL });
      solid(
        new THREE.BoxGeometry(0.11, 0.01, 0.1),
        mul(dormer, T(-0.004, 0.082, 0), RZ(0.3)),
        roof,
        { kind: ROOF },
      );
      windowAt(dormer, reach, 3, 0, 0.04, 0.0425, [0.04, 0.04]);
    }

    // Front: door and a window. Back: two windows. Attic window in each gable.
    const sill = 0.16;
    doorAt(base, reach, 0, -w * 0.2, front, 0.15, pick(DOORS));
    windowAt(base, reach, 0, w * 0.18, sill, front, [0.09, 0.09], shutters, random() > 0.4);
    for (const along of [-w * 0.2, w * 0.2]) {
      windowAt(base, reach, 2, along, sill, front, [0.09, 0.09], shutters, random() > 0.6);
    }
    for (const face of [0, 2]) {
      if (upstairs) {
        for (const along of [-w * 0.2, w * 0.2]) {
          windowAt(base, reach, face, along, 0.36, front, [0.08, 0.09], shutters);
        }
      }
      windowAt(base, reach, face, 0, h + rise * 0.36, front, [0.05, 0.05]);
    }
    for (const face of wing ? [3] : [1, 3]) {
      for (const along of [-d * 0.24, d * 0.24]) {
        windowAt(base, reach, face, along, sill, w / 2, [0.09, 0.09]);
        if (upstairs) {
          windowAt(base, reach, face, along, 0.36, w / 2, [0.08, 0.09]);
        }
      }
    }

    // A lean-to on one side of some houses.
    if (wing) {
      const ww = w * 0.5;
      const wd = d * 0.62;
      const wh = 0.2;
      const side = mul(base, T(w / 2 + ww / 2, 0, -d * 0.08));
      box(side, STONE, [ww + 0.02, 0.03 + SUNK, wd + 0.02], [0, -SUNK, 0], {
        shade: 0.8,
      });
      box(side, wall, [ww, wh, wd], [0, 0, 0], { kind: WALL, shade: 0.94 });
      const tilt = Math.atan2(0.09, ww);
      const run = (ww + 0.06) / Math.cos(tilt);
      solid(
        new THREE.BoxGeometry(run, 0.018, wd + 0.06),
        mul(
          side,
          T(-ww / 2 + (Math.cos(tilt) * run) / 2, wh + 0.1 - (Math.sin(tilt) * run) / 2, 0),
          RZ(-tilt),
        ),
        roof,
        { kind: ROOF },
      );
      windowAt(side, reach, 0, 0, 0.12, wd / 2, [0.1, 0.08], shutters);
      windowAt(side, reach, 1, 0, 0.12, ww / 2, [0.09, 0.08]);
    }

    // Garden: a picket fence with a gap at the door, and a few bushes.
    if (random() > 0.35) {
      const edge = front + 0.15;
      const span = w + 0.12;
      const pickets = Math.round(span / 0.034);
      for (let k = 0; k <= pickets; k++) {
        const x = -span / 2 + (k / pickets) * span;
        if (Math.abs(x + w * 0.2) < 0.055) continue;
        box(base, TRIM, [0.009, 0.05 + 0.12, 0.007], [x, -0.12, edge], {
          shade: 0.85,
        });
      }
      const gapLeft = -w * 0.2 - 0.055;
      const gapRight = -w * 0.2 + 0.055;
      for (const [from, to] of [
        [-span / 2, gapLeft],
        [gapRight, span / 2],
      ]) {
        if (to - from < 0.03) continue;
        box(base, TRIM, [to - from, 0.007, 0.005], [(from + to) / 2, 0.026, edge - 0.005], {
          shade: 0.7,
        });
      }
    }
    for (const side of [-1, 1]) {
      if (random() > 0.3) {
        const size = range(0.04, 0.06);
        clump(
          mul(base, T(side * (w / 2 - 0.02), size * 0.5, front + 0.06), RY(random() * 3)),
          size,
          HEDGE,
          range(0.85, 1.2),
        );
      }
    }
    roofs.push({ x: spot.x, y: hillY(spot.x, spot.z) + h + rise, z: spot.z });
  }

  // ---- Trees and bushes ---------------------------------------------------
  const trees = dense ? 30 : 15;
  for (let i = 0; i < trees; i++) {
    const spot = find(0.13, 0.62, 3.5);
    if (!spot) continue;
    const base = place(spot.x, spot.z, random() * Math.PI * 2);
    const sort = random();
    shadows.push({ x: spot.x, z: spot.z, r: 0.17, depth: 0.45 });

    if (sort < 0.3) {
      // Fir: a short trunk and four tiers of branches.
      const size = range(0.1, 0.14);
      const tint = pick(PINES);
      solid(
        new THREE.CylinderGeometry(0.012, 0.018, 0.14 + SUNK * 0.4, 6),
        mul(base, T(0, 0.07 - SUNK * 0.2, 0)),
        WOOD,
        { shade: 1.8 },
      );
      for (let tier = 0; tier < 4; tier++) {
        const r = size * (1 - tier * 0.2);
        solid(
          new THREE.ConeGeometry(r, size * 1.25, 8, 1),
          mul(base, T(0, 0.14 + tier * size * 0.62, 0), RY(tier * 0.4)),
          tint,
          { kind: LEAF, shade: 0.9 + tier * 0.1, fade: 0.3 },
        );
      }
      continue;
    }

    const tall = sort > 0.85;
    const size = tall ? range(0.08, 0.1) : range(0.11, 0.17);
    const trunk = tall ? 0.2 : range(0.16, 0.24);
    const tint = pick(LEAVES);
    solid(
      new THREE.CylinderGeometry(0.012, 0.022, trunk + SUNK * 0.4, 6),
      mul(base, T(0, trunk / 2 - SUNK * 0.2, 0)),
      WOOD,
      { shade: 1.8 },
    );

    if (tall) {
      // Poplar: one tall, narrow crown.
      const crown = lumpy(new THREE.IcosahedronGeometry(size, 1), 0.2, random() * 20);
      crown.scale(0.8, 2.3, 0.8);
      solid(crown, mul(base, T(0, trunk + size * 1.5, 0)), tint, {
        kind: LEAF,
        fade: 0.4,
      });
      continue;
    }

    // Round tree: two branches and a crown built from several clumps.
    for (const side of [-1, 1]) {
      solid(
        new THREE.CylinderGeometry(0.006, 0.009, size, 5),
        mul(base, T(side * size * 0.26, trunk + size * 0.12, 0), RZ(-side * 0.7)),
        WOOD,
        { shade: 1.8 },
      );
    }
    clump(mul(base, T(0, trunk + size * 0.75, 0)), size, tint, 1);
    const parts = 3 + Math.floor(random() * 2);
    for (let k = 0; k < parts; k++) {
      const angle = (k / parts) * Math.PI * 2 + random();
      clump(
        mul(
          base,
          T(
            Math.cos(angle) * size * 0.62,
            trunk + size * range(0.35, 0.7),
            Math.sin(angle) * size * 0.62,
          ),
        ),
        size * range(0.55, 0.72),
        tint,
        range(0.8, 1.15),
      );
    }
    clump(mul(base, T(size * 0.1, trunk + size * 1.4, 0)), size * 0.6, tint, 1.15);
  }
  const bushes = dense ? 16 : 8;
  for (let i = 0; i < bushes; i++) {
    const spot = find(0.07, 0.6, 3.3);
    if (!spot) continue;
    const size = range(0.04, 0.075);
    clump(
      mul(place(spot.x, spot.z, random() * 3), T(0, size * 0.45, 0)),
      size,
      random() > 0.5 ? HEDGE : pick(LEAVES),
      range(0.85, 1.15),
    );
  }

  // ---- Rocks and people standing about -----------------------------------
  const rocks = dense ? 12 : 6;
  for (let i = 0; i < rocks; i++) {
    const spot = find(0.06, 0.9, 3.6);
    if (!spot) continue;
    const size = range(0.03, 0.07);
    const stone = lumpy(new THREE.IcosahedronGeometry(size, 0), 0.3, random() * 20);
    stone.scale(1, 0.65, 1);
    solid(stone, mul(place(spot.x, spot.z, random() * 3), T(0, size * 0.25, 0)), ROCK, {
      shade: range(0.8, 1.3),
    });
  }
  const standing = dense ? 7 : 3;
  for (let i = 0; i < standing; i++) {
    const spot = find(0.04, 0.55, 2.3);
    if (spot) person(place(spot.x, spot.z, random() * Math.PI * 2));
  }

  // ---- Ground map: shadows fall away from the tower, light pools by lamps --
  const pixels = new Uint8Array(MAP_SIZE * MAP_SIZE * 4);
  const splat = (
    x: number,
    z: number,
    r: number,
    amount: number,
    channel: number,
  ) => {
    const toPixel = MAP_SIZE / (HILL_RADIUS * 2);
    const cx = (x + HILL_RADIUS) * toPixel;
    const cz = (z + HILL_RADIUS) * toPixel;
    const pr = r * toPixel;
    const from = (v: number) => Math.max(0, Math.floor(v - pr));
    const to = (v: number) => Math.min(MAP_SIZE - 1, Math.ceil(v + pr));
    for (let pz = from(cz); pz <= to(cz); pz++) {
      for (let px = from(cx); px <= to(cx); px++) {
        const fall = 1 - Math.hypot(px - cx, pz - cz) / pr;
        if (fall <= 0) continue;
        const at = (pz * MAP_SIZE + px) * 4 + channel;
        const add = amount * fall * fall * (3 - 2 * fall);
        pixels[at] = 255 - (255 - pixels[at]) * (1 - add);
      }
    }
  };
  for (const shadow of shadows) {
    // Pushed a little away from the tower, where the bulb hangs.
    const reach = Math.hypot(shadow.x, shadow.z) || 1;
    const push = 1 + (shadow.r * 0.45) / reach;
    splat(shadow.x * push, shadow.z * push, shadow.r * 1.25, shadow.depth, 0);
  }
  for (const glow of glows) splat(glow.x, glow.z, glow.r, glow.power, 1);
  const groundMap = new THREE.DataTexture(pixels, MAP_SIZE, MAP_SIZE);
  groundMap.magFilter = THREE.LinearFilter;
  groundMap.minFilter = THREE.LinearFilter;
  groundMap.needsUpdate = true;

  // Six rooftops spaced evenly around the tower are connected, and an icon
  // floats above each. Icons alternate between two heights so the ones at
  // the front never sit on top of the ones at the back.
  const found: Hub[] = [];
  const icons: Hub[] = [];
  for (let i = 0; i < SECTORS; i++) {
    const angle = ((i + 0.5) / SECTORS) * Math.PI * 2;
    const tx = Math.cos(angle) * HUB_RING;
    const tz = Math.sin(angle) * HUB_RING;
    let best: Hub | null = null;
    let nearest = Infinity;
    for (const roof of roofs) {
      if (found.includes(roof)) continue;
      const gap = Math.hypot(roof.x - tx, roof.z - tz);
      if (gap < nearest) {
        nearest = gap;
        best = roof;
      }
    }
    if (!best) continue;
    found.push(best);
    icons.push({
      x: Math.cos(angle) * ICON_RING,
      y: i % 2 ? 1.7 : 1.15,
      z: Math.sin(angle) * ICON_RING,
    });
  }

  // A glowing node on the tower and on each connected rooftop
  for (const hub of [towerTop, ...found]) {
    light(
      new THREE.SphereGeometry(0.03, 10, 8),
      T(hub.x, hub.y + 0.03, hub.z),
      NODE,
      0,
    );
  }

  return {
    solids: mergeGeometries(solids),
    lights: mergeGeometries(lights),
    towerTop,
    hubs: found,
    icons,
    radius: TOWN_RADIUS,
    movers,
    chimneys,
    groundMap,
  };
}
