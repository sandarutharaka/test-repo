"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import gsap from "gsap";
import * as THREE from "three";
import { bulbLight, bulbStore } from "@/lib/bulbStore";
import { GLOW_CENTER_Y } from "../rig";
import {
  CITY_SCALE,
  CITY_Y,
  HILL_HEIGHT,
  HILL_RADIUS,
  ROAD_END,
  ROAD_START,
  buildTown,
  cityLabels,
  cityState,
  cityUniforms,
  hillY,
  roadX,
  type Hub,
  type Mover,
  type TownData,
} from "./cityRig";
import {
  coneFragment,
  coneVertex,
  hillFragment,
  hillVertex,
  lightFragment,
  lightVertex,
  linkFragment,
  plainVertex,
  smokeFragment,
  smokeVertex,
  solidFragment,
  solidVertex,
  sparkFragment,
  sparkVertex,
} from "./shaders";

const { clamp, damp, lerp, smoothstep } = THREE.MathUtils;

/** Distance from the hilltop up to the centre of the bulb. */
const CONE_HEIGHT = (GLOW_CENTER_Y - CITY_Y) / CITY_SCALE;
const SPARKS = 60;
/** Puffs of smoke in the air above each chimney at any moment. */
const PUFFS = 3;
/** How far the town turns for each pixel it is dragged. */
const DRAG_TURN = 0.006;
const projected = new THREE.Vector3();

/** Turning the town by hand. Plain values, read every frame. */
const drag = { yaw: 0, velocity: 0, active: false, lastX: 0, lastTime: 0 };

const grab = (event: ThreeEvent<PointerEvent>) => {
  event.stopPropagation();
  (event.target as Element).setPointerCapture(event.pointerId);
  drag.active = true;
  drag.velocity = 0;
  drag.lastX = event.nativeEvent.clientX;
  drag.lastTime = event.nativeEvent.timeStamp;
  document.body.style.cursor = "grabbing";
};
const pull = (event: ThreeEvent<PointerEvent>) => {
  if (!drag.active) return;
  const { clientX, timeStamp } = event.nativeEvent;
  const turn = (clientX - drag.lastX) * DRAG_TURN;
  const seconds = Math.max(0.008, (timeStamp - drag.lastTime) / 1000);
  drag.yaw += turn;
  // Remembered so the town keeps turning for a moment after it is let go.
  drag.velocity = lerp(drag.velocity, turn / seconds, 0.5);
  drag.lastX = clientX;
  drag.lastTime = timeStamp;
};
const release = (event: ThreeEvent<PointerEvent>) => {
  if (!drag.active) return;
  drag.active = false;
  (event.target as Element).releasePointerCapture(event.pointerId);
  document.body.style.cursor = "grab";
};

const GLOW = {
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
} as const;

/** One arcing tube per link: tower to each hub, and each hub to the next. */
function buildLinkGeometries(town: TownData) {
  const pairs: [Hub, Hub][] = [];
  town.hubs.forEach((hub, index) => {
    pairs.push([town.towerTop, hub]);
    if (town.hubs.length > 2) {
      pairs.push([hub, town.hubs[(index + 1) % town.hubs.length]]);
    }
  });

  const arcs = pairs.map(([a, b], index) => {
    const start = new THREE.Vector3(a.x, a.y + 0.03, a.z);
    const end = new THREE.Vector3(b.x, b.y + 0.03, b.z);
    const mid = start.clone().lerp(end, 0.5);
    mid.y = Math.max(start.y, end.y) + 0.3 + start.distanceTo(end) * 0.22;

    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    const geometry = new THREE.TubeGeometry(curve, 40, 0.007, 5, false);

    // uv.y is unused around the tube, so it carries the pulse phase instead.
    const uv = geometry.getAttribute("uv");
    const phase = (index * 0.37) % 1;
    for (let i = 0; i < uv.count; i++) uv.setY(i, phase);
    return geometry;
  });

  // A straight stem from each connected rooftop up to its icon.
  const stems = town.hubs.map((hub, index) => {
    const icon = town.icons[index];
    const curve = new THREE.LineCurve3(
      new THREE.Vector3(hub.x, hub.y + 0.03, hub.z),
      new THREE.Vector3(icon.x, icon.y - 0.16, icon.z),
    );
    const geometry = new THREE.TubeGeometry(curve, 8, 0.005, 4, false);
    const uv = geometry.getAttribute("uv");
    const phase = (index * 0.53) % 1;
    for (let i = 0; i < uv.count; i++) uv.setY(i, phase);
    return geometry;
  });

  return [...arcs, ...stems];
}

