import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

/* =========================================================
   Cosmetics x Computer Vision — Studio HD 3D Optical
   Bio-Chamber & Retina Holographic Telemetry HUD
   (Three.js PBR + RoomEnvironment + UnrealBloom + HD/Pixel)
   ========================================================= */

const SPECIMENS = [
  {
    id: 0,
    num: '01',
    tag: 'CAMELLIA · CV-SEG',
    accent: '#ff4d8d',
    accentHex: 0xff4d8d,
    secondary: '#ff8fb8',
    gaugeVal: '98.4%',
    gaugeTarget: 0.91,
    barLabels: ['SEG', 'GLW', 'TEX', 'SNR'],
    barsBase: [0.94, 0.82, 0.89, 0.76],
  },
  {
    id: 1,
    num: '02',
    tag: 'CIE L*a*b* · ITA°',
    accent: '#ffb830',
    accentHex: 0xffb830,
    secondary: '#ff7b30',
    gaugeVal: '+26.4°',
    gaugeTarget: 0.79,
    barLabels: ['L*', 'a*', 'b*', 'ΔE'],
    barsBase: [0.78, 0.64, 0.86, 0.95],
  },
  {
    id: 2,
    num: '03',
    tag: 'INCI · OCR-NLP',
    accent: '#38d9ff',
    accentHex: 0x38d9ff,
    secondary: '#a864ff',
    gaugeVal: '99.1%',
    gaugeTarget: 0.96,
    barLabels: ['OCR', 'ACT', 'BAR', 'SIM'],
    barsBase: [0.97, 0.88, 0.81, 0.92],
  },
];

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

function makeTexture(canvas, crisp = false) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (crisp) {
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
  } else {
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = 8;
  }
  return tex;
}

/* High-Res 512x512 Concentric Optical Emitter Ring Texture */
function createOpticalEmitterTexture(size = 512) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  const radGrad = ctx.createRadialGradient(cx, cy, size * 0.04, cx, cy, size * 0.5);
  radGrad.addColorStop(0, '#0a2b3a');
  radGrad.addColorStop(0.55, '#061a26');
  radGrad.addColorStop(1, '#040e15');
  ctx.fillStyle = radGrad;
  ctx.fillRect(0, 0, size, size);

  const ring = (r, color, w, dash = []) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  };

  ctx.shadowColor = '#38e8ff';
  ctx.shadowBlur = 10;
  ring(size * 0.465, '#8af6ff', 3.5);
  ring(size * 0.415, '#38e0ff', 2.4, [14, 9]);
  ctx.shadowBlur = 4;
  ring(size * 0.355, 'rgba(56, 224, 255, 0.42)', 1.5, [4, 8]);
  ring(size * 0.285, '#5ef2ff', 2.2);
  ring(size * 0.195, 'rgba(94, 242, 255, 0.5)', 1.5, [10, 6]);
  ring(size * 0.11, '#8af6ff', 1.8);

  // Fine 72-degree precision radial calibration ticks
  ctx.shadowBlur = 0;
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const major = i % 6 === 0;
    const r0 = size * (major ? 0.295 : 0.315);
    const r1 = size * 0.345;
    ctx.strokeStyle = major ? '#9ef8ff' : 'rgba(94, 242, 255, 0.4)';
    ctx.lineWidth = major ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.stroke();
  }

  return makeTexture(c, false);
}

/* Subtle Etched Volumetric Glass Graduation Markings (10ml..40ml) */
function createGlassEtchingTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);

  ctx.font = '500 13px "IBM Plex Mono", monospace';
  ctx.fillStyle = 'rgba(175, 244, 255, 0.55)';
  ctx.strokeStyle = 'rgba(175, 244, 255, 0.42)';
  ctx.lineWidth = 1.4;

  // Draw crisp lab beaker ticks along front-left side of cylinder
  const baseX = 188;
  for (let i = 0; i <= 20; i++) {
    const y = 432 - i * 17;
    const major = i % 5 === 0;
    const w = major ? 20 : 9;
    ctx.beginPath();
    ctx.moveTo(baseX, y);
    ctx.lineTo(baseX + w, y);
    ctx.stroke();
    if (major && i > 0) {
      ctx.fillText(`${i * 2}ml`, baseX + w + 6, y + 4);
    }
  }
  return makeTexture(c, false);
}

/* Front Pedestal High-DPI Curved OLED Status Bezel */
function createBezelOled() {
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 68;
  const ctx = c.getContext('2d');
  return { canvas: c, ctx, tex: makeTexture(c, false) };
}

function updateBezelOled(bezel, t, activeIdx) {
  const { ctx, canvas, tex } = bezel;
  const W = canvas.width;
  const H = canvas.height;
  const spec = SPECIMENS[activeIdx];

  ctx.fillStyle = '#051018';
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(94, 242, 255, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(3, 3, W - 6, H - 6);

  // Active glowing status pill on left
  ctx.fillStyle = spec.accent;
  ctx.beginPath();
  ctx.arc(24, H / 2, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = '600 14px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#d8f6ff';
  ctx.fillText(`${spec.num} · ${spec.tag.split('·')[0].trim()}`, 40, H / 2 + 5);

  // Center live optical signal bars
  for (let i = 0; i < 10; i++) {
    const h = 8 + Math.round((Math.sin(t * 4.5 + i * 0.85) * 0.5 + 0.5) * 20);
    ctx.fillStyle = i % 3 === 0 ? spec.accent : '#5ef2ff';
    ctx.fillRect(174 + i * 7, H / 2 + 12 - h, 4, h);
  }

  // Right optical D65 readout
  ctx.font = '500 12px "IBM Plex Mono", monospace';
  ctx.fillStyle = 'rgba(140, 236, 255, 0.82)';
  ctx.fillText('D65 · 24°C', 248, H / 2 + 4);

  tex.needsUpdate = true;
}

/* Sculpted Realistic Curved Botanical Leaf Geometry */
function createCurvedLeafGeometry(length = 0.34, width = 0.14) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(width * 0.85, length * 0.25, width * 0.72, length * 0.72, 0, length);
  shape.bezierCurveTo(-width * 0.72, length * 0.72, -width * 0.85, length * 0.25, 0, 0);

  const geo = new THREE.ShapeGeometry(shape, 10);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const u = y / length;
    // Gentle botanical arch + subtle center vein fold
    const archZ = Math.sin(u * Math.PI) * 0.055 - Math.abs(x) * 0.16;
    pos.setZ(i, archZ);
  }
  geo.computeVertexNormals();
  return geo;
}

/* Sculpted High-Poly Layered 3D Camellia Blossom (14 curved velvet petals + stamen cluster) */
function createSculptedCamellia(scale = 0.24, primaryHex = 0xe82865, tipHex = 0xff75a3) {
  const group = new THREE.Group();

  // Smooth cupped petal profile via SphereGeometry slice
  const petalGeo = new THREE.SphereGeometry(0.65, 16, 12, 0, Math.PI * 0.82, 0.35, Math.PI * 0.56);
  petalGeo.scale(0.85, 0.42, 1.15);

  const outerMat = new THREE.MeshPhysicalMaterial({
    color: primaryHex,
    emissive: primaryHex,
    emissiveIntensity: 0.42,
    roughness: 0.32,
    metalness: 0.02,
    clearcoat: 0.55,
    clearcoatRoughness: 0.28,
    side: THREE.DoubleSide,
  });
  const innerMat = new THREE.MeshPhysicalMaterial({
    color: tipHex,
    emissive: primaryHex,
    emissiveIntensity: 0.52,
    roughness: 0.26,
    metalness: 0.02,
    clearcoat: 0.65,
    side: THREE.DoubleSide,
  });

  const golden = 2.3999632;
  for (let i = 0; i < 14; i++) {
    const tier = i / 14;
    const angle = i * golden;
    const petal = new THREE.Mesh(petalGeo, i < 6 ? innerMat : outerMat);
    const r = 0.14 + tier * 0.46;
    petal.position.set(Math.cos(angle) * r, (0.35 - tier * 0.38) * 0.45, Math.sin(angle) * r);
    petal.rotation.y = -angle + Math.PI / 2;
    petal.rotation.x = 0.28 + tier * 0.65;
    petal.scale.setScalar(0.45 + tier * 0.58);
    group.add(petal);
  }

  // Golden luminous stamen cluster in heart of Camellia
  const stamenMat = new THREE.MeshStandardMaterial({
    color: 0xffd166,
    emissive: 0xffb703,
    emissiveIntensity: 1.45,
    roughness: 0.25,
  });
  const stamenGeo = new THREE.SphereGeometry(0.055, 8, 8);
  for (let s = 0; s < 7; s++) {
    const a = (s / 7) * Math.PI * 2;
    const rr = s === 0 ? 0 : 0.11;
    const st = new THREE.Mesh(stamenGeo, stamenMat);
    st.position.set(Math.cos(a) * rr, 0.14, Math.sin(a) * rr);
    group.add(st);
  }

  group.scale.setScalar(scale);
  return group;
}

