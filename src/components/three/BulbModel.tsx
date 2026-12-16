"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { bulbLight, pullCord, pushBulb } from "@/lib/bulbStore";
import {
  CORD_LENGTH,
  CORD_TOP,
  CORD_X,
  GLOW_CENTER_Y,
  PIVOT_Y,
  attachCord,
  attachCordHandle,
  attachCordLine,
  attachGlass,
  attachHalo,
  attachRim,
  attachSpin,
  attachSwing,
  attachTube,
} from "./rig";

/**
 * Glass silhouette as [radius, y] pairs, from the tip of the globe up to the
 * neck. y = 0 is where the glass meets the socket; the bulb hangs downward.
 */
const GLASS_PROFILE: Array<[number, number]> = [
  [0.0, -2.25],
  [0.278, -2.2],
  [0.53, -2.05],
  [0.729, -1.78],
  [0.8, -1.45],
  [0.74, -1.12],
  [0.56, -0.8],
  [0.34, -0.44],
  [0.275, -0.16],
  [0.27, 0.03],
];

/** Matte socket with three machined grooves and a cable grip, bottom to top. */
const SOCKET_PROFILE: Array<[number, number]> = [
  [0.0, -0.012],
  [0.335, -0.012],
  [0.347, 0.0],
  [0.347, 0.072],
  [0.332, 0.088],
  [0.3, 0.092],
  [0.3, 0.17],
  [0.284, 0.184],
  [0.284, 0.202],
  [0.3, 0.216],
  [0.3, 0.272],
  [0.284, 0.286],
  [0.284, 0.304],
  [0.3, 0.318],
  [0.3, 0.374],
  [0.284, 0.388],
  [0.284, 0.406],
  [0.3, 0.42],
  [0.3, 0.6],
  [0.282, 0.66],
  [0.2, 0.722],
  [0.1, 0.75],
  [0.076, 0.762],
  [0.076, 0.92],
  [0.06, 0.95],
  [0.0, 0.95],
];

/** Adds light to the frame without changing the canvas alpha underneath. */
const ADDITIVE = {
  transparent: true,
  depthWrite: false,
  premultipliedAlpha: true,
  blending: THREE.CustomBlending,
  blendEquation: THREE.AddEquation,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneFactor,
  blendSrcAlpha: THREE.ZeroFactor,
  blendDstAlpha: THREE.OneFactor,
} as const;

const RIM_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const RIM_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float facing = abs(dot(normalize(vNormal), normalize(vView)));
    float rim = pow(1.0 - facing, 2.4);
    gl_FragColor = vec4(uColor * rim * uIntensity, 1.0);
  }
