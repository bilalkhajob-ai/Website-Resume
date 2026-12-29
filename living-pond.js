import * as THREE from 'three';

/* =========================================================
   living-pond.js -- 100% GPU 60/120fps Ink & Camellia Pond
   Exact fluid choreography of lucentride.studio, harmonized to
   Bilal's Korean/Chinese ink gallery & Cosmetics x Vision vibe:
   - Sumi charcoal-ink water & porcelain-silver / champagne caustics
   - 18 smooth tileable travelling waves (seamless 20s loop)
   - Three gallery koi: Vermilion-Seal Kohaku, Liquid-Chrome Platinum,
     and Serum-Gold Ogon with swept-back translucent fins
   - Botanical ink-pine lily pads (matching camellia reference palette)
   - Crimson seal camellia blossoms (dongbaek) + drifting crimson petal
   - Gossamer ink-pine & champagne-gold weeping willow (top-left)
   - Visiting porcelain-chrome dragonfly (10.3s -> 17.8s, perches 12.16s)
   - Crisp woven ASCII glyph matrix + obsidian editorial code strip
   ========================================================= */

const TAU = Math.PI * 2;
const LOOP = 20.0;
const SPINE_N = 16;

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function smoothstep(e0, e1, x) {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

/* 18 smooth tileable travelling waves with bounded slopes
   and exact integer turns per 20s loop (frame 20s == frame 0s) */
const WAVE_DATA = (() => {
  const rand = mulberry32(21);
  const vec4s = [];
  const phases = [];
  const bigLens = [1.08, 0.84, 0.65, 0.51, 0.40, 0.32];
  const bigDirs = [0.38, 1.32, 2.26, 3.18, 4.16, 5.22];
  const bigTurns = [1, 1, 2, 2, 3, 3];
  for (let i = 0; i < 18; i++) {
    const big = i < 6;
    const len = big ? bigLens[i] : 0.16 + 0.16 * rand();
    const dir = big ? bigDirs[i] : rand() * TAU;
    const k = TAU / len;
    const turns = big ? bigTurns[i] : Math.max(2, Math.round(2 + 4 * (0.20 / len)));
    const w = (TAU * turns) / LOOP;
    const slope = big ? 0.085 : 0.040;
    const amp = slope / k;
    vec4s.push(new THREE.Vector4(Math.cos(dir) * k, Math.sin(dir) * k, w, amp));
    phases.push(rand() * TAU);
  }
  return { vec4s, phases };
})();

/* Closed Catmull-Rom spline with arc-length lookup table
   so every koi glides smoothly at constant speed with zero kinks */
function buildArcLengthSpline(keys, samples = 260) {
  const n = keys.length;
  const evalRaw = (u) => {
    const s = (((u % 1) + 1) % 1) * n;
    const i1 = Math.floor(s) % n;
    const i0 = (i1 - 1 + n) % n;
    const i2 = (i1 + 1) % n;
    const i3 = (i1 + 2) % n;
    const t = s - Math.floor(s);
    const t2 = t * t;
    const t3 = t2 * t;
    const cr = (p0, p1, p2, p3) =>
      0.5 *
      (2 * p1 +
        (-p0 + p2) * t +
        (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
        (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
    return [
      cr(keys[i0][0], keys[i1][0], keys[i2][0], keys[i3][0]),
      cr(keys[i0][1], keys[i1][1], keys[i2][1], keys[i3][1]),
      cr(keys[i0][2], keys[i1][2], keys[i2][2], keys[i3][2]),
    ];
  };

  const pts = [];
  const cum = [0];
  let prev = evalRaw(0);
  pts.push(prev);
  for (let i = 1; i <= samples; i++) {
    const cur = evalRaw(i / samples);
    const d = Math.hypot(cur[0] - prev[0], cur[1] - prev[1]);
    cum.push(cum[i - 1] + d);
    pts.push(cur);
    prev = cur;
  }
  const totalLen = cum[samples];

  function sampleByDist(dist) {
    const d = ((dist % totalLen) + totalLen) % totalLen;
    let lo = 0;
    let hi = samples;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (cum[mid] <= d) lo = mid;
      else hi = mid;
    }
    const span = cum[hi] - cum[lo] || 1e-6;
    const f = (d - cum[lo]) / span;
    const a = pts[lo];
    const b = pts[hi];
    return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)];
  }

  return { totalLen, sampleByDist };
}

/* Crisp 10-level monospace ASCII glyph atlas texture (160x16) */
function createAsciiAtlasTexture() {
  const chars = ['.', ':', '-', '+', '=', 'x', '*', '#', '%', '@'];
  const cell = 16;
  const c = document.createElement('canvas');
  c.width = cell * chars.length;
  c.height = cell;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 13px "IBM Plex Mono", ui-monospace, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, idx * cell + cell * 0.5, cell * 0.54);
  });
  const tex = new THREE.CanvasTexture(c);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  return tex;
}

