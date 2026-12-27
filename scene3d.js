/* ============================================================================
   Govind Tripathi — Architectural Studio 3D Workstation (Three.js PBR)
   Clean, restrained industrial hardware aesthetic:
   Anodized unibody laptop + machined dial + pebble mouse + matte aluminum
   exploded architecture plates. No floating neon prisms or sci-fi fluff.
   ============================================================================ */

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const FINISH_PRESETS = {
  'space-black': {
    chassis: 0x26282e,
    deck: 0x202228,
    keycap: 0x111216,
    well: 0x0a0b0e,
    metalness: 0.9,
    roughness: 0.34,
    dial: 0x1e2025,
    mouse: 0x1b1d22,
    accentMetal: 0x626670
  },
  silver: {
    chassis: 0xd0d3da,
    deck: 0xc7cbd3,
    keycap: 0x1a1c21,
    well: 0x121418,
    metalness: 0.88,
    roughness: 0.28,
    dial: 0xc1c5cd,
    mouse: 0xd9dce2,
    accentMetal: 0x8e929b
  },
  bronze: {
    chassis: 0x8f857a,
    deck: 0x847a70,
    keycap: 0x161412,
    well: 0x0e0d0b,
    metalness: 0.9,
    roughness: 0.31,
    dial: 0x7d746a,
    mouse: 0x3b3632,
    accentMetal: 0xd4c5a9
  },
  titanium: {
    chassis: 0x948a7e,
    deck: 0x887f74,
    keycap: 0x161513,
    well: 0x0f0e0d,
    metalness: 0.92,
    roughness: 0.3,
    dial: 0x7f766b,
    mouse: 0x45403a,
    accentMetal: 0xd9cbb2
  }
};