`;

function buildGeometry() {
  // Glass: smooth the profile, then revolve it.
  const glassCurve = new THREE.SplineCurve(
    GLASS_PROFILE.map(([r, y]) => new THREE.Vector2(r, y)),
  );
  const glassPoints = glassCurve.getPoints(44);
  glassPoints.forEach((point) => {
    point.x = Math.max(0, point.x);
  });
  glassPoints[0].x = 0;
  const glass = new THREE.LatheGeometry(glassPoints, 64);

  const socket = new THREE.LatheGeometry(
    SOCKET_PROFILE.map(([r, y]) => new THREE.Vector2(r, y)),
    56,
  );

  // Neon tube: one continuous loop tracing the silhouette just inside the
  // glass, down one side, around the globe and back up the other.
  const inner = GLASS_PROFILE.slice(1).map(
    ([r, y]) => [r * 0.8, y * 0.94] as const,
  );
  const tip = GLASS_PROFILE[0][1] * 0.94;
  const path = [
    new THREE.Vector3(-0.216, 0.34, 0),
    ...[...inner].reverse().map(([r, y]) => new THREE.Vector3(-r, y, 0)),
    new THREE.Vector3(0, tip, 0),
    ...inner.map(([r, y]) => new THREE.Vector3(r, y, 0)),
    new THREE.Vector3(0.216, 0.34, 0),
  ];
  const tubeCurve = new THREE.CatmullRomCurve3(path, false, "centripetal");
  const tube = new THREE.TubeGeometry(tubeCurve, 180, 0.036, 12, false);

  const cableLength = PIVOT_Y - 0.94;
  const cable = new THREE.CylinderGeometry(0.03, 0.03, cableLength, 10);
  cable.translate(0, 0.94 + cableLength / 2, 0);

  // Pull cord: a short arm out of the socket, a thin cord and a grip.
  const armLength = CORD_X - 0.28;
  const cordArm = new THREE.CylinderGeometry(0.022, 0.022, armLength, 10);
  cordArm.rotateZ(Math.PI / 2);
  cordArm.translate(0.28 + armLength / 2, CORD_TOP, 0);
  const cordLine = new THREE.CylinderGeometry(0.016, 0.016, CORD_LENGTH, 8);
  cordLine.translate(0, -CORD_LENGTH / 2, 0); // hangs from its top end
  const cordGrip = new THREE.CapsuleGeometry(0.065, 0.24, 6, 16);
  const cordHit = new THREE.SphereGeometry(0.42, 12, 10);

  return { glass, socket, tube, cable, cordArm, cordLine, cordGrip, cordHit };
}

function buildHaloTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const half = size / 2;
    // Brightness is baked into RGB on black, so the additive blend needs no alpha.
    const gradient = ctx.createRadialGradient(half, half, 0, half, half, half);
    gradient.addColorStop(0, "rgb(255,255,255)");
    gradient.addColorStop(0.22, "rgb(110,110,110)");
    gradient.addColorStop(0.55, "rgb(26,26,26)");
    gradient.addColorStop(1, "rgb(0,0,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(canvas);
}

export function BulbModel() {
  const geometry = useMemo(() => buildGeometry(), []);
  const haloTexture = useMemo(() => buildHaloTexture(), []);
  const tubeEmissive = useMemo(
    // Linear values above 1 so the core reads as a hot, pale amber.
    () => new THREE.Color().setRGB(1.6, 0.5, 0.12),
    [],
  );
  const rimUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color("#ff6a1c") },
      uIntensity: { value: 0 },
    }),
    [],
  );

  useEffect(
    () => () => {
      Object.values(geometry).forEach((item) => item.dispose());
      haloTexture.dispose();
      document.body.style.cursor = "";
    },
    [geometry, haloTexture],
  );

  return (
    <group ref={attachSwing} position={[0, PIVOT_Y, 0]}>
      <group position={[0, -PIVOT_Y, 0]}>
        <mesh geometry={geometry.cable}>
          <meshStandardMaterial
            color="#090807"
            roughness={0.72}
            metalness={0.15}
          />
        </mesh>

        <group ref={attachSpin}>
          <mesh geometry={geometry.socket}>
            <meshStandardMaterial
              color="#0d0c0b"
              roughness={0.36}
              metalness={0.9}
              envMapIntensity={1.15}
            />
          </mesh>

          <mesh geometry={geometry.tube}>
            <meshStandardMaterial
              ref={attachTube}
              color="#241812"
              roughness={0.3}
              metalness={0}
              emissive={tubeEmissive}
              emissiveIntensity={0}
            />
          </mesh>

          {/* Smoked tint */}
          <mesh geometry={geometry.glass} renderOrder={1}>
            <meshPhysicalMaterial
              ref={attachGlass}
              color="#1d120b"
              roughness={0.12}
              transparent
              opacity={0.26}
              depthWrite={false}
              emissive="#ff5a14"
              emissiveIntensity={0}
            />
          </mesh>

          {/* Surface reflections, added on top of the tint */}
          <mesh geometry={geometry.glass} renderOrder={2}>
            <meshPhysicalMaterial
              color="#000000"
              roughness={0.05}
              clearcoat={1}
              clearcoatRoughness={0.04}
              envMapIntensity={1.5}
              {...ADDITIVE}
            />
          </mesh>

          {/* Light catching the edge of the glass */}
          <mesh geometry={geometry.glass} renderOrder={3}>
            <shaderMaterial
              ref={attachRim}
              vertexShader={RIM_VERTEX}
              fragmentShader={RIM_FRAGMENT}
              uniforms={rimUniforms}
              {...ADDITIVE}
            />
          </mesh>
        </group>

        {/* Pull-cord switch */}
        <mesh geometry={geometry.cordArm}>
          <meshStandardMaterial
            color="#0d0c0b"
            roughness={0.36}
            metalness={0.9}
          />
        </mesh>
        <mesh position={[CORD_X, CORD_TOP, 0]}>
          <sphereGeometry args={[0.04, 16, 12]} />
          <meshStandardMaterial
            color="#0d0c0b"
            roughness={0.36}
            metalness={0.9}
          />
        </mesh>
        <group ref={attachCord} position={[CORD_X, CORD_TOP, 0]}>
          <mesh ref={attachCordLine} geometry={geometry.cordLine}>
            <meshStandardMaterial
              color="#6b4a36"
              roughness={0.8}
              metalness={0.05}
            />
          </mesh>
          <group ref={attachCordHandle} position={[0, -CORD_LENGTH, 0]}>
            <mesh geometry={geometry.cordGrip} position={[0, -0.14, 0]}>
              <meshStandardMaterial
                color="#c9661f"
                roughness={0.32}
                metalness={0.85}
                envMapIntensity={1.3}
              />
            </mesh>
            <mesh
              geometry={geometry.cordHit}
              position={[0, -0.14, 0]}
              onClick={(event) => {
                event.stopPropagation();
                pullCord();
              }}
              onPointerOver={(event) => {
                event.stopPropagation();
                document.body.style.cursor = "pointer";
              }}
              onPointerOut={() => {
                document.body.style.cursor = "";
              }}
            >
              <meshBasicMaterial
                transparent
                opacity={0}
                depthWrite={false}
                colorWrite={false}
              />
            </mesh>
          </group>
        </group>

        <sprite
          position={[0, GLOW_CENTER_Y, 0]}
          scale={[4.2, 4.2, 1]}
          renderOrder={4}
        >
          <spriteMaterial
            ref={attachHalo}
            map={haloTexture}
            color="#000000"
            depthTest={false}
            {...ADDITIVE}
          />
        </sprite>

        {/* Generous invisible hit area for pointer and touch */}
        <mesh
          position={[0, -0.75, 0]}
          onClick={(event) => {
            event.stopPropagation();
            // Push away from the side that was clicked, like tapping a lamp.
            const bulbX = Math.sin(bulbLight.swing) * (PIVOT_Y - GLOW_CENTER_Y);
            pushBulb(event.point.x < bulbX ? 1 : -1);
          }}
          onPointerOver={() => {
            bulbLight.hover = 1;
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            bulbLight.hover = 0;
            document.body.style.cursor = "";
          }}
          onPointerMove={(event) => {
            bulbLight.pointerX = event.pointer.x;
          }}
        >
          <capsuleGeometry args={[1, 1.7, 4, 12]} />
          <meshBasicMaterial
            transparent
            opacity={0}
            depthWrite={false}
            colorWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
}