/* Smooth continuous scrolling code lines synced to the 20s ink & camellia choreography */
const LIVE_CODE_LINES = [
  { n: 109, tokens: [['c-com', '// sumi water: 18 travelling waves locked to a seamless 20s loop']] },
  { n: 110, tokens: [['c-com', '// optical caustics bend porcelain mist and champagne studio light']] },
  { n: 111, tokens: [['c-kw', 'const'], ['', ' WAVES = '], ['c-fn', 'rng'], ['', '('], ['c-num', '21'], ['', ').'], ['c-fn', 'map'], ['', '((len, i) => ({ k: TAU / len, w: TAU * turns / '], ['c-num', '20'], ['', ' }));']] },
  { n: 112, tokens: [['c-kw', 'const'], ['', ' caustic = '], ['c-fn', 'waveFocus'], ['', '(p + grad * '], ['c-num', '0.26'], ['', ', t) * pearlPool;']] },
  { n: 113, tokens: [['c-kw', 'const'], ['', ' glint = Math.'], ['c-fn', 'pow'], ['', '(Math.'], ['c-fn', 'max'], ['', '('], ['c-num', '0'], ['', ', '], ['c-fn', 'dot'], ['', '(N, lightDir)), '], ['c-num', '240'], ['', ');']] },
  { n: 265, tokens: [['c-com', '// koi: arc length splines for kohaku, chrome platinum & serum gold']] },
  { n: 266, tokens: [['c-com', '// vermilion kohaku rises into warm light at 4.2s over chrome koi']] },
  { n: 267, tokens: [['c-kw', 'const'], ['', ' KOI = [{ coat: '], ['c-str', "'kohaku'"], ['', ' }, { coat: '], ['c-str', "'chrome'"], ['', ' }, { coat: '], ['c-str', "'serum'"], ['', ' }];']] },
  { n: 268, tokens: [['c-kw', 'const'], ['', ' sway = Math.'], ['c-fn', 'sin'], ['', '(s * '], ['c-num', '5.2'], ['', ' - t * beat) * Math.'], ['c-fn', 'pow'], ['', '(s, '], ['c-num', '1.8'], ['', ');']] },
  { n: 269, tokens: [['c-kw', 'const'], ['', ' col = '], ['c-fn', 'mix'], ['', '(sumiInk, koiColor, Math.'], ['c-fn', 'exp'], ['', '(-depth * '], ['c-num', '0.92'], ['', '));']] },
  { n: 386, tokens: [['c-com', '// camellia: outer vermilion petal detaches at 7.9s and drifts on ink']] },
  { n: 387, tokens: [['c-kw', 'const'], ['', ' PETAL = { camellia: '], ['c-num', '0'], ['', ', release: '], ['c-num', '7.9'], ['', ', seal: '], ['c-str', "'#B82924'"], ['', ' };']] },
  { n: 388, tokens: [['c-kw', 'const'], ['', ' pad = '], ['c-fn', 'botanicalPadSdf'], ['', '(p, notch, veins) * inkPine;']] },
  { n: 470, tokens: [['c-com', '// dragonfly: silver wings glide in at 10.3s, settle on camellia at 12.16s']] },
  { n: 471, tokens: [['c-com', '// rests through twilight ink, adjusts wings twice, departs at dawn']] },
  { n: 472, tokens: [['c-kw', 'const'], ['', ' DRAGONFLY = { arrive: '], ['c-num', '10.3'], ['', ', land: '], ['c-num', '12.16'], ['', ', adjust: ['], ['c-num', '14.5'], ['', ', '], ['c-num', '16.2'], ['', '] };']] },
  { n: 473, tokens: [['c-kw', 'const'], ['', ' dusk = '], ['c-fn', 'smoothstep'], ['', '('], ['c-num', '12.4'], ['', ', '], ['c-num', '14.6'], ['', ', loopT) * ('], ['c-num', '1'], ['', ' - '], ['c-fn', 'smoothstep'], ['', '('], ['c-num', '16.8'], ['', ', '], ['c-num', '19.0'], ['', ', loopT));']] },
];

/* =========================================================
   Full 100% GPU GLSL Fragment Shader
   Sumi Ink x Porcelain Pearl x Vermilion Camellia Palette
   ========================================================= */
