import * as THREE from 'three';

/* =========================================================
   living-pond.js — Painterly Generative Koi Pond in a
   Fine Luminous ASCII / Tapestry Cell Matrix
   Compact Wide Landscape (Width > Height) · Seamless 20s Loop
   ========================================================= */

const TAU = Math.PI * 2;
const LOOP = 20.0;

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

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

/* Tileable directional travelling waves (exact integer turns per 20s loop) */
const WAVES = (() => {
  const rand = mulberry32(21);
  const out = [];
  for (let i = 0; i < 24; i++) {
    const big = i < 5;
    const len = big ? [0.78, 0.56, 0.42, 0.34, 0.27][i] : 0.08 + 0.19 * Math.pow(rand(), 1.2);
    const dir = big ? [0.38, 1.42, 2.28, 3.05, 4.15][i] : rand() * TAU;
    const k = TAU / len;
    const turns = big ? i + 1 : Math.max(2, Math.round(2 + 5 * (0.16 / len)));
    const w = (TAU * turns) / LOOP;
    const amp = big ? 0.26 : 0.095 * Math.pow(len / 0.16, 0.78);
    out.push({
      kx: Math.cos(dir) * k,
      ky: Math.sin(dir) * k,
      w,
      amp,
      ph: rand() * TAU,
    });
  }
  return out;
})();

/* Closed Catmull-Rom spline evaluator for periodic koi paths [x, y, depth] */
function sampleClosedSpline(pts, u) {
  const n = pts.length;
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
    cr(pts[i0][0], pts[i1][0], pts[i2][0], pts[i3][0]),
    cr(pts[i0][1], pts[i1][1], pts[i2][1], pts[i3][1]),
    cr(pts[i0][2], pts[i1][2], pts[i2][2], pts[i3][2]),
  ];
}

/* Hand-crafted landscape closed paths for Koi A (Kohaku) and Koi B (Yamabuki) */
const KOI_DEFS = [
  {
    name: 'A',
    coat: 'kohaku',
    len: 0.26,
    wid: 0.076,
    beat: 14,
    phaseOffset: 0.04,
    keys: [
      [0.36, 0.76, 0.36],
      [0.25, 0.52, 0.22],
      [0.36, 0.29, 0.10], // bright sunlit peak
      [0.54, 0.34, 0.12], // pass-over zone
      [0.64, 0.56, 0.20],
      [0.54, 0.78, 0.28],
      [0.44, 0.66, 0.24],
      [0.42, 0.82, 0.34],
    ],
  },
  {
    name: 'B',
    coat: 'yamabuki',
    len: 0.21,
    wid: 0.058,
    beat: 16,
    phaseOffset: 0.36,
    keys: [
      [0.70, 0.70, 0.50],
      [0.59, 0.48, 0.44],
      [0.46, 0.45, 0.42],
      [0.31, 0.60, 0.48],
      [0.24, 0.78, 0.54],
      [0.44, 0.82, 0.52],
      [0.64, 0.82, 0.52],
    ],
  },
];

/* Clustered Lily Pads arranged cleanly for wide 2.38:1 landscape framing */
const LILY_PADS = [
  { x: 0.855, y: 0.25, r: 0.145, notch: -2.42, tint: 0.18 },
  { x: 0.755, y: 0.42, r: 0.135, notch: -0.78, tint: 0.48 },
  { x: 0.905, y: 0.54, r: 0.126, notch: 2.32, tint: 0.32 },
  { x: 0.805, y: 0.63, r: 0.095, notch: 0.95, tint: 0.22 },
  { x: 0.960, y: 0.34, r: 0.105, notch: -1.65, tint: 0.06 },
  { x: 0.835, y: 0.86, r: 0.098, notch: -0.38, tint: 0.12 },
  { x: 0.110, y: 0.78, r: 0.132, notch: 0.42, tint: 0.24 },
  { x: 0.205, y: 0.89, r: 0.088, notch: -1.22, tint: 0.14 },
  { x: 0.032, y: 0.54, r: 0.096, notch: 0.15, tint: 0.10 },
];

/* Blooming Crimson-Pink & Gold Lotus Blossoms + Deep Ruby Buds */
const LOTUS_FLOWERS = [
  { x: 0.855, y: 0.21, r: 0.082, open: true, rot: 0.2 },
  { x: 0.742, y: 0.45, r: 0.064, open: true, rot: 1.1 },
  { x: 0.895, y: 0.47, r: 0.036, open: false, rot: -0.4 },
  { x: 0.715, y: 0.29, r: 0.032, open: false, rot: 0.6 },
];

