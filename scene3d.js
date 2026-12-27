/* ============================================================================
   Govind Tripathi — Studio-Grade Procedural 3D Workstation Engine (Three.js)
   Unibody Anodized Aluminum Laptop + Live OS Screen + Glass Prism +
   Milled Control Dial + Wireless Mouse + Exploded Architecture Glass Stack
   Zero external 3D model downloads — instant load, crisp PBR studio lighting.
   ============================================================================ */

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const FINISH_PRESETS = {
  'space-black': {
    chassis: 0x26282e,
    chassisEdge: 0x1b1c21,
    deck: 0x212329,
    keycap: 0x121317,
    well: 0x0b0c0f,
    metalness: 0.9,
    roughness: 0.34,
    dial: 0x1d1f24,
    mouse: 0x191b20,
    emblem: 0x5c606a
  },
  silver: {
    chassis: 0xd0d4dc,
    chassisEdge: 0xbec3cc,
    deck: 0xc9cdd6,
    keycap: 0x1b1d22,
    well: 0x14161a,
    metalness: 0.88,
    roughness: 0.28,
    dial: 0xc2c6cf,
    mouse: 0xdde0e6,
    emblem: 0x8e939e
  },
  copper: {
    chassis: 0x8a5b42,
    chassisEdge: 0x6f4731,
    deck: 0x7e513a,
    keycap: 0x161211,
    well: 0x0f0c0b,
    metalness: 0.92,
    roughness: 0.31,
    dial: 0x734a34,
    mouse: 0x3b2c25,
    emblem: 0xc69678
  }
};

const SCREEN_ACCENTS = {
  desktop: 0xe87b35,
  prismhand: 0x22d3ee,
  voyage: 0x10b981,
  obsidian: 0xa78bfa,
  ocms: 0x34d399,
  architecture: 0xf59e0b,
  standby: 0xe87b35
};

// Camera choreography keyframes mapped across scroll progress [0..1]
// laptopX shifts the whole desk stage opposite the DOM editorial column
const KEYFRAMES = [
  {
    t: 0.00, // 00 Hero — dramatic 3/4 view on the right, full silhouette + prism visible
    cam: [-0.55, 2.38, 7.65],
    target: [0.05, 0.96, 0.0],
    stageX: 1.38,
    stageRotY: -0.38,
    lidDeg: 105,
    explode: 0.0,
    prismPos: [1.95, 2.15, -0.35],
    screen: 'desktop'
  },
  {
    t: 0.145, // 01 Profile / Craft — laptop cleanly on left, zero edge clipping
    cam: [0.95, 2.15, 7.1],
    target: [0.0, 0.92, 0.0],
    stageX: -1.32,
    stageRotY: 0.42,
    lidDeg: 108,
    explode: 0.0,
    prismPos: [-1.85, 2.12, -0.35],
    screen: 'desktop'
  },
  {
    t: 0.28, // 02 PrismHand — crisp right-side display close-up
    cam: [-0.15, 1.62, 5.95],
    target: [0.0, 1.08, -0.2],
    stageX: 1.32,
    stageRotY: -0.18,
    lidDeg: 101,
    explode: 0.0,
    prismPos: [1.85, 2.18, -0.25],
    screen: 'prismhand'
  },
  {
    t: 0.42, // 03 Voyage — swings left, zero left-edge clipping
    cam: [0.18, 1.60, 5.95],
    target: [0.0, 1.08, -0.2],
    stageX: -1.32,
    stageRotY: 0.18,
    lidDeg: 101,
    explode: 0.0,
    prismPos: [-1.82, 2.18, -0.25],
    screen: 'voyage'
  },
  {
    t: 0.56, // 04 Obsidian — swings right
    cam: [-0.14, 1.62, 5.9],
    target: [0.0, 1.08, -0.2],
    stageX: 1.32,
    stageRotY: -0.18,
    lidDeg: 101,
    explode: 0.0,
    prismPos: [1.82, 2.18, -0.25],
    screen: 'obsidian'
  },
  {
    t: 0.70, // 05 OCMS — swings left
    cam: [0.14, 1.62, 5.9],
    target: [0.0, 1.08, -0.2],
    stageX: -1.32,
    stageRotY: 0.18,
    lidDeg: 101,
    explode: 0.0,
    prismPos: [-1.82, 2.18, -0.25],
    screen: 'ocms'
  },
  {
    t: 0.84, // 06 Exploded Stack / Architecture — elevated isometric view on right, breathing room beside panel
    cam: [-1.25, 3.85, 8.35],
    target: [0.0, 1.48, 0.0],
    stageX: 1.56,
    stageRotY: -0.40,
    lidDeg: 120,
    explode: 1.0,
    prismPos: [2.25, 2.65, -0.95],
    screen: 'architecture'
  },
  {
    t: 1.00, // 07 Connect Finale — serene symmetric hero view framing centered copy
    cam: [0.0, 1.78, 7.65],
    target: [0.0, 0.98, 0.0],
    stageX: 0.0,
    stageRotY: 0.0,
    lidDeg: 86,
    explode: 0.0,
    prismPos: [2.45, 1.72, -0.65],
    screen: 'standby'
  }
];

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function createRoundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

function createSpeakerTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 1024;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#07080a';
  const cols = 10;
  const rows = 58;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const x = 18 + col * ((c.width - 36) / (cols - 1));
      const y = 26 + r * ((c.height - 52) / (rows - 1));
      ctx.beginPath();
      ctx.arc(x, y, 5.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

function createSoftShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(256, 256, 24, 256, 256, 240);
  g.addColorStop(0, 'rgba(0,0,0,0.68)');
  g.addColorStop(0.45, 'rgba(0,0,0,0.38)');
  g.addColorStop(0.78, 'rgba(0,0,0,0.10)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  return new THREE.CanvasTexture(c);
}

function createFloorGridTexture(isLight) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 1024, 1024);

  const lineColor = isLight ? 'rgba(20, 22, 28, 0.08)' : 'rgba(255, 255, 255, 0.055)';
  const accentColor = isLight ? 'rgba(232, 123, 53, 0.22)' : 'rgba(232, 123, 53, 0.20)';

  // Precision radial engineering rings
  const cx = 512;
  const cy = 512;
  [185, 285, 390, 480].forEach((radius, idx) => {
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = idx === 1 ? accentColor : lineColor;
    ctx.lineWidth = idx === 1 ? 1.5 : 1;
    ctx.stroke();
  });

  // Subtle crosshairs
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(40, cy);
  ctx.lineTo(984, cy);
  ctx.moveTo(cx, 40);
  ctx.lineTo(cx, 984);
  ctx.stroke();

  // Radial ticks along outer ring
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const inner = i % 6 === 0 ? 378 : 384;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.lineTo(cx + Math.cos(a) * 390, cy + Math.sin(a) * 390);
    ctx.strokeStyle = i % 6 === 0 ? accentColor : lineColor;
    ctx.lineWidth = i % 6 === 0 ? 1.6 : 1;
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createEtchedLayerTexture(code, title, subtitle, accentHex) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 1024, 512);

  // Dark high-contrast translucent glass fill for sharp exploded layer legibility
  ctx.fillStyle = 'rgba(8, 10, 16, 0.90)';
  ctx.fillRect(0, 0, 1024, 512);

  ctx.strokeStyle = accentHex;
  ctx.globalAlpha = 0.72;
  ctx.lineWidth = 5;
  ctx.strokeRect(18, 18, 988, 476);

  // Subtle circuit / grid lines inside slab
  ctx.globalAlpha = 0.16;
  ctx.lineWidth = 1.5;
  for (let x = 80; x < 980; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 22);
    ctx.lineTo(x, 490);
    ctx.stroke();
  }
  for (let y = 80; y < 460; y += 64) {
    ctx.beginPath();
    ctx.moveTo(22, y);
    ctx.lineTo(998, y);
    ctx.stroke();
  }

  // Layer corner code
  ctx.globalAlpha = 1;
  ctx.fillStyle = accentHex;
  ctx.font = '600 40px "JetBrains Mono", monospace';
  ctx.fillText(code, 58, 96);

  // Main etched label
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 84px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(title, 58, 272);

  // Sub-line technologies
  ctx.fillStyle = 'rgba(235, 238, 245, 0.85)';
  ctx.font = '500 34px "JetBrains Mono", monospace';
  ctx.fillText(subtitle, 58, 356);

  // Decorative glowing node bar
  ctx.fillStyle = accentHex;
  ctx.fillRect(58, 408, 260, 10);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(334, 408, 140, 10);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function initPortfolioScene(options = {}) {
  const canvas = document.getElementById('scene-3d-canvas');
  const fallback = document.getElementById('webgl-fallback');
  if (!canvas) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
  } catch (err) {
    console.warn('WebGL unavailable, showing CSS 3D fallback:', err);
    if (fallback) fallback.hidden = false;
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x060608);
  scene.fog = new THREE.FogExp2(0x060608, 0.042);

  // Studio environment reflections (essential for realistic anodized aluminum!)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.045).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.85;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.1, 60);
  camera.position.set(-0.85, 2.35, 6.95);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 2.8;
  controls.maxDistance = 12;
  controls.maxPolarAngle = Math.PI * 0.495;
  controls.enabled = false;

  // =========================================================================
  // STUDIO LIGHTING RIG (Key + Cool Fill + Warm Copper Rim + Screen Bounce)
  // =========================================================================
  const hemiLight = new THREE.HemisphereLight(0xdce6ff, 0x1a1715, 0.55);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff5e8, 2.6);
  keyLight.position.set(5.5, 8.5, 6.2);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0x9ec0ff, 1.1);
  fillLight.position.set(-6.5, 4.0, 2.5);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xe87b35, 1.35);
  rimLight.position.set(1.2, 4.6, -7.2);
  scene.add(rimLight);

  const screenBounce = new THREE.PointLight(0xe87b35, 0.72, 3.6, 2.0);
  screenBounce.position.set(0, 0.95, 0.35);

  // =========================================================================
  // MATERIALS (Dynamically updated for Space Black / Silver / Copper)
  // =========================================================================
  const chassisMat = new THREE.MeshPhysicalMaterial({
    color: FINISH_PRESETS['space-black'].chassis,
    metalness: 0.9,
    roughness: 0.34,
    clearcoat: 0.25,
    clearcoatRoughness: 0.45
  });

  const deckMat = new THREE.MeshStandardMaterial({
    color: FINISH_PRESETS['space-black'].deck,
    metalness: 0.88,
    roughness: 0.38
  });

  const wellMat = new THREE.MeshStandardMaterial({
    color: FINISH_PRESETS['space-black'].well,
    metalness: 0.5,
    roughness: 0.65
  });

  const keycapMat = new THREE.MeshStandardMaterial({
    color: FINISH_PRESETS['space-black'].keycap,
    metalness: 0.15,
    roughness: 0.58
  });

  const keyBacklightMat = new THREE.MeshBasicMaterial({
    color: 0xdce7ff,
    transparent: true,
    opacity: 0.52
  });

  const portMetalMat = new THREE.MeshStandardMaterial({
    color: 0x090a0d,
    metalness: 0.6,
    roughness: 0.5
  });

  const emblemMat = new THREE.MeshStandardMaterial({
    color: FINISH_PRESETS['space-black'].emblem,
    metalness: 0.98,
    roughness: 0.14
  });

  const rubberMat = new THREE.MeshStandardMaterial({
    color: 0x0d0e11,
    metalness: 0.0,
    roughness: 0.92
  });

  const bezelGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x030305,
    metalness: 0.02,
    roughness: 0.14,
    clearcoat: 0.65,
    clearcoatRoughness: 0.08
  });

  const trackpadMat = new THREE.MeshPhysicalMaterial({
    color: 0x1a1c22,
    metalness: 0.55,
    roughness: 0.16,
    clearcoat: 0.9,
    clearcoatRoughness: 0.14
  });

  const dialMat = new THREE.MeshStandardMaterial({
    color: FINISH_PRESETS['space-black'].dial,
    metalness: 0.92,
    roughness: 0.3
  });

  const mouseMat = new THREE.MeshPhysicalMaterial({
    color: FINISH_PRESETS['space-black'].mouse,
    metalness: 0.45,
    roughness: 0.24,
    clearcoat: 0.85,
    clearcoatRoughness: 0.18
  });

  const prismMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0.04,
    roughness: 0.05,
    transmission: 0.92,
    thickness: 1.2,
    ior: 1.54,
    iridescence: 0.95,
    iridescenceIOR: 1.35,
    attenuationColor: new THREE.Color(0xe87b35),
    attenuationDistance: 1.6
  });

  const prismCoreMat = new THREE.MeshBasicMaterial({
    color: 0xe87b35,
    transparent: true,
    opacity: 0.72
  });

  // =========================================================================
  // DYNAMIC LIVE RETINA SCREEN CANVAS (1280 x 800)
  // =========================================================================
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 1280;
  screenCanvas.height = 800;
  const sCtx = screenCanvas.getContext('2d');
  const screenTexture = new THREE.CanvasTexture(screenCanvas);
  screenTexture.colorSpace = THREE.SRGBColorSpace;
  screenTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const screenMat = new THREE.MeshBasicMaterial({
    map: screenTexture,
    toneMapped: false
  });

  // Preload project images for instant live laptop display switching
  const projectImages = {};
  const imageSources = {
    prismhand: 'images/prismhand.jpg',
    voyage: 'images/voyage.jpg',
    obsidian: 'images/obsidian.jpg',
    ocms: 'images/ocms.jpg'
  };
  Object.entries(imageSources).forEach(([key, src]) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      projectImages[key] = img;
      if (state.currentScreen === key) renderScreen(key);
    };
    img.src = src;
  });

  let liveVisitorText = '--';
  function getIstString() {
    const ist = new Date(Date.now() + 5.5 * 3600 * 1000);
    return ist.toUTCString().slice(17, 22) + ' IST';
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawTopMenuBar(title = 'govind.dev') {
    sCtx.fillStyle = 'rgba(10, 11, 16, 0.72)';
    sCtx.fillRect(0, 0, 1280, 42);
    sCtx.fillStyle = '#f5f5f7';
    sCtx.font = '700 18px "Plus Jakarta Sans", system-ui, sans-serif';
    sCtx.fillText('GT', 28, 28);
    sCtx.fillStyle = 'rgba(245,245,247,0.75)';
    sCtx.font = '500 15px "JetBrains Mono", monospace';
    sCtx.fillText(title, 76, 27);
    sCtx.fillStyle = '#10b981';
    sCtx.beginPath();
    sCtx.arc(1055, 22, 5, 0, Math.PI * 2);
    sCtx.fill();
    sCtx.fillStyle = 'rgba(245,245,247,0.85)';
    sCtx.fillText(`VIEWS ${liveVisitorText}   ${getIstString()}`, 1072, 27);
  }

  function renderScreen(mode) {
    const W = 1280;
    const H = 800;
    sCtx.clearRect(0, 0, W, H);

    if (mode === 'desktop') {
      // Rich dark obsidian studio wallpaper gradient
      const bg = sCtx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, '#0c0d14');
      bg.addColorStop(0.55, '#131622');
      bg.addColorStop(1, '#1d120c');
      sCtx.fillStyle = bg;
      sCtx.fillRect(0, 0, W, H);

      // Subtle glowing wallpaper orbs
      const g1 = sCtx.createRadialGradient(960, 260, 20, 960, 260, 440);
      g1.addColorStop(0, 'rgba(232, 123, 53, 0.42)');
      g1.addColorStop(1, 'rgba(232, 123, 53, 0)');
      sCtx.fillStyle = g1;
      sCtx.fillRect(0, 0, W, H);

      const g2 = sCtx.createRadialGradient(280, 620, 20, 280, 620, 420);
      g2.addColorStop(0, 'rgba(56, 189, 248, 0.25)');
      g2.addColorStop(1, 'rgba(56, 189, 248, 0)');
      sCtx.fillStyle = g2;
      sCtx.fillRect(0, 0, W, H);

      drawTopMenuBar('workspace — portfolio.config.ts');

      // Glass Code Editor Window
      roundRectPath(sCtx, 74, 88, 760, 560, 18);
      sCtx.fillStyle = 'rgba(13, 14, 20, 0.88)';
      sCtx.fill();
      sCtx.strokeStyle = 'rgba(255,255,255,0.12)';
      sCtx.lineWidth = 2;
      sCtx.stroke();

      // Window title bar & traffic lights
      ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => {
        sCtx.fillStyle = c;
        sCtx.beginPath();
        sCtx.arc(106 + i * 24, 118, 7, 0, Math.PI * 2);
        sCtx.fill();
      });
      sCtx.fillStyle = 'rgba(245,245,247,0.5)';
      sCtx.font = '500 15px "JetBrains Mono", monospace';
      sCtx.fillText('portfolio.config.ts', 194, 124);

      const codeLines = [
        [['const ', '#c084fc'], ['engineer ', '#f8fafc'], ['= {', '#94a3b8']],
        [['  name', '#7dd3fc'], [': ', '#94a3b8'], ['"Govind Tripathi"', '#86efac'], [',', '#94a3b8']],
        [['  role', '#7dd3fc'], [': ', '#94a3b8'], ['"Full-Stack & Creative Dev"', '#86efac'], [',', '#94a3b8']],
        [['  location', '#7dd3fc'], [': ', '#94a3b8'], ['"India (IST)"', '#86efac'], [',', '#94a3b8']],
        [['  stack', '#7dd3fc'], [': [', '#94a3b8']],
        [['    "React"', '#fbbf24'], [', ', '#94a3b8'], ['"Next.js"', '#fbbf24'], [', ', '#94a3b8'], ['"Three.js"', '#fbbf24'], [',', '#94a3b8']],
        [['    "Java"', '#fbbf24'], [', ', '#94a3b8'], ['"Spring Boot"', '#fbbf24'], [', ', '#94a3b8'], ['"PostgreSQL"', '#fbbf24']],
        [['  ],', '#94a3b8']],
        [['  shipped', '#7dd3fc'], [': [', '#94a3b8']],
        [['    "PrismHand"', '#22d3ee'], [', ', '#94a3b8'], ['"GamanChakra"', '#34d399'], [',', '#94a3b8']],
        [['    "Obsidian"', '#a78bfa'], [', ', '#94a3b8'], ['"OCMS Portal"', '#34d399']],
        [['  ],', '#94a3b8']],
        [['  available', '#7dd3fc'], [': ', '#94a3b8'], ['true', '#fb923c']],
        [['};', '#94a3b8']]
      ];

      sCtx.font = '500 22px "JetBrains Mono", monospace';
      codeLines.forEach((parts, r) => {
        const y = 178 + r * 33;
        sCtx.fillStyle = 'rgba(148,163,184,0.32)';
        sCtx.fillText(String(r + 1).padStart(2, '0'), 98, y);
        let x = 148;
        parts.forEach(([txt, color]) => {
          sCtx.fillStyle = color;
          sCtx.fillText(txt, x, y);
          x += sCtx.measureText(txt).width;
        });
      });

      // Right Floating Telemetry Card
      roundRectPath(sCtx, 874, 88, 332, 260, 18);
      sCtx.fillStyle = 'rgba(18, 20, 28, 0.82)';
      sCtx.fill();
      sCtx.strokeStyle = 'rgba(232, 123, 53, 0.42)';
      sCtx.lineWidth = 2;
      sCtx.stroke();

      sCtx.fillStyle = '#e87b35';
      sCtx.font = '600 16px "JetBrains Mono", monospace';
      sCtx.fillText('LIVE TELEMETRY', 904, 132);
      sCtx.fillStyle = '#f8fafc';
      sCtx.font = '700 62px "Plus Jakarta Sans", system-ui, sans-serif';
      sCtx.fillText(String(liveVisitorText), 904, 212);
      sCtx.fillStyle = 'rgba(248,250,252,0.58)';
      sCtx.font = '500 18px "JetBrains Mono", monospace';
      sCtx.fillText('Verified Real Views', 904, 248);
      sCtx.fillStyle = '#10b981';
      sCtx.fillRect(904, 282, 180, 6);
      sCtx.fillStyle = 'rgba(255,255,255,0.12)';
      sCtx.fillRect(1090, 282, 86, 6);

      // Right Secondary System Card
      roundRectPath(sCtx, 874, 378, 332, 270, 18);
      sCtx.fillStyle = 'rgba(18, 20, 28, 0.78)';
      sCtx.fill();
      sCtx.strokeStyle = 'rgba(255,255,255,0.10)';
      sCtx.lineWidth = 2;
      sCtx.stroke();

      sCtx.fillStyle = '#94a3b8';
      sCtx.font = '600 16px "JetBrains Mono", monospace';
      sCtx.fillText('SYSTEM STATUS', 904, 422);
      const metrics = [
        ['REPOS', '63+ Public', '#f8fafc'],
        ['UPTIME', '99.9% Ready', '#10b981'],
        ['ENGINE', 'Three.js PBR', '#22d3ee'],
        ['STATUS', 'Open to Hire', '#e87b35']
      ];
      metrics.forEach(([k, v, c], idx) => {
        const y = 472 + idx * 42;
        sCtx.fillStyle = 'rgba(248,250,252,0.45)';
        sCtx.font = '500 15px "JetBrains Mono", monospace';
        sCtx.fillText(k, 904, y);
        sCtx.fillStyle = c;
        sCtx.font = '600 17px "JetBrains Mono", monospace';
        sCtx.fillText(v, 1020, y);
      });

      // Minimal macOS-style Glass Dock
      roundRectPath(sCtx, 390, 706, 500, 66, 22);
      sCtx.fillStyle = 'rgba(255,255,255,0.08)';
      sCtx.fill();
      sCtx.strokeStyle = 'rgba(255,255,255,0.16)';
      sCtx.lineWidth = 1.5;
      sCtx.stroke();
      ['#e87b35', '#22d3ee', '#10b981', '#a78bfa', '#f59e0b', '#e2e8f0'].forEach((col, i) => {
        roundRectPath(sCtx, 424 + i * 74, 720, 38, 38, 10);
        sCtx.fillStyle = col;
        sCtx.fill();
      });
    } else if (projectImages[mode]) {
      const metaMap = {
        prismhand: { title: 'PrismHand — WebGL Sculptor', url: 'github.com/GovindTripathi22', accent: '#22d3ee' },
        voyage: { title: 'Voyage / GamanChakra', url: 'gaman-chakra.vercel.app', accent: '#10b981' },
        obsidian: { title: 'Obsidian Knowledge Canvas', url: 'github.com/GovindTripathi22/Obsidian', accent: '#a78bfa' },
        ocms: { title: 'OCMS — College Portal', url: 'ocms-one.vercel.app', accent: '#34d399' }
      };
      const meta = metaMap[mode];
      sCtx.fillStyle = '#0b0c10';
      sCtx.fillRect(0, 0, W, H);
      drawTopMenuBar(meta.title);

      // Browser chrome
      sCtx.fillStyle = '#15171e';
      sCtx.fillRect(0, 42, W, 46);
      ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => {
        sCtx.fillStyle = c;
        sCtx.beginPath();
        sCtx.arc(28 + i * 22, 65, 6.5, 0, Math.PI * 2);
        sCtx.fill();
      });
      roundRectPath(sCtx, 280, 51, 720, 28, 10);
      sCtx.fillStyle = 'rgba(255,255,255,0.07)';
      sCtx.fill();
      sCtx.fillStyle = meta.accent;
      sCtx.font = '500 14px "JetBrains Mono", monospace';
      sCtx.textAlign = 'center';
      sCtx.fillText(meta.url, 640, 70);
      sCtx.textAlign = 'left';

      // Crisp aspect-cover project screenshot
      const img = projectImages[mode];
      const boxY = 88;
      const boxH = H - boxY;
      const imgRatio = img.width / img.height;
      const boxRatio = W / boxH;
      let sx = 0, sy = 0, sw = img.width, sh = img.height;
      if (imgRatio > boxRatio) {
        sw = img.height * boxRatio;
        sx = (img.width - sw) / 2;
      } else {
        sh = img.width / boxRatio;
        sy = (img.height - sh) / 2;
      }
      sCtx.drawImage(img, sx, sy, sw, sh, 0, boxY, W, boxH);
    } else if (mode === 'architecture') {
      // Clean dark blueprint backdrop (no duplicate L1-L4 text behind the 3D floating glass strata)
      const bg = sCtx.createRadialGradient(640, 420, 40, 640, 420, 740);
      bg.addColorStop(0, '#141118');
      bg.addColorStop(0.55, '#0b0c12');
      bg.addColorStop(1, '#06070a');
      sCtx.fillStyle = bg;
      sCtx.fillRect(0, 0, W, H);

      sCtx.strokeStyle = 'rgba(245, 158, 11, 0.12)';
      sCtx.lineWidth = 1.5;
      for (let x = 0; x < W; x += 64) {
        sCtx.beginPath(); sCtx.moveTo(x, 0); sCtx.lineTo(x, H); sCtx.stroke();
      }
      for (let y = 0; y < H; y += 64) {
        sCtx.beginPath(); sCtx.moveTo(0, y); sCtx.lineTo(W, y); sCtx.stroke();
      }

      // Minimal glowing concentric schematic rings radiating up toward floating strata
      [140, 240, 340].forEach((rad, i) => {
        sCtx.strokeStyle = i === 1 ? 'rgba(232, 123, 53, 0.25)' : 'rgba(255, 255, 255, 0.08)';
        sCtx.lineWidth = i === 1 ? 2 : 1;
        sCtx.beginPath();
        sCtx.arc(640, 420, rad, 0, Math.PI * 2);
        sCtx.stroke();
      });

      sCtx.fillStyle = 'rgba(232, 123, 53, 0.55)';
      sCtx.font = '600 18px "JetBrains Mono", monospace';
      sCtx.textAlign = 'center';
      sCtx.fillText('SYSTEM_CORE · 4-LAYER STACK', 640, 740);
      sCtx.textAlign = 'left';
    } else if (mode === 'standby') {
      const bg = sCtx.createRadialGradient(640, 400, 30, 640, 400, 720);
      bg.addColorStop(0, '#181412');
      bg.addColorStop(0.5, '#0b0c10');
      bg.addColorStop(1, '#050507');
      sCtx.fillStyle = bg;
      sCtx.fillRect(0, 0, W, H);

      // Subtle glowing halo ring
      sCtx.strokeStyle = 'rgba(232, 123, 53, 0.55)';
      sCtx.lineWidth = 2;
      sCtx.beginPath();
      sCtx.arc(640, 385, 138, 0, Math.PI * 2);
      sCtx.stroke();

      sCtx.fillStyle = '#f5f5f7';
      sCtx.font = '800 92px "Plus Jakarta Sans", system-ui, sans-serif';
      sCtx.textAlign = 'center';
      sCtx.fillText('<GT/>', 640, 415);

      sCtx.fillStyle = 'rgba(232, 123, 53, 0.9)';
      sCtx.font = '500 22px "JetBrains Mono", monospace';
      sCtx.fillText('AVAILABLE FOR NEW BUILDS', 640, 580);
      sCtx.fillStyle = 'rgba(245, 245, 247, 0.55)';
      sCtx.font = '400 18px "JetBrains Mono", monospace';
      sCtx.fillText('govindtripathi62@gmail.com', 640, 622);
      sCtx.textAlign = 'left';
    } else {
      // Fallback placeholder while image finishes loading
      sCtx.fillStyle = '#0d0e14';
      sCtx.fillRect(0, 0, W, H);
      drawTopMenuBar(mode);
      sCtx.fillStyle = '#f5f5f7';
      sCtx.font = '600 40px "Plus Jakarta Sans", sans-serif';
      sCtx.textAlign = 'center';
      sCtx.fillText(mode.toUpperCase(), 640, 410);
      sCtx.textAlign = 'left';
    }

    screenTexture.needsUpdate = true;
  }

  // =========================================================================
  // BUILD STUDIO STAGE & PROCEDURAL 3D WORKSTATION
  // =========================================================================
  const stageGroup = new THREE.Group();
  scene.add(stageGroup);

  // Subtle etched radial studio floor
  let floorGridTex = createFloorGridTexture(false);
  const floorGridMat = new THREE.MeshBasicMaterial({
    map: floorGridTex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false
  });
  const floorGrid = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 8.5), floorGridMat);
  floorGrid.rotation.x = -Math.PI / 2;
  floorGrid.position.y = 0.002;
  stageGroup.add(floorGrid);

  // Soft contact shadow directly under laptop
  const shadowTex = createSoftShadowTexture();
  const laptopShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(4.5, 3.6),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false
    })
  );
  laptopShadow.rotation.x = -Math.PI / 2;
  laptopShadow.position.set(0, 0.004, 0.04);
  stageGroup.add(laptopShadow);

  // Subtle anodized studio desk mat pad underneath workstation
  const matShape = createRoundedRectShape(5.35, 3.15, 0.24);
  const deskMat = new THREE.Mesh(
    new THREE.ExtrudeGeometry(matShape, { depth: 0.016, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.006, bevelSegments: 3 }),
    new THREE.MeshStandardMaterial({ color: 0x090a0e, metalness: 0.12, roughness: 0.92 })
  );
  deskMat.rotation.x = Math.PI / 2;
  deskMat.position.set(0.0, 0.018, 0.0);
  stageGroup.add(deskMat);

  // --- MACBOOK PRO 14" UNIBODY WORKSTATION ---
  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(0, 0.02, 0);
  stageGroup.add(laptopGroup);

  const W = 3.126;
  const D = 2.212;
  const BASE_H = 0.118;
  const CORNER_R = 0.14;

  // Lower Unibody Aluminum Chassis
  const baseShape = createRoundedRectShape(W, D, CORNER_R);
  const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
    depth: BASE_H,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.022,
    bevelSegments: 5,
    curveSegments: 18
  });
  baseGeo.rotateX(Math.PI / 2);
  baseGeo.center();
  const baseMesh = new THREE.Mesh(baseGeo, chassisMat);
  baseMesh.position.y = 0.024 + (BASE_H + 0.044) / 2;
  laptopGroup.add(baseMesh);

  const DECK_Y = 0.024 + BASE_H + 0.044 + 0.001;

  // 4 Silicone Rubber Feet
  const footGeo = new THREE.CylinderGeometry(0.11, 0.115, 0.024, 24);
  [[-1.22, -0.78], [1.22, -0.78], [-1.22, 0.78], [1.22, 0.78]].forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(footGeo, rubberMat);
    foot.position.set(fx, 0.012, fz);
    laptopGroup.add(foot);
  });

  // Front thumb-notch lip indent
  const notchMesh = new THREE.Mesh(
    new RoundedBoxGeometry(0.62, 0.036, 0.08, 3, 0.012),
    wellMat
  );
  notchMesh.position.set(0, DECK_Y - 0.028, D / 2 + 0.012);
  laptopGroup.add(notchMesh);

  // Side Ports — Left (MagSafe 3, 2× Thunderbolt USB-C, 3.5mm Audio Jack)
  const addPort = (x, y, z, w, h, d, rotateY = 0) => {
    const p = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(h, d) * 0.35), portMetalMat);
    p.position.set(x, y, z);
    p.rotation.y = rotateY;
    laptopGroup.add(p);
  };
  const portY = 0.098;
  const sideX = W / 2 + 0.02;
  // Left side
  addPort(-sideX, portY, -0.68, 0.022, 0.034, 0.145); // MagSafe 3
  addPort(-sideX, portY, -0.36, 0.022, 0.028, 0.092); // USB-C 1
  addPort(-sideX, portY, -0.17, 0.022, 0.028, 0.092); // USB-C 2
  const jack = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.026, 16), portMetalMat);
  jack.rotation.z = Math.PI / 2;
  jack.position.set(-sideX, portY, 0.14);
  laptopGroup.add(jack);

  // Right side (HDMI 2.1, USB-C, SDXC card reader)
  addPort(sideX, portY, -0.58, 0.022, 0.038, 0.15); // HDMI
  addPort(sideX, portY, -0.26, 0.022, 0.028, 0.092); // USB-C 3
  addPort(sideX, portY, 0.08, 0.022, 0.02, 0.24); // SDXC slot

  // Recessed Keyboard Well
  const kbWell = new THREE.Mesh(
    new RoundedBoxGeometry(2.42, 0.012, 1.02, 2, 0.03),
    wellMat
  );
  kbWell.position.set(0, DECK_Y - 0.002, -0.32);
  laptopGroup.add(kbWell);

  // Speaker Grilles (Left & Right flanking keyboard)
  const spkTex = createSpeakerTexture();
  const spkMat = new THREE.MeshBasicMaterial({ map: spkTex, transparent: true, opacity: 0.82 });
  [-1.36, 1.36].forEach((sx) => {
    const spk = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 1.02), spkMat);
    spk.rotation.x = -Math.PI / 2;
    spk.position.set(sx, DECK_Y + 0.002, -0.32);
    laptopGroup.add(spk);
  });

  // 65+ Individual Sculpted Keycaps + Subtle Backlight Halo (InstancedMesh!)
  const keyDefs = [];
  const kbStartZ = -0.75;
  const rowGap = 0.162;
  const rowLayouts = [
    // Function row (14 keys)
    [1.4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.15],
    // Number row
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.55],
    // QWERTY row
    [1.45, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.1],
    // ASDF row
    [1.72, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.83],
    // ZXCV row
    [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.3],
    // Bottom row
    [1.05, 1.05, 1.05, 1.25, 5.1, 1.25, 1.05, 0.9, 0.9, 0.9]
  ];
  const rowWidthTarget = 2.30;
  rowLayouts.forEach((row, rIdx) => {
    const units = row.reduce((a, b) => a + b, 0);
    const gap = 0.022;
    const totalGaps = gap * (row.length - 1);
    const unitW = (rowWidthTarget - totalGaps) / units;
    let cursorX = -rowWidthTarget / 2;
    const z = kbStartZ + rIdx * rowGap;
    const d = rIdx === 0 ? 0.095 : 0.132;
    row.forEach((u, kIdx) => {
      const w = u * unitW;
      keyDefs.push({ x: cursorX + w / 2, z, w, d: rIdx === 5 && kIdx >= 7 ? 0.068 : d, yOff: rIdx === 5 && kIdx === 8 ? -0.032 : 0 });
      cursorX += w + gap;
    });
  });

  const keyGeo = new RoundedBoxGeometry(1, 0.026, 1, 2, 0.09);
  const keyMesh = new THREE.InstancedMesh(keyGeo, keycapMat, keyDefs.length);
  const keyGlowGeo = new THREE.PlaneGeometry(1.03, 1.03);
  keyGlowGeo.rotateX(-Math.PI / 2);
  const keyGlowMesh = new THREE.InstancedMesh(keyGlowGeo, keyBacklightMat, keyDefs.length);

  const dummy = new THREE.Object3D();
  keyDefs.forEach((k, i) => {
    dummy.position.set(k.x, DECK_Y + 0.015, k.z + k.yOff);
    dummy.scale.set(k.w, 1, k.d);
    dummy.updateMatrix();
    keyMesh.setMatrixAt(i, dummy.matrix);

    dummy.position.set(k.x, DECK_Y + 0.0055, k.z + k.yOff);
    dummy.scale.set(k.w, 1, k.d);
    dummy.updateMatrix();
    keyGlowMesh.setMatrixAt(i, dummy.matrix);
  });
  keyMesh.instanceMatrix.needsUpdate = true;
  keyGlowMesh.instanceMatrix.needsUpdate = true;
  laptopGroup.add(keyGlowMesh);
  laptopGroup.add(keyMesh);

  // Glass Force Touch Trackpad + metallic perimeter chamfer
  const tpRing = new THREE.Mesh(
    new RoundedBoxGeometry(1.06, 0.006, 0.69, 2, 0.03),
    new THREE.MeshStandardMaterial({ color: 0x050608, metalness: 0.7, roughness: 0.35 })
  );
  tpRing.position.set(0, DECK_Y + 0.001, 0.63);
  laptopGroup.add(tpRing);

  const trackpad = new THREE.Mesh(
    new RoundedBoxGeometry(1.045, 0.007, 0.675, 2, 0.028),
    trackpadMat
  );
  trackpad.position.set(0, DECK_Y + 0.002, 0.63);
  laptopGroup.add(trackpad);

  // Cylindrical Multi-Part Clutch Hinge
  const hingeMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.056, 0.056, 2.22, 24),
    wellMat
  );
  hingeMesh.rotation.z = Math.PI / 2;
  hingeMesh.position.set(0, DECK_Y - 0.015, -D / 2 + 0.035);
  laptopGroup.add(hingeMesh);

  // --- DISPLAY LID GROUP (Pivots cleanly around the physical hinge!) ---
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, DECK_Y - 0.005, -D / 2 + 0.035);
  laptopGroup.add(lidPivot);

  const LID_H = 2.09;
  const LID_THICK = 0.054;
  const lidShape = createRoundedRectShape(W, LID_H, CORNER_R);
  const lidGeo = new THREE.ExtrudeGeometry(lidShape, {
    depth: LID_THICK,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 4,
    curveSegments: 16
  });
  lidGeo.center();
  const lidShell = new THREE.Mesh(lidGeo, chassisMat);
  lidShell.position.set(0, LID_H / 2 + 0.02, -LID_THICK / 2 - 0.012);
  lidPivot.add(lidShell);

  // Etched Metallic Back Lid Emblem (<GT/>)
  const emblemCanvas = document.createElement('canvas');
  emblemCanvas.width = 512;
  emblemCanvas.height = 512;
  const eCtx = emblemCanvas.getContext('2d');
  eCtx.clearRect(0, 0, 512, 512);
  eCtx.fillStyle = '#ffffff';
  eCtx.font = '800 132px "Plus Jakarta Sans", sans-serif';
  eCtx.textAlign = 'center';
  eCtx.textBaseline = 'middle';
  eCtx.fillText('<GT/>', 256, 256);
  const emblemTex = new THREE.CanvasTexture(emblemCanvas);
  const emblemPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.95),
    new THREE.MeshBasicMaterial({ map: emblemTex, transparent: true, opacity: 0.36 })
  );
  emblemPlane.rotation.y = Math.PI;
  emblemPlane.position.set(0, LID_H / 2 + 0.04, -LID_THICK - 0.026);
  lidPivot.add(emblemPlane);

  // Glossy Obsidian Front Display Bezel
  const bezelShape = createRoundedRectShape(W - 0.02, LID_H - 0.02, CORNER_R - 0.02);
  const bezelMesh = new THREE.Mesh(new THREE.ShapeGeometry(bezelShape, 16), bezelGlassMat);
  bezelMesh.position.set(0, LID_H / 2 + 0.02, 0.002);
  lidPivot.add(bezelMesh);

  // Live 16:10 Retina Display Screen
  const SCREEN_W = 2.94;
  const SCREEN_H = 1.84;
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN_W, SCREEN_H), screenMat);
  screenMesh.position.set(0, LID_H / 2 + 0.055, 0.005);
  screenMesh.name = 'live-screen';
  lidPivot.add(screenMesh);

  // Attach subtle screen bounce point light right in front of the display
  screenBounce.position.set(0, LID_H * 0.45, 0.42);
  lidPivot.add(screenBounce);

  // Subtle camera notch & FaceTime HD emerald LED
  const notch = new THREE.Mesh(
    new RoundedBoxGeometry(0.46, 0.068, 0.01, 2, 0.016),
    new THREE.MeshBasicMaterial({ color: 0x050507 })
  );
  notch.position.set(0, LID_H / 2 + 0.055 + SCREEN_H / 2 - 0.026, 0.007);
  lidPivot.add(notch);

  const camLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.012, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0x10b981 })
  );
  camLed.position.set(0.08, LID_H / 2 + 0.055 + SCREEN_H / 2 - 0.028, 0.013);
  lidPivot.add(camLed);

  // Chin wordmark "GOVIND · PRO"
  const chinCanvas = document.createElement('canvas');
  chinCanvas.width = 512;
  chinCanvas.height = 64;
  const cCtx = chinCanvas.getContext('2d');
  cCtx.fillStyle = 'rgba(200,205,215,0.42)';
  cCtx.font = '600 22px "JetBrains Mono", monospace';
  cCtx.textAlign = 'center';
  cCtx.fillText('GOVIND TRIPATHI · DEV RIG', 256, 40);
  const chinTex = new THREE.CanvasTexture(chinCanvas);
  const chinLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(1.1, 0.13),
    new THREE.MeshBasicMaterial({ map: chinTex, transparent: true })
  );
  chinLabel.position.set(0, 0.10, 0.006);
  lidPivot.add(chinLabel);

  // Initial lid angle
  lidPivot.rotation.x = THREE.MathUtils.degToRad(90 - 106);

  // --- COMPANION 1: MILLED ANODIZED STUDIO CONTROL DIAL (LEFT DESK) ---
  const dialGroup = new THREE.Group();
  dialGroup.position.set(-2.08, 0.024, 0.42);
  stageGroup.add(dialGroup);

  const dialGlowRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.012, 12, 48),
    new THREE.MeshBasicMaterial({ color: 0xe87b35, transparent: true, opacity: 0.72 })
  );
  dialGlowRing.rotation.x = Math.PI / 2;
  dialGlowRing.position.y = 0.012;
  dialGroup.add(dialGlowRing);

  const dialBody = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.31, 0.24, 48), dialMat);
  dialBody.position.y = 0.13;
  dialGroup.add(dialBody);

  const dialCap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.03, 48), emblemMat);
  dialCap.position.y = 0.26;
  dialGroup.add(dialCap);

  const dialMarker = new THREE.Mesh(
    new THREE.BoxGeometry(0.022, 0.02, 0.12),
    new THREE.MeshBasicMaterial({ color: 0xe87b35 })
  );
  dialMarker.position.set(0, 0.278, -0.14);
  dialGroup.add(dialMarker);

  const dialShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.05, 1.05),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.6, depthWrite: false })
  );
  dialShadow.rotation.x = -Math.PI / 2;
  dialShadow.position.y = 0.004;
  dialGroup.add(dialShadow);

  // --- COMPANION 2: SCULPTED WIRELESS PEBBLE MOUSE (RIGHT DESK) ---
  const mouseGroup = new THREE.Group();
  mouseGroup.position.set(2.08, 0.024, 0.48);
  mouseGroup.rotation.y = -0.16;
  stageGroup.add(mouseGroup);

  const mouseBodyGeo = new THREE.SphereGeometry(0.32, 32, 24);
  mouseBodyGeo.scale(0.86, 0.44, 1.48);
  const mouseBody = new THREE.Mesh(mouseBodyGeo, mouseMat);
  mouseBody.position.y = 0.065;
  mouseGroup.add(mouseBody);

  const scrollStrip = new THREE.Mesh(
    new RoundedBoxGeometry(0.04, 0.02, 0.16, 2, 0.01),
    emblemMat
  );
  scrollStrip.position.set(0, 0.195, -0.16);
  mouseGroup.add(scrollStrip);

  const mouseShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 1.45),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.55, depthWrite: false })
  );
  mouseShadow.rotation.x = -Math.PI / 2;
  mouseShadow.position.y = 0.004;
  mouseGroup.add(mouseShadow);

  // --- COMPANION 3: LEVITATING REFRACTING GLASS PRISM (HOMAGE TO PRISMHAND) ---
  const prismGroup = new THREE.Group();
  prismGroup.position.set(2.25, 1.82, -0.45);
  stageGroup.add(prismGroup);

  const prismOuter = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), prismMat);
  prismGroup.add(prismOuter);

  const prismCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), prismCoreMat);
  prismGroup.add(prismCore);

  const prismWire = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.OctahedronGeometry(0.42, 0)),
    new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22 })
  );
  prismGroup.add(prismWire);

  // --- EXPLODED ARCHITECTURE GLASS STACK (Visible during Chapter 06: Stack) ---
  const stackGroup = new THREE.Group();
  stackGroup.position.set(0, 0.92, 0.55);
  stageGroup.add(stackGroup);

  const layerConfigs = [
    { code: 'L1 · FRONTEND', title: 'UI / WebGL', sub: 'React · Next.js · Three.js · GLSL', color: '#22d3ee', hex: 0x22d3ee, offsetY: 2.12 },
    { code: 'L2 · SERVICES', title: 'API / Logic', sub: 'Java · Spring Boot · Node.js · JWT', color: '#f59e0b', hex: 0xf59e0b, offsetY: 1.56 },
    { code: 'L3 · STORAGE', title: 'Data Layer', sub: 'PostgreSQL · MySQL · MongoDB · Redis', color: '#a78bfa', hex: 0xa78bfa, offsetY: 1.00 },
    { code: 'L4 · DELIVERY', title: 'Cloud & CI', sub: 'Docker · GitHub Actions · Vercel', color: '#10b981', hex: 0x10b981, offsetY: 0.44 }
  ];

  const explodedSlabs = layerConfigs.map((cfg) => {
    const tex = createEtchedLayerTexture(cfg.code, cfg.title, cfg.sub, cfg.color);
    const slabGeo = new THREE.BoxGeometry(2.52, 0.036, 1.32);
    const edgeMat = new THREE.MeshPhysicalMaterial({
      color: cfg.hex,
      metalness: 0.25,
      roughness: 0.25,
      transparent: true,
      opacity: 0.42,
      emissive: cfg.hex,
      emissiveIntensity: 0.35
    });
    const topMat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.98,
      side: THREE.DoubleSide
    });
    const slab = new THREE.Mesh(slabGeo, [edgeMat, edgeMat, topMat, edgeMat, edgeMat, edgeMat]);
    slab.userData = { targetY: cfg.offsetY };
    slab.visible = false;
    stackGroup.add(slab);
    return slab;
  });

  // =========================================================================
  // STATE & INTERACTION
  // =========================================================================
  const state = {
    scrollProgress: 0,
    smoothProgress: 0,
    mouseX: 0,
    mouseY: 0,
    smoothMouseX: 0,
    smoothMouseY: 0,
    inspectMode: false,
    manualLidDeg: 106,
    currentScreen: 'desktop',
    theme: 'dark',
    finish: 'space-black',
    explodeCurrent: 0,
    accentColor: new THREE.Color(SCREEN_ACCENTS.desktop),
    targetAccent: new THREE.Color(SCREEN_ACCENTS.desktop),
    lastClockDraw: 0
  };

  function applyFinish(name) {
    const preset = FINISH_PRESETS[name] || FINISH_PRESETS['space-black'];
    state.finish = name;
    chassisMat.color.setHex(preset.chassis);
    chassisMat.metalness = preset.metalness;
    chassisMat.roughness = preset.roughness;
    deckMat.color.setHex(preset.deck);
    wellMat.color.setHex(preset.well);
    keycapMat.color.setHex(preset.keycap);
    dialMat.color.setHex(preset.dial);
    mouseMat.color.setHex(preset.mouse);
    emblemMat.color.setHex(preset.emblem);
  }

  function applyTheme(theme) {
    state.theme = theme;
    const isLight = theme === 'light';
    const bgHex = isLight ? 0xeef0f5 : 0x060608;
    scene.background.setHex(bgHex);
    scene.fog.color.setHex(bgHex);
    scene.environmentIntensity = isLight ? 1.05 : 0.85;
    keyLight.intensity = isLight ? 2.8 : 2.6;
    fillLight.intensity = isLight ? 1.5 : 1.1;
    rimLight.intensity = isLight ? 0.95 : 1.35;
    hemiLight.intensity = isLight ? 0.95 : 0.55;
    floorGridTex.dispose();
    floorGridTex = createFloorGridTexture(isLight);
    floorGridMat.map = floorGridTex;
    floorGridMat.needsUpdate = true;
    deskMat.material.color.setHex(isLight ? 0xd5d9e2 : 0x090a0e);
    laptopShadow.material.opacity = isLight ? 0.34 : 0.78;
    dialShadow.material.opacity = isLight ? 0.25 : 0.6;
    mouseShadow.material.opacity = isLight ? 0.22 : 0.55;
    applyFinish(isLight ? 'silver' : 'space-black');
  }

  function setScreen(mode) {
    if (state.currentScreen === mode) return;
    state.currentScreen = mode;
    renderScreen(mode);
    const hex = SCREEN_ACCENTS[mode] || SCREEN_ACCENTS.desktop;
    state.targetAccent.setHex(hex);
  }

  function sampleKeyframes(progress) {
    const p = clamp(progress, 0, 1);
    let a = KEYFRAMES[0];
    let b = KEYFRAMES[KEYFRAMES.length - 1];
    for (let i = 0; i < KEYFRAMES.length - 1; i++) {
      if (p >= KEYFRAMES[i].t && p <= KEYFRAMES[i + 1].t) {
        a = KEYFRAMES[i];
        b = KEYFRAMES[i + 1];
        break;
      }
    }
    const span = Math.max(0.0001, b.t - a.t);
    const localT = easeInOutCubic((p - a.t) / span);
    return {
      cam: [lerp(a.cam[0], b.cam[0], localT), lerp(a.cam[1], b.cam[1], localT), lerp(a.cam[2], b.cam[2], localT)],
      target: [lerp(a.target[0], b.target[0], localT), lerp(a.target[1], b.target[1], localT), lerp(a.target[2], b.target[2], localT)],
      stageX: lerp(a.stageX, b.stageX, localT),
      stageRotY: lerp(a.stageRotY, b.stageRotY, localT),
      lidDeg: lerp(a.lidDeg, b.lidDeg, localT),
      explode: lerp(a.explode, b.explode, localT),
      prismPos: [lerp(a.prismPos[0], b.prismPos[0], localT), lerp(a.prismPos[1], b.prismPos[1], localT), lerp(a.prismPos[2], b.prismPos[2], localT)],
      screen: localT < 0.5 ? a.screen : b.screen
    };
  }

  // Camera keyframes mapped dynamically to real chapter scroll positions
  const CHAPTER_IDS = ['intro', 'about', 'proj-prismhand', 'proj-voyage', 'proj-obsidian', 'proj-ocms', 'stack', 'connect'];
  function syncKeyframePositions() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    CHAPTER_IDS.forEach((id, idx) => {
      const el = document.getElementById(id);
      if (!el || !KEYFRAMES[idx]) return;
      if (idx === 0) {
        KEYFRAMES[idx].t = 0;
      } else if (idx === CHAPTER_IDS.length - 1) {
        KEYFRAMES[idx].t = 1;
      } else {
        const rect = el.getBoundingClientRect();
        const top = rect.top + window.scrollY;
        const centerTarget = top + Math.min(rect.height * 0.5, window.innerHeight * 0.5) - window.innerHeight * 0.5;
        KEYFRAMES[idx].t = clamp(centerTarget / maxScroll, 0.01, 0.99);
      }
    });
  }
  syncKeyframePositions();
  window.addEventListener('resize', syncKeyframePositions);
  setTimeout(syncKeyframePositions, 400);

  function updateScrollProgress() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    state.scrollProgress = clamp(window.scrollY / maxScroll, 0, 1);
  }
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  window.addEventListener('mousemove', (e) => {
    state.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    state.mouseY = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  // Raycast click on live 3D laptop screen!
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  canvas.addEventListener('click', (e) => {
    if (!state.inspectMode) return;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObject(screenMesh, false);
    if (hits.length > 0 && typeof options.onScreenClick === 'function') {
      options.onScreenClick(state.currentScreen);
    }
  });

  function handleResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  }
  window.addEventListener('resize', handleResize);

  // Initial screen render
  renderScreen('desktop');
  if (typeof options.onReady === 'function') {
    setTimeout(() => options.onReady(), 120);
  }

  // Smooth animation loop
  const clock = new THREE.Clock();
  let lastFrame = performance.now();

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;
    const t = clock.getElapsedTime();

    const damp = 1 - Math.exp(-dt * 5.2);
    state.smoothProgress = lerp(state.smoothProgress, state.scrollProgress, damp);
    state.smoothMouseX = lerp(state.smoothMouseX, state.mouseX, 1 - Math.exp(-dt * 4));
    state.smoothMouseY = lerp(state.smoothMouseY, state.mouseY, 1 - Math.exp(-dt * 4));

    const isNarrow = window.innerWidth < 1024;
    const kf = sampleKeyframes(state.smoothProgress);

    // Sync dynamic screen when driving by scroll (not in manual inspect mode)
    if (!state.inspectMode && kf.screen !== state.currentScreen) {
      setScreen(kf.screen);
    }

    // Refresh OS desktop clock every 15s
    if (state.currentScreen === 'desktop' && now - state.lastClockDraw > 15000) {
      state.lastClockDraw = now;
      renderScreen('desktop');
    }

    // Smooth accent color shift across rim light, prism core, screen bounce, dial ring
    state.accentColor.lerp(state.targetAccent, damp);
    screenBounce.color.copy(state.accentColor);
    prismCoreMat.color.copy(state.accentColor);
    prismMat.attenuationColor.copy(state.accentColor);
    dialGlowRing.material.color.copy(state.accentColor);
    dialMarker.material.color.copy(state.accentColor);
    rimLight.color.lerp(state.accentColor, 0.35);

    // Subtle keyboard backlight breathing
    keyBacklightMat.opacity = 0.44 + Math.sin(t * 1.4) * 0.08;

    // Gentle dial rotation tied to scroll
    dialGroup.rotation.y = state.smoothProgress * Math.PI * 3.2;

    // Floating prism motion
    const pFloatY = Math.sin(t * 1.15) * 0.09;
    prismGroup.position.set(
      lerp(prismGroup.position.x, isNarrow ? kf.prismPos[0] * 0.65 : kf.prismPos[0], damp),
      lerp(prismGroup.position.y, kf.prismPos[1] + pFloatY, damp),
      lerp(prismGroup.position.z, kf.prismPos[2], damp)
    );
    prismOuter.rotation.y = t * 0.42 + state.smoothMouseX * 0.45;
    prismOuter.rotation.x = t * 0.24 - state.smoothMouseY * 0.35;
    prismCore.rotation.y = -t * 0.75;
    prismWire.rotation.copy(prismOuter.rotation);

    // Exploded Architecture Glass Stack animation
    const targetExplode = state.inspectMode ? 0 : kf.explode;
    state.explodeCurrent = lerp(state.explodeCurrent, targetExplode, damp);
    const showStack = state.explodeCurrent > 0.02;
    explodedSlabs.forEach((slab, idx) => {
      slab.visible = showStack;
      if (showStack) {
        const lift = state.explodeCurrent;
        slab.position.y = lerp(-0.2, slab.userData.targetY, lift) + Math.sin(t * 1.4 + idx * 0.7) * 0.03 * lift;
        slab.position.z = lerp(-0.35, 0.25, lift);
        slab.scale.setScalar(clamp(lift * 1.12, 0.01, 1.0));
        slab.rotation.x = 0.14 * lift;
        slab.rotation.y = Math.sin(t * 0.4 + idx * 0.3) * 0.03;
      }
    });

    if (state.inspectMode) {
      // Full interactive 360° OrbitControls inspection
      stageGroup.position.x = lerp(stageGroup.position.x, 0, damp);
      stageGroup.position.y = lerp(stageGroup.position.y, 0, damp);
      stageGroup.rotation.y = lerp(stageGroup.rotation.y, 0, damp);
      laptopGroup.rotation.x = lerp(laptopGroup.rotation.x, 0, damp);
      lidPivot.rotation.x = lerp(lidPivot.rotation.x, THREE.MathUtils.degToRad(90 - state.manualLidDeg), damp);
      controls.update();
    } else {
      // Responsive camera framing so mobile/tablet places the laptop cleanly above cards
      const targetStageX = isNarrow ? 0 : kf.stageX;
      const targetStageY = isNarrow ? 0.52 : -0.14;
      const zoomOut = isNarrow ? 1.48 : (window.innerWidth < 1280 ? 1.16 : 1.0);

      stageGroup.position.x = lerp(stageGroup.position.x, targetStageX, damp);
      stageGroup.position.y = lerp(stageGroup.position.y, targetStageY, damp);
      stageGroup.rotation.y = lerp(stageGroup.rotation.y, kf.stageRotY + state.smoothMouseX * 0.14, damp);
      laptopGroup.rotation.x = lerp(laptopGroup.rotation.x, state.smoothMouseY * 0.045, damp);

      const targetLidRad = THREE.MathUtils.degToRad(90 - kf.lidDeg);
      lidPivot.rotation.x = lerp(lidPivot.rotation.x, targetLidRad, damp);

      camera.position.x = lerp(camera.position.x, kf.cam[0] + state.smoothMouseX * 0.25, damp);
      camera.position.y = lerp(camera.position.y, kf.cam[1] - state.smoothMouseY * 0.16, damp);
      camera.position.z = lerp(camera.position.z, kf.cam[2] * zoomOut, damp);
      camera.lookAt(kf.target[0] + (isNarrow ? 0 : state.smoothMouseX * 0.12), kf.target[1] + (isNarrow ? 0.35 : 0), kf.target[2]);
    }

    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);

  const api = {
    setTheme: applyTheme,
    setFinish: applyFinish,
    setScreen: (mode) => setScreen(mode),
    setLidAngle: (deg) => {
      state.manualLidDeg = clamp(deg, 0, 128);
    },
    setVisitorCount: (val) => {
      liveVisitorText = String(val);
      if (state.currentScreen === 'desktop') renderScreen('desktop');
    },
    setInspectMode: (enabled) => {
      state.inspectMode = Boolean(enabled);
      controls.enabled = state.inspectMode;
      canvas.style.pointerEvents = state.inspectMode ? 'auto' : 'none';
      canvas.style.cursor = state.inspectMode ? 'grab' : 'default';
      if (state.inspectMode) {
        controls.target.set(0, 0.92, 0);
        camera.position.set(1.6, 2.25, 5.4);
        controls.update();
      }
    },
    resetView: () => {
      state.inspectMode = false;
      controls.enabled = false;
      canvas.style.pointerEvents = 'none';
      canvas.style.cursor = 'default';
    }
  };

  window.PortfolioScene = api;
  return api;
}