const FRAGMENT_SHADER = /* glsl */ `
precision highp float;

uniform float uTime;
uniform float uAspect;
uniform float uDarkMode;
uniform vec2 uGrid;
uniform sampler2D uAsciiAtlas;

uniform vec4 uWaves[18];
uniform float uWavePh[18];

uniform vec3 uKoiA[${SPINE_N}];
uniform vec3 uKoiB[${SPINE_N}];
uniform vec3 uKoiC[${SPINE_N}];

uniform vec4 uPetal;      // x, y, angle, alpha
uniform vec4 uDragonfly;  // x, y, angle, wingFlutter
uniform float uDragonflyVis;
uniform float uLotusDip;
uniform vec4 uRipples[4]; // x, y, age, strength

varying vec2 vUv;

const float PI = 3.14159265359;
const float TAU = 6.28318530718;
const float LOOP = 20.0;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

// Evaluate wave focusing curvature & smooth surface gradient from 18 tileable waves
vec3 evalWaterField(vec2 p, float t) {
  float focus = 0.0;
  float gx = 0.0;
  float gy = 0.0;
  for (int i = 0; i < 18; i++) {
    vec4 w = uWaves[i];
    float arg = w.x * p.x + w.y * p.y - w.z * t + uWavePh[i];
    float s = sin(arg);
    float c = cos(arg);
    float kMag = length(w.xy);
    focus += (w.w * kMag) * s;
    gx += w.w * w.x * c;
    gy += w.w * w.y * c;
  }

  // Interactive expanding circular cursor ripples
  for (int i = 0; i < 4; i++) {
    vec4 rp = uRipples[i];
    if (rp.w > 0.001 && rp.z < 3.4) {
      vec2 dvec = p - rp.xy;
      float d = length(dvec);
      float front = rp.z * 0.36;
      float env = exp(-pow((d - front) * 11.0, 2.0)) * exp(-rp.z * 1.15) * rp.w;
      float sw = sin((d - front) * 44.0);
      float cw = cos((d - front) * 44.0);
      focus += sw * env * 0.85;
      vec2 dir = dvec / (d + 0.001);
      gx += dir.x * cw * env * 0.55;
      gy += dir.y * cw * env * 0.55;
    }
  }
  return vec3(focus, gx, gy);
}

// Smooth organic optical caustic sheets across sumi-ink water
float evalCaustics(vec2 p, vec2 grad, float focus, float t) {
  float ph = t * (TAU / LOOP);
  vec2 q = p + grad * 0.26;

  float broad = smoothstep(-0.18, 0.78, focus * 1.15);

  float a1 = sin(q.x * 5.2 + q.y * 3.1 + ph * 2.0) + cos(q.x * 2.8 - q.y * 5.4 - ph * 1.0);
  float a2 = sin(q.x * 6.8 - q.y * 4.6 + ph * 3.0 + 1.4) + cos(q.x * 4.1 + q.y * 6.2 - ph * 2.0);
  float r1 = exp(-a1 * a1 * 1.85);
  float r2 = exp(-a2 * a2 * 2.25);

  return clamp(broad * 0.58 + (r1 * 0.52 + r2 * 0.34) * (0.45 + broad * 0.55), 0.0, 1.0);
}

// Continuous Koi coordinates: u along spine [0..1], signed lateral offset v, depth
vec3 koiCoords(vec2 p, vec3 spine[${SPINE_N}]) {
  float minD2 = 1e9;
  float bestU = 0.0;
  float bestV = 0.0;
  float bestDepth = 0.25;
  float segCount = float(${SPINE_N} - 1);

  for (int i = 0; i < ${SPINE_N} - 1; i++) {
    vec2 a = spine[i].xy;
    vec2 b = spine[i + 1].xy;
    vec2 ab = b - a;
    float len2 = max(dot(ab, ab), 1e-6);
    float f = clamp(dot(p - a, ab) / len2, 0.0, 1.0);
    vec2 proj = a + ab * f;
    vec2 diff = p - proj;
    float d2 = dot(diff, diff);
    if (d2 < minD2) {
      minD2 = d2;
      bestU = (float(i) + f) / segCount;
      vec2 dir = ab / sqrt(len2);
      vec2 nrm = vec2(-dir.y, dir.x);
      bestV = dot(diff, nrm);
      bestDepth = mix(spine[i].z, spine[i + 1].z, f);
    }
  }
  return vec3(bestU, bestV, bestDepth);
}

// Sleek graceful anatomical koi silhouette half-width
float koiBodyWidth(float u, float maxW) {
  if (u < 0.0 || u > 0.85) return 0.0;
  if (u < 0.23) {
    return maxW * sin(pow(u / 0.23, 0.76) * PI * 0.5);
  }
  float k = (u - 0.23) / 0.62;
  return maxW * mix(1.0, 0.14, pow(k, 1.15));
}

// coatType: 0 = Vermilion Seal Kohaku, 1 = Liquid Chrome Platinum, 2 = Champagne Serum Gold
void compositeKoi(
  inout vec3 col,
  vec2 p,
  vec3 spine[${SPINE_N}],
  float maxW,
  int coatType,
  float caustic,
  float sunPeak,
  float dusk
) {
  // 1. Soft dark sumi drop shadow cast on pond floor
  float avgD = spine[3].z;
  vec2 shOffset = vec2(0.024 + avgD * 0.055, 0.024 + avgD * 0.058);
  vec3 sh = koiCoords(p - shOffset, spine);
  float shW = koiBodyWidth(sh.x, maxW * 1.15);
  float shMask = smoothstep(shW + 0.024, max(0.0, shW - 0.01), abs(sh.y)) *
                 smoothstep(0.0, 0.05, sh.x) * (1.0 - smoothstep(0.76, 0.96, sh.x));
  col *= (1.0 - shMask * (0.44 - avgD * 0.14));

  // 2. Main fish coords
  vec3 kc = koiCoords(p, spine);
  float u = kc.x;
  float v = kc.y;
  float av = abs(v);
  float depth = kc.z;

  float bw = koiBodyWidth(u, maxW);
  float bodyMask = 0.0;
  if (bw > 0.0001) {
    bodyMask = smoothstep(bw + 0.0045, bw - 0.0045, av) *
               smoothstep(0.0, 0.018, u) * (1.0 - smoothstep(0.82, 0.86, u));
  }

  // Swept-back delicate translucent pectoral fins
  float pecMask = 0.0;
  if (u > 0.21 && u < 0.48) {
    float fu = (u - 0.21) / 0.27;
    float finOuter = maxW * (0.78 + 0.98 * sin(pow(fu, 0.72) * PI));
    float finInner = maxW * 0.56;
    pecMask = smoothstep(finOuter + 0.005, finOuter - 0.005, av) *
              smoothstep(finInner - 0.005, finInner + 0.007, av) *
              smoothstep(0.0, 0.12, fu) * (1.0 - smoothstep(0.82, 1.0, fu));
  }

  // Flowing translucent forked caudal tail veil
  float tailMask = 0.0;
  if (u > 0.78 && u <= 1.0) {
    float tu = (u - 0.78) / 0.22;
    float fanW = maxW * mix(0.14, 0.88, pow(tu, 0.70));
    float forkCut = smoothstep(0.52, 1.0, tu) * (1.0 - smoothstep(0.0, fanW * 0.44, av));
    tailMask = smoothstep(fanW + 0.005, fanW - 0.005, av) *
               (1.0 - forkCut * 0.82) *
               (1.0 - smoothstep(0.92, 1.0, tu));
  }

  float totalFin = max(pecMask * 0.46, tailMask * 0.64);
  if (bodyMask < 0.002 && totalFin < 0.002) return;

  // Sumi-ink depth mist attenuation (harmonized to charcoal-slate, zero green tint!)
  float clarity = clamp(exp(-depth * 0.88), 0.54, 1.0);
  vec3 waterTint = vec3(0.12, 0.125, 0.132);

  // Translucent silk fin veil
  vec3 finCol = vec3(0.95, 0.94, 0.91);
  if (coatType == 1) finCol = vec3(0.88, 0.90, 0.93);
  if (coatType == 2) finCol = vec3(0.93, 0.83, 0.58);
  finCol = mix(waterTint, finCol * (1.0 + sunPeak * 0.10 - dusk * 0.08), clarity);
  col = mix(col, finCol, totalFin * (1.0 - bodyMask * 0.85));

  if (bodyMask > 0.002) {
    float rNorm = clamp(v / max(bw, 0.001), -1.0, 1.0);
    float dome = sqrt(max(0.0, 1.0 - rNorm * rNorm));
    float lit = 0.68 + 0.32 * dome + (-rNorm * 0.12);

    vec3 baseCol;
    if (coatType == 0) {
      // Vermilion Seal Kohaku: crisp gallery porcelain white & crimson seal (#B82924 -> #E0473E)
      float n1 = vnoise(vec2(u * 5.2 + 1.4, rNorm * 1.6 + 3.1));
      float n2 = vnoise(vec2(u * 9.6 - 2.2, rNorm * 2.4 + 0.9));
      float patchVal = n1 * 0.72 + n2 * 0.28;
      float headSeal = smoothstep(0.19, 0.06, u) * smoothstep(0.015, 0.055, u);
      float saddle = smoothstep(0.45, 0.56, patchVal) * smoothstep(0.80, 0.64, u);
      float redMask = clamp(max(headSeal * 0.95, saddle), 0.0, 1.0);

      vec3 porcelain = vec3(0.98, 0.97, 0.95);
      vec3 sealRed = vec3(0.80, 0.20, 0.16);
      vec3 sunlitSeal = vec3(0.94, 0.32, 0.23);
      baseCol = mix(porcelain, mix(sealRed, sunlitSeal, sunPeak * 0.55), redMask);
    } else if (coatType == 1) {
      // Liquid Chrome Platinum koi (echoes the 3D Hero Chrome TorusKnot!)
      float dorsal = smoothstep(0.66, 0.0, abs(rNorm));
      baseCol = mix(vec3(0.72, 0.74, 0.78), vec3(0.98, 0.98, 1.00), dorsal);
    } else {
      // Cosmetic Serum Champagne-Gold koi drifting under the overhanging willow
      float dorsal = smoothstep(0.68, 0.0, abs(rNorm));
      baseCol = mix(vec3(0.78, 0.55, 0.26), vec3(0.96, 0.82, 0.48), dorsal);
    }

    // Subtle dark eyes near snout
    float eyeD = length(vec2((u - 0.082) * 1.1, (av - bw * 0.62)));
    float eyeMask = smoothstep(0.0055, 0.002, eyeD);
    baseCol = mix(baseCol * lit, vec3(0.08, 0.08, 0.09), eyeMask * 0.76);

    // Subtle pearl caustic sheen gliding across submerged back
    baseCol += vec3(0.16, 0.15, 0.13) * caustic * 0.26;
    baseCol *= (1.0 + sunPeak * 0.10 - dusk * 0.10);

    vec3 attenCol = mix(waterTint, baseCol, clarity);
    col = mix(col, attenCol, bodyMask * 0.97);
  }
}

// Botanical Ink-Pine & Celadon-Stone Lily Pad (directly from Bilal's camellia swatch!)
void compositeLilyPad(
  inout vec3 col,
  vec2 p,
  vec2 center,
  float rad,
  float notchAng,
  float tint,
  float sunPeak,
  float dusk
) {
  // 1. Soft sumi underwater shadow
  vec2 ds = p - (center + vec2(0.022, 0.022));
  float rs = length(ds);
  float as = atan(ds.y, ds.x);
  float dAngS = abs(atan(sin(as - notchAng), cos(as - notchAng)));
  float shMask = smoothstep(rad + 0.020, rad - 0.008, rs) * smoothstep(0.12, 0.24, dAngS);
  col *= (1.0 - shMask * 0.48);

  // 2. Pad body
  vec2 d = p - center;
  float r = length(d);
  if (r > rad + 0.01) return;
  float ang = atan(d.y, d.x);
  float dAng = abs(atan(sin(ang - notchAng), cos(ang - notchAng)));
  float edgeR = rad * (1.0 + 0.020 * sin(ang * 7.0 + tint * 10.0));
  float padMask = smoothstep(edgeR + 0.004, edgeR - 0.004, r) * smoothstep(0.13, 0.21, dAng);
  if (padMask < 0.002) return;

  float rn = r / edgeR;
  float sunSide = clamp(dot(normalize(d + 1e-4), normalize(vec2(-0.72, -0.69))) * 0.5 + 0.5, 0.0, 1.0);
  float dome = 1.0 - rn * rn * 0.34;

  // Muted botanical ink-pine & warm celadon-stone (matches camellia swatch #1E2D22 & #6A685E!)
  vec3 darkPad = vec3(0.085, 0.125, 0.105);
  vec3 midPad = mix(vec3(0.155, 0.220, 0.180), vec3(0.215, 0.270, 0.210), tint);
  vec3 litPad = vec3(0.47, 0.49, 0.41);

  vec3 padCol = mix(darkPad, midPad, dome);
  padCol = mix(padCol, litPad, pow(sunSide, 1.15) * (0.44 + sunPeak * 0.34) * (1.0 - rn * 0.28));

  // Crisp botanical radial rib veins
  float veins = pow(abs(sin((ang - notchAng) * 7.0)), 18.0) * smoothstep(0.08, 0.24, rn) * (1.0 - smoothstep(0.86, 0.98, rn));
  padCol *= (1.0 - veins * 0.28);

  // Subtle dark ink rim
  float rim = smoothstep(0.85, 1.0, rn);
  padCol *= (1.0 - rim * 0.34);

  padCol *= (1.0 - dusk * 0.14);
  col = mix(col, padCol, padMask);
}

// Crimson Seal Camellia Blossom (Dongbaek / Red Camellia) & Ruby Buds
void compositeCamellia(
  inout vec3 col,
  vec2 p,
  vec2 center,
  float rad,
  bool isOpen,
  float rot,
  float sunPeak,
  float dusk
) {
  vec2 d = p - center;
  float r = length(d);
  if (r > rad * 1.45) return;

  float sh = smoothstep(rad * 1.08, rad * 0.5, length(d - vec2(0.012, 0.014)));
  col *= (1.0 - sh * 0.42);

  if (!isOpen) {
    // Deep crimson camellia bud
    float budM = smoothstep(rad + 0.004, rad - 0.004, r);
    if (budM < 0.002) return;
    float hl = smoothstep(rad, 0.0, length(d + vec2(rad * 0.25, rad * 0.25)));
    vec3 budCol = mix(vec3(0.42, 0.08, 0.09), vec3(0.84, 0.22, 0.19), hl);
    budCol *= (1.0 - dusk * 0.12);
    col = mix(col, budCol, budM);
    return;
  }

  float ang = atan(d.y, d.x) - rot;

  // Outer 7 lush rounded-tipped crimson camellia petals (#8C1D1B -> #C93227)
  float outerProfile = rad * (0.66 + 0.36 * pow(abs(cos(ang * 3.5)), 0.65));
  float outerM = smoothstep(outerProfile + 0.004, outerProfile - 0.004, r);
  vec3 outerCol = mix(vec3(0.50, 0.10, 0.10), vec3(0.84, 0.22, 0.18), clamp(r / outerProfile, 0.0, 1.0));
  col = mix(col, outerCol * (1.0 - dusk * 0.10), outerM);

  // Inner 7 sunlit vermilion-coral & porcelain-blush petals
  float innerProfile = rad * 0.74 * (0.64 + 0.38 * pow(abs(cos((ang + 0.45) * 3.5)), 0.68));
  float innerM = smoothstep(innerProfile + 0.004, innerProfile - 0.004, r);
  float tip = smoothstep(0.44, 0.98, r / max(innerProfile, 0.001));
  vec3 innerCol = mix(vec3(0.82, 0.24, 0.19), vec3(0.97, 0.78, 0.74), tip * 0.85);
  col = mix(col, innerCol * (1.0 + sunPeak * 0.08 - dusk * 0.10), innerM);

  // Warm golden-amber camellia stamen heart (exact camellia yellow center!)
  float heartM = smoothstep(rad * 0.30, rad * 0.16, r);
  vec3 goldHeart = mix(vec3(0.88, 0.60, 0.16), vec3(0.99, 0.88, 0.46), smoothstep(rad * 0.27, 0.0, r));
  col = mix(col, goldHeart, heartM);
}

// Soft Ink-Pine Canopy + Gossamer Champagne-Tipped Weeping Willow (top-left)
void compositeWillow(inout vec3 col, vec2 p, float t, float sunPeak, float dusk) {
  if (p.y < 0.18) {
    float leftBias = smoothstep(uAspect * 0.56, 0.0, p.x);
    float edgeFade = smoothstep(0.16, 0.0, p.y);
    float dapple = vnoise(vec2(p.x * 9.0, p.y * 12.0 + sin(t * TAU / LOOP) * 0.4));
    float canopyM = edgeFade * (0.24 + leftBias * 0.48) * smoothstep(0.30, 0.84, dapple);
    vec3 canopyCol = mix(vec3(0.10, 0.14, 0.12), vec3(0.46, 0.42, 0.30), leftBias * (0.50 + sunPeak * 0.32 - dusk * 0.20));
    col = mix(col, canopyCol, canopyM * 0.52);
  }

  if (p.x > uAspect * 0.42 || p.y > 0.72) return;

  for (int i = 0; i < 22; i++) {
    float fi = float(i);
    float seed = hash21(vec2(fi * 3.17, 7.3));
    float x0 = 0.015 + fi * 0.036 + (seed - 0.5) * 0.018;
    float strandLen = 0.16 + (1.0 - fi / 22.0) * 0.38 + seed * 0.14;
    if (p.y > strandLen + 0.04) continue;

    float sway = sin(t * (TAU / LOOP) * 2.0 + seed * TAU) * (0.015 + seed * 0.014);
    float u = clamp(p.y / strandLen, 0.0, 1.0);
    float cx = x0 + sway * u * u + sin(u * 2.4 + seed * 5.0) * 0.008 * u;

    // Soft cast shadow on ink water
    float dSh = abs((p.x - 0.024) - cx);
    float shM = smoothstep(0.008, 0.002, dSh) * (1.0 - smoothstep(0.86, 1.0, u));
    col *= (1.0 - shM * 0.20);

    // Gossamer-thin vine + delicate sunlit stone-champagne leaf flecks
    float leafWave = sin(p.y * 54.0 + fi * 2.1);
    float leafOffset = leafWave * 0.0068;
    float dLine = abs(p.x - cx);
    float dLeaf = abs(p.x - (cx + leafOffset));
    float leafPulse = smoothstep(0.32, 0.90, abs(leafWave));

    float stemM = smoothstep(0.0038, 0.0010, dLine);
    float leafM = smoothstep(0.0062, 0.0020, dLeaf) * leafPulse;
    float tipFade = 1.0 - smoothstep(0.84, 1.0, u);
    float mask = max(stemM * 0.72, leafM * 0.90) * tipFade;

    if (mask > 0.01) {
      float goldAmount = clamp((0.38 + seed * 0.54) * (0.42 + u * 0.58) * (0.72 + sunPeak * 0.36 - dusk * 0.22), 0.0, 1.0);
      vec3 pineStem = vec3(0.18, 0.24, 0.20);
      vec3 champagneTip = vec3(0.76, 0.68, 0.46);
      vec3 wCol = mix(pineStem, champagneTip, goldAmount);
      col = mix(col, wCol, mask * 0.84);
    }
  }
}

// Delicate Porcelain-Chrome Dragonfly (crisp contrast against crimson camellia!)
void compositeDragonfly(inout vec3 col, vec2 p) {
  if (uDragonflyVis < 0.01) return;
  vec2 d = p - uDragonfly.xy;
  if (length(d) > 0.14) return;

  float ca = cos(-uDragonfly.z);
  float sa = sin(-uDragonfly.z);
  vec2 q = vec2(ca * d.x - sa * d.y, sa * d.x + ca * d.y);

  float sh = smoothstep(0.030, 0.006, length(d - vec2(0.008, 0.010)));
  col *= (1.0 - sh * 0.26 * uDragonflyVis);

  float wf = uDragonfly.w;
  vec2 w1 = vec2(q.x - 0.008, abs(q.y) - (0.022 + wf * 0.006));
  float wing1 = smoothstep(1.0, 0.52, length(vec2(w1.x / 0.011, w1.y / 0.024)));
  vec2 w2 = vec2(q.x + 0.009, abs(q.y) - (0.019 + wf * 0.005));
  float wing2 = smoothstep(1.0, 0.52, length(vec2(w2.x / 0.009, w2.y / 0.020)));
  float wings = max(wing1, wing2);
  col = mix(col, vec3(0.95, 0.96, 0.98), wings * 0.68 * uDragonflyVis);

  float body = smoothstep(0.0052, 0.0018, abs(q.y)) *
               smoothstep(-0.044, -0.036, q.x) * (1.0 - smoothstep(0.018, 0.024, q.x));
  vec3 bodyCol = mix(vec3(0.84, 0.87, 0.92), vec3(0.96, 0.95, 0.92), smoothstep(-0.04, 0.02, q.x));
  col = mix(col, bodyCol, body * 0.96 * uDragonflyVis);
}

// Compute the full continuous gallery ink-pond color at pond point p
vec3 evalPond(vec2 p) {
  float t = uTime;
  float ph = t * (TAU / LOOP);
  float sunPeak = smoothstep(1.8, 5.2, t) * (1.0 - smoothstep(10.8, 13.8, t));
  float dusk = smoothstep(12.4, 14.6, t) * (1.0 - smoothstep(16.8, 19.0, t));

  vec3 wf = evalWaterField(p, t);
  float focus = wf.x;
  vec2 grad = wf.yz;

  // Generous studio light pool drifting smoothly across upper-left & center
  vec2 sunCenter = vec2(uAspect * (0.37 + 0.04 * sin(ph)), 0.25 + 0.035 * cos(ph));
  float distSun = length((p - sunCenter) * vec2(0.64, 0.98));
  float sunPool = smoothstep(0.96, 0.04, distSun) * (0.78 + sunPeak * 0.34 - dusk * 0.20);

  // Silky broad organic caustic light sheets
  float caustic = evalCaustics(p, grad, focus, t);
  float causticAmt = caustic * (0.26 + sunPool * 0.82);

  // Gentle sumi stone bed mottling
  float bed = vnoise(p * 3.8 + vec2(1.2, 0.7)) * 0.10;

  // Velvety Sumi Charcoal-Ink outer water -> luminous Porcelain-Stone mist pool
  vec3 deepWater = mix(vec3(0.088, 0.092, 0.096), vec3(0.056, 0.058, 0.066), uDarkMode);
  vec3 shallowWater = mix(vec3(0.235, 0.242, 0.238), vec3(0.180, 0.188, 0.202), uDarkMode);
  vec3 col = mix(deepWater, shallowWater, clamp(sunPool * 0.82 + bed, 0.0, 1.0));

  // Luminous porcelain-silver -> warm sunlit champagne-ivory caustics (ZERO neon green!)
  vec3 pearlCaustic = vec3(0.62, 0.64, 0.66);
  vec3 champagneCaustic = vec3(0.84, 0.76, 0.60);
  vec3 causticCol = mix(pearlCaustic, champagneCaustic, sunPeak * 0.82 * smoothstep(0.15, 0.85, sunPool));
  col += causticCol * causticAmt * 0.42;

  // Soft editorial warm champagne light wash across upper-left & center peak
  vec3 warmWash = vec3(0.22, 0.19, 0.12) * sunPool * (0.18 + sunPeak * 0.44);
  col += warmWash;

  // Poetic twilight ink-indigo mood (keeps depth lush and editorial)
  col = mix(col, col * vec3(0.86, 0.86, 0.96) + vec3(0.010, 0.012, 0.022), dusk * 0.48);

  // Three gallery koi layered by depth: Chrome Platinum -> Serum Gold -> Vermilion Seal Kohaku
  compositeKoi(col, p, uKoiB, 0.031, 1, causticAmt, sunPeak, dusk);
  compositeKoi(col, p, uKoiC, 0.029, 2, causticAmt, sunPeak, dusk);
  compositeKoi(col, p, uKoiA, 0.043, 0, causticAmt, sunPeak, dusk);

  // Rare crisp pinpoint surface diamond glints (ONLY in light pool & Kohaku wake!)
  vec3 N = normalize(vec3(-grad.x * 0.55, -grad.y * 0.55, 1.0));
  vec3 sunDir = normalize(vec3(-0.18, -0.14, 0.973));
  float spec = pow(max(0.0, dot(N, sunDir)), 240.0);
  float pinMask = smoothstep(0.84, 0.98, sin(p.x * 42.0 + ph * 2.0) * cos(p.y * 42.0 - ph * 1.0) * 0.5 + 0.5);
  float sunGlint = smoothstep(0.24, 0.72, spec * sunPool * 3.8) * pinMask;

  float wakeSpark = 0.0;
  for (int k = 10; k < 15; k++) {
    vec2 wp = uKoiA[k].xy;
    float d = length(p - wp);
    float ring = smoothstep(0.085, 0.0, d);
    float dotSpark = smoothstep(0.88, 0.99, sin(p.x * 58.0 + float(k) * 1.9 + ph * 3.0) * cos(p.y * 58.0 - ph * 2.0) * 0.5 + 0.5);
    wakeSpark = max(wakeSpark, ring * dotSpark);
  }
  float totalGlint = clamp(sunGlint * 0.85 + wakeSpark * 0.75, 0.0, 1.0) * (1.0 - dusk * 0.22);
  col = mix(col, vec3(0.99, 0.98, 0.95), totalGlint * 0.90);

  // Botanical Ink-Pine Lily Pads (compact balanced landscape framing!)
  float bob1 = sin(ph) * 0.005;
  float bob2 = cos(ph * 2.0) * 0.004;
  compositeLilyPad(col, p, vec2(uAspect * 0.86 + bob1, 0.24 + bob2), 0.145, -2.42, 0.18, sunPeak, dusk);
  compositeLilyPad(col, p, vec2(uAspect * 0.76 - bob2, 0.43 + bob1), 0.138, -0.78, 0.52, sunPeak, dusk);
  compositeLilyPad(col, p, vec2(uAspect * 0.91 + bob2, 0.55 - bob1), 0.128,  2.32, 0.34, sunPeak, dusk);
  compositeLilyPad(col, p, vec2(uAspect * 0.81 - bob1, 0.65 + bob2), 0.095,  0.95, 0.24, sunPeak, dusk);
  compositeLilyPad(col, p, vec2(uAspect * 0.96 + bob1, 0.34 - bob2), 0.102, -1.65, 0.08, sunPeak, dusk);
  compositeLilyPad(col, p, vec2(uAspect * 0.84 - bob2, 0.86 + bob1), 0.096, -0.38, 0.15, sunPeak, dusk);
  compositeLilyPad(col, p, vec2(uAspect * 0.11 + bob1, 0.79 - bob2), 0.130,  0.42, 0.26, sunPeak, dusk);
  compositeLilyPad(col, p, vec2(uAspect * 0.20 - bob2, 0.90 + bob1), 0.084, -1.22, 0.14, sunPeak, dusk);

  // Detached drifting vermilion camellia petal (7.9s -> 17.5s)
  if (uPetal.w > 0.01) {
    vec2 dp = p - uPetal.xy;
    float ca = cos(-uPetal.z);
    float sa = sin(-uPetal.z);
    vec2 qp = vec2(ca * dp.x - sa * dp.y, sa * dp.x + ca * dp.y);
    float pm = smoothstep(1.0, 0.5, length(vec2(qp.x / 0.022, qp.y / 0.013)));
    col = mix(col, vec3(0.90, 0.26, 0.21), pm * uPetal.w);
  }

  // Open Crimson Seal Camellia Blossoms & Ruby Buds
  compositeCamellia(col, p, vec2(uAspect * 0.86, 0.20 + uLotusDip), 0.085, true,  0.22, sunPeak, dusk);
  compositeCamellia(col, p, vec2(uAspect * 0.75, 0.46),             0.064, true,  1.10, sunPeak, dusk);
  compositeCamellia(col, p, vec2(uAspect * 0.90, 0.48),             0.030, false, -0.4, sunPeak, dusk);
  compositeCamellia(col, p, vec2(uAspect * 0.72, 0.30),             0.026, false,  0.6, sunPeak, dusk);

  // Visiting delicate Porcelain-Chrome Dragonfly
  compositeDragonfly(col, p);

  // Soft Ink-Pine Canopy + Gossamer Champagne Weeping Willow (top-left)
  compositeWillow(col, p, t, sunPeak, dusk);

  return clamp(col, 0.0, 1.0);
}

void main() {
  // Fine uniform woven ASCII cell matrix
  vec2 cellCoord = vUv * uGrid;
  vec2 cellId = floor(cellCoord);
  vec2 f = fract(cellCoord);

  vec2 sampleUv = (cellId + 0.5) / uGrid;
  vec2 p = vec2(sampleUv.x * uAspect, 1.0 - sampleUv.y);
  vec3 col = evalPond(p);

  float lum = dot(col, vec3(0.299, 0.587, 0.114));

  // Crisp monospace ASCII glyph from 10-char atlas keyed smoothly to luminance
  float charIdx = clamp(floor(lum * 9.99), 0.0, 9.0);
  vec2 atlasUv = vec2((charIdx + clamp(f.x, 0.06, 0.94)) / 10.0, clamp(f.y, 0.06, 0.94));
  float glyph = texture2D(uAsciiAtlas, atlasUv).r;

  // Smooth anti-aliased woven cell hairline
  float borderX = smoothstep(0.0, 0.12, f.x) * smoothstep(0.0, 0.12, 1.0 - f.x);
  float borderY = smoothstep(0.0, 0.12, f.y) * smoothstep(0.0, 0.12, 1.0 - f.y);
  float cellInside = borderX * borderY;

  float shade = mix(0.56, mix(0.86, 1.22, glyph), cellInside);
  vec3 outCol = col * shade;

  // Soft pearl glow on bright caustics, camellia hearts, glints & Kohaku koi
  outCol += col * smoothstep(0.52, 0.96, lum) * 0.22;

  // Subtle sumi editorial vignette
  vec2 vc = vUv - 0.5;
  outCol *= (1.0 - dot(vc, vc) * 0.22);

  gl_FragColor = vec4(clamp(outCol, 0.0, 1.0), 1.0);
}
`;