/* Smooth High-Craft Holographic Shader for Top Rotating 3D Emblem */
function createHologramMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(0x5ef2ff) },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vLocalPos;
      void main() {
        vLocalPos = position;
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColor;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vLocalPos;
      void main() {
        vec3 n = normalize(vNormal);
        vec3 v = normalize(vViewPos);
        float fresnel = pow(1.0 - abs(dot(n, v)), 1.7);
        float scan = 0.72 + 0.28 * sin(vLocalPos.y * 64.0 - uTime * 5.2);
        float alpha = clamp((0.18 + fresnel * 0.85) * scan, 0.10, 0.98);
        vec3 col = mix(uColor, vec3(0.95, 0.99, 1.0), fresnel * 0.65);
        gl_FragColor = vec4(col * 1.35, alpha);
      }
    `,
  });
}

function buildTopHolograms(holoMat) {
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0xaaf8ff,
    wireframe: true,
    transparent: true,
    opacity: 0.24,
    blending: THREE.AdditiveBlending,
  });
  const models = [];

  // 0: High-Poly Sculpted 3D Camellia Blossom Hologram
  const g0 = new THREE.Group();
  const petalGeo = new THREE.SphereGeometry(0.28, 18, 12, 0, Math.PI * 0.9, 0.28, Math.PI * 0.6);
  petalGeo.scale(0.92, 0.46, 1.2);
  const golden = 2.3999632;
  for (let i = 0; i < 14; i++) {
    const p = new THREE.Mesh(petalGeo, holoMat);
    const a = i * golden;
    const tier = i / 14;
    const r = 0.08 + tier * 0.24;
    p.position.set(Math.cos(a) * r, (0.3 - tier * 0.45) * 0.25, Math.sin(a) * r);
    p.rotation.y = -a + Math.PI / 2;
    p.rotation.x = 0.26 + tier * 0.58;
    p.scale.setScalar(0.45 + tier * 0.52);
    g0.add(p);
  }
  g0.add(new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), holoMat));
  const orbitRing0 = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.008, 8, 64), holoMat);
  orbitRing0.rotation.x = Math.PI / 2.3;
  g0.add(orbitRing0);
  g0.rotation.x = 0.42;
  models.push(g0);

  // 1: High-Poly 3D CIE L*a*b* Spectral Sphere + Meridian Calibration Rings
  const g1 = new THREE.Group();
  const sphereGeo = new THREE.SphereGeometry(0.27, 28, 20);
  g1.add(new THREE.Mesh(sphereGeo, holoMat));
  g1.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 1), wireMat));
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.014, 12, 64), holoMat);
  ringA.rotation.x = Math.PI / 2.5;
  g1.add(ringA);
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.010, 12, 64), holoMat);
  ringB.rotation.y = Math.PI / 3;
  g1.add(ringB);
  models.push(g1);

  // 2: High-Poly 3D Niacinamide Aromatic Molecular Complex
  const g2 = new THREE.Group();
  const hexR = 0.31;
  const atomGeo = new THREE.SphereGeometry(0.068, 16, 16);
  const bondGeo = new THREE.CylinderGeometry(0.015, 0.015, hexR, 12);
  for (let i = 0; i < 6; i++) {
    const a0 = (i / 6) * Math.PI * 2;
    const a1 = ((i + 1) / 6) * Math.PI * 2;
    const p0 = new THREE.Vector3(Math.cos(a0) * hexR, Math.sin(a0) * hexR, 0);
    const p1 = new THREE.Vector3(Math.cos(a1) * hexR, Math.sin(a1) * hexR, 0);
    const n = new THREE.Mesh(atomGeo, holoMat);
    n.position.copy(p0);
    g2.add(n);

    const mid = p0.clone().add(p1).multiplyScalar(0.5);
    const bond = new THREE.Mesh(bondGeo, holoMat);
    bond.position.copy(mid);
    bond.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize());
    g2.add(bond);
  }
  const sidePos = new THREE.Vector3(hexR + 0.21, 0.08, 0.04);
  const sideAtom = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 16), holoMat);
  sideAtom.position.copy(sidePos);
  g2.add(sideAtom);
  const sideBond = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.22, 12), holoMat);
  sideBond.position.set(hexR + 0.10, 0.04, 0.02);
  sideBond.rotation.z = Math.PI / 2.35;
  g2.add(sideBond);
  const electronRing = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.008, 8, 64), holoMat);
  electronRing.rotation.x = Math.PI / 2.8;
  g2.add(electronRing);
  models.push(g2);

  return models;
}

/* =========================================================
   Retina 512x740 Floating 3D Holographic CV Telemetry HUD
   ========================================================= */
function createRetinaHudPainter() {
  const W = 512;
  const H = 740;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const tex = makeTexture(canvas, false);

  function drawCornerBrackets(x, y, w, h, len, color, lw = 2) {
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.beginPath();
    // TL
    ctx.moveTo(x, y + len); ctx.lineTo(x, y); ctx.lineTo(x + len, y);
    // TR
    ctx.moveTo(x + w - len, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + len);
    // BL
    ctx.moveTo(x, y + h - len); ctx.lineTo(x, y + h); ctx.lineTo(x + len, y + h);
    // BR
    ctx.moveTo(x + w - len, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - len);
    ctx.stroke();
  }

  // Specimen 01: High-Craft Glowing Camellia Blossom + Live CV Segmentation Polygon & Landmarks
  function drawSpecimenCamellia(cx, cy, t, scale = 1) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    const breath = 1 + Math.sin(t * 2.2) * 0.03;

    // Sculpted botanical leaves behind flower
    const drawLeaf = (ang, len, wid) => {
      ctx.save();
      ctx.rotate(ang + Math.sin(t * 1.4 + ang) * 0.03);
      const lg = ctx.createLinearGradient(0, 0, len, 0);
      lg.addColorStop(0, '#134a31');
      lg.addColorStop(0.7, '#2d8a5b');
      lg.addColorStop(1, '#58c98a');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(len * 0.5, -wid, len, 0);
      ctx.quadraticCurveTo(len * 0.5, wid, 0, 0);
      ctx.fill();
      // Center leaf vein
      ctx.strokeStyle = 'rgba(130, 240, 185, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(4, 0); ctx.lineTo(len * 0.85, 0);
      ctx.stroke();
      ctx.restore();
    };
    drawLeaf(-2.65, 84, 24);
    drawLeaf(0.45, 76, 22);
    drawLeaf(-0.52, 68, 19);

    // Outer 7 layered velvety rose-crimson Camellia petals
    ctx.shadowColor = 'rgba(255, 52, 128, 0.55)';
    ctx.shadowBlur = 16;
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2 + t * 0.16;
      ctx.save();
      ctx.rotate(a);
      const pg = ctx.createRadialGradient(24 * breath, 0, 4, 34 * breath, 0, 38 * breath);
      pg.addColorStop(0, '#ff8eb8');
      pg.addColorStop(0.45, '#ff2e7a');
      pg.addColorStop(1, '#9c1449');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.ellipse(32 * breath, 0, 30 * breath, 22 * breath, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Inner 6 luminous blush petals
    ctx.shadowBlur = 8;
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 - t * 0.14 + 0.35;
      ctx.save();
      ctx.rotate(a);
      const pg = ctx.createRadialGradient(14 * breath, 0, 2, 18 * breath, 0, 24 * breath);
      pg.addColorStop(0, '#ffd0e2');
      pg.addColorStop(0.55, '#ff5c9b');
      pg.addColorStop(1, '#c91c5d');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.ellipse(18 * breath, 0, 19 * breath, 14 * breath, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Radiant golden stamen cluster
    ctx.shadowColor = '#ffb703';
    ctx.shadowBlur = 14;
    const sg = ctx.createRadialGradient(0, 0, 2, 0, 0, 16);
    sg.addColorStop(0, '#fff7cc');
    sg.addColorStop(0.6, '#ffc300');
    sg.addColorStop(1, '#e85d04');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Computer Vision Segmentation Polygon + Bounding Box + Keypoint Landmarks
    if (scale > 0.6) {
      ctx.strokeStyle = 'rgba(94, 242, 255, 0.72)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      for (let i = 0; i <= 12; i++) {
        const a = (i / 12) * Math.PI * 2 + t * 0.16;
        const rr = 64 + Math.sin(a * 7) * 5;
        const px = Math.cos(a) * rr;
        const py = Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.setLineDash([]);

      // Keypoint nodes on contour
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + t * 0.16;
        const kx = Math.cos(a) * 65;
        const ky = Math.sin(a) * 65;
        ctx.fillStyle = '#5ef2ff';
        ctx.beginPath();
        ctx.arc(kx, ky, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }

      drawCornerBrackets(-80, -72, 160, 144, 16, '#5ef2ff', 2);

      // Micro CV label badge inside viewport
      ctx.font = '500 12px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#8ef6ff';
      ctx.fillText('MASK IoU 0.94', -76, -80);
      ctx.fillStyle = '#ff8fb8';
      ctx.fillText('CONF 98.4%', 14, 90);
    }

    ctx.restore();
  }

  // Specimen 02: High-Craft 3D-Shaded CIE L*a*b* Colorimetry Sphere + Skin Calibration Swatches
  function drawSpecimenColorimetry(cx, cy, t, scale = 1) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    const oy = scale > 0.6 ? -18 : 0;

    // Back half of tilted cyan orbital calibration ring
    ctx.strokeStyle = 'rgba(56, 217, 255, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, oy, 76, 22, -0.18, Math.PI, Math.PI * 2);
    ctx.stroke();

    // Glowing 3D-shaded CIE L*a*b* spectral sphere
    ctx.shadowColor = 'rgba(255, 184, 48, 0.55)';
    ctx.shadowBlur = 18;
    const rg = ctx.createRadialGradient(-16, oy - 16, 4, 0, oy, 48);
    rg.addColorStop(0, '#fff9db');
    rg.addColorStop(0.32, '#ffd166');
    rg.addColorStop(0.7, '#f77f00');
    rg.addColorStop(1, '#9c2c0e');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(0, oy, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Crisp equatorial meridian gridlines across sphere
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, oy, 46, 14, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, oy, 18, 46, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Front half of tilted cyan orbital ring + moving optical sampling bead
    ctx.strokeStyle = '#6ef4ff';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, oy, 76, 22, -0.18, 0, Math.PI);
    ctx.stroke();

    const orbA = (t * 1.1) % (Math.PI * 2);
    const ox = Math.cos(orbA) * 76;
    const oyDot = oy + Math.sin(orbA) * 22;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ox, oyDot, 4.2, 0, Math.PI * 2);
    ctx.fill();

    if (scale > 0.6) {
      // 5 real CIE Lab ITA° skin calibration swatches
      const tones = [
        { hex: '#f2dfcf', deg: '+58°' },
        { hex: '#dfc0a5', deg: '+42°' },
        { hex: '#c69473', deg: '+26°' },
        { hex: '#9e6a4e', deg: '+8°' },
        { hex: '#6e4432', deg: '-24°' },
      ];
      const activeSw = Math.floor(t * 0.9) % 5;
      tones.forEach((sw, idx) => {
        const sx = -126 + idx * 52;
        const sy = 50;
        ctx.fillStyle = sw.hex;
        ctx.fillRect(sx, sy, 42, 22);
        if (idx === activeSw) {
          ctx.strokeStyle = '#5ef2ff';
          ctx.lineWidth = 2;
          ctx.strokeRect(sx - 2, sy - 2, 46, 26);
        }
        ctx.font = '500 10px "IBM Plex Mono", monospace';
        ctx.fillStyle = idx === activeSw ? '#8ef6ff' : 'rgba(180, 220, 232, 0.65)';
        ctx.fillText(sw.deg, sx + 6, sy + 36);
      });

      ctx.font = '500 12px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#ffd166';
      ctx.fillText('D65 · ΔE2000 0.82', -126, -78);
    }

    ctx.restore();
  }

  // Specimen 03: High-Craft Niacinamide Molecular Ring + Real INCI OCR Detection Bounding Boxes
  function drawSpecimenInci(cx, cy, t, scale = 1) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    const mx = scale > 0.6 ? -84 : 0;
    const r = scale > 0.6 ? 44 : 38;
    const nodes = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + t * 0.35;
      nodes.push({
        x: mx + Math.cos(a) * r,
        y: Math.sin(a) * r,
        col: i === 0 ? '#ff6b6b' : i % 2 === 0 ? '#38d9ff' : '#a864ff',
      });
    }
    const sideA = t * 0.35 + 0.35;
    const sideNode = {
      x: mx + Math.cos(sideA) * (r + 32),
      y: Math.sin(sideA) * (r + 24),
      col: '#ff4d8d',
    };

    // Glowing molecular bonds
    ctx.strokeStyle = 'rgba(94, 242, 255, 0.72)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    nodes.forEach((n, i) => (i === 0 ? ctx.moveTo(n.x, n.y) : ctx.lineTo(n.x, n.y)));
    ctx.closePath();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 107, 139, 0.8)';
    ctx.beginPath();
    ctx.moveTo(nodes[0].x, nodes[0].y);
    ctx.lineTo(sideNode.x, sideNode.y);
    ctx.stroke();

    // Smooth glossy glowing atoms
    const drawAtom = (x, y, rad, col) => {
      ctx.shadowColor = col;
      ctx.shadowBlur = 12;
      const ag = ctx.createRadialGradient(x - rad * 0.3, y - rad * 0.3, 1, x, y, rad);
      ag.addColorStop(0, '#ffffff');
      ag.addColorStop(0.45, col);
      ag.addColorStop(1, '#102436');
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    };
    nodes.forEach((n) => drawAtom(n.x, n.y, 10, n.col));
    drawAtom(sideNode.x, sideNode.y, 11.5, sideNode.col);

    // Live INCI OCR Bounding Boxes on right side of viewport
    if (scale > 0.6) {
      const items = [
        { name: 'Niacinamide 5%', score: '0.98', col: '#38d9ff' },
        { name: 'Centella Asiatica', score: '0.96', col: '#58d68d' },
        { name: 'Ceramide NP', score: '0.95', col: '#ff6b9d' },
      ];
      items.forEach((item, i) => {
        const bx = 4;
        const by = -62 + i * 44;
        ctx.fillStyle = 'rgba(10, 32, 46, 0.85)';
        ctx.fillRect(bx, by, 198, 34);
        ctx.strokeStyle = item.col;
        ctx.lineWidth = 1.6;
        ctx.strokeRect(bx, by, 198, 34);

        ctx.font = '500 13px "IBM Plex Mono", monospace';
        ctx.fillStyle = '#e8fbff';
        ctx.fillText(item.name, bx + 10, by + 21);
        ctx.fillStyle = item.col;
        ctx.fillText(item.score, bx + 158, by + 21);
      });

      // Sweeping cyan OCR laser line
      const scanY = -88 + ((t * 68) % 176);
      const laserGrad = ctx.createLinearGradient(0, scanY - 14, 0, scanY + 4);
      laserGrad.addColorStop(0, 'rgba(94, 242, 255, 0)');
      laserGrad.addColorStop(1, 'rgba(94, 242, 255, 0.28)');
      ctx.fillStyle = laserGrad;
      ctx.fillRect(-208, scanY - 14, 416, 16);
      ctx.fillStyle = '#8ef6ff';
      ctx.fillRect(-208, scanY, 416, 2);
    }

    ctx.restore();
  }

  function drawSpecimen(idx, cx, cy, t, scale) {
    if (idx === 0) drawSpecimenCamellia(cx, cy, t, scale);
    else if (idx === 1) drawSpecimenColorimetry(cx, cy, t, scale);
    else drawSpecimenInci(cx, cy, t, scale);
  }

  function render(t, activeIdx, glitchProgress) {
    const spec = SPECIMENS[activeIdx];
    const inGlitch = glitchProgress > 0;

    // 1. Translucent Obsidian-Cyan Holographic Glass Backing
    ctx.clearRect(0, 0, W, H);
    const panelBg = ctx.createLinearGradient(0, 0, 0, H);
    panelBg.addColorStop(0, 'rgba(6, 22, 34, 0.93)');
    panelBg.addColorStop(1, 'rgba(4, 15, 24, 0.95)');
    ctx.fillStyle = panelBg;
    ctx.fillRect(0, 0, W, H);

    // Ultra-fine holographic horizontal micro-scanlines
    ctx.fillStyle = 'rgba(94, 242, 255, 0.032)';
    for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 1);

    // Outer frame + crisp white/cyan corner L-brackets
    ctx.strokeStyle = 'rgba(94, 242, 255, 0.34)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(7, 7, W - 14, H - 14);
    drawCornerBrackets(3, 3, W - 6, H - 6, 26, '#e8fbff', 3);

    // 2. Header Bar (y: 20..76)
    ctx.fillStyle = 'rgba(10, 32, 46, 0.95)';
    ctx.fillRect(22, 22, 52, 48);
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(22, 22, 52, 48);

    ctx.font = '600 26px "IBM Plex Mono", monospace';
    ctx.fillStyle = spec.accent;
    ctx.textAlign = 'center';
    ctx.fillText(spec.num, 48, 55);
    ctx.textAlign = 'left';

    ctx.font = '600 15px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#e6fbff';
    ctx.fillText(spec.tag, 88, 43);

    ctx.font = '400 11px "IBM Plex Mono", monospace';
    ctx.fillStyle = 'rgba(130, 228, 245, 0.72)';
    ctx.fillText('OPTICAL BIO-TELEMETRY · LIVE', 88, 62);

    // Top-right high-density flickering signal barcode
    for (let i = 0; i < 22; i++) {
      const bh = 8 + Math.round((Math.sin(t * 6.2 + i * 1.45) * 0.5 + 0.5) * 32);
      ctx.fillStyle = i % 6 === 0 ? spec.accent : '#7af5ff';
      ctx.fillRect(354 + i * 6.2, 66 - bh, 3.5, bh);
    }

    ctx.fillStyle = 'rgba(94, 242, 255, 0.24)';
    ctx.fillRect(20, 84, W - 40, 1.5);

    // 3. Upper Specimen Optical Viewport (y: 98..348)
    const vx = 22, vy = 98, vw = W - 44, vh = 248;
    ctx.fillStyle = 'rgba(3, 12, 20, 0.78)';
    ctx.fillRect(vx, vy, vw, vh);

    // Crisp 1px optical coordinate grid
    ctx.strokeStyle = 'rgba(56, 217, 255, 0.09)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let gx = vx + 26; gx < vx + vw; gx += 26) {
      ctx.moveTo(gx, vy); ctx.lineTo(gx, vy + vh);
    }
    for (let gy = vy + 26; gy < vy + vh; gy += 26) {
      ctx.moveTo(vx, gy); ctx.lineTo(vx + vw, gy);
    }
    ctx.stroke();

    drawCornerBrackets(vx + 6, vy + 6, vw - 12, vh - 12, 12, 'rgba(94, 242, 255, 0.55)', 1.5);

    if (inGlitch) {
      // Sleek holographic chromatic slice & laser wipe transition
      const intensity = Math.sin(glitchProgress * Math.PI);
      for (let s = 0; s < 18; s++) {
        const sy = vy + 20 + s * 11;
        const shift = Math.sin(s * 2.3 + t * 44) * 65 * intensity;
        const bw = 120 + Math.abs(Math.cos(s * 1.6)) * 180 * intensity;
        ctx.fillStyle = s % 2 === 0 ? spec.accent : '#5ef2ff';
        ctx.fillRect(W / 2 - bw / 2 + shift, sy, bw, 3);
      }
      const wipeY = vy + (1 - glitchProgress) * vh;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(vx, wipeY, vw, 3);
    } else {
      drawSpecimen(activeIdx, W / 2, vy + vh / 2, t, 1.0);
    }

    // 4. Middle Telemetry Row (y: 362..498)
    // Left: Smooth High-Res Luminous Cyan Spectral Area Chart
    const ax = 22, ay = 362, aw = 296, ah = 132;
    ctx.fillStyle = 'rgba(4, 15, 24, 0.78)';
    ctx.fillRect(ax, ay, aw, ah);
    ctx.strokeStyle = 'rgba(56, 217, 255, 0.24)';
    ctx.lineWidth = 1;
    ctx.strokeRect(ax, ay, aw, ah);

    // Subtle chart gridlines
    ctx.strokeStyle = 'rgba(56, 217, 255, 0.08)';
    for (let ly = ay + 32; ly < ay + ah; ly += 32) {
      ctx.beginPath(); ctx.moveTo(ax, ly); ctx.lineTo(ax + aw, ly); ctx.stroke();
    }

    ctx.font = '500 10px "IBM Plex Mono", monospace';
    ctx.fillStyle = 'rgba(130, 228, 245, 0.65)';
    ctx.fillText('SPECTRAL REFLECTANCE · 380–780nm'.replace('–', ' to '), ax + 10, ay + 16);

    if (!inGlitch) {
      const pts = 44;
      const areaGrad = ctx.createLinearGradient(0, ay + 24, 0, ay + ah);
      areaGrad.addColorStop(0, 'rgba(43, 224, 200, 0.45)');
      areaGrad.addColorStop(1, 'rgba(43, 224, 200, 0.02)');

      ctx.beginPath();
      ctx.moveTo(ax + 4, ay + ah - 4);
      let peakX = ax + 4, peakY = ay + ah;
      for (let i = 0; i < pts; i++) {
        const u = i / (pts - 1);
        const val =
          0.38 +
          0.24 * Math.sin(u * 8.2 + t * 2.0 + activeIdx * 2.1) +
          0.16 * Math.cos(u * 14.5 - t * 1.4) +
          0.08 * Math.sin(u * 23.0 + activeIdx);
        const x = ax + 4 + u * (aw - 8);
        const y = ay + ah - 6 - Math.max(10, val * (ah - 30));
        ctx.lineTo(x, y);
        if (y < peakY) { peakY = y; peakX = x; }
      }
      ctx.lineTo(ax + aw - 4, ay + ah - 4);
      ctx.closePath();
      ctx.fillStyle = areaGrad;
      ctx.fill();

      // Bright top stroke
      ctx.beginPath();
      for (let i = 0; i < pts; i++) {
        const u = i / (pts - 1);
        const val =
          0.38 +
          0.24 * Math.sin(u * 8.2 + t * 2.0 + activeIdx * 2.1) +
          0.16 * Math.cos(u * 14.5 - t * 1.4) +
          0.08 * Math.sin(u * 23.0 + activeIdx);
        const x = ax + 4 + u * (aw - 8);
        const y = ay + ah - 6 - Math.max(10, val * (ah - 30));
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = '#5ef2e0';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Glowing peak dot
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(peakX, peakY, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Right: Crisp Segmented Radial Donut Gauge with 36 Perimeter Ticks & Live Value
    const dcx = 412, dcy = 428, dR = 50;
    const progress = inGlitch ? 0.12 : spec.gaugeTarget + Math.sin(t * 2.0) * 0.025;

    // Fine 36-tick outer dial
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2 - Math.PI / 2;
      const major = i % 3 === 0;
      ctx.strokeStyle = major ? 'rgba(94, 242, 255, 0.55)' : 'rgba(94, 242, 255, 0.22)';
      ctx.lineWidth = major ? 1.8 : 1;
      ctx.beginPath();
      ctx.moveTo(dcx + Math.cos(a) * (dR + 6), dcy + Math.sin(a) * (dR + 6));
      ctx.lineTo(dcx + Math.cos(a) * (dR + (major ? 12 : 9)), dcy + Math.sin(a) * (dR + (major ? 12 : 9)));
      ctx.stroke();
    }

    // Background track
    ctx.strokeStyle = 'rgba(22, 62, 78, 0.9)';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.arc(dcx, dcy, dR - 6, 0, Math.PI * 2);
    ctx.stroke();

    // Luminous colored progress arc
    ctx.shadowColor = spec.accent;
    ctx.shadowBlur = 12;
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(dcx, dcy, dR - 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
    ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.shadowBlur = 0;

    ctx.font = '600 17px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#eefbff';
    ctx.textAlign = 'center';
    ctx.fillText(inGlitch ? 'SYNC' : spec.gaugeVal, dcx, dcy + 6);
    ctx.textAlign = 'left';

    // 5. Lower Telemetry Row (y: 510..616)
    // Left: 14-Column Crisp Equalizer Histogram with Peak Caps
    const ex = 22, ey = 510, ew = 266, eh = 104;
    ctx.fillStyle = 'rgba(4, 15, 24, 0.78)';
    ctx.fillRect(ex, ey, ew, eh);
    ctx.strokeStyle = 'rgba(56, 217, 255, 0.22)';
    ctx.lineWidth = 1;
    ctx.strokeRect(ex, ey, ew, eh);

    if (!inGlitch) {
      for (let i = 0; i < 14; i++) {
        const v = 0.22 + 0.68 * (0.5 + 0.5 * Math.sin(t * 3.8 + i * 0.95 + activeIdx * 1.9));
        const bh = Math.max(10, Math.round(v * (eh - 22)));
        const bx = ex + 12 + i * 17.6;
        const by = ey + eh - 10 - bh;
        ctx.fillStyle = i % 4 === 0 ? '#eefbff' : '#38d9ff';
        ctx.fillRect(bx, by, 10, bh);
        // Bright peak cap
        ctx.fillStyle = i % 4 === 0 ? spec.accent : '#a8f8ff';
        ctx.fillRect(bx, by - 5, 10, 2.5);
      }
    }

    // Right: 4 Labeled Scientific Metric Progress Bars
    const hx = 302, hy = 514, hw = 188;
    for (let i = 0; i < 4; i++) {
      const rowY = hy + i * 25;
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillStyle = 'rgba(180, 232, 245, 0.85)';
      ctx.fillText(spec.barLabels[i], hx, rowY + 12);

      const barX = hx + 36;
      const barW = hw - 36;
      ctx.fillStyle = '#0c2635';
      ctx.fillRect(barX, rowY + 3, barW, 11);

      if (!inGlitch) {
        const val = Math.max(0.2, Math.min(0.98, spec.barsBase[i] + Math.sin(t * 2.5 + i * 1.4) * 0.05));
        ctx.fillStyle = i === 0 ? spec.accent : '#5ef2ff';
        ctx.fillRect(barX + 2, rowY + 5, Math.round(val * (barW - 4)), 7);
      }
    }

    // 6. Bottom Interactive 3-Card Specimen Preview Strip (y: 628..720)
    const cardW = 148;
    const cardH = 90;
    const gap = 12;
    const startX = 22;
    const startY = 628;

    for (let i = 0; i < 3; i++) {
      const cx0 = startX + i * (cardW + gap);
      const selected = i === activeIdx;
      ctx.fillStyle = selected ? 'rgba(14, 38, 52, 0.96)' : 'rgba(5, 16, 25, 0.88)';
      ctx.fillRect(cx0, startY, cardW, cardH);

      ctx.strokeStyle = selected ? SPECIMENS[i].accent : 'rgba(94, 242, 255, 0.28)';
      ctx.lineWidth = selected ? 2.5 : 1.2;
      ctx.strokeRect(cx0, startY, cardW, cardH);

      // Tiny index label
      ctx.font = '600 10px "IBM Plex Mono", monospace';
      ctx.fillStyle = selected ? SPECIMENS[i].accent : 'rgba(150, 220, 235, 0.55)';
      ctx.fillText(SPECIMENS[i].num, cx0 + 8, startY + 15);

      drawSpecimen(i, cx0 + cardW / 2, startY + cardH / 2 + 4, t, 0.34);
    }

    tex.needsUpdate = true;
  }

  return { tex, render };
}

/* =========================================================
   Main Export: initVisionBioChamber
   ========================================================= */
export function initVisionBioChamber({ canvas, onSpecimenChange } = {}) {
  if (!canvas) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x040a0f);

  // Real Studio PBR Reflections (makes white ceramic, glass & botanicals gleam!)
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.72;

  const camera = new THREE.PerspectiveCamera(34, 1.55, 0.1, 60);

  // Post-processing Composer with Selective Luxury UnrealBloom
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(800, 500), 0.36, 0.45, 0.82);
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  // Studio Backdrop Radial Glow Plane
  const bgCanvas = document.createElement('canvas');
  bgCanvas.width = 512;
  bgCanvas.height = 512;
  const bgCtx = bgCanvas.getContext('2d');
  const grad = bgCtx.createRadialGradient(195, 385, 18, 250, 300, 320);
  grad.addColorStop(0, '#103747');
  grad.addColorStop(0.42, '#071a24');
  grad.addColorStop(1, '#04090d');
  bgCtx.fillStyle = grad;
  bgCtx.fillRect(0, 0, 512, 512);
  const bgPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(32, 22),
    new THREE.MeshBasicMaterial({ map: makeTexture(bgCanvas, false), depthWrite: false })
  );
  bgPlane.position.set(0, 0, -6.5);
  scene.add(bgPlane);

  // Subtle Soft Reflective Studio Floor Halo right beneath Pedestal
  const floorHaloCanvas = document.createElement('canvas');
  floorHaloCanvas.width = 256;
  floorHaloCanvas.height = 256;
  const fhCtx = floorHaloCanvas.getContext('2d');
  const fhGrad = fhCtx.createRadialGradient(128, 128, 12, 128, 128, 124);
  fhGrad.addColorStop(0, 'rgba(56, 224, 255, 0.42)');
  fhGrad.addColorStop(0.55, 'rgba(24, 128, 158, 0.18)');
  fhGrad.addColorStop(1, 'rgba(4, 10, 15, 0)');
  fhCtx.fillStyle = fhGrad;
  fhCtx.fillRect(0, 0, 256, 256);
  const floorHalo = new THREE.Mesh(
    new THREE.CircleGeometry(2.65, 64),
    new THREE.MeshBasicMaterial({
      map: makeTexture(floorHaloCanvas, false),
      transparent: true,
      depthWrite: false,
    })
  );
  floorHalo.rotation.x = -Math.PI / 2;
  floorHalo.position.set(-1.18, -2.51, 0);
  scene.add(floorHalo);

  // Balanced Studio Lighting (key kept slightly restrained so white ceramic stays crisp without blooming)
  scene.add(new THREE.AmbientLight(0x3a6478, 0.72));

  const keyLight = new THREE.DirectionalLight(0xedf6ff, 1.55);
  keyLight.position.set(-3.5, 6.2, 5.2);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x5ef2ff, 1.2);
  rimLight.position.set(4.5, 2.8, -3.5);
  scene.add(rimLight);

  const underGlow = new THREE.PointLight(0x38e8ff, 1.6, 6.5);
  underGlow.position.set(-1.18, -2.25, 0.7);
  scene.add(underGlow);

  const rig = new THREE.Group();
  scene.add(rig);

  /* ---------------------------------------------------------
     A) LEFT / CENTER: Studio HD Cosmetics x CV Bio-Chamber
     --------------------------------------------------------- */
  const chamber = new THREE.Group();
  chamber.position.set(-1.18, -0.12, 0);
  rig.add(chamber);

  // Anodized Matte Ceramic White + Brushed Titanium Trim
  const ceramicWhiteMat = new THREE.MeshPhysicalMaterial({
    color: 0xd6dfe6,
    roughness: 0.24,
    metalness: 0.08,
    clearcoat: 0.65,
    clearcoatRoughness: 0.18,
  });
  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0x3b4b56,
    roughness: 0.30,
    metalness: 0.85,
  });
  const cyanEmissiveMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0x5ef2ff).multiplyScalar(1.35),
    toneMapped: false,
  });
  const emitterTex = createOpticalEmitterTexture(512);
  const emitterDiscMat = new THREE.MeshBasicMaterial({ map: emitterTex, toneMapped: false });

  // 1. Chamfered Lathe-Profiled Laboratory Pedestal Foot
  const footPts = [
    new THREE.Vector2(0.0, -2.38),
    new THREE.Vector2(1.18, -2.38),
    new THREE.Vector2(1.22, -2.34),
    new THREE.Vector2(1.16, -2.20),
    new THREE.Vector2(1.08, -2.16),
    new THREE.Vector2(0.86, -2.16),
  ];
  chamber.add(new THREE.Mesh(new THREE.LatheGeometry(footPts, 72), ceramicWhiteMat));

  const footGlowTop = new THREE.Mesh(new THREE.CircleGeometry(1.06, 64), emitterDiscMat);
  footGlowTop.rotation.x = -Math.PI / 2;
  footGlowTop.position.y = -2.156;
  chamber.add(footGlowTop);

  const footEdgeRing = new THREE.Mesh(new THREE.TorusGeometry(1.21, 0.018, 12, 72), cyanEmissiveMat);
  footEdgeRing.rotation.x = Math.PI / 2;
  footEdgeRing.position.y = -2.35;
  chamber.add(footEdgeRing);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.88, 0.28, 64), titaniumMat);
  neck.position.y = -2.02;
  chamber.add(neck);

  // 2. Smooth Chamfered Main Laboratory Base Collar + Curved High-DPI OLED Bezel
  const basePts = [
    new THREE.Vector2(0.84, -1.90),
    new THREE.Vector2(1.42, -1.90),
    new THREE.Vector2(1.50, -1.84),
    new THREE.Vector2(1.54, -1.56),
    new THREE.Vector2(1.48, -1.50),
    new THREE.Vector2(1.32, -1.50),
  ];
  chamber.add(new THREE.Mesh(new THREE.LatheGeometry(basePts, 72), ceramicWhiteMat));

  const baseTrim = new THREE.Mesh(new THREE.TorusGeometry(1.51, 0.016, 12, 72), titaniumMat);
  baseTrim.rotation.x = Math.PI / 2;
  baseTrim.position.y = -1.52;
  chamber.add(baseTrim);

  const baseCyanRing = new THREE.Mesh(new THREE.TorusGeometry(1.44, 0.016, 12, 72), cyanEmissiveMat);
  baseCyanRing.rotation.x = Math.PI / 2;
  baseCyanRing.position.y = -1.495;
  chamber.add(baseCyanRing);

  const bezel = createBezelOled();
  const bezelMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1.545, 1.515, 0.21, 32, 1, true, -0.46, 0.92),
    new THREE.MeshBasicMaterial({ map: bezel.tex, toneMapped: false })
  );
  bezelMesh.position.y = -1.70;
  chamber.add(bezelMesh);

  // Dark slate optical chamber floor
  const floorBed = new THREE.Mesh(
    new THREE.CylinderGeometry(1.33, 1.33, 0.10, 64),
    new THREE.MeshStandardMaterial({ color: 0x0f181c, roughness: 0.68, metalness: 0.2 })
  );
  floorBed.position.y = -1.46;
  chamber.add(floorBed);

  // 3. Sculpted High-Poly Cosmetics Botanical Interior (Zero Crude Primitives!)
  const rand = mulberry32(20261229);
  const barkMat = new THREE.MeshStandardMaterial({
    color: 0x3b281d,
    roughness: 0.82,
    metalness: 0.05,
  });

  const mainStemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.34, -1.42, 0.18),
    new THREE.Vector3(0.22, -0.90, -0.18),
    new THREE.Vector3(-0.24, -0.22, 0.24),
    new THREE.Vector3(0.30, 0.38, -0.12),
    new THREE.Vector3(-0.10, 0.96, 0.14),
    new THREE.Vector3(0.22, 1.26, -0.05),
  ]);
  chamber.add(new THREE.Mesh(new THREE.TubeGeometry(mainStemCurve, 64, 0.115, 16, false), barkMat));

  const branchSets = [
    [new THREE.Vector3(-0.08, -0.82, 0.04), new THREE.Vector3(-0.56, -1.14, 0.38), new THREE.Vector3(-0.90, -1.42, 0.22)],
    [new THREE.Vector3(0.08, -0.76, -0.06), new THREE.Vector3(0.54, -1.10, 0.34), new THREE.Vector3(0.84, -1.42, 0.12)],
    [new THREE.Vector3(0.12, 0.16, 0.05), new THREE.Vector3(0.58, 0.34, 0.26), new THREE.Vector3(0.92, 0.52, 0.16)],
    [new THREE.Vector3(-0.16, 0.44, 0.10), new THREE.Vector3(-0.62, 0.62, -0.14), new THREE.Vector3(-0.88, 0.80, 0.12)],
    [new THREE.Vector3(-0.20, -0.22, 0.22), new THREE.Vector3(-0.68, -0.32, 0.42), new THREE.Vector3(-0.94, -0.26, 0.28)],
  ];
  branchSets.forEach((pts) => {
    const c = new THREE.CatmullRomCurve3(pts);
    chamber.add(new THREE.Mesh(new THREE.TubeGeometry(c, 32, 0.052, 12, false), barkMat));
  });

  // Real Curved Sculpted Botanical Leaves (Centella & Camellia glossy emerald foliage!)
  const leafGeo = createCurvedLeafGeometry(0.32, 0.13);
  const leafDarkMat = new THREE.MeshPhysicalMaterial({
    color: 0x164a30,
    roughness: 0.28,
    clearcoat: 0.75,
    side: THREE.DoubleSide,
  });
  const leafMidMat = new THREE.MeshPhysicalMaterial({
    color: 0x2a7d4f,
    emissive: 0x092416,
    roughness: 0.24,
    clearcoat: 0.85,
    side: THREE.DoubleSide,
  });

  for (let i = 0; i < 46; i++) {
    const u = 0.18 + rand() * 0.76;
    const pt = mainStemCurve.getPoint(u);
    const spread = 0.12 + rand() * 0.56;
    const ang = rand() * Math.PI * 2;
    const lx = pt.x + Math.cos(ang) * spread;
    const lz = pt.z + Math.sin(ang) * spread;
    if (Math.hypot(lx, lz) > 1.04) continue;
    const ly = pt.y + (rand() - 0.5) * 0.28;
    const leaf = new THREE.Mesh(leafGeo, i % 2 === 0 ? leafMidMat : leafDarkMat);
    leaf.position.set(lx, ly, lz);
    leaf.rotation.set(0.5 + rand() * 1.1, ang, (rand() - 0.5) * 0.8);
    leaf.scale.setScalar(0.55 + rand() * 0.65);
    chamber.add(leaf);
  }

  // Delicate trailing botanical filaments from top cap
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.3;
    const r = 0.56 + (i % 3) * 0.20;
    const len = 0.42 + (i % 3) * 0.24;
    const vine = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.005, len, 8), leafDarkMat);
    vine.position.set(Math.cos(a) * r, 1.34 - len / 2, Math.sin(a) * r);
    chamber.add(vine);
  }

  // Hero High-Poly Sculpted 3D Camellia Blossoms (14 curved velvet petals each!)
  const camelliaPlacements = [
    { pos: [-0.74, -0.22, 0.46], rot: [0.65, 0.5, 0.2], scale: 0.32, c1: 0xe82564, c2: 0xff7aa8 },
    { pos: [0.76, 0.46, 0.34], rot: [0.55, -0.6, -0.25], scale: 0.28, c1: 0xff6b35, c2: 0xffb703 },
    { pos: [-0.62, 0.72, 0.34], rot: [0.72, 0.35, 0.1], scale: 0.24, c1: 0xf43f7e, c2: 0xffa6c4 },
    { pos: [0.66, -1.16, 0.42], rot: [0.45, -0.4, 0.2], scale: 0.25, c1: 0xe63973, c2: 0xff85b3 },
    { pos: [-0.58, -1.24, 0.50], rot: [0.5, 0.6, -0.1], scale: 0.22, c1: 0xff8c42, c2: 0xffd166 },
  ];
  camelliaPlacements.forEach((p) => {
    const flower = createSculptedCamellia(p.scale, p.c1, p.c2);
    flower.position.set(...p.pos);
    flower.rotation.set(...p.rot);
    chamber.add(flower);
  });

  // Smooth Polished Mineral River Pebbles on Submerged Chamber Bed
  const pebbleMat = new THREE.MeshPhysicalMaterial({
    color: 0x263238,
    roughness: 0.35,
    metalness: 0.1,
    clearcoat: 0.8,
  });
  const pebbleGeo = new THREE.SphereGeometry(0.10, 16, 12);
  for (let i = 0; i < 22; i++) {
    const a = rand() * Math.PI * 2;
    const r = 0.16 + rand() * 0.94;
    const st = new THREE.Mesh(pebbleGeo, pebbleMat);
    const sc = 0.5 + rand() * 0.75;
    st.scale.set(sc * 1.3, sc * 0.45, sc * 1.1);
    st.position.set(Math.cos(a) * r, -1.39, Math.sin(a) * r);
    chamber.add(st);
  }

  // 4. Shimmering Translucent Bio-Serum Liquid + Animated Ripple Meniscus + 48 Rising Micro-Droplets
  const meniscusY = -0.58;
  const serumLiquid = new THREE.Mesh(
    new THREE.CylinderGeometry(1.31, 1.31, 0.86, 64, 1, false),
    new THREE.MeshPhysicalMaterial({
      color: 0x0d6578,
      transparent: true,
      opacity: 0.28,
      roughness: 0.12,
      metalness: 0.05,
      depthWrite: false,
    })
  );
  serumLiquid.position.y = -1.01;
  chamber.add(serumLiquid);

  const meniscusRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.33, 0.014, 12, 72),
    cyanEmissiveMat
  );
  meniscusRing.rotation.x = Math.PI / 2;
  meniscusRing.position.y = meniscusY;
  chamber.add(meniscusRing);

  const waterSurface = new THREE.Mesh(
    new THREE.CircleGeometry(1.32, 64),
    new THREE.MeshPhysicalMaterial({
      color: 0x4ae8ff,
      transparent: true,
      opacity: 0.16,
      roughness: 0.08,
      clearcoat: 1.0,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  waterSurface.rotation.x = -Math.PI / 2;
  waterSurface.position.y = meniscusY;
  chamber.add(waterSurface);

  // 48 Luminous Rising Micro-Lipid Serum Droplets
  const bubbles = [];
  const bubbleMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0x9cf8ff).multiplyScalar(1.2),
    transparent: true,
    opacity: 0.78,
    toneMapped: false,
  });
  const bubbleGeo = new THREE.SphereGeometry(0.018, 10, 10);
  for (let i = 0; i < 48; i++) {
    const b = new THREE.Mesh(bubbleGeo, bubbleMat);
    const a = rand() * Math.PI * 2;
    const r = 0.20 + rand() * 0.92;
    b.scale.setScalar(0.55 + rand() * 0.9);
    b.userData = { x: Math.cos(a) * r, z: Math.sin(a) * r, phase: rand(), speed: 0.14 + rand() * 0.22 };
    chamber.add(b);
    bubbles.push(b);
  }

  // 5. Three Living Iridescent Glass Bio-Serum Specimens + Live 3D Cyan CV Tracking Reticle
  function createLuxuryBioOrb(coreHex, haloHex) {
    const group = new THREE.Group();
    const innerCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.068, 24, 24),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(coreHex).multiplyScalar(1.45),
        toneMapped: false,
      })
    );
    group.add(innerCore);

    const glassShell = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 24, 24),
      new THREE.MeshPhysicalMaterial({
        color: haloHex,
        roughness: 0.05,
        metalness: 0.1,
        iridescence: 1.0,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.45,
      })
    );
    group.add(glassShell);

    const satRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.16, 0.006, 8, 36),
      new THREE.MeshBasicMaterial({
        color: coreHex,
        transparent: true,
        opacity: 0.75,
        toneMapped: false,
      })
    );
    satRing.rotation.x = Math.PI / 2.6;
    group.add(satRing);

    const light = new THREE.PointLight(coreHex, 2.4, 3.2);
    group.add(light);

    const trail = [];
    const trailGeo = new THREE.SphereGeometry(0.026, 10, 10);
    const trailMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(haloHex).multiplyScalar(1.2),
      transparent: true,
      opacity: 0.65,
      toneMapped: false,
    });
    for (let i = 0; i < 8; i++) {
      const m = new THREE.Mesh(trailGeo, trailMat);
      m.scale.setScalar(1 - i * 0.1);
      chamber.add(m);
      trail.push(m);
    }

    chamber.add(group);
    return { group, satRing, light, trail };
  }

  const bioOrbs = [
    createLuxuryBioOrb(0xff3880, 0xff9ec7), // 01 Camellia Essence Orb
    createLuxuryBioOrb(0xffb703, 0xffe08a), // 02 CIE Lab Gold Chromophore Orb
    createLuxuryBioOrb(0x38d9ff, 0xa864ff), // 03 Niacinamide Peptide Orb
  ];

  // Live 3D Computer Vision Tracking Reticle (locks onto the active specimen in 3D space!)
  const cvReticle = new THREE.Group();
  const retMat = new THREE.MeshBasicMaterial({ color: 0x6ef4ff, toneMapped: false });
  const retRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.006, 8, 48), retMat);
  cvReticle.add(retRing);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.009, 0.009), retMat);
    tick.position.set(Math.cos(a) * 0.27, Math.sin(a) * 0.27, 0);
    tick.rotation.z = a;
    cvReticle.add(tick);
  }
  chamber.add(cvReticle);

  // Subtle horizontal CV optical scan plane
  const scanRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.30, 0.006, 8, 64),
    new THREE.MeshBasicMaterial({
      color: 0x5ef2ff,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    })
  );
  scanRing.rotation.x = Math.PI / 2;
  chamber.add(scanRing);

  // 6. High-Poly Optical Borosilicate Glass Cylinder + Etched Volumetric Graduations
  const glassMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec3 n = normalize(vNormal);
        vec3 v = normalize(vViewPos);
        float ndotv = clamp(dot(n, v), 0.0, 1.0);
        float rim = pow(1.0 - ndotv, 3.4);
        float specLeft = smoothstep(0.64, 0.74, -n.x) * smoothstep(0.90, 0.76, -n.x);
        float specRight = smoothstep(0.70, 0.80, n.x) * smoothstep(0.94, 0.82, n.x);
        float streak = specLeft * 0.48 + specRight * 0.36;
        float alpha = clamp(0.035 + rim * 0.42 + streak * 0.48, 0.0, 0.72);
        vec3 col = mix(vec3(0.58, 0.92, 1.0), vec3(0.98, 1.0, 1.0), streak + rim * 0.45);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
  const glassCylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(1.36, 1.36, 2.94, 72, 1, true),
    glassMat
  );
  glassCylinder.position.y = -0.02;
  chamber.add(glassCylinder);

  // Etched laboratory graduation markings overlay on front glass
  const etchingMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1.366, 1.366, 2.86, 48, 1, true),
    new THREE.MeshBasicMaterial({
      map: createGlassEtchingTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.78,
    })
  );
  etchingMesh.position.y = -0.02;
  chamber.add(etchingMesh);

  // 7. Smooth Chamfered Top Laboratory Cap + Optical Emitter + Soft Volumetric Beam + Rotating 3D Hologram
  const capPts = [
    new THREE.Vector2(1.32, 1.38),
    new THREE.Vector2(1.50, 1.38),
    new THREE.Vector2(1.55, 1.44),
    new THREE.Vector2(1.54, 1.56),
    new THREE.Vector2(1.46, 1.61),
    new THREE.Vector2(1.36, 1.61),
  ];
  chamber.add(new THREE.Mesh(new THREE.LatheGeometry(capPts, 72), ceramicWhiteMat));

  const capTrim = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.015, 12, 72), titaniumMat);
  capTrim.rotation.x = Math.PI / 2;
  capTrim.position.y = 1.40;
  chamber.add(capTrim);

  const topEmitterDisc = new THREE.Mesh(new THREE.CircleGeometry(1.38, 64), emitterDiscMat);
  topEmitterDisc.rotation.x = -Math.PI / 2;
  topEmitterDisc.position.y = 1.612;
  chamber.add(topEmitterDisc);

  const coneMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec3 n = normalize(vNormal);
        vec3 v = normalize(vViewPos);
        float edgeSoft = pow(abs(dot(n, v)), 0.85);
        float fade = pow(1.0 - vUv.y, 1.65) * smoothstep(0.0, 0.12, vUv.y);
        float scan = 0.84 + 0.16 * sin(vUv.y * 54.0 - uTime * 3.8);
        gl_FragColor = vec4(0.36, 0.90, 1.0, fade * edgeSoft * 0.28 * scan);
      }
    `,
  });
  const holoCone = new THREE.Mesh(
    new THREE.CylinderGeometry(1.24, 0.94, 1.02, 64, 1, true),
    coneMat
  );
  holoCone.position.y = 2.12;
  chamber.add(holoCone);

  const holoMat = createHologramMaterial();
  const holoRoot = new THREE.Group();
  holoRoot.position.y = 2.08;
  chamber.add(holoRoot);

  const topHolograms = buildTopHolograms(holoMat);
  topHolograms.forEach((m, i) => {
    m.visible = i === 0;
    holoRoot.add(m);
  });

  /* ---------------------------------------------------------
     B) RIGHT: Floating 3D-Angled Retina Holographic CV HUD
     --------------------------------------------------------- */
  const hudPainter = createRetinaHudPainter();
  const hudMat = new THREE.MeshBasicMaterial({
    map: hudPainter.tex,
    transparent: true,
    toneMapped: false, // Keeps Retina HUD text & cyan colors razor-sharp!
    side: THREE.DoubleSide,
  });
  const hudPanel = new THREE.Mesh(new THREE.PlaneGeometry(2.20, 3.18), hudMat);
  hudPanel.position.set(2.20, -0.02, 0.24);
  hudPanel.rotation.y = -0.24;
  rig.add(hudPanel);

  /* ---------------------------------------------------------
     C) Interactive State, HD/Pixel Mode, Raycasting & Resize
     --------------------------------------------------------- */
  let activeIdx = 0;
  let renderMode = 'hd'; // 'hd' (Retina + Bloom) | 'pixel' (420px Pixel Shader tribute)
  let glitchTimer = 0;
  const GLITCH_DURATION = 0.45;
  let autoCycle = true;
  let lastSwitchTime = performance.now();
  const CYCLE_MS = 5600;

  function selectSpecimen(idx, fromUser = false) {
    const next = ((idx % SPECIMENS.length) + SPECIMENS.length) % SPECIMENS.length;
    if (next === activeIdx && !fromUser) return;
    activeIdx = next;
    glitchTimer = GLITCH_DURATION;
    lastSwitchTime = performance.now();
    topHolograms.forEach((m, i) => { m.visible = i === activeIdx; });
    onSpecimenChange?.(activeIdx);
  }

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();

  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    pointerNdc.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointerNdc.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObject(hudPanel);
    if (hits.length > 0 && hits[0].uv) {
      const uv = hits[0].uv;
      if (uv.y < 0.22) {
        const cardIdx = uv.x < 0.35 ? 0 : uv.x < 0.67 ? 1 : 2;
        selectSpecimen(cardIdx, true);
      } else {
        selectSpecimen(activeIdx + 1, true);
      }
    } else {
      selectSpecimen(activeIdx + 1, true);
    }
  });

  let targetRotY = 0;
  let targetRotX = 0;
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const r = canvas.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    targetRotY = nx * 0.24;
    targetRotX = ny * 0.11;
  }, { passive: true });
  canvas.addEventListener('pointerleave', () => {
    targetRotY = 0;
    targetRotX = 0;
  });

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(200, Math.round(rect.width));
    const h = Math.max(180, Math.round(rect.height));
    const mobile = window.innerWidth <= 680;

    if (renderMode === 'pixel') {
      const pixelW = mobile ? 280 : 440;
      const pixelH = Math.max(180, Math.round(pixelW * (h / w)));
      renderer.setPixelRatio(1);
      renderer.setSize(pixelW, pixelH, false);
      composer.setPixelRatio(1);
      composer.setSize(pixelW, pixelH);
      bloomPass.strength = 0.28;
      canvas.classList.add('is-pixel-mode');
    } else {
      const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      composer.setPixelRatio(dpr);
      composer.setSize(w, h);
      bloomPass.strength = 0.36;
      canvas.classList.remove('is-pixel-mode');
    }

    camera.aspect = w / h;
    if (mobile) {
      chamber.position.set(-1.02, -0.12, 0);
      hudPanel.position.set(1.82, -0.04, 0.22);
      hudPanel.scale.setScalar(0.84);
      camera.position.set(0.24, 1.35, 10.2);
      camera.lookAt(0.24, -0.08, 0);
    } else {
      chamber.position.set(-1.18, -0.12, 0);
      hudPanel.position.set(2.20, -0.02, 0.24);
      hudPanel.scale.setScalar(1.0);
      camera.position.set(0.28, 1.62, 9.15);
      camera.lookAt(0.28, -0.06, 0);
    }
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  let isVisible = false;
  new IntersectionObserver(
    (entries) => { isVisible = entries[0]?.isIntersecting ?? false; },
    { threshold: 0.04 }
  ).observe(canvas);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lastFrameTime = performance.now();
  let hudAccum = 0;
  let elapsed = 0;

  function updateBioOrbs(t) {
    const paths = [
      (tt) => new THREE.Vector3(Math.cos(tt) * 0.78, 0.34 + Math.sin(tt * 1.4) * 0.42, Math.sin(tt * 1.6) * 0.54),
      (tt) => new THREE.Vector3(Math.cos(tt) * 0.84, meniscusY - 0.10 + Math.sin(tt * 2.0) * 0.18, Math.sin(tt) * 0.72),
      (tt) => new THREE.Vector3(Math.sin(tt * 1.1) * 0.70, -0.04 + Math.cos(tt * 0.8) * 0.64, Math.cos(tt * 0.95) * 0.64),
    ];
    const speeds = [0.82, 0.72, 0.90];
    const offsets = [0, 2.2, 4.4];

    bioOrbs.forEach((orb, idx) => {
      const tt = t * speeds[idx] + offsets[idx];
      const pos = paths[idx](tt);
      orb.group.position.copy(pos);
      orb.satRing.rotation.y = t * 2.4 + idx;
      orb.satRing.rotation.z = t * 1.3;
      orb.light.intensity = activeIdx === idx ? 3.2 : 1.5;

      orb.trail.forEach((m, i) => {
        m.position.copy(paths[idx](tt - (i + 1) * 0.11));
      });
    });

    // Lock 3D CV Tracking Reticle smoothly onto the active specimen orb!
    const targetPos = bioOrbs[activeIdx].group.position;
    cvReticle.position.lerp(targetPos, 0.18);
    cvReticle.lookAt(camera.position);
    cvReticle.rotation.z = t * 0.7;

    // Rising micro-lipid serum droplets
    bubbles.forEach((b) => {
      const d = b.userData;
      const prog = (d.phase + t * d.speed) % 1;
      b.position.set(
        d.x + Math.sin(t * 2.0 + d.phase * 10) * 0.035,
        -1.36 + prog * 0.74,
        d.z
      );
    });
  }

  function animate(now) {
    requestAnimationFrame(animate);
    if (!isVisible || document.visibilityState === 'hidden') {
      lastFrameTime = now;
      return;
    }

    const dt = Math.min(0.06, (now - lastFrameTime) * 0.001);
    lastFrameTime = now;
    elapsed += reducedMotion ? dt * 0.2 : dt;

    if (autoCycle && !reducedMotion && now - lastSwitchTime > CYCLE_MS) {
      selectSpecimen(activeIdx + 1, false);
    }

    if (glitchTimer > 0) {
      glitchTimer = Math.max(0, glitchTimer - dt);
    }

    rig.rotation.y += (targetRotY - rig.rotation.y) * 0.06;
    rig.rotation.x += (targetRotX - rig.rotation.x) * 0.06;

    holoRoot.rotation.y = elapsed * 0.95;
    holoRoot.position.y = 2.08 + Math.sin(elapsed * 2.2) * 0.045;
    holoMat.uniforms.uTime.value = elapsed;
    coneMat.uniforms.uTime.value = elapsed;

    hudPanel.position.y = -0.02 + Math.sin(elapsed * 1.5) * 0.035;

    meniscusRing.position.y = meniscusY + Math.sin(elapsed * 2.0) * 0.012;
    waterSurface.position.y = meniscusRing.position.y;
    scanRing.position.y = -1.24 + ((Math.sin(elapsed * 0.72) * 0.5 + 0.5) * 2.42);

    updateBioOrbs(elapsed);

    hudAccum += dt;
    if (hudAccum >= 0.033 || glitchTimer > 0) {
      hudAccum = 0;
      hudPainter.render(elapsed, activeIdx, glitchTimer / GLITCH_DURATION);
      updateBezelOled(bezel, elapsed, activeIdx);
    }

    composer.render();
  }

  // Initial synchronous frame
  updateBioOrbs(0);
  cvReticle.position.copy(bioOrbs[0].group.position);
  hudPainter.render(0, 0, 0);
  updateBezelOled(bezel, 0, 0);
  composer.render();
  requestAnimationFrame(animate);

  return {
    selectSpecimen: (idx) => selectSpecimen(idx, true),
    setRenderMode: (mode) => {
      renderMode = mode === 'pixel' ? 'pixel' : 'hd';
      resize();
    },
    setAutoCycle: (enabled) => {
      autoCycle = Boolean(enabled);
      if (autoCycle) lastSwitchTime = performance.now();
    },
  };
}
