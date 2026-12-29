import * as THREE from 'three';

/* =========================================================
   living-pond.js -- 100% GPU 60/120fps GLSL Generative Koi Pond
   Faithful lucentride.studio aesthetic in compact wide landscape:
   - 18 smooth tileable travelling waves (seamless 20s loop)
   - Analytical wave-curvature caustics (silky aqua & sunlit gold)
   - Rare pinpoint diamond glints + delicate Kohaku wake sparkles
   - Three sleek arc-length koi (Kohaku, Yamabuki, sunlit Gold Ogon)
     with swept-back translucent pectoral fins & flowing caudal veil
   - Sunlit chartreuse-sage lily pads with radial veins & V-notches
   - Multi-whorl crimson-pink & gold lotus blossoms + drifting petal
   - Soft dappled canopy + gossamer golden-tipped weeping willow
   - Delicate visiting blue dragonfly (10.3s -> 17.8s, perches 12.16s)
   - Crisp velvety woven ASCII glyph cell-matrix shader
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

/* 18 smooth tileable travelling waves with bounded gentle slopes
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
    // Bounded wave slope (amp * k stays gentle so reflections never turn into white noise)
    const slope = big ? 0.085 : 0.040;
    const amp = slope / k;
    vec4s.push(new THREE.Vector4(Math.cos(dir) * k, Math.sin(dir) * k, w, amp));
    phases.push(rand() * TAU);
  }
  return { vec4s, phases };
})();

/* Closed Catmull-Rom spline with precomputed arc-length lookup table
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

/* Smooth continuous scrolling code lines synced to the 20s choreography */
const LIVE_CODE_LINES = [
  { n: 109, tokens: [['c-com', '// water: a sum of 18 travelling waves locked to a 20s loop']] },
  { n: 110, tokens: [['c-com', '// every wave turns a whole number of times so frame 20s == 0s']] },
  { n: 111, tokens: [['c-kw', 'const'], ['', ' WAVES = '], ['c-fn', 'rng'], ['', '('], ['c-num', '21'], ['', ').'], ['c-fn', 'map'], ['', '((len, i) => ({ k: TAU / len, w: TAU * turns / '], ['c-num', '20'], ['', ' }));']] },
  { n: 112, tokens: [['c-kw', 'const'], ['', ' caustic = '], ['c-fn', 'waveFocus'], ['', '(p + grad * '], ['c-num', '0.24'], ['', ', t) * sunPool;']] },
  { n: 113, tokens: [['c-kw', 'const'], ['', ' glint = Math.'], ['c-fn', 'pow'], ['', '(Math.'], ['c-fn', 'max'], ['', '('], ['c-num', '0'], ['', ', '], ['c-fn', 'dot'], ['', '(N, sunDir)), '], ['c-num', '240'], ['', ');']] },
  { n: 265, tokens: [['c-com', '// koi: arc length spine solver with tail weighted swim wave']] },
  { n: 266, tokens: [['c-com', '// kohaku rises into the warm sun at 4.2s and passes over yamabuki']] },
  { n: 267, tokens: [['c-kw', 'const'], ['', ' KOI = [{ name: '], ['c-str', "'A'"], ['', ', coat: '], ['c-str', "'kohaku'"], ['', ' }, { name: '], ['c-str', "'B'"], ['', ', coat: '], ['c-str', "'yamabuki'"], ['', ' }, { name: '], ['c-str', "'C'"], ['', ', coat: '], ['c-str', "'ogon'"], ['', ' }];']] },
  { n: 268, tokens: [['c-kw', 'const'], ['', ' sway = Math.'], ['c-fn', 'sin'], ['', '(s * '], ['c-num', '5.2'], ['', ' - t * beat) * Math.'], ['c-fn', 'pow'], ['', '(s, '], ['c-num', '1.8'], ['', ');']] },
  { n: 269, tokens: [['c-kw', 'const'], ['', ' col = '], ['c-fn', 'mix'], ['', '(waterTint, koiColor, Math.'], ['c-fn', 'exp'], ['', '(-depth * '], ['c-num', '0.92'], ['', '));']] },
  { n: 386, tokens: [['c-com', '// lotus: outer crimson petal detaches at 7.9s and drifts across ripples']] },
  { n: 387, tokens: [['c-kw', 'const'], ['', ' PETAL = { flower: '], ['c-num', '0'], ['', ', release: '], ['c-num', '7.9'], ['', ', drift: [-'], ['c-num', '0.48'], ['', ', '], ['c-num', '0.18'], ['', '] };']] },
  { n: 388, tokens: [['c-kw', 'const'], ['', ' pad = '], ['c-fn', 'lilyPadSdf'], ['', '(p, notch, veins) * sunlitChartreuse;']] },
  { n: 470, tokens: [['c-com', '// dragonfly: glides in at 10.3s and settles on lotus at 12.16s']] },
  { n: 471, tokens: [['c-com', '// rests through dusk, adjusts wings twice, departs as daylight returns']] },
  { n: 472, tokens: [['c-kw', 'const'], ['', ' DRAGONFLY = { arrive: '], ['c-num', '10.3'], ['', ', land: '], ['c-num', '12.16'], ['', ', adjust: ['], ['c-num', '14.5'], ['', ', '], ['c-num', '16.2'], ['', '], leave: '], ['c-num', '17.4'], ['', ' };']] },
  { n: 473, tokens: [['c-kw', 'const'], ['', ' dusk = '], ['c-fn', 'smoothstep'], ['', '('], ['c-num', '12.4'], ['', ', '], ['c-num', '14.6'], ['', ', loopT) * ('], ['c-num', '1'], ['', ' - '], ['c-fn', 'smoothstep'], ['', '('], ['c-num', '16.8'], ['', ', '], ['c-num', '19.0'], ['', ', loopT));']] },
];