/* =========================================================
   Main Export: initLivingPond (100% GPU 60/120fps)
   ========================================================= */
export function initLivingPond({ canvas, codeEl } = {}) {
  if (!canvas) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const asciiAtlas = createAsciiAtlasTexture();

  const koiASpine = Array.from({ length: SPINE_N }, () => new THREE.Vector3());
  const koiBSpine = Array.from({ length: SPINE_N }, () => new THREE.Vector3());
  const koiCSpine = Array.from({ length: SPINE_N }, () => new THREE.Vector3());
  const rippleUniforms = Array.from({ length: 4 }, () => new THREE.Vector4(0, 0, 99, 0));

  let aspect = 2.38;
  let splineA = null;
  let splineB = null;
  let splineC = null;

  function rebuildSplines(asp) {
    aspect = asp;
    splineA = buildArcLengthSpline([
      [asp * 0.34, 0.80, 0.24],
      [asp * 0.24, 0.52, 0.14],
      [asp * 0.35, 0.24, 0.06],
      [asp * 0.54, 0.27, 0.08],
      [asp * 0.64, 0.50, 0.14],
      [asp * 0.57, 0.78, 0.20],
      [asp * 0.44, 0.85, 0.24],
    ]);
    splineB = buildArcLengthSpline([
      [asp * 0.64, 0.73, 0.38],
      [asp * 0.56, 0.46, 0.34],
      [asp * 0.42, 0.41, 0.32],
      [asp * 0.29, 0.58, 0.36],
      [asp * 0.32, 0.82, 0.42],
      [asp * 0.49, 0.86, 0.40],
    ]);
    splineC = buildArcLengthSpline([
      [asp * 0.13, 0.34, 0.26],
      [asp * 0.21, 0.15, 0.18],
      [asp * 0.35, 0.17, 0.16],
      [asp * 0.32, 0.38, 0.22],
      [asp * 0.18, 0.48, 0.28],
    ]);
  }
  rebuildSplines(aspect);

  const initialDark = document.documentElement.getAttribute('data-theme') === 'dark' ? 1.0 : 0.0;

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 4.8 },
      uAspect: { value: aspect },
      uDarkMode: { value: initialDark },
      uGrid: { value: new THREE.Vector2(186, 78) },
      uAsciiAtlas: { value: asciiAtlas },
      uWaves: { value: WAVE_DATA.vec4s },
      uWavePh: { value: WAVE_DATA.phases },
      uKoiA: { value: koiASpine },
      uKoiB: { value: koiBSpine },
      uKoiC: { value: koiCSpine },
      uPetal: { value: new THREE.Vector4(0, 0, 0, 0) },
      uDragonfly: { value: new THREE.Vector4(0, 0, 0, 0) },
      uDragonflyVis: { value: 0 },
      uLotusDip: { value: 0 },
      uRipples: { value: rippleUniforms },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: FRAGMENT_SHADER,
  });

  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(260, Math.round(rect.width));
    const h = Math.max(140, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);

    const newAsp = w / h;
    if (Math.abs(newAsp - aspect) > 0.02) rebuildSplines(newAsp);
    mat.uniforms.uAspect.value = newAsp;

    const mobile = window.innerWidth <= 680;
    const cols = mobile ? 104 : 186;
    const rows = Math.max(50, Math.round(cols / newAsp));
    mat.uniforms.uGrid.value.set(cols, rows);
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  // Interactive cursor & click ripples
  let rippleCursor = 0;
  function pushRipple(clientX, clientY, strength = 1.0) {
    const r = canvas.getBoundingClientRect();
    const nx = (clientX - r.left) / r.width;
    const ny = (clientY - r.top) / r.height;
    rippleUniforms[rippleCursor].set(nx * aspect, ny, 0.0, strength);
    rippleCursor = (rippleCursor + 1) % 4;
  }

  let lastMoveRipple = 0;
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const now = performance.now();
    if (now - lastMoveRipple > 200) {
      lastMoveRipple = now;
      pushRipple(e.clientX, e.clientY, 0.55);
    }
  }, { passive: true });
  canvas.addEventListener('click', (e) => pushRipple(e.clientX, e.clientY, 1.25));

  /* Smooth continuous scrolling code strip with safe DOM nodes */
  let codeTrack = null;
  let codeLineNodes = [];
  if (codeEl) {
    codeEl.replaceChildren();
    const viewport = document.createElement('div');
    viewport.className = 'pond-code__viewport';
    codeTrack = document.createElement('div');
    codeTrack.className = 'pond-code__track';

    LIVE_CODE_LINES.forEach((l, i) => {
      const row = document.createElement('div');
      row.className = 'pond-code__line';
      row.dataset.idx = String(i);

      const ln = document.createElement('span');
      ln.className = 'c-ln';
      ln.textContent = String(l.n);
      row.appendChild(ln);

      const code = document.createElement('code');
      l.tokens.forEach(([cls, text]) => {
        if (cls) {
          const sp = document.createElement('span');
          sp.className = cls;
          sp.textContent = text;
          code.appendChild(sp);
        } else {
          code.appendChild(document.createTextNode(text));
        }
      });
      row.appendChild(code);

      codeTrack.appendChild(row);
      codeLineNodes.push(row);
    });

    viewport.appendChild(codeTrack);
    codeEl.appendChild(viewport);
  }

  let activeCodeIdx = -1;
  function syncCodeScroll(loopT) {
    if (!codeTrack || codeLineNodes.length === 0) return;
    const progress = loopT / LOOP;
    const lineH = 20;
    const maxScroll = Math.max(0, (codeLineNodes.length - 3) * lineH);
    const y = progress * maxScroll;
    codeTrack.style.transform = `translate3d(0, ${-y.toFixed(1)}px, 0)`;

    const idx = clamp(Math.floor(progress * codeLineNodes.length), 0, codeLineNodes.length - 1);
    if (idx !== activeCodeIdx) {
      if (activeCodeIdx >= 0) codeLineNodes[activeCodeIdx].classList.remove('is-active');
      codeLineNodes[idx].classList.add('is-active');
      activeCodeIdx = idx;
    }
  }

  /* Arc-length spine solver with fluid tail-weighted swim wave */
  function updateSpine(outArr, spline, loopT, bodyLen, beat, phaseOffset) {
    const headDist = ((loopT / LOOP + phaseOffset) % 1) * spline.totalLen;
    for (let i = 0; i < SPINE_N; i++) {
      const s = i / (SPINE_N - 1);
      const d = headDist - s * bodyLen;
      const p = spline.sampleByDist(d);
      const pFwd = spline.sampleByDist(d + 0.014);
      const dx = pFwd[0] - p[0];
      const dy = pFwd[1] - p[1];
      const invL = 1 / (Math.hypot(dx, dy) || 1);
      const nx = -dy * invL;
      const ny = dx * invL;

      const sway = Math.sin(s * 5.2 - loopT * (TAU * beat / LOOP)) * Math.pow(s, 1.78) * 0.024;
      outArr[i].set(p[0] + nx * sway, p[1] + ny * sway, p[2]);
    }
  }

  function updateChoreography(loopT, dt) {
    mat.uniforms.uTime.value = loopT;

    for (let i = 0; i < 4; i++) {
      if (rippleUniforms[i].w > 0) {
        rippleUniforms[i].z += dt;
        if (rippleUniforms[i].z > 3.5) rippleUniforms[i].w = 0;
      }
    }

    updateSpine(koiASpine, splineA, loopT, 0.44, 13, 0.08);
    updateSpine(koiBSpine, splineB, loopT, 0.34, 15, 0.42);
    updateSpine(koiCSpine, splineC, loopT, 0.31, 12, 0.12);

    // Detached crimson camellia petal (7.9s -> 17.5s)
    if (loopT >= 7.9 && loopT <= 17.5) {
      const u = (loopT - 7.9) / 9.6;
      const alpha = smoothstep(0, 0.08, u) * (1 - smoothstep(0.86, 1.0, u));
      const px = aspect * (0.83 - u * 0.26) + Math.sin(u * 6.5) * 0.02;
      const py = 0.23 + u * 0.17 + Math.cos(u * 5.0) * 0.018;
      mat.uniforms.uPetal.value.set(px, py, u * 2.3 + 0.5, alpha);
    } else {
      mat.uniforms.uPetal.value.w = 0;
    }

    // Visiting delicate porcelain-chrome dragonfly (10.3s -> 17.8s)
    if (loopT >= 10.3 && loopT <= 17.8) {
      const tx = aspect * 0.855;
      const ty = 0.195;
      let dx = tx;
      let dy = ty;
      let ang = -2.35;
      let flutter = 0;
      let dip = 0;

      if (loopT < 12.16) {
        const u = smoothstep(10.3, 12.16, loopT);
        dx = lerp(aspect * 1.04, tx, u) + Math.sin(u * Math.PI) * 0.05;
        dy = lerp(-0.04, ty, u) + Math.sin(u * Math.PI * 2) * 0.025;
        ang = Math.atan2(ty + 0.04, tx - aspect * 1.04);
        flutter = Math.sin(loopT * 56);
      } else if (loopT < 17.0) {
        const settle = Math.exp(-(loopT - 12.16) * 3.5);
        dip = 0.012 + settle * 0.014;
        dy = ty + dip;
        const a1 = Math.exp(-Math.pow((loopT - 14.5) * 4.5, 2));
        const a2 = Math.exp(-Math.pow((loopT - 16.2) * 4.5, 2));
        flutter = (a1 + a2) * 0.9;
      } else {
        const u = smoothstep(17.0, 17.8, loopT);
        dx = lerp(tx, aspect * 1.05, u);
        dy = lerp(ty, -0.05, u);
        ang = -0.6;
        flutter = Math.sin(loopT * 60);
      }

      mat.uniforms.uDragonfly.value.set(dx, dy, ang, flutter);
      mat.uniforms.uDragonflyVis.value =
        smoothstep(10.3, 10.55, loopT) * (1 - smoothstep(17.55, 17.8, loopT));
      mat.uniforms.uLotusDip.value = dip;
    } else {
      mat.uniforms.uDragonflyVis.value = 0;
      mat.uniforms.uLotusDip.value = 0;
    }
  }

  let isVisible = false;
  new IntersectionObserver(
    (entries) => { isVisible = entries[0]?.isIntersecting ?? false; },
    { threshold: 0.04 }
  ).observe(canvas);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lastTime = performance.now();
  let elapsed = 4.8;

  function animate(now) {
    requestAnimationFrame(animate);
    if (!isVisible || document.visibilityState === 'hidden') {
      lastTime = now;
      return;
    }
    const dt = Math.min(0.05, (now - lastTime) * 0.001);
    lastTime = now;
    elapsed += reducedMotion ? dt * 0.15 : dt;

    const loopT = elapsed % LOOP;
    updateChoreography(loopT, dt);
    renderer.render(scene, camera);
    syncCodeScroll(loopT);
  }

  updateChoreography(elapsed % LOOP, 0);
  renderer.render(scene, camera);
  syncCodeScroll(elapsed % LOOP);
  requestAnimationFrame(animate);

  return {
    setTheme: (isDark) => {
      mat.uniforms.uDarkMode.value = isDark ? 1.0 : 0.0;
      renderer.render(scene, camera);
    },
    triggerRipple: () => {
      const r = canvas.getBoundingClientRect();
      pushRipple(r.left + r.width * 0.5, r.top + r.height * 0.5, 1.2);
    },
  };
}