/* Cascading Sunlit Willow Strands (Top-Left Corner) */
const WILLOW_STRANDS = (() => {
  const rand = mulberry32(77);
  const strands = [];
  for (let i = 0; i < 18; i++) {
    const x0 = 0.012 + i * 0.0185 + (rand() - 0.5) * 0.008;
    const len = 0.20 + (1 - i / 18) * 0.36 + rand() * 0.12;
    strands.push({
      x0,
      len,
      phase: rand() * TAU,
      sway: 0.010 + rand() * 0.012,
      gold: 0.40 + rand() * 0.60,
    });
  }
  return strands;
})();

const CODE_PHASES = [
  {
    start: 0.0,
    end: 4.2,
    lines: [
      { n: 109, html: `<span class="c-com">// water: 24 travelling waves locked to a seamless 20s loop</span>` },
      { n: 110, html: `<span class="c-kw">const</span> WAVES = <span class="c-fn">rng</span>(<span class="c-num">21</span>).<span class="c-fn">map</span>((len, i) =&gt; ({ k: TAU / len, w: TAU * turns / <span class="c-num">20</span> }));`, active: true },
      { n: 111, html: `<span class="c-kw">const</span> caustic = <span class="c-fn">smoothstep</span>(<span class="c-num">0.28</span>, <span class="c-num">0.92</span>, focus) * sunlight;` },
    ],
  },
  {
    start: 4.2,
    end: 7.9,
    lines: [
      { n: 266, html: `<span class="c-com">// koi: arc length spine solver, kohaku rises into sunlit peak at 4.2s</span>` },
      { n: 267, html: `<span class="c-kw">const</span> KOI = [{ name: <span class="c-str">'A'</span>, coat: <span class="c-str">'kohaku'</span>, beat: <span class="c-num">14</span> }, { name: <span class="c-str">'B'</span>, coat: <span class="c-str">'yamabuki'</span> }];`, active: true },
      { n: 268, html: `<span class="c-kw">const</span> sway = Math.<span class="c-fn">sin</span>(s * <span class="c-num">5.2</span> - t * beat) * Math.<span class="c-fn">pow</span>(s, <span class="c-num">1.7</span>);` },
    ],
  },
  {
    start: 7.9,
    end: 10.3,
    lines: [
      { n: 388, html: `<span class="c-com">// lotus: outer crimson petal detaches at 7.9s and drifts across ripples</span>` },
      { n: 389, html: `<span class="c-kw">const</span> PETAL = { flower: <span class="c-num">0</span>, release: <span class="c-num">7.9</span>, drift: [-<span class="c-num">0.24</span>, <span class="c-num">0.08</span>] };`, active: true },
      { n: 390, html: `<span class="c-kw">const</span> tint = <span class="c-fn">mix</span>(petalCol, causticGlow, <span class="c-num">0.28</span>);` },
    ],
  },
  {
    start: 10.3,
    end: 20.1,
    lines: [
      { n: 472, html: `<span class="c-com">// dragonfly: arrives at 10.3s, settles on lotus at 12.2s through dusk</span>` },
      { n: 473, html: `<span class="c-kw">const</span> DRAGONFLY = { flower: <span class="c-num">0</span>, arrive: <span class="c-num">10.3</span>, land: <span class="c-num">12.2</span>, leave: <span class="c-num">17.4</span> };`, active: true },
      { n: 474, html: `<span class="c-kw">const</span> dusk = <span class="c-fn">smoothstep</span>(<span class="c-num">11.8</span>, <span class="c-num">14.2</span>, loopT) * (<span class="c-num">1</span> - <span class="c-fn">smoothstep</span>(<span class="c-num">16.6</span>, <span class="c-num">18.8</span>, loopT));` },
    ],
  },
];

/* =========================================================
   GPU Fragment Shader: Fine Luminous Woven ASCII Tapestry
   ========================================================= */