// Desktop camera keyframes — calm neutral studio angles, zero edge clipping
const KEYFRAMES = [
  { t: 0.00, cam: [-0.28, 2.52, 8.85], target: [0.0, 0.92, 0.0], stageX: 1.56, stageRotY: -0.34, lidDeg: 105, explode: 0.0, screen: 'desktop' },
  { t: 0.14, cam: [0.85, 2.1, 7.25], target: [0.0, 0.92, 0.0], stageX: -1.35, stageRotY: 0.38, lidDeg: 108, explode: 0.0, screen: 'desktop' },
  { t: 0.28, cam: [-0.15, 1.62, 6.05], target: [0.0, 1.06, -0.2], stageX: 1.32, stageRotY: -0.18, lidDeg: 101, explode: 0.0, screen: 'prismhand' },
  { t: 0.42, cam: [0.15, 1.62, 6.05], target: [0.0, 1.06, -0.2], stageX: -1.32, stageRotY: 0.18, lidDeg: 101, explode: 0.0, screen: 'voyage' },
  { t: 0.56, cam: [-0.15, 1.62, 6.05], target: [0.0, 1.06, -0.2], stageX: 1.32, stageRotY: -0.18, lidDeg: 101, explode: 0.0, screen: 'obsidian' },
  { t: 0.70, cam: [0.15, 1.62, 6.05], target: [0.0, 1.06, -0.2], stageX: -1.32, stageRotY: 0.18, lidDeg: 101, explode: 0.0, screen: 'ocms' },
  { t: 0.84, cam: [-1.2, 3.75, 8.4], target: [0.0, 1.48, 0.0], stageX: 1.54, stageRotY: -0.36, lidDeg: 120, explode: 1.0, screen: 'architecture' },
  { t: 1.00, cam: [0.0, 1.8, 7.8], target: [0.0, 0.96, 0.0], stageX: 0.0, stageRotY: 0.0, lidDeg: 84, explode: 0.0, screen: 'standby' }
];

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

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
  ctx.fillStyle = '#070709';
  for (let r = 0; r < 58; r++) {
    for (let col = 0; col < 10; col++) {
      ctx.beginPath();
      ctx.arc(18 + col * ((c.width - 36) / 9), 26 + r * ((c.height - 52) / 57), 5.0, 0, Math.PI * 2);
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
  const g = ctx.createRadialGradient(256, 256, 28, 256, 256, 240);
  g.addColorStop(0, 'rgba(0,0,0,0.62)');
  g.addColorStop(0.5, 'rgba(0,0,0,0.28)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  return new THREE.CanvasTexture(c);
}

// Clean monochrome CAD-inspired architectural plates (no rainbow neon borders!)
function createPlateTexture(index, title, subtitle, isLight) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Luxury Swiss-precision obsidian-to-pearl plate textures with hairline titanium edge
  ctx.fillStyle = isLight ? 'rgba(255, 255, 255, 0.96)' : 'rgba(12, 12, 14, 0.95)';
  ctx.fillRect(0, 0, 1024, 512);

  ctx.strokeStyle = isLight ? 'rgba(133, 111, 76, 0.55)' : 'rgba(212, 197, 169, 0.52)';
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, 984, 472);

  // Fine inner border rule
  ctx.strokeStyle = isLight ? 'rgba(14, 14, 16, 0.08)' : 'rgba(247, 246, 242, 0.08)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(56, 138);
  ctx.lineTo(968, 138);
  ctx.stroke();

  ctx.fillStyle = isLight ? '#856f4c' : '#d4c5a9';
  ctx.font = '500 32px "JetBrains Mono", monospace';
  ctx.fillText(index, 56, 98);

  ctx.fillStyle = isLight ? '#0e0e10' : '#f7f6f2';
  ctx.font = '700 84px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(title, 56, 286);

  ctx.fillStyle = isLight ? 'rgba(14, 14, 16, 0.65)' : 'rgba(247, 246, 242, 0.66)';
  ctx.font = '400 32px "JetBrains Mono", monospace';
  ctx.fillText(subtitle, 56, 376);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function initPortfolioScene(options = {}) {
  const canvas = document.getElementById('scene-3d-canvas');
  const fallback = document.getElementById('webgl-fallback');
  if (!canvas) return null;

  const isMobileScreen = () => window.innerWidth < 960;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: isMobileScreen() ? 'default' : 'high-performance'
    });
  } catch (err) {
    console.warn('WebGL unavailable:', err);
    if (fallback) fallback.hidden = false;
    return null;
  }

  const maxDpr = isMobileScreen() ? 1.5 : 2;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050506);
  scene.fog = new THREE.FogExp2(0x050506, 0.032);

  // Neutral studio reflections for anodized aluminum
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.045).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.88;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.1, 60);
  camera.position.set(-0.45, 2.25, 7.6);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 3.0;
  controls.maxDistance = 20;
  controls.maxPolarAngle = Math.PI * 0.495;
  controls.enabled = false;

  // Compute exact distance so the full 3.13u laptop width always fits portrait mobile screens
  function getFitDistance(halfWidth = 2.05) {
    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
    return clamp(halfWidth / (tanHalfFov * Math.max(0.36, camera.aspect)), 6.2, 17.5);
  }

  // Gallery softbox lighting: crisp pearl key + cool silver fill + subtle champagne-titanium rim
  const hemiLight = new THREE.HemisphereLight(0xf7f6f2, 0x1a1917, 0.62);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.75);
  keyLight.position.set(5.2, 9.2, 6.2);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xe6e8ee, 1.05);
  fillLight.position.set(-6.5, 4.4, 2.8);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xe6d6b8, 1.75);
  rimLight.position.set(0.9, 4.2, -6.8);
  scene.add(rimLight);

  // Materials
  const chassisMat = new THREE.MeshPhysicalMaterial({
    color: FINISH_PRESETS['space-black'].chassis,
    metalness: 0.9,
    roughness: 0.34,
    clearcoat: 0.18,
    clearcoatRoughness: 0.5
  });
  const wellMat = new THREE.MeshStandardMaterial({ color: FINISH_PRESETS['space-black'].well, metalness: 0.45, roughness: 0.65 });
  const keycapMat = new THREE.MeshStandardMaterial({ color: FINISH_PRESETS['space-black'].keycap, metalness: 0.12, roughness: 0.56 });
  const keyBacklightMat = new THREE.MeshBasicMaterial({ color: 0xe6e8ed, transparent: true, opacity: 0.36 });
  const portMat = new THREE.MeshStandardMaterial({ color: 0x070709, metalness: 0.5, roughness: 0.55 });
  const accentMetalMat = new THREE.MeshStandardMaterial({ color: FINISH_PRESETS['space-black'].accentMetal, metalness: 0.94, roughness: 0.2 });
  const rubberMat = new THREE.MeshStandardMaterial({ color: 0x0d0e11, metalness: 0.0, roughness: 0.92 });
  const bezelGlassMat = new THREE.MeshPhysicalMaterial({ color: 0x030305, metalness: 0.02, roughness: 0.14, clearcoat: 0.55, clearcoatRoughness: 0.08 });
  const trackpadMat = new THREE.MeshPhysicalMaterial({ color: 0x1a1c21, metalness: 0.55, roughness: 0.18, clearcoat: 0.85, clearcoatRoughness: 0.16 });
  const dialMat = new THREE.MeshStandardMaterial({ color: FINISH_PRESETS['space-black'].dial, metalness: 0.9, roughness: 0.32 });
  const mouseMat = new THREE.MeshPhysicalMaterial({ color: FINISH_PRESETS['space-black'].mouse, metalness: 0.35, roughness: 0.28, clearcoat: 0.72, clearcoatRoughness: 0.22 });
  const deskMatMaterial = new THREE.MeshStandardMaterial({ color: 0x101013, metalness: 0.08, roughness: 0.94 });

  // Live 1280×800 Retina Display Canvas
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 1280;
  screenCanvas.height = 800;
  const sCtx = screenCanvas.getContext('2d');
  const screenTexture = new THREE.CanvasTexture(screenCanvas);
  screenTexture.colorSpace = THREE.SRGBColorSpace;
  screenTexture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const screenMat = new THREE.MeshBasicMaterial({ map: screenTexture, toneMapped: false });

  const projectImages = {};
  Object.entries({
    prismhand: 'images/prismhand.jpg',
    voyage: 'images/voyage.jpg',
    obsidian: 'images/obsidian.jpg',
    ocms: 'images/ocms.jpg'
  }).forEach(([key, src]) => {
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

  function roundRect(ctx, x, y, w, h, r) {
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

  function drawMenuBar(title) {
    sCtx.fillStyle = '#141417';
    sCtx.fillRect(0, 0, 1280, 42);
    sCtx.strokeStyle = 'rgba(255,255,255,0.08)';
    sCtx.lineWidth = 1;
    sCtx.beginPath();
    sCtx.moveTo(0, 42);
    sCtx.lineTo(1280, 42);
    sCtx.stroke();

    sCtx.fillStyle = '#f4f4f1';
    sCtx.font = '600 15px "Inter", system-ui, sans-serif';
    sCtx.fillText('Govind Tripathi', 28, 27);
    sCtx.fillStyle = 'rgba(244,244,241,0.5)';
    sCtx.font = '400 14px "JetBrains Mono", monospace';
    sCtx.fillText(`/ ${title}`, 152, 27);

    sCtx.textAlign = 'right';
    sCtx.fillStyle = 'rgba(244,244,241,0.68)';
    sCtx.fillText(`${liveVisitorText} views   ${getIstString()}`, 1252, 27);
    sCtx.textAlign = 'left';
  }

  function renderScreen(mode) {
    const W = 1280;
    const H = 800;
    sCtx.clearRect(0, 0, W, H);

    if (mode === 'desktop') {
      // Luxury Swiss-monochrome studio wallpaper + floating obsidian editor window
      const wall = sCtx.createRadialGradient(920, 220, 40, 640, 420, 860);
      wall.addColorStop(0, '#2a2926');
      wall.addColorStop(0.45, '#151518');
      wall.addColorStop(1, '#09090b');
      sCtx.fillStyle = wall;
      sCtx.fillRect(0, 0, W, H);

      // Subtle architectural contour arcs on wallpaper
      sCtx.strokeStyle = 'rgba(212, 197, 169, 0.14)';
      sCtx.lineWidth = 1.5;
      [300, 460, 640].forEach((r) => {
        sCtx.beginPath();
        sCtx.arc(980, 320, r, 0, Math.PI * 2);
        sCtx.stroke();
      });

      drawMenuBar('portfolio.ts');

      // Floating dark-glass editor frame
      roundRect(sCtx, 72, 92, 1136, 616, 18);
      sCtx.fillStyle = 'rgba(13, 13, 16, 0.92)';
      sCtx.fill();
      sCtx.strokeStyle = 'rgba(247, 246, 242, 0.14)';
      sCtx.lineWidth = 2;
      sCtx.stroke();

      // Editor sidebar
      sCtx.strokeStyle = 'rgba(255,255,255,0.07)';
      sCtx.beginPath();
      sCtx.moveTo(300, 92);
      sCtx.lineTo(300, 708);
      sCtx.stroke();

      sCtx.fillStyle = '#d4c5a9';
      sCtx.font = '500 13px "JetBrains Mono", monospace';
      sCtx.fillText('WORKSPACE', 102, 142);

      const files = ['portfolio.ts', 'api/auth.java', 'projects.json', 'scene3d.js', 'README.md'];
      files.forEach((f, i) => {
        const y = 186 + i * 40;
        if (i === 0) {
          roundRect(sCtx, 88, y - 24, 196, 34, 6);
          sCtx.fillStyle = 'rgba(247,246,242,0.08)';
          sCtx.fill();
        }
        sCtx.fillStyle = i === 0 ? '#f7f6f2' : 'rgba(247,246,242,0.48)';
        sCtx.font = '400 15px "JetBrains Mono", monospace';
        sCtx.fillText(f, 104, y);
      });

      const lines = [
        [['export const ', '#a1a1aa'], ['developer', '#f7f6f2'], [' = {', '#a1a1aa']],
        [['  name', '#e4e4e7'], [': ', '#71717a'], ['"Govind Tripathi"', '#d4c5a9'], [',', '#71717a']],
        [['  location', '#e4e4e7'], [': ', '#71717a'], ['"India (IST)"', '#d4c5a9'], [',', '#71717a']],
        [['  focus', '#e4e4e7'], [': [', '#71717a'], ['"React"', '#f7f6f2'], [', ', '#71717a'], ['"Next.js"', '#f7f6f2'], [', ', '#71717a'], ['"Spring Boot"', '#f7f6f2'], ['],', '#71717a']],
        [['  data', '#e4e4e7'], [': [', '#71717a'], ['"PostgreSQL"', '#f7f6f2'], [', ', '#71717a'], ['"MongoDB"', '#f7f6f2'], [', ', '#71717a'], ['"Redis"', '#f7f6f2'], ['],', '#71717a']],
        [['', '#000']],
        [['  selectedWork', '#e4e4e7'], [': {', '#71717a']],
        [['    prismhand', '#e4e4e7'], [': ', '#71717a'], ['"WebGL + MediaPipe"', '#d4c5a9'], [',', '#71717a']],
        [['    gamanChakra', '#e4e4e7'], [': ', '#71717a'], ['"gaman-chakra.vercel.app"', '#d4c5a9'], [',', '#71717a']],
        [['    obsidian', '#e4e4e7'], [': ', '#71717a'], ['"Markdown graph workspace"', '#d4c5a9'], [',', '#71717a']],
        [['    ocms', '#e4e4e7'], [': ', '#71717a'], ['"ocms-one.vercel.app"', '#d4c5a9']],
        [['  },', '#71717a']],
        [['', '#000']],
        [['  available', '#e4e4e7'], [': ', '#71717a'], ['true', '#86efac']],
        [['};', '#a1a1aa']]
      ];

      sCtx.font = '400 20px "JetBrains Mono", monospace';
      lines.forEach((parts, r) => {
        const y = 160 + r * 35;
        sCtx.fillStyle = 'rgba(255,255,255,0.2)';
        sCtx.fillText(String(r + 1).padStart(2, '0'), 332, y);
        let x = 384;
        parts.forEach(([txt, color]) => {
          if (!txt) return;
          sCtx.fillStyle = color;
          sCtx.fillText(txt, x, y);
          x += sCtx.measureText(txt).width;
        });
      });

      sCtx.fillStyle = '#d4c5a9';
      sCtx.font = '400 14px "JetBrains Mono", monospace';
      sCtx.fillText('●  63 public repositories synced  ·  IST Ready', 332, 756);
    } else if (projectImages[mode]) {
      const titles = {
        prismhand: 'PrismHand',
        voyage: 'gaman-chakra.vercel.app',
        obsidian: 'Obsidian',
        ocms: 'ocms-one.vercel.app'
      };
      sCtx.fillStyle = '#0c0c0e';
      sCtx.fillRect(0, 0, W, H);
      drawMenuBar(titles[mode] || mode);

      const img = projectImages[mode];
      const boxY = 42;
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
      sCtx.fillStyle = '#0d0d0f';
      sCtx.fillRect(0, 0, W, H);
      sCtx.strokeStyle = 'rgba(255,255,255,0.05)';
      sCtx.lineWidth = 1;
      for (let x = 0; x < W; x += 80) {
        sCtx.beginPath(); sCtx.moveTo(x, 0); sCtx.lineTo(x, H); sCtx.stroke();
      }
      for (let y = 0; y < H; y += 80) {
        sCtx.beginPath(); sCtx.moveTo(0, y); sCtx.lineTo(W, y); sCtx.stroke();
      }
    } else if (mode === 'standby') {
      sCtx.fillStyle = '#0b0b0d';
      sCtx.fillRect(0, 0, W, H);
      sCtx.fillStyle = '#f4f4f1';
      sCtx.font = '600 48px "Inter", system-ui, sans-serif';
      sCtx.textAlign = 'center';
      sCtx.fillText('Govind Tripathi', 640, 392);
      sCtx.fillStyle = 'rgba(244,244,241,0.48)';
      sCtx.font = '400 20px "JetBrains Mono", monospace';
      sCtx.fillText('govindtripathi62@gmail.com', 640, 444);
      sCtx.textAlign = 'left';
    }
    screenTexture.needsUpdate = true;
  }

  // =========================================================================
  // STAGE & UNIBODY WORKSTATION GEOMETRY
  // =========================================================================
  const stageGroup = new THREE.Group();
  scene.add(stageGroup);

  const shadowTex = createSoftShadowTexture();
  const laptopShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 3.4),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.72, depthWrite: false })
  );
  laptopShadow.rotation.x = -Math.PI / 2;
  laptopShadow.position.set(0, 0.004, 0.04);
  stageGroup.add(laptopShadow);

  // Subtle champagne-titanium inlaid plinth ring framing the desk mat cleanly
  const plinthRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.86, 0.005, 12, 128),
    new THREE.MeshStandardMaterial({ color: 0x9b8f7a, metalness: 0.9, roughness: 0.28, transparent: true, opacity: 0.68 })
  );
  plinthRing.rotation.x = Math.PI / 2;
  plinthRing.position.y = 0.006;
  stageGroup.add(plinthRing);

  const deskMat = new THREE.Mesh(
    new THREE.ExtrudeGeometry(createRoundedRectShape(5.2, 3.0, 0.2), {
      depth: 0.015, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.005, bevelSegments: 3
    }),
    deskMatMaterial
  );
  deskMat.rotation.x = Math.PI / 2;
  deskMat.position.set(0, 0.017, 0);
  stageGroup.add(deskMat);

  // Laptop base
  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(0, 0.02, 0);
  stageGroup.add(laptopGroup);

  const W = 3.126;
  const D = 2.212;
  const BASE_H = 0.118;
  const CORNER_R = 0.14;

  const baseGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(W, D, CORNER_R), {
    depth: BASE_H, bevelEnabled: true, bevelThickness: 0.022, bevelSize: 0.022, bevelSegments: 5, curveSegments: 18
  });
  baseGeo.rotateX(Math.PI / 2);
  baseGeo.center();
  const baseMesh = new THREE.Mesh(baseGeo, chassisMat);
  baseMesh.position.y = 0.024 + (BASE_H + 0.044) / 2;
  laptopGroup.add(baseMesh);

  const DECK_Y = 0.024 + BASE_H + 0.045;

  // Rubber feet
  const footGeo = new THREE.CylinderGeometry(0.11, 0.115, 0.024, 20);
  [[-1.22, -0.78], [1.22, -0.78], [-1.22, 0.78], [1.22, 0.78]].forEach(([fx, fz]) => {
    const f = new THREE.Mesh(footGeo, rubberMat);
    f.position.set(fx, 0.012, fz);
    laptopGroup.add(f);
  });

  // Thumb notch
  const thumbNotch = new THREE.Mesh(new RoundedBoxGeometry(0.6, 0.036, 0.08, 2, 0.012), wellMat);
  thumbNotch.position.set(0, DECK_Y - 0.028, D / 2 + 0.012);
  laptopGroup.add(thumbNotch);

  // Side ports
  const addPort = (x, z, h, d) => {
    const p = new THREE.Mesh(new RoundedBoxGeometry(0.022, h, d, 2, Math.min(h, d) * 0.35), portMat);
    p.position.set(x, 0.098, z);
    laptopGroup.add(p);
  };
  const sx = W / 2 + 0.02;
  addPort(-sx, -0.68, 0.034, 0.145);
  addPort(-sx, -0.36, 0.028, 0.092);
  addPort(-sx, -0.17, 0.028, 0.092);
  const jack = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.026, 14), portMat);
  jack.rotation.z = Math.PI / 2;
  jack.position.set(-sx, 0.098, 0.14);
  laptopGroup.add(jack);
  addPort(sx, -0.58, 0.038, 0.15);
  addPort(sx, -0.26, 0.028, 0.092);
  addPort(sx, 0.08, 0.02, 0.24);

  // Keyboard well & speaker grilles
  const kbWell = new THREE.Mesh(new RoundedBoxGeometry(2.42, 0.012, 1.02, 2, 0.03), wellMat);
  kbWell.position.set(0, DECK_Y - 0.002, -0.32);
  laptopGroup.add(kbWell);

  const spkMat = new THREE.MeshBasicMaterial({ map: createSpeakerTexture(), transparent: true, opacity: 0.78 });
  [-1.36, 1.36].forEach((x) => {
    const spk = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 1.02), spkMat);
    spk.rotation.x = -Math.PI / 2;
    spk.position.set(x, DECK_Y + 0.002, -0.32);
    laptopGroup.add(spk);
  });

  // Sculpted keys (InstancedMesh)
  const keyDefs = [];
  const rowLayouts = [
    [1.4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.15],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.55],
    [1.45, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.1],
    [1.72, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.83],
    [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.3],
    [1.05, 1.05, 1.05, 1.25, 5.1, 1.25, 1.05, 0.9, 0.9, 0.9]
  ];
  rowLayouts.forEach((row, rIdx) => {
    const units = row.reduce((a, b) => a + b, 0);
    const gap = 0.022;
    const unitW = (2.3 - gap * (row.length - 1)) / units;
    let cx = -1.15;
    const z = -0.75 + rIdx * 0.162;
    const d = rIdx === 0 ? 0.095 : 0.132;
    row.forEach((u, kIdx) => {
      const w = u * unitW;
      keyDefs.push({ x: cx + w / 2, z, w, d: rIdx === 5 && kIdx >= 7 ? 0.068 : d, yOff: rIdx === 5 && kIdx === 8 ? -0.032 : 0 });
      cx += w + gap;
    });
  });

  const keyMesh = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 0.026, 1, 2, 0.09), keycapMat, keyDefs.length);
  const glowGeo = new THREE.PlaneGeometry(1.03, 1.03);
  glowGeo.rotateX(-Math.PI / 2);
  const glowMesh = new THREE.InstancedMesh(glowGeo, keyBacklightMat, keyDefs.length);
  const dummy = new THREE.Object3D();
  keyDefs.forEach((k, i) => {
    dummy.position.set(k.x, DECK_Y + 0.015, k.z + k.yOff);
    dummy.scale.set(k.w, 1, k.d);
    dummy.updateMatrix();
    keyMesh.setMatrixAt(i, dummy.matrix);
    dummy.position.set(k.x, DECK_Y + 0.0055, k.z + k.yOff);
    dummy.updateMatrix();
    glowMesh.setMatrixAt(i, dummy.matrix);
  });
  keyMesh.instanceMatrix.needsUpdate = true;
  glowMesh.instanceMatrix.needsUpdate = true;
  laptopGroup.add(glowMesh, keyMesh);

  // Trackpad & Hinge
  const tpRing = new THREE.Mesh(new RoundedBoxGeometry(1.06, 0.006, 0.69, 2, 0.03), new THREE.MeshStandardMaterial({ color: 0x050507, metalness: 0.65, roughness: 0.38 }));
  tpRing.position.set(0, DECK_Y + 0.001, 0.63);
  const trackpad = new THREE.Mesh(new RoundedBoxGeometry(1.045, 0.007, 0.675, 2, 0.028), trackpadMat);
  trackpad.position.set(0, DECK_Y + 0.002, 0.63);
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 2.22, 24), wellMat);
  hinge.rotation.z = Math.PI / 2;
  hinge.position.set(0, DECK_Y - 0.015, -D / 2 + 0.035);
  laptopGroup.add(tpRing, trackpad, hinge);

  // Display Lid Pivot
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, DECK_Y - 0.005, -D / 2 + 0.035);
  laptopGroup.add(lidPivot);

  const LID_H = 2.09;
  const LID_THICK = 0.054;
  const lidGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(W, LID_H, CORNER_R), {
    depth: LID_THICK, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 4, curveSegments: 16
  });
  lidGeo.center();
  const lidShell = new THREE.Mesh(lidGeo, chassisMat);
  lidShell.position.set(0, LID_H / 2 + 0.02, -LID_THICK / 2 - 0.012);
  lidPivot.add(lidShell);

  const emblemC = document.createElement('canvas');
  emblemC.width = 512;
  emblemC.height = 512;
  const ec = emblemC.getContext('2d');
  ec.fillStyle = '#ffffff';
  ec.font = '700 130px "Inter", sans-serif';
  ec.textAlign = 'center';
  ec.textBaseline = 'middle';
  ec.fillText('GT', 256, 256);
  const emblem = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.85), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(emblemC), transparent: true, opacity: 0.28 }));
  emblem.rotation.y = Math.PI;
  emblem.position.set(0, LID_H / 2 + 0.04, -LID_THICK - 0.026);
  lidPivot.add(emblem);

  const bezel = new THREE.Mesh(new THREE.ShapeGeometry(createRoundedRectShape(W - 0.02, LID_H - 0.02, CORNER_R - 0.02), 16), bezelGlassMat);
  bezel.position.set(0, LID_H / 2 + 0.02, 0.002);
  lidPivot.add(bezel);

  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.94, 1.84), screenMat);
  screenMesh.position.set(0, LID_H / 2 + 0.055, 0.005);
  lidPivot.add(screenMesh);

  const notch = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.068, 0.01, 2, 0.016), new THREE.MeshBasicMaterial({ color: 0x050507 }));
  notch.position.set(0, LID_H / 2 + 0.055 + 0.92 - 0.026, 0.007);
  lidPivot.add(notch);

  lidPivot.rotation.x = THREE.MathUtils.degToRad(90 - 105);

  // Machined Aluminum Control Dial (left desk)
  const dialGroup = new THREE.Group();
  dialGroup.position.set(-2.06, 0.024, 0.42);
  stageGroup.add(dialGroup);
  const dialBody = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.305, 0.22, 48), dialMat);
  dialBody.position.y = 0.12;
  const dialCap = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.255, 0.028, 48), accentMetalMat);
  dialCap.position.y = 0.24;
  const dialNotch = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.016, 0.11), new THREE.MeshBasicMaterial({ color: 0xf4f4f1 }));
  dialNotch.position.set(0, 0.256, -0.13);
  const dialShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.55, depthWrite: false }));
  dialShadow.rotation.x = -Math.PI / 2;
  dialShadow.position.y = 0.004;
  dialGroup.add(dialBody, dialCap, dialNotch, dialShadow);

  // Low-profile Pebble Mouse (right desk)
  const mouseGroup = new THREE.Group();
  mouseGroup.position.set(2.06, 0.024, 0.46);
  mouseGroup.rotation.y = -0.14;
  stageGroup.add(mouseGroup);
  const mGeo = new THREE.SphereGeometry(0.32, 30, 22);
  mGeo.scale(0.86, 0.42, 1.46);
  const mouseBody = new THREE.Mesh(mGeo, mouseMat);
  mouseBody.position.y = 0.062;
  const scrollBar = new THREE.Mesh(new RoundedBoxGeometry(0.036, 0.018, 0.15, 2, 0.008), accentMetalMat);
  scrollBar.position.set(0, 0.19, -0.15);
  const mouseShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 1.4), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.5, depthWrite: false }));
  mouseShadow.rotation.x = -Math.PI / 2;
  mouseShadow.position.y = 0.004;
  mouseGroup.add(mouseBody, scrollBar, mouseShadow);

  // Monochrome Architectural Exploded Plates (Stack chapter only)
  const stackGroup = new THREE.Group();
  stackGroup.position.set(0, 0.96, 0.52);
  stageGroup.add(stackGroup);

  const plateMeta = [
    ['01  FRONTEND', 'React & 3D', 'Next.js · TypeScript · Three.js · WebGL', 2.08],
    ['02  BACKEND', 'APIs & Auth', 'Java · Spring Boot · Node.js · JWT', 1.52],
    ['03  DATA', 'Persistence', 'PostgreSQL · MySQL · MongoDB · Redis', 0.96],
    ['04  INFRA', 'Delivery', 'Docker · GitHub Actions · Linux · Vercel', 0.4]
  ];

  const plateMeshes = plateMeta.map(([idx, title, sub, targetY]) => {
    const tex = createPlateTexture(idx, title, sub, false);
    const edgeMat = new THREE.MeshStandardMaterial({ color: 0x3b3d44, metalness: 0.8, roughness: 0.4 });
    const topMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.98, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.032, 1.28), [edgeMat, edgeMat, topMat, edgeMat, edgeMat, edgeMat]);
    mesh.userData = { idx, title, sub, targetY, topMat, tex };
    mesh.visible = false;
    stackGroup.add(mesh);
    return mesh;
  });

  // =========================================================================
  // STATE & THEME / FINISH CONTROLS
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
    explodeCurrent: 0,
    lastClockDraw: 0
  };

  function applyFinish(name) {
    const p = FINISH_PRESETS[name] || FINISH_PRESETS['space-black'];
    chassisMat.color.setHex(p.chassis);
    chassisMat.metalness = p.metalness;
    chassisMat.roughness = p.roughness;
    wellMat.color.setHex(p.well);
    keycapMat.color.setHex(p.keycap);
    dialMat.color.setHex(p.dial);
    mouseMat.color.setHex(p.mouse);
    accentMetalMat.color.setHex(p.accentMetal);
  }

  function applyTheme(theme) {
    state.theme = theme;
    const isLight = theme === 'light';
    const bgHex = isLight ? 0xf6f5f1 : 0x050506;
    scene.background.setHex(bgHex);
    scene.fog.color.setHex(bgHex);
    scene.environmentIntensity = isLight ? 1.05 : 0.9;
    hemiLight.intensity = isLight ? 0.95 : 0.62;
    keyLight.intensity = isLight ? 2.7 : 2.75;
    fillLight.intensity = isLight ? 1.3 : 1.05;
    rimLight.intensity = isLight ? 1.0 : 1.75;
    plinthRing.material.color.setHex(isLight ? 0x9a8d76 : 0x9b8f7a);
    deskMatMaterial.color.setHex(isLight ? 0xe6e3dc : 0x0e0e11);
    laptopShadow.material.opacity = isLight ? 0.28 : 0.72;
    dialShadow.material.opacity = isLight ? 0.22 : 0.55;
    mouseShadow.material.opacity = isLight ? 0.2 : 0.5;
    applyFinish(isLight ? 'silver' : 'space-black');

    plateMeshes.forEach((mesh) => {
      mesh.userData.tex.dispose();
      const nextTex = createPlateTexture(mesh.userData.idx, mesh.userData.title, mesh.userData.sub, isLight);
      mesh.userData.tex = nextTex;
      mesh.userData.topMat.map = nextTex;
      mesh.userData.topMat.needsUpdate = true;
    });
  }

  function setScreen(mode) {
    if (state.currentScreen === mode) return;
    state.currentScreen = mode;
    renderScreen(mode);
  }

  // Dynamic chapter scroll sync
  const CHAPTER_IDS = ['intro', 'about', 'proj-prismhand', 'proj-voyage', 'proj-obsidian', 'proj-ocms', 'stack', 'connect'];
  function syncKeyframePositions() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    CHAPTER_IDS.forEach((id, idx) => {
      const el = document.getElementById(id);
      if (!el || !KEYFRAMES[idx]) return;
      if (idx === 0) KEYFRAMES[idx].t = 0;
      else if (idx === CHAPTER_IDS.length - 1) KEYFRAMES[idx].t = 1;
      else {
        const top = el.getBoundingClientRect().top + window.scrollY;
        KEYFRAMES[idx].t = clamp((top + Math.min(el.offsetHeight, window.innerHeight) * 0.45 - window.innerHeight * 0.5) / maxScroll, 0.01, 0.99);
      }
    });
  }
  syncKeyframePositions();
  window.addEventListener('resize', syncKeyframePositions);
  setTimeout(syncKeyframePositions, 400);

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
    const localT = easeInOutCubic((p - a.t) / Math.max(0.0001, b.t - a.t));
    return {
      cam: [lerp(a.cam[0], b.cam[0], localT), lerp(a.cam[1], b.cam[1], localT), lerp(a.cam[2], b.cam[2], localT)],
      target: [lerp(a.target[0], b.target[0], localT), lerp(a.target[1], b.target[1], localT), lerp(a.target[2], b.target[2], localT)],
      stageX: lerp(a.stageX, b.stageX, localT),
      stageRotY: lerp(a.stageRotY, b.stageRotY, localT),
      lidDeg: lerp(a.lidDeg, b.lidDeg, localT),
      explode: lerp(a.explode, b.explode, localT),
      screen: localT < 0.5 ? a.screen : b.screen
    };
  }

  function updateScroll() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    state.scrollProgress = clamp(window.scrollY / maxScroll, 0, 1);
  }
  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  window.addEventListener('mousemove', (e) => {
    state.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    state.mouseY = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  window.addEventListener('resize', () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileScreen() ? 1.5 : 2));
  });

  renderScreen('desktop');
  if (typeof options.onReady === 'function') setTimeout(options.onReady, 80);

  let lastFrame = performance.now();
  const stageWrap = document.getElementById('scene-3d-wrap');

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;
    const t = now * 0.001;
    const damp = 1 - Math.exp(-dt * 5.2);

    state.smoothProgress = lerp(state.smoothProgress, state.scrollProgress, damp);
    state.smoothMouseX = lerp(state.smoothMouseX, state.mouseX, 1 - Math.exp(-dt * 4));
    state.smoothMouseY = lerp(state.smoothMouseY, state.mouseY, 1 - Math.exp(-dt * 4));

    const mobile = isMobileScreen();
    const kf = sampleKeyframes(state.smoothProgress);

    // On mobile, fade canvas softly after the hero so reading cards stay clean & lag-free (full opacity in Inspect mode!)
    if (stageWrap) {
      if (state.inspectMode || !mobile) {
        stageWrap.style.opacity = '1';
      } else {
        const heroRatio = clamp(1 - window.scrollY / (window.innerHeight * 0.55), 0.14, 1);
        stageWrap.style.opacity = heroRatio.toFixed(3);
      }
    }

    if (!state.inspectMode && !mobile && kf.screen !== state.currentScreen) {
      setScreen(kf.screen);
    }

    if (state.currentScreen === 'desktop' && now - state.lastClockDraw > 15000) {
      state.lastClockDraw = now;
      renderScreen('desktop');
    }

    keyBacklightMat.opacity = 0.34 + Math.sin(t * 1.1) * 0.05;
    dialGroup.rotation.y = state.smoothProgress * Math.PI * 2.8;

    const targetExplode = state.inspectMode || mobile ? 0 : kf.explode;
    state.explodeCurrent = lerp(state.explodeCurrent, targetExplode, damp);
    const showPlates = state.explodeCurrent > 0.02;
    plateMeshes.forEach((mesh, idx) => {
      mesh.visible = showPlates;
      if (showPlates) {
        const lift = state.explodeCurrent;
        mesh.position.y = lerp(-0.1, mesh.userData.targetY, lift) + Math.sin(t * 1.2 + idx * 0.6) * 0.02 * lift;
        mesh.position.z = lerp(-0.3, 0.22, lift);
        mesh.scale.setScalar(clamp(lift * 1.1, 0.01, 1.0));
        mesh.rotation.x = 0.14 * lift;
      }
    });

    if (state.inspectMode) {
      stageGroup.position.x = lerp(stageGroup.position.x, 0, damp);
      stageGroup.position.y = lerp(stageGroup.position.y, mobile ? 0.15 : -0.1, damp);
      stageGroup.rotation.y = lerp(stageGroup.rotation.y, 0, damp);
      laptopGroup.rotation.x = lerp(laptopGroup.rotation.x, 0, damp);
      lidPivot.rotation.x = lerp(lidPivot.rotation.x, THREE.MathUtils.degToRad(90 - state.manualLidDeg), damp);
      controls.update();
    } else if (mobile) {
      // Dedicated aspect-aware portrait mobile Hero framing — entire laptop unclipped above card!
      const fitZ = getFitDistance(2.15);
      stageGroup.position.x = lerp(stageGroup.position.x, 0, damp);
      stageGroup.position.y = lerp(stageGroup.position.y, 0.0, damp);
      stageGroup.rotation.y = lerp(stageGroup.rotation.y, -0.18 + Math.sin(t * 0.45) * 0.05, damp);
      laptopGroup.rotation.x = lerp(laptopGroup.rotation.x, 0, damp);
      lidPivot.rotation.x = lerp(lidPivot.rotation.x, THREE.MathUtils.degToRad(90 - 104), damp);

      camera.position.x = lerp(camera.position.x, 0, damp);
      camera.position.y = lerp(camera.position.y, 2.95, damp);
      camera.position.z = lerp(camera.position.z, fitZ, damp);
      camera.lookAt(0, -1.65, 0);
    } else {
      const zoomOut = window.innerWidth < 1260 ? 1.18 : 1.0;
      stageGroup.position.x = lerp(stageGroup.position.x, kf.stageX, damp);
      stageGroup.position.y = lerp(stageGroup.position.y, -0.12, damp);
      stageGroup.rotation.y = lerp(stageGroup.rotation.y, kf.stageRotY + state.smoothMouseX * 0.12, damp);
      laptopGroup.rotation.x = lerp(laptopGroup.rotation.x, state.smoothMouseY * 0.035, damp);
      lidPivot.rotation.x = lerp(lidPivot.rotation.x, THREE.MathUtils.degToRad(90 - kf.lidDeg), damp);

      camera.position.x = lerp(camera.position.x, kf.cam[0] + state.smoothMouseX * 0.2, damp);
      camera.position.y = lerp(camera.position.y, kf.cam[1] - state.smoothMouseY * 0.14, damp);
      camera.position.z = lerp(camera.position.z, kf.cam[2] * zoomOut, damp);
      camera.lookAt(kf.target[0] + state.smoothMouseX * 0.08, kf.target[1], kf.target[2]);
    }

    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);

  const api = {
    setTheme: applyTheme,
    setFinish: applyFinish,
    setScreen: (m) => setScreen(m),
    setLidAngle: (deg) => { state.manualLidDeg = clamp(deg, 0, 128); },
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
        const mob = isMobileScreen();
        const inspectZ = mob ? getFitDistance(2.15) : 5.6;
        controls.target.set(0, 0.9, 0);
        camera.position.set(mob ? 0.6 : 1.5, mob ? 3.2 : 2.2, inspectZ);
        controls.update();
      }
    }
  };

  window.PortfolioScene = api;
  return api;
}