/* =========================================================
   Full 100% GPU GLSL Fragment Shader
   ========================================================= */
const FRAGMENT_SHADER = /* glsl */ `
precision highp float;

uniform float uTime;
uniform float uAspect;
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
    // Optical caustic focusing proportional to positive wave crest curvature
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

// Smooth organic optical caustic sheets (luminous dreamy aqua & sunlit jade bands!)
float evalCaustics(vec2 p, vec2 grad, float focus, float t) {
  float ph = t * (TAU / LOOP);
  vec2 q = p + grad * 0.26;

  // Broad undulating refracted light pools (like real dappled shallow pond floor)
  float broad = smoothstep(-0.18, 0.78, focus * 1.15);

  // Two gentle softly curving refracted caustic ribbons locked to exact 20s periodicity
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

// coatType: 0 = Kohaku (vermilion & ivory), 1 = Yamabuki (pale champagne-ivory), 2 = Gold Ogon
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
  // 1. Soft dark underwater drop shadow cast on pond floor
  float avgD = spine[3].z;
  vec2 shOffset = vec2(0.024 + avgD * 0.055, 0.024 + avgD * 0.058);
  vec3 sh = koiCoords(p - shOffset, spine);
  float shW = koiBodyWidth(sh.x, maxW * 1.15);
  float shMask = smoothstep(shW + 0.024, max(0.0, shW - 0.01), abs(sh.y)) *
                 smoothstep(0.0, 0.05, sh.x) * (1.0 - smoothstep(0.76, 0.96, sh.x));
  col *= (1.0 - shMask * (0.38 - avgD * 0.14));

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

  // Swept-back delicate translucent pectoral fins (attached around shoulder u=0.22, sweeping backward!)
  float pecMask = 0.0;
  if (u > 0.21 && u < 0.48) {
    float fu = (u - 0.21) / 0.27;
    float finOuter = maxW * (0.78 + 0.98 * sin(pow(fu, 0.72) * PI));
    float finInner = maxW * 0.56;
    pecMask = smoothstep(finOuter + 0.005, finOuter - 0.005, av) *
              smoothstep(finInner - 0.005, finInner + 0.007, av) *
              smoothstep(0.0, 0.12, fu) * (1.0 - smoothstep(0.82, 1.0, fu));
  }

  // Flowing translucent forked caudal tail veil (u in 0.78..1.00)
  float tailMask = 0.0;
  if (u > 0.78 && u <= 1.0) {
    float tu = (u - 0.78) / 0.22;
    float fanW = maxW * mix(0.14, 0.88, pow(tu, 0.70));
    float forkCut = smoothstep(0.52, 1.0, tu) * (1.0 - smoothstep(0.0, fanW * 0.44, av));
    tailMask = smoothstep(fanW + 0.005, fanW - 0.005, av) *
               (1.0 - forkCut * 0.82) *
               (1.0 - smoothstep(0.92, 1.0, tu));
  }

  float totalFin = max(pecMask * 0.44, tailMask * 0.64);
  if (bodyMask < 0.002 && totalFin < 0.002) return;

  // Gentle depth attenuation (keeps Yamabuki & Ogon softly glowing, NEVER flat dark gray!)
  float clarity = clamp(exp(-depth * 0.92), 0.52, 1.0);
  vec3 waterTint = vec3(0.11, 0.34, 0.34);

  // Warm luminous translucent fin veil
  vec3 finCol = vec3(0.96, 0.92, 0.84);
  if (coatType == 2) finCol = vec3(0.96, 0.82, 0.48);
  finCol = mix(waterTint, finCol * (1.0 + sunPeak * 0.12 - dusk * 0.10), clarity);
  col = mix(col, finCol, totalFin * (1.0 - bodyMask * 0.85));

  if (bodyMask > 0.002) {
    float rNorm = clamp(v / max(bw, 0.001), -1.0, 1.0);
    float dome = sqrt(max(0.0, 1.0 - rNorm * rNorm));
    float lit = 0.68 + 0.32 * dome + (-rNorm * 0.12);

    vec3 baseCol;
    if (coatType == 0) {
      // Classic Kohaku: pearly ivory & vibrant organic vermilion-tangerine calico markings
      float n1 = vnoise(vec2(u * 5.2 + 1.4, rNorm * 1.6 + 3.1));
      float n2 = vnoise(vec2(u * 9.6 - 2.2, rNorm * 2.4 + 0.9));
      float patchVal = n1 * 0.72 + n2 * 0.28;
      float headCrown = smoothstep(0.19, 0.06, u) * smoothstep(0.015, 0.055, u);
      float saddle = smoothstep(0.44, 0.55, patchVal) * smoothstep(0.80, 0.64, u);
      float redMask = clamp(max(headCrown * 0.92, saddle), 0.0, 1.0);

      vec3 ivory = vec3(0.98, 0.96, 0.91);
      vec3 vermilion = vec3(0.94, 0.35, 0.13);
      vec3 sunlitCoral = vec3(1.00, 0.54, 0.23);
      baseCol = mix(ivory, mix(vermilion, sunlitCoral, sunPeak * 0.50), redMask);
    } else if (coatType == 1) {
      // Yamabuki: luminous pale champagne-silver-white gliding below
      float dorsal = smoothstep(0.65, 0.0, abs(rNorm));
      baseCol = mix(vec3(0.84, 0.86, 0.79), vec3(0.97, 0.95, 0.87), dorsal);
    } else {
      // Sunlit Gold Ogon drifting beneath the golden willow
      float dorsal = smoothstep(0.68, 0.0, abs(rNorm));
      baseCol = mix(vec3(0.86, 0.54, 0.15), vec3(0.99, 0.82, 0.36), dorsal);
    }

    // Subtle tiny dark eyes near snout
    float eyeD = length(vec2((u - 0.082) * 1.1, (av - bw * 0.62)));
    float eyeMask = smoothstep(0.0055, 0.002, eyeD);
    baseCol = mix(baseCol * lit, vec3(0.09, 0.11, 0.12), eyeMask * 0.72);

    // Subtle dancing caustic glow over the submerged fish back
    baseCol += vec3(0.14, 0.24, 0.20) * caustic * 0.28;
    baseCol *= (1.0 + sunPeak * 0.12 - dusk * 0.12);

    vec3 attenCol = mix(waterTint, baseCol, clarity);
    col = mix(col, attenCol, bodyMask * 0.96);
  }
}

// Sunlit Chartreuse-Sage Lily Pad SDF with crisp V-notch, radial veins & shadow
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
  // 1. Underwater shadow
  vec2 ds = p - (center + vec2(0.022, 0.022));
  float rs = length(ds);
  float as = atan(ds.y, ds.x);
  float dAngS = abs(atan(sin(as - notchAng), cos(as - notchAng)));
  float shMask = smoothstep(rad + 0.020, rad - 0.008, rs) * smoothstep(0.12, 0.24, dAngS);
  col *= (1.0 - shMask * 0.44);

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
  // Bright warm sunlit top-left half (lucentride chartreuse-lime glow!)
  float sunSide = clamp(dot(normalize(d + 1e-4), normalize(vec2(-0.72, -0.69))) * 0.5 + 0.5, 0.0, 1.0);
  float dome = 1.0 - rn * rn * 0.32;

  vec3 darkPad = vec3(0.16, 0.37, 0.21);
  vec3 midPad = mix(vec3(0.32, 0.60, 0.28), vec3(0.45, 0.70, 0.32), tint);
  vec3 litPad = vec3(0.72, 0.90, 0.48);

  vec3 padCol = mix(darkPad, midPad, dome);
  padCol = mix(padCol, litPad, pow(sunSide, 1.15) * (0.48 + sunPeak * 0.34) * (1.0 - rn * 0.30));

  // Crisp subtle radial veins fanning from center
  float veins = pow(abs(sin((ang - notchAng) * 7.0)), 18.0) * smoothstep(0.08, 0.24, rn) * (1.0 - smoothstep(0.86, 0.98, rn));
  padCol *= (1.0 - veins * 0.24);

  // Subtle dark botanical rim
  float rim = smoothstep(0.85, 1.0, rn);
  padCol *= (1.0 - rim * 0.30);

  padCol *= (1.0 - dusk * 0.16);
  col = mix(col, padCol, padMask);
}

// Multi-whorl pointed Crimson-Pink, Blush-Ivory & Gold Lotus Flower (or ruby bud)
void compositeLotus(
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
  col *= (1.0 - sh * 0.34);

  if (!isOpen) {
    float budM = smoothstep(rad + 0.004, rad - 0.004, r);
    if (budM < 0.002) return;
    float hl = smoothstep(rad, 0.0, length(d + vec2(rad * 0.25, rad * 0.25)));
    vec3 budCol = mix(vec3(0.50, 0.13, 0.21), vec3(0.90, 0.38, 0.48), hl);
    budCol *= (1.0 - dusk * 0.14);
    col = mix(col, budCol, budM);
    return;
  }

  float ang = atan(d.y, d.x) - rot;

  // Outer 8 pointed crimson-rose petals
  float outerProfile = rad * (0.62 + 0.40 * pow(abs(cos(ang * 4.0)), 0.72));
  float outerM = smoothstep(outerProfile + 0.004, outerProfile - 0.004, r);
  vec3 outerCol = mix(vec3(0.60, 0.18, 0.30), vec3(0.90, 0.46, 0.58), clamp(r / outerProfile, 0.0, 1.0));
  col = mix(col, outerCol * (1.0 - dusk * 0.12), outerM);

  // Inner 8 blush-pink petals with pale ivory-rose tips
  float innerProfile = rad * 0.74 * (0.60 + 0.42 * pow(abs(cos((ang + 0.39) * 4.0)), 0.75));
  float innerM = smoothstep(innerProfile + 0.004, innerProfile - 0.004, r);
  float tip = smoothstep(0.42, 0.98, r / max(innerProfile, 0.001));
  vec3 innerCol = mix(vec3(0.86, 0.40, 0.52), vec3(0.99, 0.86, 0.90), tip);
  col = mix(col, innerCol * (1.0 + sunPeak * 0.08 - dusk * 0.12), innerM);

  // Warm golden-amber pollen heart
  float heartM = smoothstep(rad * 0.29, rad * 0.16, r);
  vec3 goldHeart = mix(vec3(0.90, 0.65, 0.18), vec3(1.00, 0.92, 0.48), smoothstep(rad * 0.26, 0.0, r));
  col = mix(col, goldHeart, heartM);
}

// Soft dappled upper canopy + gossamer-thin golden-tipped weeping willow strands (top-left)
void compositeWillow(inout vec3 col, vec2 p, float t, float sunPeak, float dusk) {
  // Subtle lush sunlit overhanging canopy wash right along the very top edge
  if (p.y < 0.18) {
    float leftBias = smoothstep(uAspect * 0.58, 0.0, p.x);
    float edgeFade = smoothstep(0.16, 0.0, p.y);
    float dapple = vnoise(vec2(p.x * 9.0, p.y * 12.0 + sin(t * TAU / LOOP) * 0.4));
    float canopyM = edgeFade * (0.28 + leftBias * 0.52) * smoothstep(0.28, 0.82, dapple);
    vec3 canopyCol = mix(vec3(0.18, 0.40, 0.18), vec3(0.68, 0.66, 0.24), leftBias * (0.55 + sunPeak * 0.35 - dusk * 0.22));
    col = mix(col, canopyCol, canopyM * 0.55);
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
    // Gentle curved natural weeping drape
    float cx = x0 + sway * u * u + sin(u * 2.4 + seed * 5.0) * 0.008 * u;

    // Soft cast shadow on water down-right
    float dSh = abs((p.x - 0.024) - cx);
    float shM = smoothstep(0.008, 0.002, dSh) * (1.0 - smoothstep(0.86, 1.0, u));
    col *= (1.0 - shM * 0.18);

    // Gossamer-thin hanging vine + tiny golden-lime sunlit leaf flecks
    float leafWave = sin(p.y * 54.0 + fi * 2.1);
    float leafOffset = leafWave * 0.0068;
    float dLine = abs(p.x - cx);
    float dLeaf = abs(p.x - (cx + leafOffset));
    float leafPulse = smoothstep(0.32, 0.90, abs(leafWave));

    float stemM = smoothstep(0.0038, 0.0010, dLine);
    float leafM = smoothstep(0.0062, 0.0020, dLeaf) * leafPulse;
    float tipFade = 1.0 - smoothstep(0.84, 1.0, u);
    float mask = max(stemM * 0.72, leafM * 0.92) * tipFade;

    if (mask > 0.01) {
      float goldAmount = clamp((0.40 + seed * 0.55) * (0.42 + u * 0.58) * (0.76 + sunPeak * 0.38 - dusk * 0.24), 0.0, 1.0);
      vec3 willowGreen = vec3(0.28, 0.54, 0.24);
      vec3 sunlitGold = vec3(0.90, 0.85, 0.38);
      vec3 wCol = mix(willowGreen, sunlitGold, goldAmount);
      col = mix(col, wCol, mask * 0.86);
    }
  }
}

// Delicate Blue Dragonfly (slender body + 4 dainty translucent shimmering wings)
void compositeDragonfly(inout vec3 col, vec2 p) {
  if (uDragonflyVis < 0.01) return;
  vec2 d = p - uDragonfly.xy;
  if (length(d) > 0.14) return;

  float ca = cos(-uDragonfly.z);
  float sa = sin(-uDragonfly.z);
  vec2 q = vec2(ca * d.x - sa * d.y, sa * d.x + ca * d.y);

  float sh = smoothstep(0.030, 0.006, length(d - vec2(0.008, 0.010)));
  col *= (1.0 - sh * 0.22 * uDragonflyVis);

  float wf = uDragonfly.w;
  vec2 w1 = vec2(q.x - 0.008, abs(q.y) - (0.022 + wf * 0.006));
  float wing1 = smoothstep(1.0, 0.52, length(vec2(w1.x / 0.011, w1.y / 0.024)));
  vec2 w2 = vec2(q.x + 0.009, abs(q.y) - (0.019 + wf * 0.005));
  float wing2 = smoothstep(1.0, 0.52, length(vec2(w2.x / 0.009, w2.y / 0.020)));
  float wings = max(wing1, wing2);
  col = mix(col, vec3(0.88, 0.96, 1.00), wings * 0.62 * uDragonflyVis);

  float body = smoothstep(0.0052, 0.0018, abs(q.y)) *
               smoothstep(-0.044, -0.036, q.x) * (1.0 - smoothstep(0.018, 0.024, q.x));
  col = mix(col, vec3(0.36, 0.76, 0.96), body * 0.96 * uDragonflyVis);
}

// Compute the full continuous painterly pond color at pond point p
vec3 evalPond(vec2 p) {
  float t = uTime;
  float ph = t * (TAU / LOOP);
  float sunPeak = smoothstep(1.8, 5.2, t) * (1.0 - smoothstep(10.8, 13.8, t));
  float dusk = smoothstep(12.4, 14.6, t) * (1.0 - smoothstep(16.8, 19.0, t));

  vec3 wf = evalWaterField(p, t);
  float focus = wf.x;
  vec2 grad = wf.yz;

  // Generous warm sunlit pool across upper-left & upper-center (lucentride signature!)
  vec2 sunCenter = vec2(uAspect * (0.37 + 0.04 * sin(ph)), 0.25 + 0.035 * cos(ph));
  float distSun = length((p - sunCenter) * vec2(0.64, 0.98));
  float sunPool = smoothstep(0.96, 0.04, distSun) * (0.78 + sunPeak * 0.34 - dusk * 0.20);

  // Silky broad organic caustic light sheets
  float caustic = evalCaustics(p, grad, focus, t);
  float causticAmt = caustic * (0.28 + sunPool * 0.85);

  // Gentle riverbed mottling
  float bed = vnoise(p * 3.8 + vec2(1.2, 0.7)) * 0.12;

  // Lush velvety emerald-teal outer water -> glowing aqua-jade sunlit pool
  vec3 deepWater = vec3(0.072, 0.242, 0.268);
  vec3 shallowWater = vec3(0.148, 0.448, 0.436);
  vec3 col = mix(deepWater, shallowWater, clamp(sunPool * 0.82 + bed, 0.0, 1.0));

  // Creamy luminous aqua-turquoise -> warm sunlit golden-chartreuse caustics (step_45_shot_1 -> step_45_shot_3)
  vec3 aquaCaustic = vec3(0.30, 0.80, 0.78);
  vec3 goldCaustic = vec3(0.68, 0.78, 0.34);
  vec3 causticCol = mix(aquaCaustic, goldCaustic, sunPeak * 0.82 * smoothstep(0.15, 0.85, sunPool));
  col += causticCol * causticAmt * 0.45;

  // Warm golden-olive morning sunbeam washing gently over upper-left & center peak
  vec3 warmWash = vec3(0.32, 0.30, 0.06) * sunPool * (0.20 + sunPeak * 0.48);
  col += warmWash;

  // Soft poetic twilight mood (remains rich luminous moss-teal, never dark black!)
  col = mix(col, col * vec3(0.86, 0.84, 0.94) + vec3(0.015, 0.020, 0.030), dusk * 0.46);

  // Three graceful koi layered by depth: Yamabuki (deep) -> Gold Ogon (mid) -> Kohaku (shallow hero)
  compositeKoi(col, p, uKoiB, 0.031, 1, causticAmt, sunPeak, dusk);
  compositeKoi(col, p, uKoiC, 0.029, 2, causticAmt, sunPeak, dusk);
  compositeKoi(col, p, uKoiA, 0.043, 0, causticAmt, sunPeak, dusk);

  // Rare crisp pinpoint surface diamond glints (ONLY in sunlit zone & Koi A wake -- zero white snow!)
  vec3 N = normalize(vec3(-grad.x * 0.55, -grad.y * 0.55, 1.0));
  vec3 sunDir = normalize(vec3(-0.18, -0.14, 0.973));
  float spec = pow(max(0.0, dot(N, sunDir)), 240.0);
  // Break rare crest reflection into delicate pinpoint diamond sparkles
  float pinMask = smoothstep(0.84, 0.98, sin(p.x * 42.0 + ph * 2.0) * cos(p.y * 42.0 - ph * 1.0) * 0.5 + 0.5);
  float sunGlint = smoothstep(0.24, 0.72, spec * sunPool * 3.8) * pinMask;

  // Delicate tiny sparkling wake bubbles trailing smoothly behind Kohaku (like step_45_shot_1 & 3!)
  float wakeSpark = 0.0;
  for (int k = 10; k < 15; k++) {
    vec2 wp = uKoiA[k].xy;
    float d = length(p - wp);
    float ring = smoothstep(0.085, 0.0, d);
    float dotSpark = smoothstep(0.88, 0.99, sin(p.x * 58.0 + float(k) * 1.9 + ph * 3.0) * cos(p.y * 58.0 - ph * 2.0) * 0.5 + 0.5);
    wakeSpark = max(wakeSpark, ring * dotSpark);
  }
  float totalGlint = clamp(sunGlint * 0.85 + wakeSpark * 0.75, 0.0, 1.0) * (1.0 - dusk * 0.25);
  col = mix(col, vec3(0.98, 0.99, 0.92), totalGlint * 0.88);

  // Clustered circular Lily Pads (compact balanced landscape framing!)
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

  // Detached drifting pink lotus petal (7.9s -> 17.5s)
  if (uPetal.w > 0.01) {
    vec2 dp = p - uPetal.xy;
    float ca = cos(-uPetal.z);
    float sa = sin(-uPetal.z);
    vec2 qp = vec2(ca * dp.x - sa * dp.y, sa * dp.x + ca * dp.y);
    float pm = smoothstep(1.0, 0.5, length(vec2(qp.x / 0.022, qp.y / 0.012)));
    col = mix(col, vec3(0.95, 0.50, 0.62), pm * uPetal.w);
  }

  // Open Lotus Blossoms & Ruby Buds
  compositeLotus(col, p, vec2(uAspect * 0.86, 0.20 + uLotusDip), 0.085, true,  0.22, sunPeak, dusk);
  compositeLotus(col, p, vec2(uAspect * 0.75, 0.46),             0.064, true,  1.10, sunPeak, dusk);
  compositeLotus(col, p, vec2(uAspect * 0.90, 0.48),             0.030, false, -0.4, sunPeak, dusk);
  compositeLotus(col, p, vec2(uAspect * 0.72, 0.30),             0.026, false,  0.6, sunPeak, dusk);

  // Visiting delicate Blue Dragonfly
  compositeDragonfly(col, p);

  // Soft Canopy + Gossamer Golden-Tipped Weeping Willow (top-left)
  compositeWillow(col, p, t, sunPeak, dusk);

  return clamp(col, 0.0, 1.0);
}

void main() {
  // Fine uniform woven ASCII cell matrix (authentic lucentride.studio tapestry look!)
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

  // Smooth anti-aliased dark cell border (zero harsh pixel Moire!)
  float borderX = smoothstep(0.0, 0.12, f.x) * smoothstep(0.0, 0.12, 1.0 - f.x);
  float borderY = smoothstep(0.0, 0.12, f.y) * smoothstep(0.0, 0.12, 1.0 - f.y);
  float cellInside = borderX * borderY;

  // Luminous velvety cell fill + crisp embedded ASCII glyph texture
  float shade = mix(0.56, mix(0.86, 1.22, glyph), cellInside);
  vec3 outCol = col * shade;

  // Soft sunlit bloom on bright caustics, lily pads, glints & Kohaku koi
  outCol += col * smoothstep(0.54, 0.96, lum) * 0.20;

  // Gentle poetic edge vignette
  vec2 vc = vUv - 0.5;
  outCol *= (1.0 - dot(vc, vc) * 0.20);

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
    // Ultra-smooth wide sweeping curves (ZERO tight hairpins!)
    // Koi A (Kohaku): rises gracefully into sunlit center & glides around open water
    splineA = buildArcLengthSpline([
      [asp * 0.34, 0.80, 0.24],
      [asp * 0.24, 0.52, 0.14],
      [asp * 0.35, 0.24, 0.06], // sunlit peak
      [asp * 0.54, 0.27, 0.08], // passes smoothly over Yamabuki
      [asp * 0.64, 0.50, 0.14],
      [asp * 0.57, 0.78, 0.20],
      [asp * 0.44, 0.85, 0.24],
    ]);
    // Koi B (Yamabuki): glides calmly slightly deeper underneath Kohaku
    splineB = buildArcLengthSpline([
      [asp * 0.64, 0.73, 0.38],
      [asp * 0.56, 0.46, 0.34],
      [asp * 0.42, 0.41, 0.32],
      [asp * 0.29, 0.58, 0.36],
      [asp * 0.32, 0.82, 0.42],
      [asp * 0.49, 0.86, 0.40],
    ]);
    // Koi C (Sunlit Gold Ogon): drifts lazily near upper-left golden willow shadow
    splineC = buildArcLengthSpline([
      [asp * 0.13, 0.34, 0.26],
      [asp * 0.21, 0.15, 0.18],
      [asp * 0.35, 0.17, 0.16],
      [asp * 0.32, 0.38, 0.22],
      [asp * 0.18, 0.48, 0.28],
    ]);
  }
  rebuildSplines(aspect);

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 4.6 },
      uAspect: { value: aspect },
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

    // Fine crisp woven ASCII cell grid (~5.25px square cells on desktop, ~3.3px on mobile)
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

      // Graceful silky sinusoidal undulation weighted toward the caudal tail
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

    // Three graceful koi gliding effortlessly at constant speed
    updateSpine(koiASpine, splineA, loopT, 0.44, 13, 0.08);
    updateSpine(koiBSpine, splineB, loopT, 0.34, 15, 0.42);
    updateSpine(koiCSpine, splineC, loopT, 0.31, 12, 0.64);

    // Detached crimson-pink lotus petal (7.9s -> 17.5s)
    if (loopT >= 7.9 && loopT <= 17.5) {
      const u = (loopT - 7.9) / 9.6;
      const alpha = smoothstep(0, 0.08, u) * (1 - smoothstep(0.86, 1.0, u));
      const px = aspect * (0.83 - u * 0.26) + Math.sin(u * 6.5) * 0.02;
      const py = 0.23 + u * 0.17 + Math.cos(u * 5.0) * 0.018;
      mat.uniforms.uPetal.value.set(px, py, u * 2.3 + 0.5, alpha);
    } else {
      mat.uniforms.uPetal.value.w = 0;
    }

    // Delicate visiting blue dragonfly (10.3s -> 17.8s)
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
  let elapsed = 4.8; // Opens right on golden sunlit morning peak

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
    triggerRipple: () => {
      const r = canvas.getBoundingClientRect();
      pushRipple(r.left + r.width * 0.5, r.top + r.height * 0.5, 1.2);
    },
  };
}
