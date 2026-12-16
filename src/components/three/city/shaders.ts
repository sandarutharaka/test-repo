/** GLSL for the town under the hero bulb. Uniforms are declared in cityRig.ts. */

const COMMON = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  uniform float uLight;
  uniform float uSmart;
  uniform float uBulb;
  uniform vec3 uLamp;
  uniform vec3 uWarm;
  uniform vec3 uCore;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  /* 1 inside the lit radius, fading to 0 across its edge. */
  float litAt(float dist) {
    return 1.0 - smoothstep(uLight - 0.8, uLight, dist);
  }

  /* The bright front of the light as it travels outward. */
  float ringAt(float dist) {
    return smoothstep(uLight - 0.45, uLight, dist) *
      (1.0 - smoothstep(uLight, uLight + 0.08, dist));
  }
`;

const OUTPUT = /* glsl */ `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`;

/** Walls, roofs, trees and posts. aColor: rgb, then what the surface is made of. */
export const solidVertex = /* glsl */ `
  attribute vec4 aColor;

  /* Where this mesh sits in the town: identity for the town itself. */
  uniform mat4 uLocal;

  varying vec3 vPos;
  varying vec3 vNormal;
  varying vec4 vColor;

  void main() {
    vPos = (uLocal * vec4(position, 1.0)).xyz;
    vNormal = mat3(uLocal) * normal;
    vColor = aColor;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const solidFragment = /* glsl */ `
  ${COMMON}
  uniform vec2 uHill;

  varying vec3 vPos;
  varying vec3 vNormal;
  varying vec4 vColor;

  void main() {
    vec3 n = normalize(vNormal);
    float dist = length(vPos.xz);
    float lit = litAt(dist) * uBulb;
    float kind = vColor.a;
    vec3 base = vColor.rgb;

    /* Sideways position on whichever wall or roof slope this is. */
    float u = dot(vPos.xz, normalize(vec2(n.z, -n.x) + 1e-5));

    if (kind > 0.5 && kind < 1.5) {
      /* Wall: brick courses, each brick a slightly different tone. */
      if (abs(n.y) < 0.5) {
        float row = floor(vPos.y * 15.0);
        vec2 brick = vec2(u * 8.0 + 0.5 * mod(row, 2.0), vPos.y * 15.0);
        vec2 f = fract(brick);
        float mortar = min(1.0, step(f.x, 0.1) + step(f.y, 0.16));
        base *= (0.9 + 0.2 * hash(floor(brick))) * (1.0 - 0.2 * mortar);
      }
    } else if (kind > 1.5 && kind < 2.5) {
      /* Roof: rows of tiles, each row shading the one below it. */
      float course = vPos.y * 26.0;
      float row = floor(course);
      float gap = step(fract(u * 15.0 + 0.5 * mod(row, 2.0)), 0.12);
      base *= (0.7 + 0.42 * fract(course)) * (1.0 - 0.22 * gap);
    } else if (kind > 2.5) {
      /* Leaves: loose speckle. */
      base *= 0.8 + 0.4 * hash(floor(vPos.xz * 34.0) + floor(vPos.y * 34.0) * 7.3);
    }

    /* Everything is a little darker where it meets the ground. */
    float ground = uHill.y *
      (sqrt(max(0.0, 1.0 - dot(vPos.xz, vPos.xz) / (uHill.x * uHill.x))) - 1.0);
    base *= 0.6 + 0.4 * smoothstep(0.0, 0.14, vPos.y - ground);

    /* The bulb is the only real light: it hangs above the tower. */
    vec3 toLamp = uLamp - vPos;
    float reach = length(toLamp);
    float facing = max(dot(n, toLamp / reach), 0.0);
    float falloff = 1.0 / (1.0 + 0.1 * reach * reach);

    /* Night: just enough to read the shapes while the bulb is off. */
    vec3 col = base * (0.1 + 0.08 * max(n.y, 0.0));
    col += base * uWarm * lit * (0.5 + 6.0 * facing * falloff);
    /* Windows and lamps warm the walls near the street. */
    col += base * uCore * lit * 0.5 *
      (1.0 - smoothstep(0.0, 0.5, vPos.y - ground));
    col += uWarm * ringAt(dist) * 0.3;

    gl_FragColor = vec4(col, 1.0);
    ${OUTPUT}
  }
`;

/** Windows, street lamps, clock faces and link nodes. aInfo: seed, kind, distance. */
export const lightVertex = /* glsl */ `
  attribute vec3 aInfo;

  varying vec2 vUv;
  varying vec3 vInfo;

  void main() {
    vUv = uv;
    vInfo = aInfo;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const lightFragment = /* glsl */ `
  ${COMMON}

  varying vec2 vUv;
  varying vec3 vInfo;

  void main() {
    float seed = vInfo.x;
    float kind = vInfo.y;
    float lit = litAt(vInfo.z);
    vec3 dark = vec3(0.012, 0.008, 0.006);
    vec3 col;

    if (kind < 0.5) {
      /* Window: a few are on before the light arrives, most come on with it. */
      /* Each window makes up its mind again every so often, at its own time. */
      float slot = floor(uTime * 0.045 + seed * 9.0);
      float on = step(hash(vec2(seed * 91.7, slot)), 0.04 + lit * 0.82);
      float flicker = 0.9 + 0.1 * sin(uTime * 1.3 + seed * 40.0);
      vec3 glow = mix(uWarm, uCore, fract(seed * 7.0)) * 1.9 * flicker;
      /* Glazing bars. */
      vec2 bar = abs(vUv - 0.5);
      float glass = step(0.05, bar.x) * step(0.05, bar.y);
      /* Some windows have a blind drawn part of the way down. */
      float blind = step(0.55, fract(seed * 13.0)) *
        step(1.0 - 0.4 * fract(seed * 29.0), vUv.y);
      glow *= (0.35 + 0.65 * glass) * (1.0 - 0.45 * blind);
      col = mix(dark, glow, on);
    } else if (kind < 1.5) {
      col = mix(dark * 3.0, uCore * 2.6, lit * min(1.0, uBulb));
    } else if (kind < 2.5) {
      /* Clock face, with its hands at ten past ten. */
      vec2 p = vUv - 0.5;
      float r = length(p);
      if (r > 0.5) discard;
      float ring = smoothstep(0.4, 0.43, r);
      vec2 a = vec2(-0.5, 0.866);
      vec2 b = vec2(0.866, 0.5);
      float long_ = step(abs(dot(p, vec2(a.y, -a.x))), 0.03) *
        step(0.0, dot(p, a)) * step(dot(p, a), 0.34);
      float short_ = step(abs(dot(p, vec2(b.y, -b.x))), 0.035) *
        step(0.0, dot(p, b)) * step(dot(p, b), 0.24);
      float ink = max(ring, max(long_, short_));
      vec3 face = mix(vec3(0.16, 0.12, 0.09), uCore * 1.5, lit * min(1.0, uBulb));
      col = mix(face, dark * 2.0, ink);
    } else {
      /* Link node: lights up when the town connects. */
      float pulse = 0.75 + 0.25 * sin(uTime * 2.2 + seed * 20.0);
      col = mix(dark, uCore * 2.8 * pulse, uSmart);
    }

    gl_FragColor = vec4(col, 1.0);
    ${OUTPUT}
  }
`;

/** The hill. A unit half-sphere, stretched by the mesh's scale. */
export const hillVertex = /* glsl */ `
  uniform vec2 uHill;

  varying vec2 vPlane;
  varying float vUp;
  varying vec3 vViewNormal;
  varying vec3 vViewPos;

  void main() {
    vPlane = position.xz * uHill.x;
    vUp = position.y;
    vViewNormal = normalMatrix * normal;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vViewPos = mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;

export const hillFragment = /* glsl */ `
  ${COMMON}
  uniform vec3 uGround;
  uniform vec2 uRoad;
  uniform vec3 uPond;
  uniform vec2 uHill;
  uniform sampler2D uMap;

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  varying vec2 vPlane;
  varying float vUp;
  varying vec3 vViewNormal;
  varying vec3 vViewPos;

  void main() {
    float dist = length(vPlane);
    float lit = litAt(dist) * uBulb;

    /* The road winds from the square under the tower down the +z slope. */
    float centre = uRoad.x * sin(vPlane.y * uRoad.y);
    float lane = abs(vPlane.x - centre);
    float road = (1.0 - smoothstep(0.09, 0.12, lane)) * step(0.0, vPlane.y);
    road = max(road, 1.0 - smoothstep(0.5, 0.56, dist));
    float kerb = smoothstep(0.06, 0.09, lane) * road * step(0.56, dist);

    /* Grass: broad patches with a finer grain on top. */
    float turf = 0.7 + 0.45 * noise(vPlane * 3.0) + 0.2 * noise(vPlane * 22.0);

    /* Paving: dashes down the middle of the road, rings of stone in the square. */
    float dash = (1.0 - smoothstep(0.006, 0.012, lane)) *
      step(0.5, fract(vPlane.y * 5.0)) * step(0.62, dist) * step(0.0, vPlane.y);
    float square = 1.0 - smoothstep(0.5, 0.56, dist);
    float stones = square * step(0.86, fract(dist * 14.0));

    vec3 col = uGround * turf;
    col = mix(col, uGround * 2.1, road);
    /* Pool of light under the bulb. */
    col += uWarm * lit * (0.03 + 0.24 * exp(-dist * 0.8)) *
      mix(turf, 1.7, road);
    col += uWarm * kerb * lit * 0.12;
    col += uCore * dash * (0.02 + 0.3 * lit);
    col *= 1.0 - 0.3 * stones;
    col += uWarm * ringAt(dist) * 0.8;

    /* Baked marks: shadows under buildings and trees, light by lamps and doors. */
    vec4 marks = texture2D(uMap, vPlane / (uHill.x * 2.0) + 0.5);
    col *= 1.0 - 0.6 * marks.r;
    col += uCore * marks.g * lit * 0.32;

    /* Pond: dark water that catches the light in moving ripples. */
    float shore = length((vPlane - uPond.xy) * vec2(1.0, 1.25));
    float water = 1.0 - smoothstep(uPond.z - 0.03, uPond.z, shore);
    float ripple = pow(noise(vPlane * 14.0 + vec2(uTime * 0.4, uTime * 0.25)), 5.0);
    vec3 pondCol = vec3(0.01, 0.016, 0.026) +
      uWarm * lit * (0.04 + 0.5 * ripple) * exp(-dist * 0.3);
    col = mix(col, pondCol, water);
    col *= 1.0 - 0.35 * smoothstep(uPond.z + 0.1, uPond.z, shore) * (1.0 - water);

    /* The far edge of the hill catches the light. */
    vec3 n = normalize(vViewNormal);
    vec3 v = normalize(-vViewPos);
    float rim = pow(1.0 - max(dot(n, v), 0.0), 3.5);
    col += mix(uWarm, uCore, rim) * rim * (0.12 + 1.5 * uBulb);

    /* Fades out toward the foot of the hill. */
    float alpha = smoothstep(0.02, 0.5, vUp);
    gl_FragColor = vec4(col, alpha);
    ${OUTPUT}
  }
`;

export const plainVertex = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/** Data links between rooftops. uv.x runs along the link, uv.y holds its phase. */
export const linkFragment = /* glsl */ `
  uniform float uTime;
  uniform float uSmart;
  uniform vec3 uWarm;
  uniform vec3 uCore;

  varying vec2 vUv;

  void main() {
    /* Each link draws itself out from its start as the town connects. */
    if (vUv.x > uSmart * 1.15) discard;

    float pulse = smoothstep(0.86, 1.0, fract(vUv.x - uTime * 0.38 + vUv.y));
    vec3 col = mix(uWarm, uCore, pulse) * (0.55 + 2.4 * pulse);
    gl_FragColor = vec4(col, uSmart * (0.4 + 0.6 * pulse));
    ${OUTPUT}
  }
`;

/** Soft cone of light falling from the bulb onto the town. */
export const coneVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vViewNormal;

  void main() {
    vUv = uv;
    vViewNormal = normalMatrix * normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const coneFragment = /* glsl */ `
  uniform float uBulb;
  uniform vec3 uWarm;

  varying vec2 vUv;
  varying vec3 vViewNormal;

  void main() {
    /* Brightest face-on and near the bulb, fading at the rim and the ground. */
    float facing = pow(abs(normalize(vViewNormal).z), 2.2);
    float fall = 0.025 + 0.16 * pow(vUv.y, 2.4);
    float alpha = facing * fall * smoothstep(0.0, 0.14, vUv.y) * uBulb;
    gl_FragColor = vec4(uWarm * alpha, alpha);
    ${OUTPUT}
  }
`;

/** Sparks that drift up from the streets once the town is connected. */
export const sparkVertex = /* glsl */ `
  attribute float aSeed;

  uniform float uTime;
  uniform float uSmart;
  uniform float uScale;

  varying float vAlpha;

  void main() {
    float life = fract(aSeed + uTime * (0.05 + 0.05 * fract(aSeed * 7.0)));
    vec3 p = position;
    p.y += life * 2.4;
    p.x += sin(uTime * 0.6 + aSeed * 40.0) * 0.06;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vAlpha = uSmart * smoothstep(0.0, 0.12, life) *
      (1.0 - smoothstep(0.55, 1.0, life));
    gl_PointSize = uScale * (0.6 + fract(aSeed * 13.0)) / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

export const sparkFragment = /* glsl */ `
  uniform vec3 uCore;

  varying float vAlpha;

  void main() {
    float r = length(gl_PointCoord - 0.5) * 2.0;
    float glow = pow(max(0.0, 1.0 - r), 2.0);
    gl_FragColor = vec4(uCore * glow * vAlpha * 1.6, glow * vAlpha);
    ${OUTPUT}
  }
`;

/** Chimney smoke: a few soft puffs that rise, drift and thin out. */
export const smokeVertex = /* glsl */ `
  attribute float aSeed;

  uniform float uTime;
  uniform float uScale;

  varying float vAlpha;

  void main() {
    float life = fract(aSeed + uTime * 0.11);
    vec3 p = position;
    p.y += life * 0.42;
    p.x += life * life * 0.16 + sin(uTime * 0.7 + aSeed * 30.0) * 0.012;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vAlpha = smoothstep(0.0, 0.15, life) * (1.0 - life) * 0.16;
    gl_PointSize = uScale * (0.9 + 2.6 * life) / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

export const smokeFragment = /* glsl */ `
  uniform float uBulb;
  uniform vec3 uWarm;

  varying float vAlpha;

  void main() {
    float r = length(gl_PointCoord - 0.5) * 2.0;
    float puff = smoothstep(1.0, 0.0, r);
    vec3 col = mix(vec3(0.07, 0.06, 0.055), uWarm * 0.5 + 0.12, 0.6 * min(1.0, uBulb));
    gl_FragColor = vec4(col, puff * vAlpha);
    ${OUTPUT}
  }
`;