/** Spark start points, spread over the town on a golden-angle spiral. */
function buildSparkGeometry(town: TownData) {
  const positions = new Float32Array(SPARKS * 3);
  const seeds = new Float32Array(SPARKS);
  for (let i = 0; i < SPARKS; i++) {
    const r = Math.sqrt((i + 0.5) / SPARKS) * town.radius * 0.85;
    const angle = i * 2.39996;
    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r;
    positions[i * 3] = x;
    positions[i * 3 + 1] = hillY(x, z) + 0.1;
    positions[i * 3 + 2] = z;
    seeds[i] = (i * 0.618034) % 1;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
  return geometry;
}

/** One puff start point per chimney, several times over. */
function buildSmokeGeometry(town: TownData) {
  const count = town.chimneys.length * PUFFS;
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  town.chimneys.forEach((chimney, index) => {
    for (let puff = 0; puff < PUFFS; puff++) {
      const at = index * PUFFS + puff;
      positions[at * 3] = chimney.x;
      positions[at * 3 + 1] = chimney.y;
      positions[at * 3 + 2] = chimney.z;
      seeds[at] = (index * 0.37 + puff / PUFFS) % 1;
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
  return geometry;
}

/** A car or a person that follows the road up or down the hill. */
function Traveller({ mover, still }: { mover: Mover; still: boolean }) {
  const body = useRef<THREE.Group>(null);
  // Its own copy of uLocal, so the shader lights it where it is on the hill.
  const uniforms = useMemo(
    () => ({ ...cityUniforms, uLocal: { value: new THREE.Matrix4() } }),
    [],
  );

  useEffect(
    () => () => {
      mover.solids.dispose();
      mover.lights?.dispose();
    },
    [mover],
  );

  useFrame(({ clock }) => {
    const node = body.current;
    if (!node) return;
    const t = still ? 0 : clock.elapsedTime;
    const trip = (mover.phase + t * mover.speed) % 1;
    const along = mover.direction > 0 ? trip : 1 - trip;
    const z = lerp(ROAD_START, ROAD_END, along);
    const ahead = z + mover.direction * 0.05;
    const x = roadX(z) + mover.lane;
    const aheadX = roadX(ahead) + mover.lane;
    const y = hillY(x, z);
    const drop = y - hillY(aheadX, ahead);
    const run = Math.hypot(aheadX - x, ahead - z);
    const step = mover.bob * Math.abs(Math.sin(t * 9 + mover.phase * 20)) * 0.006;

    node.position.set(x, y + step, z);
    node.rotation.set(
      Math.atan2(drop, run),
      Math.atan2(aheadX - x, ahead - z),
      0,
      "YXZ",
    );
    // Shrinks away at either end of the road instead of popping.
    node.scale.setScalar(
      smoothstep(trip, 0, 0.05) * (1 - smoothstep(trip, 0.95, 1)) + 1e-4,
    );
    node.updateMatrix();
    uniforms.uLocal.value.copy(node.matrix);
  });

  return (
    <group ref={body}>
      <mesh geometry={mover.solids} frustumCulled={false} renderOrder={-3}>
        <shaderMaterial
          args={[
            {
              uniforms,
              vertexShader: solidVertex,
              fragmentShader: solidFragment,
            },
          ]}
        />
      </mesh>
      {mover.lights && (
        <mesh geometry={mover.lights} frustumCulled={false} renderOrder={-3}>
          <shaderMaterial
            args={[
              {
                uniforms: cityUniforms,
                vertexShader: lightVertex,
                fragmentShader: lightFragment,
              },
            ]}
          />
        </mesh>
      )}
    </group>
  );
}

interface CitySceneProps {
  /** Fewer buildings and trees when false, for low-power devices. */
  dense: boolean;
}

/**
 * The town under the hero bulb. Switching the bulb on sends a ring of light
 * out from the clock tower, switches the windows and street lamps on and then
 * connects the rooftops; switching it off puts the town back to sleep.
 */
export function CityScene({ dense }: CitySceneProps) {
  const town = useMemo(() => buildTown(dense), [dense]);
  const links = useMemo(() => buildLinkGeometries(town), [town]);
  const sparks = useMemo(() => buildSparkGeometry(town), [town]);
  const smoke = useMemo(() => buildSmokeGeometry(town), [town]);

  const reducedMotion = useMemo(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );
  const group = useRef<THREE.Group>(null);

  // The bulb's switch drives the city: a slow build when it comes on,
  // a quick fade when it goes off.
  useEffect(() => {
    const follow = () => {
      const on = bulbStore.getSnapshot();
      gsap.to(cityState, {
        progress: on ? 1 : 0,
        duration: reducedMotion ? 0.01 : on ? 6.5 : 1.3,
        ease: on ? "sine.inOut" : "power2.out",
        overwrite: true,
      });
    };
    follow();
    const unsubscribe = bulbStore.subscribe(follow);

    return () => {
      unsubscribe();
      gsap.killTweensOf(cityState);
      cityState.progress = 0;
    };
  }, [reducedMotion]);

  useEffect(
    () => () => {
      town.solids.dispose();
      town.lights.dispose();
      town.groundMap.dispose();
      sparks.dispose();
      smoke.dispose();
      links.forEach((link) => link.dispose());
      document.body.style.cursor = "";
    },
    [town, sparks, smoke, links],
  );

  useFrame(({ clock, camera, size, viewport }, delta) => {
    const p = clamp(cityState.progress, 0, 1);
    const t = reducedMotion ? 0 : clock.elapsedTime;
    const u = cityUniforms;
    const smart = smoothstep(p, 0.6, 0.92);

    u.uTime.value = t;
    u.uProgress.value = p;
    u.uLight.value = lerp(0, HILL_RADIUS * 1.3, smoothstep(p, 0.02, 0.62));
    u.uSmart.value = smart;
    u.uBulb.value = Math.min(1.2, bulbLight.intensity);
    u.uScale.value = 60 * viewport.dpr * (size.height / 800);
    u.uLamp.value.set(0, CONE_HEIGHT, 0);
    u.uMap.value = town.groundMap;

    const root = group.current;
    if (!root) return;
    // Turns gently from side to side on its own, and all the way round when
    // dragged: it coasts to a stop after it is let go.
    if (!drag.active) {
      const dt = Math.min(delta, 0.1);
      drag.yaw += drag.velocity * dt;
      drag.velocity = damp(drag.velocity, 0, 3, dt);
    }
    root.rotation.y = 0.42 + Math.sin(t * 0.11) * 0.26 + drag.yaw;
    root.updateMatrixWorld();

    // Icons are plain HTML beside the canvas: pin each above its rooftop.
    cityLabels.forEach((label, index) => {
      const icon = town.icons[index];
      if (!label) return;
      if (!icon) {
        label.style.opacity = "0";
        return;
      }
      const bob = Math.sin(t * 0.9 + index * 1.7) * 0.03;
      projected.set(icon.x, icon.y + bob, icon.z);
      root.localToWorld(projected).project(camera);
      const x = (projected.x * 0.5 + 0.5) * size.width;
      const y = (-projected.y * 0.5 + 0.5) * size.height;
      const shown = smoothstep(smart, index * 0.1, 0.5 + index * 0.1);
      label.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) scale(${(0.7 + 0.3 * shown).toFixed(3)})`;
      label.style.opacity = shown.toFixed(3);
    });
  });

  return (
    <group ref={group} position={[0, CITY_Y, 0]} scale={CITY_SCALE}>
      <mesh
        position-y={-HILL_HEIGHT}
        scale={[HILL_RADIUS, HILL_HEIGHT, HILL_RADIUS]}
        renderOrder={-4}
      >
        <sphereGeometry args={[1, 72, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <shaderMaterial
          args={[
            {
              uniforms: cityUniforms,
              vertexShader: hillVertex,
              fragmentShader: hillFragment,
              transparent: true,
            },
          ]}
        />
      </mesh>

      {/* Unseen handle: press and drag anywhere on the town to turn it. */}
      <mesh
        position-y={0.75}
        onPointerDown={grab}
        onPointerMove={pull}
        onPointerUp={release}
        onPointerCancel={release}
        onPointerOver={() => {
          if (!drag.active) document.body.style.cursor = "grab";
        }}
        onPointerOut={() => {
          if (!drag.active) document.body.style.cursor = "";
        }}
      >
        <cylinderGeometry
          args={[HILL_RADIUS * 0.8, HILL_RADIUS * 0.9, 2.5, 20]}
        />
        <meshBasicMaterial
          transparent
          opacity={0}
          depthWrite={false}
          colorWrite={false}
        />
      </mesh>

      {town.movers.map((mover, index) => (
        <Traveller key={index} mover={mover} still={reducedMotion} />
      ))}

      <points geometry={smoke} frustumCulled={false} renderOrder={-2}>
        <shaderMaterial
          args={[
            {
              uniforms: cityUniforms,
              vertexShader: smokeVertex,
              fragmentShader: smokeFragment,
              transparent: true,
              depthWrite: false,
            },
          ]}
        />
      </points>

      <mesh geometry={town.solids} frustumCulled={false} renderOrder={-3}>
        <shaderMaterial
          args={[
            {
              uniforms: cityUniforms,
              vertexShader: solidVertex,
              fragmentShader: solidFragment,
            },
          ]}
        />
      </mesh>

      <mesh geometry={town.lights} frustumCulled={false} renderOrder={-3}>
        <shaderMaterial
          args={[
            {
              uniforms: cityUniforms,
              vertexShader: lightVertex,
              fragmentShader: lightFragment,
            },
          ]}
        />
      </mesh>

      {links.map((geometry, index) => (
        <mesh
          key={index}
          geometry={geometry}
          frustumCulled={false}
          renderOrder={-2}
        >
          <shaderMaterial
            args={[
              {
                uniforms: cityUniforms,
                vertexShader: plainVertex,
                fragmentShader: linkFragment,
                ...GLOW,
              },
            ]}
          />
        </mesh>
      ))}

      <points geometry={sparks} frustumCulled={false} renderOrder={-2}>
        <shaderMaterial
          args={[
            {
              uniforms: cityUniforms,
              vertexShader: sparkVertex,
              fragmentShader: sparkFragment,
              ...GLOW,
            },
          ]}
        />
      </points>

      {/* Light falling from the bulb onto the town */}
      <mesh position-y={CONE_HEIGHT / 2} renderOrder={-1}>
        <cylinderGeometry
          args={[0.3, town.radius * 0.9, CONE_HEIGHT, 48, 1, true]}
        />
        <shaderMaterial
          args={[
            {
              uniforms: cityUniforms,
              vertexShader: coneVertex,
              fragmentShader: coneFragment,
              side: THREE.DoubleSide,
              ...GLOW,
            },
          ]}
        />
      </mesh>
    </group>
  );
}