function createTapestryMaterial(simTexture, cols, rows) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTex: { value: simTexture },
      uGrid: { value: new THREE.Vector2(cols, rows) },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;
      uniform sampler2D uTex;
      uniform vec2 uGrid;
      varying vec2 vUv;

      float cellGlyph(vec2 f, float lum) {
        // Fine dark-teal woven mortar lines along cell edges (gentle, never harsh black tiles)
        float border = step(0.11, f.x) * step(f.x, 0.91) * step(0.11, f.y) * step(f.y, 0.91);
        if (border < 0.5) return 0.56;

        vec2 p = (f - 0.5) * 2.0;
        float ax = abs(p.x);
        float ay = abs(p.y);

        float dotCore = step(max(ax, ay), 0.32);
        float plusGlyph = max(step(ax, 0.22) * step(ay, 0.72), step(ay, 0.22) * step(ax, 0.72));
        float crossGlyph = step(abs(ax - ay), 0.25) * step(max(ax, ay), 0.70);

        if (lum < 0.16) {
          return mix(0.76, 0.98, dotCore);
        } else if (lum < 0.36) {
          return mix(0.80, 1.04, plusGlyph);
        } else if (lum < 0.62) {
          return mix(0.84, 1.08, max(plusGlyph, crossGlyph * 0.8));
        } else if (lum < 0.84) {
          return mix(0.90, 1.12, plusGlyph);
        } else {
          return 1.16;
        }
      }

      void main() {
        vec2 cellCoord = vUv * uGrid;
        vec2 cellId = floor(cellCoord);
        vec2 f = fract(cellCoord);

        vec2 sampleUv = (cellId + 0.5) / uGrid;
        vec3 col = texture2D(uTex, sampleUv).rgb;

        // Soft 4-neighbor optical glow so sunlit pool & glints feel meditative and luminous
        vec2 px = 1.0 / uGrid;
        vec3 nb =
          texture2D(uTex, sampleUv + vec2(px.x, 0.0)).rgb +
          texture2D(uTex, sampleUv - vec2(px.x, 0.0)).rgb +
          texture2D(uTex, sampleUv + vec2(0.0, px.y)).rgb +
          texture2D(uTex, sampleUv - vec2(0.0, px.y)).rgb;
        nb *= 0.25;

        float lum = dot(col, vec3(0.299, 0.587, 0.114));
        float nbLum = dot(nb, vec3(0.299, 0.587, 0.114));
        float bloom = smoothstep(0.55, 0.96, nbLum) * 0.18;

        float g = cellGlyph(f, lum);
        vec3 outCol = col * g + nb * bloom;

        // Subtle dark-emerald edge vignette
        vec2 vc = vUv - 0.5;
        float vig = 1.0 - dot(vc, vc) * 0.28;
        outCol *= vig;

        gl_FragColor = vec4(clamp(outCol, 0.0, 1.0), 1.0);
      }
    `,
  });
}

/* =========================================================
   Main Export: initLivingPond
   ========================================================= */
export function initLivingPond({ canvas, codeEl } = {}) {
  if (!canvas) return null;

  const simCanvas = document.createElement('canvas');
  const simCtx = simCanvas.getContext('2d', { willReadFrequently: false });
  if (!simCtx) return null;

  let cols = 196;
  let rows = 82;
  let simImgData = null;
  let simBuf = null;

  let renderer = null;
  let scene = null;
  let camera = null;
  let simTex = null;
  let tapestryMat = null;
  let ctx2dFallback = null;

  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    scene = new THREE.Scene();
    camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    simTex = new THREE.CanvasTexture(simCanvas);
    simTex.minFilter = THREE.NearestFilter;
    simTex.magFilter = THREE.NearestFilter;
    simTex.generateMipmaps = false;
    tapestryMat = createTapestryMaterial(simTex, cols, rows);
    scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), tapestryMat));
  } catch {
    ctx2dFallback = canvas.getContext('2d');
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(260, Math.round(rect.width));
    const h = Math.max(140, Math.round(rect.height));
    const mobile = window.innerWidth <= 680;

    cols = mobile ? 112 : 196;
    rows = Math.max(54, Math.round(cols * (h / w)));

    simCanvas.width = cols;
    simCanvas.height = rows;
    simImgData = simCtx.createImageData(cols, rows);
    simBuf = simImgData.data;

    if (renderer && tapestryMat) {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      tapestryMat.uniforms.uGrid.value.set(cols, rows);
      simTex.dispose();
      simTex = new THREE.CanvasTexture(simCanvas);
      simTex.minFilter = THREE.NearestFilter;
      simTex.magFilter = THREE.NearestFilter;
      simTex.generateMipmaps = false;
      tapestryMat.uniforms.uTex.value = simTex;
    } else if (ctx2dFallback) {
      canvas.width = w;
      canvas.height = h;
    }
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const ripples = [];
  function pushRipple(clientX, clientY, strength = 1.0) {
    const r = canvas.getBoundingClientRect();
    const nx = (clientX - r.left) / r.width;
    const ny = (clientY - r.top) / r.height;
    ripples.push({ x: nx, y: ny, birth: elapsed, strength });
    if (ripples.length > 5) ripples.shift();
  }

  let lastHoverRipple = 0;
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const now = performance.now();
    if (now - lastHoverRipple > 240) {
      lastHoverRipple = now;
      pushRipple(e.clientX, e.clientY, 0.55);
    }
  }, { passive: true });
  canvas.addEventListener('click', (e) => pushRipple(e.clientX, e.clientY, 1.3));

  /* ---------------------------------------------------------
     1. Serene Emerald-Teal Water, Delicate Caustics & Pinpoint Glints
     --------------------------------------------------------- */
  function renderWaterBase(loopT, dusk, sunPeak) {
    const W = cols;
    const H = rows;
    const aspect = W / H;
    const data = simBuf;

    const wavePhases = new Float32Array(WAVES.length);
    for (let i = 0; i < WAVES.length; i++) {
      wavePhases[i] = WAVES[i].ph - WAVES[i].w * loopT;
    }

    for (let i = ripples.length - 1; i >= 0; i--) {
      if (elapsed - ripples[i].birth > 3.2) ripples.splice(i, 1);
    }

    const sunX = 0.36 + Math.sin(loopT * (TAU / LOOP)) * 0.05;
    const sunY = 0.24 + Math.cos(loopT * (TAU / LOOP)) * 0.04;

    for (let py = 0; py < H; py++) {
      const ny = py / H;
      for (let px = 0; px < W; px++) {
        const nx = px / W;
        const wx = nx * aspect;
        const wy = ny;

        // Soft multi-wave superposition (large slow swells + fine delicate ripples)
        let swell = 0;
        let fine = 0;
        let hx = 0;
        let hy = 0;

        for (let i = 0; i < 16; i++) {
          const wv = WAVES[i];
          const arg = wv.kx * wx + wv.ky * wy + wavePhases[i];
          const s = Math.sin(arg);
          const c = Math.cos(arg);
          if (i < 5) {
            swell += wv.amp * s;
          } else {
            fine += wv.amp * s;
            hx += wv.amp * wv.kx * c;
            hy += wv.amp * wv.ky * c;
          }
        }

        // Interactive circular pointer ripples
        let rippleGlow = 0;
        for (let i = 0; i < ripples.length; i++) {
          const rp = ripples[i];
          const age = elapsed - rp.birth;
          const dx = (nx - rp.x) * aspect;
          const dy = ny - rp.y;
          const d = Math.hypot(dx, dy);
          const front = age * 0.26;
          const env = Math.exp(-Math.pow((d - front) * 14, 2)) * Math.exp(-age * 1.2) * rp.strength;
          if (env > 0.01) {
            const wv = Math.sin((d - front) * 58);
            swell += wv * env * 0.45;
            rippleGlow += Math.max(0, wv) * env * 0.55;
          }
        }

        // Warm sunlit pool in upper-left/center (matches lucentride's dreamy glow!)
        const distSun = Math.hypot((nx - sunX) * 1.05, (ny - sunY) * 1.2);
        const sunPool = smoothstep(0.62, 0.02, distSun) * (0.72 + sunPeak * 0.34 - dusk * 0.28);

        // Soft organic caustic ribbons (gentle glowing aqua-jade pools, NEVER harsh white stripes)
        const causticField = clamp((swell * 0.55 + fine * 0.45) * 0.5 + 0.5, 0, 1);
        const caustic = Math.pow(smoothstep(0.36, 0.94, causticField), 1.8) * (0.34 + sunPool * 0.72);

        // Rare, crisp pinpoint surface glints (tiny twinkling highlights where slopes align!)
        const slopeMag = hx * 0.022 + hy * 0.018;
        const glint = smoothstep(0.84, 0.99, slopeMag + sunPool * 0.24 + rippleGlow * 0.35) * (0.95 - dusk * 0.3);

        // Deep velvety abyssal emerald-teal pond floor -> glowing sunlit aqua-jade
        let r = lerp(12, 34, sunPool) + caustic * lerp(34, 96, sunPool) + rippleGlow * 38 + glint * 185;
        let g = lerp(42, 102, sunPool) + caustic * lerp(92, 134, sunPool) + rippleGlow * 76 + glint * 195;
        let b = lerp(46, 92, sunPool) + caustic * lerp(88, 92, sunPool) + rippleGlow * 70 + glint * 160;

        // Warm golden sunlit tint in upper-left during sunlit peak
        const goldWash = sunPool * (0.32 + sunPeak * 0.42);
        r += goldWash * 56;
        g += goldWash * 44;
        b -= goldWash * 18;

        // Subtle poetic dusk shift
        if (dusk > 0.01) {
          r = lerp(r, r * 0.84 + 8, dusk * 0.55);
          g = lerp(g, g * 0.78 + 5, dusk * 0.55);
          b = lerp(b, b * 0.95 + 12, dusk * 0.55);
        }

        const idx = (py * W + px) * 4;
        data[idx] = clamp(r, 0, 255);
        data[idx + 1] = clamp(g, 0, 255);
        data[idx + 2] = clamp(b, 0, 255);
        data[idx + 3] = 255;
      }
    }

    simCtx.putImageData(simImgData, 0, 0);
  }

  /* ---------------------------------------------------------
     2. Articulated Painterly Koi Fish (Kohaku & Yamabuki)
     --------------------------------------------------------- */
  function drawKoi(koi, loopT, dusk, sunPeak) {
    const W = cols;
    const H = rows;
    const uHead = (loopT / LOOP + koi.phaseOffset) % 1;
    const segs = 22;
    const spine = [];

    for (let i = 0; i < segs; i++) {
      const s = i / (segs - 1);
      const u = (uHead - s * (koi.len * 0.56) + 2) % 1;
      const [x, y, depth] = sampleClosedSpline(koi.keys, u);
      const [x2, y2] = sampleClosedSpline(koi.keys, (u + 0.008) % 1);
      const ang = Math.atan2(y2 - y, x2 - x);
      const nx = -Math.sin(ang);
      const ny = Math.cos(ang);
      const wave = Math.sin(s * 5.2 - loopT * (TAU * koi.beat / LOOP)) * Math.pow(s, 1.55) * 0.018;
      spine.push({
        x: (x + nx * wave) * W,
        y: (y + ny * wave) * H,
        ang,
        nx,
        ny,
        s,
        depth,
      });
    }

    const avgDepth = spine[2].depth;
    const maxW = koi.wid * H;

    // 1) Soft dark underwater drop shadow cast on pond floor
    simCtx.save();
    simCtx.fillStyle = `rgba(3, 14, 16, ${(0.48 - avgDepth * 0.14).toFixed(2)})`;
    const shX = 4.0 + avgDepth * 6.5;
    const shY = 3.2 + avgDepth * 5.5;
    for (let i = 0; i < segs - 1; i++) {
      const p = spine[i];
      const rad = maxW * Math.sin(Math.pow(1 - p.s, 0.72) * Math.PI * 0.92) * 0.56;
      if (rad < 0.4) continue;
      simCtx.beginPath();
      simCtx.arc(p.x + shX, p.y + shY, rad, 0, TAU);
      simCtx.fill();
    }
    simCtx.restore();

    const clarity = clamp(1.10 - avgDepth * 0.80, 0.42, 1.0);
    const isKohaku = koi.coat === 'kohaku';

    const mixWater = (r, g, b, alpha = 1) => {
      const wr = 16;
      const wg = 56;
      const wb = 58;
      const mr = Math.round(lerp(wr, r + sunPeak * 16 - dusk * 16, clarity));
      const mg = Math.round(lerp(wg, g + sunPeak * 10 - dusk * 14, clarity));
      const mb = Math.round(lerp(wb, b - sunPeak * 6 + dusk * 10, clarity));
      return `rgba(${clamp(mr, 0, 255)},${clamp(mg, 0, 255)},${clamp(mb, 0, 255)},${alpha})`;
    };

    // 2) Sweeping Translucent Pectoral Fins
    const finP = spine[5];
    const finSpread = maxW * 1.48;
    const finFlutter = Math.sin(loopT * 5.0 + koi.phaseOffset * 8) * 0.22;
    simCtx.fillStyle = isKohaku ? mixWater(246, 234, 218, 0.56) : mixWater(226, 228, 216, 0.46);
    for (const side of [-1, 1]) {
      const fa = finP.ang + side * (1.20 + finFlutter * side);
      simCtx.beginPath();
      simCtx.ellipse(
        finP.x + Math.cos(fa) * finSpread * 0.52,
        finP.y + Math.sin(fa) * finSpread * 0.52,
        finSpread * 0.52,
        finSpread * 0.24,
        fa,
        0,
        TAU
      );
      simCtx.fill();
    }

    // 3) Flowing Split Caudal Tail Fin
    const tail = spine[segs - 1];
    const tailPrev = spine[segs - 3];
    const tAng = Math.atan2(tail.y - tailPrev.y, tail.x - tailPrev.x);
    const tailLen = maxW * 1.60;
    simCtx.fillStyle = isKohaku ? mixWater(246, 226, 206, 0.62) : mixWater(220, 222, 210, 0.50);
    for (const lobe of [-0.42, 0.42]) {
      simCtx.beginPath();
      simCtx.moveTo(tail.x, tail.y);
      simCtx.lineTo(
        tail.x + Math.cos(tAng + lobe) * tailLen,
        tail.y + Math.sin(tAng + lobe) * tailLen
      );
      simCtx.lineTo(
        tail.x + Math.cos(tAng) * tailLen * 0.62,
        tail.y + Math.sin(tAng) * tailLen * 0.62
      );
      simCtx.closePath();
      simCtx.fill();
    }

    // 4) Tapered Shaded Koi Body + Authentic Kohaku Vermilion & Ivory Calico Pattern
    for (let i = segs - 1; i >= 0; i--) {
      const p = spine[i];
      const profile = Math.sin(Math.pow(1 - p.s, 0.66) * Math.PI * 0.94);
      const rad = Math.max(0.6, maxW * profile * 0.58);

      let col;
      if (isKohaku) {
        const isOrangePatch =
          (p.s > 0.06 && p.s < 0.34) ||
          (p.s > 0.46 && p.s < 0.69) ||
          (p.s > 0.78 && p.s < 0.88);
        col = isOrangePatch ? mixWater(238, 92, 42, 0.98) : mixWater(248, 242, 232, 0.98);
      } else {
        col = p.s < 0.36 ? mixWater(234, 226, 204, 0.94) : mixWater(208, 210, 196, 0.90);
      }

      simCtx.fillStyle = col;
      simCtx.beginPath();
      simCtx.arc(p.x, p.y, rad, 0, TAU);
      simCtx.fill();

      if (i > 1 && i < segs - 4) {
        simCtx.fillStyle = isKohaku ? mixWater(255, 204, 162, 0.40) : mixWater(252, 250, 238, 0.38);
        simCtx.beginPath();
        simCtx.arc(p.x - 0.6, p.y - 0.6, rad * 0.46, 0, TAU);
        simCtx.fill();
      }
    }

    // Subtle dark eyes
    const nose = spine[1];
    simCtx.fillStyle = 'rgba(14, 20, 20, 0.78)';
    for (const side of [-1, 1]) {
      simCtx.fillRect(
        Math.round(nose.x + nose.nx * maxW * 0.25 * side),
        Math.round(nose.y + nose.ny * maxW * 0.25 * side),
        1,
        1
      );
    }
  }

  /* ---------------------------------------------------------
     3. Lily Pads with Radial Veins, Lotus Blossoms & Detached Petal
     --------------------------------------------------------- */
  function drawLilyPads(loopT, dusk, sunPeak) {
    const W = cols;
    const H = rows;

    LILY_PADS.forEach((pd, idx) => {
      const bobX = Math.sin(loopT * (TAU / LOOP) + idx * 1.4) * 0.8;
      const bobY = Math.cos(loopT * (TAU / LOOP) * 2 + idx * 0.9) * 0.6;
      const cx = pd.x * W + bobX;
      const cy = pd.y * H + bobY;
      const rad = pd.r * H;

      // Soft underwater drop shadow
      simCtx.fillStyle = 'rgba(4, 16, 18, 0.50)';
      simCtx.beginPath();
      simCtx.arc(cx + 3.2, cy + 2.8, rad * 1.02, pd.notch + 0.16, pd.notch + TAU - 0.16);
      simCtx.lineTo(cx + 3.2, cy + 2.8);
      simCtx.closePath();
      simCtx.fill();

      // Sunlit warm olive-to-sage pad shading
      const g = simCtx.createRadialGradient(cx - rad * 0.24, cy - rad * 0.24, rad * 0.08, cx, cy, rad);
      const lift = sunPeak * 18 - dusk * 22;
      g.addColorStop(0, `rgb(${clamp(124 + pd.tint * 30 + lift, 35, 228)},${clamp(178 + pd.tint * 24 + lift, 55, 240)},${clamp(88 + lift * 0.4, 30, 170)})`);
      g.addColorStop(0.72, `rgb(${clamp(72 + pd.tint * 20 + lift * 0.6, 22, 185)},${clamp(132 + pd.tint * 18 + lift * 0.6, 42, 200)},${clamp(64 + lift * 0.3, 25, 140)})`);
      g.addColorStop(1, `rgb(${clamp(38 + lift * 0.3, 15, 110)},${clamp(82 + lift * 0.4, 28, 142)},${clamp(46, 20, 95)})`);

      simCtx.fillStyle = g;
      simCtx.beginPath();
      simCtx.arc(cx, cy, rad, pd.notch + 0.18, pd.notch + TAU - 0.18);
      simCtx.lineTo(cx, cy);
      simCtx.closePath();
      simCtx.fill();

      // Fine radial leaf veins
      simCtx.strokeStyle = 'rgba(24, 54, 32, 0.48)';
      simCtx.lineWidth = 0.85;
      for (let v = 0; v < 10; v++) {
        const va = pd.notch + 0.32 + (v / 10) * (TAU - 0.64);
        simCtx.beginPath();
        simCtx.moveTo(cx, cy);
        simCtx.lineTo(cx + Math.cos(va) * rad * 0.93, cy + Math.sin(va) * rad * 0.93);
        simCtx.stroke();
      }
    });
  }

  function drawLotusFlowers(loopT, dusk, dragonflyDip) {
    const W = cols;
    const H = rows;

    LOTUS_FLOWERS.forEach((fl, idx) => {
      const dip = idx === 0 ? dragonflyDip * 1.6 : 0;
      const cx = fl.x * W;
      const cy = fl.y * H + Math.sin(loopT * (TAU / LOOP) + idx) * 0.5 + dip;
      const rad = fl.r * H;

      simCtx.fillStyle = 'rgba(12, 18, 22, 0.38)';
      simCtx.beginPath();
      simCtx.arc(cx + 1.6, cy + 1.8, rad * 0.95, 0, TAU);
      simCtx.fill();

      if (fl.open) {
        const outerCol = dusk > 0.2 ? '#a2334e' : '#c63d60';
        const innerCol = dusk > 0.2 ? '#da6680' : '#f2829d';
        for (let k = 0; k < 8; k++) {
          const a = fl.rot + (k / 8) * TAU;
          simCtx.fillStyle = outerCol;
          simCtx.beginPath();
          simCtx.ellipse(
            cx + Math.cos(a) * rad * 0.56,
            cy + Math.sin(a) * rad * 0.56,
            rad * 0.52,
            rad * 0.26,
            a,
            0,
            TAU
          );
          simCtx.fill();
        }
        for (let k = 0; k < 6; k++) {
          const a = fl.rot + 0.3 + (k / 6) * TAU;
          simCtx.fillStyle = innerCol;
          simCtx.beginPath();
          simCtx.ellipse(
            cx + Math.cos(a) * rad * 0.34,
            cy + Math.sin(a) * rad * 0.34,
            rad * 0.36,
            rad * 0.20,
            a,
            0,
            TAU
          );
          simCtx.fill();
        }
        simCtx.fillStyle = '#f6d66d';
        simCtx.beginPath();
        simCtx.arc(cx, cy, rad * 0.27, 0, TAU);
        simCtx.fill();
      } else {
        simCtx.fillStyle = '#a42642';
        simCtx.beginPath();
        simCtx.arc(cx, cy, rad, 0, TAU);
        simCtx.fill();
        simCtx.fillStyle = '#e5607c';
        simCtx.beginPath();
        simCtx.arc(cx - rad * 0.22, cy - rad * 0.22, rad * 0.48, 0, TAU);
        simCtx.fill();
      }
    });

    // Detached crimson-pink lotus petal drifting across ripples (7.9s -> 17.5s)
    if (loopT >= 7.9 && loopT <= 17.5) {
      const pProg = (loopT - 7.9) / 9.6;
      const fade = smoothstep(0, 0.08, pProg) * (1 - smoothstep(0.86, 1.0, pProg));
      const src = LOTUS_FLOWERS[0];
      const px = (src.x - 0.03 - pProg * 0.26 + Math.sin(pProg * 7) * 0.014) * W;
      const py = (src.y + 0.04 + pProg * 0.16 + Math.cos(pProg * 5) * 0.018) * H;
      const rot = pProg * 2.4 + 0.6;
      simCtx.save();
      simCtx.globalAlpha = fade;
      simCtx.fillStyle = '#eb6c8c';
      simCtx.beginPath();
      simCtx.ellipse(px, py, 2.8, 1.4, rot, 0, TAU);
      simCtx.fill();
      simCtx.restore();
    }
  }

  /* ---------------------------------------------------------
     4. Swaying Sunlit Golden-Tipped Willow Strands (Top-Left)
     --------------------------------------------------------- */
  function drawWillowCanopy(loopT, dusk, sunPeak) {
    const W = cols;
    const H = rows;

    WILLOW_STRANDS.forEach((st) => {
      const sway = Math.sin(loopT * (TAU / LOOP) * 2 + st.phase) * st.sway * W;
      const x0 = st.x0 * W;
      const lenPx = st.len * H;
      const steps = 13;

      simCtx.strokeStyle = 'rgba(5, 18, 20, 0.26)';
      simCtx.lineWidth = 1.6;
      simCtx.beginPath();
      simCtx.moveTo(x0 + 3.5, 2);
      simCtx.quadraticCurveTo(x0 + sway * 0.5 + 3.5, lenPx * 0.55 + 3, x0 + sway + 4.5, lenPx + 4);
      simCtx.stroke();

      for (let i = 0; i < steps; i++) {
        const u = i / (steps - 1);
        const sx = x0 + sway * (u * u);
        const sy = u * lenPx;
        const goldMix = st.gold * (0.45 + sunPeak * 0.45 - dusk * 0.35) * (0.32 + u * 0.68);
        const r = Math.round(lerp(56, 218, goldMix));
        const g = Math.round(lerp(120, 206, goldMix));
        const b = Math.round(lerp(54, 82, goldMix));
        simCtx.fillStyle = `rgb(${r},${g},${b})`;
        simCtx.fillRect(Math.round(sx), Math.round(sy), 1.6, 2.2);
        if (i % 2 === 1) {
          simCtx.fillRect(Math.round(sx + (i % 4 === 1 ? -1.8 : 1.8)), Math.round(sy + 0.8), 1.4, 1.6);
        }
      }
    });
  }

  /* ---------------------------------------------------------
     5. Visiting Translucent Blue Dragonfly (10.3s -> 17.8s)
     --------------------------------------------------------- */
  function drawDragonfly(loopT) {
    if (loopT < 10.3 || loopT > 17.8) return 0;
    const W = cols;
    const H = rows;
    const target = LOTUS_FLOWERS[0];
    const tx = (target.x - 0.012) * W;
    const ty = (target.y - 0.01) * H;

    let x = tx;
    let y = ty;
    let wingFlutter = 0;
    let dip = 0;
    let ang = -2.35;

    if (loopT < 12.16) {
      const u = smoothstep(10.3, 12.16, loopT);
      x = lerp(W * 1.03, tx, u) + Math.sin(u * Math.PI) * 5;
      y = lerp(H * -0.04, ty, u) + Math.sin(u * Math.PI * 2) * 2.5;
      wingFlutter = Math.sin(loopT * 52) * 0.55;
      ang = Math.atan2(ty - H * -0.04, tx - W * 1.03);
    } else if (loopT < 17.0) {
      const settle = Math.exp(-(loopT - 12.16) * 3.5);
      dip = 0.8 + settle * 0.9;
      y = ty + dip;
      const adj1 = Math.exp(-Math.pow((loopT - 14.5) * 4.5, 2));
      const adj2 = Math.exp(-Math.pow((loopT - 16.2) * 4.5, 2));
      wingFlutter = (adj1 + adj2) * 0.5;
      ang = -2.35;
    } else {
      const u = smoothstep(17.0, 17.8, loopT);
      x = lerp(tx, W * 1.04, u);
      y = lerp(ty, H * -0.06, u);
      wingFlutter = Math.sin(loopT * 58) * 0.6;
      ang = -0.65;
    }

    simCtx.save();
    simCtx.translate(x, y);
    simCtx.rotate(ang);

    simCtx.fillStyle = 'rgba(224, 248, 255, 0.72)';
    for (const side of [-1, 1]) {
      simCtx.beginPath();
      simCtx.ellipse(0.8, side * (3.4 + wingFlutter), 1.3, 3.4, side * 0.18, 0, TAU);
      simCtx.fill();
      simCtx.beginPath();
      simCtx.ellipse(-1.2, side * (2.8 + wingFlutter * 0.8), 1.1, 2.8, -side * 0.18, 0, TAU);
      simCtx.fill();
    }

    simCtx.strokeStyle = '#62ecff';
    simCtx.lineWidth = 1.6;
    simCtx.beginPath();
    simCtx.moveTo(3.0, 0);
    simCtx.lineTo(-5.2, 0);
    simCtx.stroke();

    simCtx.restore();
    return dip;
  }

  let lastPhaseIdx = -1;
  function updateCodeStrip(loopT) {
    if (!codeEl) return;
    let pIdx = 0;
    for (let i = 0; i < CODE_PHASES.length; i++) {
      if (loopT >= CODE_PHASES[i].start && loopT < CODE_PHASES[i].end) {
        pIdx = i;
        break;
      }
    }
    if (pIdx === lastPhaseIdx) return;
    lastPhaseIdx = pIdx;
    codeEl.innerHTML = CODE_PHASES[pIdx].lines
      .map(
        (l) =>
          `<div class="pond-code__line${l.active ? ' is-active' : ''}"><span class="c-ln">${l.n}</span><code>${l.html}</code></div>`
      )
      .join('');
  }

  let isVisible = false;
  new IntersectionObserver(
    (entries) => { isVisible = entries[0]?.isIntersecting ?? false; },
    { threshold: 0.04 }
  ).observe(canvas);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lastTime = performance.now();
  let lastDraw = 0;
  let elapsed = 4.6; // Start right in the golden sunlit peak with Kohaku gliding clearly in center!

  function renderFrame(loopT) {
    const sunPeak = smoothstep(2.0, 5.2, loopT) * (1 - smoothstep(10.5, 13.5, loopT));
    const dusk = smoothstep(11.8, 14.2, loopT) * (1 - smoothstep(16.6, 18.8, loopT));

    renderWaterBase(loopT, dusk, sunPeak);
    drawKoi(KOI_DEFS[1], loopT, dusk, sunPeak);
    drawKoi(KOI_DEFS[0], loopT, dusk, sunPeak);
    drawLilyPads(loopT, dusk, sunPeak);
    const dip = drawDragonfly(loopT);
    drawLotusFlowers(loopT, dusk, dip);
    if (loopT >= 10.3 && loopT <= 17.8) drawDragonfly(loopT);
    drawWillowCanopy(loopT, dusk, sunPeak);

    if (renderer && simTex) {
      simTex.needsUpdate = true;
      renderer.render(scene, camera);
    } else if (ctx2dFallback) {
      ctx2dFallback.imageSmoothingEnabled = false;
      ctx2dFallback.drawImage(simCanvas, 0, 0, canvas.width, canvas.height);
    }

    updateCodeStrip(loopT);
  }

  function tick(now) {
    requestAnimationFrame(tick);
    if (!isVisible || document.visibilityState === 'hidden') {
      lastTime = now;
      return;
    }
    if (now - lastDraw < 38) return;
    const dt = Math.min(0.08, (now - lastTime) * 0.001);
    lastTime = now;
    lastDraw = now;
    elapsed += reducedMotion ? dt * 0.15 : dt;

    renderFrame(elapsed % LOOP);
  }

  renderFrame(elapsed % LOOP);
  requestAnimationFrame(tick);

  return {
    triggerRipple: () => pushRipple(canvas.getBoundingClientRect().left + canvas.clientWidth * 0.5, canvas.getBoundingClientRect().top + canvas.clientHeight * 0.5, 1.2),
  };
}
