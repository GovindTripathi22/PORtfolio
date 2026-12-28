/* ============================================================================
   Govind Tripathi — Fully Functional 3D Studio Workstation (Three.js PBR)
   - 77 individual interactive keys (physical keyboard + 3D click + spring physics)
   - Multi-app live Obsidian OS on 1280×800 Retina screen:
     Editor (live editable), Terminal (gt-shell), Browser (real projects),
     Notes (localStorage persisted), Settings (controls real site theme/finish)
   - Functional Force Touch trackpad, sliding wireless pebble mouse & rotary dial
   - Direct 3D screen raycasting with live OS cursor & Sleep/Wake via Touch ID
   ============================================================================ */

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const FINISH_PRESETS = {
  'space-black': {
    chassis: 0x22242a, deck: 0x1d1f25, keycap: 0x08080b, well: 0x050507,
    metalness: 0.9, roughness: 0.34, dial: 0x1e2025, mouse: 0x191b20, accentMetal: 0x6c707a
  },
  silver: {
    chassis: 0xd0d3da, deck: 0xc7cbd3, keycap: 0x0a0b0e, well: 0x07080a,
    metalness: 0.88, roughness: 0.28, dial: 0xc1c5cd, mouse: 0xd9dce2, accentMetal: 0x8e929b
  },
  titanium: {
    chassis: 0x948a7e, deck: 0x887f74, keycap: 0x090807, well: 0x060505,
    metalness: 0.92, roughness: 0.3, dial: 0x7f766b, mouse: 0x45403a, accentMetal: 0xd9cbb2
  }
};

const KEYFRAMES = [
  { t: 0.00, cam: [-0.28, 2.52, 8.85], target: [0.0, 0.92, 0.0], stageX: 1.56, stageRotY: -0.34, lidDeg: 105, explode: 0.0, screen: 'desktop' },
  { t: 0.14, cam: [0.85, 2.1, 7.25], target: [0.0, 0.92, 0.0], stageX: -1.35, stageRotY: 0.38, lidDeg: 108, explode: 0.0, screen: 'desktop' },
  { t: 0.28, cam: [-0.15, 1.62, 6.05], target: [0.0, 1.06, -0.2], stageX: 1.32, stageRotY: -0.18, lidDeg: 101, explode: 0.0, screen: 'voyage' },
  { t: 0.42, cam: [0.15, 1.62, 6.05], target: [0.0, 1.06, -0.2], stageX: -1.32, stageRotY: 0.18, lidDeg: 101, explode: 0.0, screen: 'pdfzen' },
  { t: 0.56, cam: [-0.15, 1.62, 6.05], target: [0.0, 1.06, -0.2], stageX: 1.32, stageRotY: -0.18, lidDeg: 101, explode: 0.0, screen: 'sahyatri' },
  { t: 0.70, cam: [0.15, 1.62, 6.05], target: [0.0, 1.06, -0.2], stageX: -1.32, stageRotY: 0.18, lidDeg: 101, explode: 0.0, screen: 'parishad' },
  { t: 0.84, cam: [-1.2, 3.75, 8.4], target: [0.0, 1.48, 0.0], stageX: 1.54, stageRotY: -0.36, lidDeg: 120, explode: 1.0, screen: 'architecture' },
  { t: 1.00, cam: [0.0, 1.8, 7.8], target: [0.0, 0.96, 0.0], stageX: 0.0, stageRotY: 0.0, lidDeg: 84, explode: 0.0, screen: 'standby' }
];

// Full 77-key ANSI MacBook Pro 14" layout: [code, label, unitWidth, keyChar, shiftChar]
const KEY_ROWS = [
  [
    ['Escape', 'esc', 1.45], ['F1', '☀-', 1], ['F2', '☀+', 1], ['F3', '⊞', 1], ['F4', '⌕', 1],
    ['F5', '⌨-', 1], ['F6', '⌨+', 1], ['F7', '⏮', 1], ['F8', '⏯', 1], ['F9', '⏭', 1],
    ['F10', '🔇', 1], ['F11', '🔉', 1], ['F12', '🔊', 1], ['Power', '⏻', 1.1]
  ],
  [
    ['Backquote', '`', 1, '`', '~'], ['Digit1', '1', 1, '1', '!'], ['Digit2', '2', 1, '2', '@'],
    ['Digit3', '3', 1, '3', '#'], ['Digit4', '4', 1, '4', '$'], ['Digit5', '5', 1, '5', '%'],
    ['Digit6', '6', 1, '6', '^'], ['Digit7', '7', 1, '7', '&'], ['Digit8', '8', 1, '8', '*'],
    ['Digit9', '9', 1, '9', '('], ['Digit0', '0', 1, '0', ')'], ['Minus', '-', 1, '-', '_'],
    ['Equal', '=', 1, '=', '+'], ['Backspace', '⌫', 1.55]
  ],
  [
    ['Tab', '⇥', 1.45], ['KeyQ', 'Q', 1, 'q', 'Q'], ['KeyW', 'W', 1, 'w', 'W'], ['KeyE', 'E', 1, 'e', 'E'],
    ['KeyR', 'R', 1, 'r', 'R'], ['KeyT', 'T', 1, 't', 'T'], ['KeyY', 'Y', 1, 'y', 'Y'], ['KeyU', 'U', 1, 'u', 'U'],
    ['KeyI', 'I', 1, 'i', 'I'], ['KeyO', 'O', 1, 'o', 'O'], ['KeyP', 'P', 1, 'p', 'P'],
    ['BracketLeft', '[', 1, '[', '{'], ['BracketRight', ']', 1, ']', '}'], ['Backslash', '\\', 1.1, '\\', '|']
  ],
  [
    ['CapsLock', 'caps', 1.72], ['KeyA', 'A', 1, 'a', 'A'], ['KeyS', 'S', 1, 's', 'S'], ['KeyD', 'D', 1, 'd', 'D'],
    ['KeyF', 'F', 1, 'f', 'F'], ['KeyG', 'G', 1, 'g', 'G'], ['KeyH', 'H', 1, 'h', 'H'], ['KeyJ', 'J', 1, 'j', 'J'],
    ['KeyK', 'K', 1, 'k', 'K'], ['KeyL', 'L', 1, 'l', 'L'], ['Semicolon', ';', 1, ';', ':'],
    ['Quote', "'", 1, "'", '"'], ['Enter', '⏎', 1.83]
  ],
  [
    ['ShiftLeft', '⇧', 2.25], ['KeyZ', 'Z', 1, 'z', 'Z'], ['KeyX', 'X', 1, 'x', 'X'], ['KeyC', 'C', 1, 'c', 'C'],
    ['KeyV', 'V', 1, 'v', 'V'], ['KeyB', 'B', 1, 'b', 'B'], ['KeyN', 'N', 1, 'n', 'N'], ['KeyM', 'M', 1, 'm', 'M'],
    ['Comma', ',', 1, ',', '<'], ['Period', '.', 1, '.', '>'], ['Slash', '/', 1, '/', '?'], ['ShiftRight', '⇧', 2.3]
  ],
  [
    ['Fn', 'fn', 1.05], ['ControlLeft', '⌃', 1.05], ['AltLeft', '⌥', 1.05], ['MetaLeft', '⌘', 1.25],
    ['Space', '', 5.1, ' ', ' '], ['MetaRight', '⌘', 1.25], ['AltRight', '⌥', 1.05],
    ['ArrowLeft', '◀', 0.9], ['ArrowUp', '▲', 0.9], ['ArrowRight', '▶', 0.9]
  ]
];

const EDITOR_FILES = {
  'portfolio.ts': [
    'export const developer = {',
    '  name: "Govind Tripathi",',
    '  location: "India (IST)",',
    '  focus: ["Next.js", "TypeScript", "Java", "Three.js"],',
    '  data: ["PostgreSQL", "Prisma", "Supabase", "Redis"],',
    '',
    '  liveProjects: {',
    '    voyage: "gaman-chakra.vercel.app",',
    '    pdfzen: "pdf-m-erger.vercel.app",',
    '    sahyatri: "travel-os-eight-liard.vercel.app",',
    '    parishad: "parishad.vercel.app",',
    '    ocms: "ocms-one.vercel.app",',
    '    gogo: "gogo-2.vercel.app"',
    '  },',
    '  available: true',
    '};'
  ],
  'api/auth.java': [
    '@RestController',
    '@RequestMapping("/api/v1/auth")',
    'public class AuthController {',
    '  private final JwtService jwt;',
    '',
    '  @PostMapping("/token")',
    '  public ResponseEntity<Token> issue(@RequestBody Creds c) {',
    '    return ResponseEntity.ok(jwt.sign(c.email()));',
    '  }',
    '}'
  ],
  'projects.json': [
    '[',
    '  { "id": "voyage",   "url": "gaman-chakra.vercel.app" },',
    '  { "id": "pdfzen",   "url": "pdf-m-erger.vercel.app" },',
    '  { "id": "sahyatri", "url": "travel-os-eight-liard.vercel.app" },',
    '  { "id": "parishad", "url": "parishad.vercel.app" },',
    '  { "id": "ocms",     "url": "ocms-one.vercel.app" },',
    '  { "id": "gogo",     "url": "gogo-2.vercel.app" }',
    ']'
  ],
  'README.md': [
    '# Govind Tripathi — Interactive 3D Rig',
    '',
    'Every key, the screen, trackpad, mouse,',
    'and control dial are interactive.',
    '',
    '- Click Dock icons to switch apps',
    '- Open Terminal and type: help',
    '- Press Power (top-right key) to sleep/wake',
    '- Drag the mouse or trackpad to move the cursor',
    '- Spin the left dial to adjust brightness'
  ]
};

const BROWSER_PROJECTS = {
  voyage:   { label: 'Voyage v3', url: 'gaman-chakra.vercel.app', imgKey: 'voyage', page: 'projects/voyage.html' },
  pdfzen:   { label: 'PDFZen',    url: 'pdf-m-erger.vercel.app',  imgKey: 'pdfzen', page: 'projects/pdfzen.html' },
  sahyatri: { label: 'Sahyatri',  url: 'travel-os-eight-liard.vercel.app', imgKey: 'sahyatri', page: 'projects/sahyatri.html' },
  parishad: { label: 'Parishad',  url: 'parishad.vercel.app',      imgKey: 'parishad', page: 'projects/parishad.html' }
};

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function createRoundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const hw = w / 2, hh = h / 2;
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
  c.width = 256; c.height = 1024;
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
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(256, 256, 28, 256, 256, 240);
  g.addColorStop(0, 'rgba(0,0,0,0.62)');
  g.addColorStop(0.5, 'rgba(0,0,0,0.28)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  return new THREE.CanvasTexture(c);
}

function createPlateTexture(index, title, subtitle, isLight) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = isLight ? 'rgba(255, 255, 255, 0.96)' : 'rgba(12, 12, 14, 0.95)';
  ctx.fillRect(0, 0, 1024, 512);
  ctx.strokeStyle = isLight ? 'rgba(133, 111, 76, 0.55)' : 'rgba(212, 197, 169, 0.52)';
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, 984, 472);
  ctx.strokeStyle = isLight ? 'rgba(14, 14, 16, 0.08)' : 'rgba(247, 246, 242, 0.08)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(56, 138); ctx.lineTo(968, 138); ctx.stroke();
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

// Build single 10×8 keycap legend atlas (1280×512) with aspect-corrected crisp typography
function createKeyLegendAtlas(keyDefs) {
  const cols = 10, rows = 8, cw = 128, ch = 64;
  const c = document.createElement('canvas');
  c.width = cols * cw; c.height = rows * ch;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);

  keyDefs.forEach((k, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cx = col * cw + cw / 2;
    const cy = row * ch + ch / 2;
    const label = k.label;
    if (!label) return;

    // Power / Touch ID ring on top-right key
    if (k.code === 'Power') {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 19, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy - 12);
      ctx.lineTo(cx, cy + 2);
      ctx.stroke();
      return;
    }

    const aspectComp = clamp((k.w / k.d) / 1.9, 0.55, 1.0);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(aspectComp, 1);
    ctx.fillStyle = '#ffffff';
    const fs = label.length > 2 ? 25 : (label.length === 2 ? 29 : 38);
    ctx.font = `700 ${fs}px "Plus Jakarta Sans", "Segoe UI Symbol", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, 2);
    ctx.restore();
  });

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
      canvas, antialias: true, alpha: false,
      powerPreference: isMobileScreen() ? 'default' : 'high-performance'
    });
  } catch (err) {
    console.warn('WebGL unavailable:', err);
    if (fallback) fallback.hidden = false;
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileScreen() ? 1.5 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050506);
  scene.fog = new THREE.FogExp2(0x050506, 0.032);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.045).texture;
  scene.environmentIntensity = 0.9;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.1, 60);
  camera.position.set(-0.28, 2.52, 8.85);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 2.6;
  controls.maxDistance = 20;
  controls.maxPolarAngle = Math.PI * 0.495;
  controls.enabled = false;

  function getFitDistance(halfWidth = 2.05) {
    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
    return clamp(halfWidth / (tanHalfFov * Math.max(0.36, camera.aspect)), 6.2, 17.5);
  }

  // Gallery lighting
  const hemiLight = new THREE.HemisphereLight(0xf7f6f2, 0x1a1917, 0.62);
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.75);
  keyLight.position.set(5.2, 9.2, 6.2);
  const fillLight = new THREE.DirectionalLight(0xe6e8ee, 1.05);
  fillLight.position.set(-6.5, 4.4, 2.8);
  const rimLight = new THREE.DirectionalLight(0xe6d6b8, 1.75);
  rimLight.position.set(0.9, 4.2, -6.8);
  scene.add(hemiLight, keyLight, fillLight, rimLight);

  // Materials
  const chassisMat = new THREE.MeshPhysicalMaterial({ color: FINISH_PRESETS['space-black'].chassis, metalness: 0.9, roughness: 0.34, clearcoat: 0.18, clearcoatRoughness: 0.5 });
  const wellMat = new THREE.MeshStandardMaterial({ color: FINISH_PRESETS['space-black'].well, metalness: 0.45, roughness: 0.65 });
  const keycapMat = new THREE.MeshStandardMaterial({ color: 0x070709, metalness: 0.04, roughness: 0.72 });
  const keyBacklightMat = new THREE.MeshBasicMaterial({ color: 0xe6dfd2, transparent: true, opacity: 0.36 });
  const portMat = new THREE.MeshStandardMaterial({ color: 0x070709, metalness: 0.5, roughness: 0.55 });
  const accentMetalMat = new THREE.MeshStandardMaterial({ color: FINISH_PRESETS['space-black'].accentMetal, metalness: 0.94, roughness: 0.2 });
  const rubberMat = new THREE.MeshStandardMaterial({ color: 0x0d0e11, metalness: 0.0, roughness: 0.92 });
  const bezelGlassMat = new THREE.MeshPhysicalMaterial({ color: 0x030305, metalness: 0.02, roughness: 0.14, clearcoat: 0.55, clearcoatRoughness: 0.08 });
  const trackpadMat = new THREE.MeshPhysicalMaterial({ color: 0x1a1c21, metalness: 0.55, roughness: 0.18, clearcoat: 0.85, clearcoatRoughness: 0.16 });
  const dialMat = new THREE.MeshStandardMaterial({ color: FINISH_PRESETS['space-black'].dial, metalness: 0.9, roughness: 0.32 });
  const mouseMat = new THREE.MeshPhysicalMaterial({ color: FINISH_PRESETS['space-black'].mouse, metalness: 0.35, roughness: 0.28, clearcoat: 0.72, clearcoatRoughness: 0.22 });
  const deskMatMaterial = new THREE.MeshStandardMaterial({ color: 0x0e0e11, metalness: 0.08, roughness: 0.94 });

  // =========================================================================
  // LIVE OBSIDIAN OS STATE (1280×800 Retina Display)
  // =========================================================================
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
    voyage: 'images/projects/gamanchakra.jpg',
    pdfzen: 'images/projects/pdfzen.jpg',
    sahyatri: 'images/projects/travelos.jpg',
    parishad: 'images/projects/parishad.jpg',
    ocms: 'images/projects/ocms.jpg',
    gogo: 'images/projects/gogo2.jpg'
  }).forEach(([key, src]) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      projectImages[key] = img;
      markScreenDirty();
    };
    img.src = src;
  });

  // Editable copies of editor files + persisted Notes
  const editorBuffers = {};
  Object.entries(EDITOR_FILES).forEach(([k, lines]) => { editorBuffers[k] = lines.slice(); });
  let savedNotes = '';
  try { savedNotes = localStorage.getItem('gt_3d_laptop_notes') || 'Welcome to my interactive 3D laptop.\nClick keys or type on your keyboard.\nTry opening Terminal and typing: help\n'; } catch (_) { savedNotes = 'Interactive 3D Notes\nType here anytime.\n'; }

  const os = {
    activeApp: 'editor', // editor | terminal | browser | notes | settings | architecture | standby
    activeFile: 'portfolio.ts',
    browserProj: 'voyage',
    cursorX: 640,
    cursorY: 380,
    showCursor: false,
    cursorBlink: true,
    shift: false,
    caps: false,
    brightness: 1.0,
    kbBacklight: 0.42,
    asleep: false,
    toast: '',
    toastUntil: 0,
    termInput: '',
    termHistory: [
      'GT-OS 2.0  ·  Interactive Shell',
      "Type 'help' to list commands, or 'open parishad' to preview.",
      ''
    ],
    notesText: savedNotes,
    liveVisitorText: '--',
    dirty: true
  };
  let hitZones = []; // Interactive clickable rects recalculated on every draw!

  function markScreenDirty() { os.dirty = true; }
  function showOsToast(msg) {
    os.toast = msg;
    os.toastUntil = performance.now() + 1800;
    markScreenDirty();
  }

  function getIstString() {
    const ist = new Date(Date.now() + 5.5 * 3600 * 1000);
    return ist.toUTCString().slice(17, 22) + ' IST';
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function addZone(x, y, w, h, action, cursor = 'pointer') {
    hitZones.push({ x, y, w, h, action, cursor });
  }

  function runTerminalCommand(raw) {
    const cmd = raw.trim();
    const low = cmd.toLowerCase();
    os.termHistory.push(`govind@rig ~ % ${cmd}`);
    const push = (...lines) => os.termHistory.push(...lines);

    if (!cmd) {
      // no-op
    } else if (low === 'help') {
      push(
        'Commands:',
        '  about          Developer summary',
        '  projects       List shipped projects',
        '  open <name>    voyage | pdfzen | sahyatri | parishad',
        '  stats          Live views, repos & commits',
        '  contact        Email, phone & profiles',
        '  theme          Toggle Obsidian / Porcelain theme',
        '  notes          Open persistent Notes app',
        '  editor         Return to live code editor',
        '  date           Current IST time',
        '  sleep          Put display to sleep',
        '  clear          Clear terminal'
      );
    } else if (low === 'clear') {
      os.termHistory = ['Terminal cleared.'];
    } else if (low === 'about' || low === 'whoami') {
      push('Govind Tripathi — B.Tech CS student & Full-Stack Developer (India).', 'Stack: React, Next.js, TypeScript, Java, Spring Boot, PostgreSQL, Three.js.');
    } else if (low === 'projects' || low === 'ls') {
      push('01 voyage    gaman-chakra.vercel.app', '02 pdfzen    pdf-m-erger.vercel.app', '03 sahyatri  travel-os-eight-liard.vercel.app', '04 parishad  parishad.vercel.app', '05 ocms      ocms-one.vercel.app', '06 gogo      gogo-2.vercel.app');
    } else if (low.startsWith('open ')) {
      const target = low.slice(5).trim();
      const map = { voyage: 'voyage', gamanchakra: 'voyage', pdfzen: 'pdfzen', pdf: 'pdfzen', sahyatri: 'sahyatri', travelos: 'sahyatri', parishad: 'parishad' };
      if (map[target]) {
        os.browserProj = map[target];
        os.activeApp = 'browser';
        push(`Opening ${target} in Browser...`);
        renderScreen();
      } else if (target === 'ocms' || target === 'gogo') {
        window.location.href = `projects/${target}.html`;
      } else {
        push(`Unknown project: ${target}. Try: open voyage | pdfzen | sahyatri | parishad`);
      }
    } else if (low === 'stats' || low === 'views' || low === 'github') {
      const repos = document.getElementById('stat-gh-repos')?.textContent || '63';
      const commits = document.getElementById('stat-gh-commits')?.textContent || '--';
      push(`Real views : ${os.liveVisitorText}`, `Public repos: ${repos}`, `Commits (1y): ${commits}`);
    } else if (low === 'contact') {
      push('Email   : govindtripathi62@gmail.com', 'Phone   : +91 96991 24496', 'GitHub  : github.com/GovindTripathi22', 'LinkedIn: linkedin.com/in/govind-t-35360a290');
    } else if (low === 'date') {
      push(new Date().toUTCString(), getIstString());
    } else if (low === 'theme') {
      const next = state.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      options.onThemeChange?.(next);
      push(`Switched theme to ${next}.`);
    } else if (low === 'notes') {
      os.activeApp = 'notes';
    } else if (low === 'editor') {
      os.activeApp = 'editor';
    } else if (low === 'sleep') {
      os.asleep = true;
    } else if (low.startsWith('echo ')) {
      push(cmd.slice(5));
    } else {
      options.onKeySound?.('term-err');
      push(`zsh: command not found: ${cmd}  (type 'help')`);
    }

    if (cmd && !low.startsWith('sleep') && low !== 'clear') {
      const last = os.termHistory[os.termHistory.length - 1] || '';
      if (!last.includes('command not found') && !last.includes('Unknown project')) options.onKeySound?.('term-ok');
    }

    if (os.termHistory.length > 26) os.termHistory = os.termHistory.slice(-26);
    markScreenDirty();
  }

  function handleVirtualKey(kDef) {
    if (os.asleep) {
      os.asleep = false;
      options.onKeySound?.('power-wake');
      markScreenDirty();
      showOsToast('Awake');
      return;
    }
    const code = kDef.code;
    if (code === 'Power') {
      os.asleep = true;
      options.onKeySound?.('power-sleep');
      markScreenDirty();
      return;
    }
    if (code === 'F1') { os.brightness = clamp(os.brightness - 0.12, 0.35, 1.0); showOsToast(`Brightness ${Math.round(os.brightness * 100)}%`); return; }
    if (code === 'F2') { os.brightness = clamp(os.brightness + 0.12, 0.35, 1.0); showOsToast(`Brightness ${Math.round(os.brightness * 100)}%`); return; }
    if (code === 'F5') { os.kbBacklight = clamp(os.kbBacklight - 0.15, 0.0, 0.9); showOsToast(`Keys ${Math.round((os.kbBacklight / 0.9) * 100)}%`); return; }
    if (code === 'F6') { os.kbBacklight = clamp(os.kbBacklight + 0.15, 0.0, 0.9); showOsToast(`Keys ${Math.round((os.kbBacklight / 0.9) * 100)}%`); return; }
    if (code === 'CapsLock') { os.caps = !os.caps; showOsToast(os.caps ? 'Caps Lock On' : 'Caps Lock Off'); return; }
    if (code === 'ShiftLeft' || code === 'ShiftRight') { os.shift = !os.shift; markScreenDirty(); return; }
    if (code === 'Escape') {
      if (os.activeApp === 'browser' || os.activeApp === 'settings') { os.activeApp = 'editor'; markScreenDirty(); }
      return;
    }
    if (code === 'ArrowLeft' && os.activeApp === 'browser') { cycleBrowser(-1); return; }
    if (code === 'ArrowRight' && os.activeApp === 'browser') { cycleBrowser(1); return; }

    // If user is on standby/architecture and types, wake up into Editor!
    if (os.activeApp === 'standby' || os.activeApp === 'architecture') os.activeApp = 'editor';

    const useUpper = (os.shift !== os.caps);
    let ch = null;
    if (kDef.char) {
      ch = /^[a-z]$/.test(kDef.char) ? (useUpper ? kDef.char.toUpperCase() : kDef.char) : (os.shift ? kDef.shiftChar : kDef.char);
    }

    if (os.activeApp === 'terminal') {
      if (code === 'Enter') {
        const line = os.termInput; os.termInput = '';
        runTerminalCommand(line);
      } else if (code === 'Backspace') {
        os.termInput = os.termInput.slice(0, -1);
      } else if (code === 'Tab') {
        os.termInput += '  ';
      } else if (ch) {
        os.termInput += ch;
      }
      if (os.shift && code !== 'ShiftLeft' && code !== 'ShiftRight') os.shift = false;
      markScreenDirty();
    } else if (os.activeApp === 'editor') {
      const buf = editorBuffers[os.activeFile];
      if (code === 'Enter') {
        buf.push('');
        if (buf.length > 17) buf.shift();
      } else if (code === 'Backspace') {
        const last = buf.length - 1;
        if (buf[last].length > 0) buf[last] = buf[last].slice(0, -1);
        else if (buf.length > 1) buf.pop();
      } else if (code === 'Tab') {
        buf[buf.length - 1] += '  ';
      } else if (ch) {
        if (buf[buf.length - 1].length < 52) buf[buf.length - 1] += ch;
      }
      if (os.shift && code !== 'ShiftLeft' && code !== 'ShiftRight') os.shift = false;
      markScreenDirty();
    } else if (os.activeApp === 'notes') {
      if (code === 'Enter') os.notesText += '\n';
      else if (code === 'Backspace') os.notesText = os.notesText.slice(0, -1);
      else if (code === 'Tab') os.notesText += '  ';
      else if (ch) os.notesText += ch;
      try { localStorage.setItem('gt_3d_laptop_notes', os.notesText); } catch (_) {}
      if (os.shift && code !== 'ShiftLeft' && code !== 'ShiftRight') os.shift = false;
      markScreenDirty();
    }
  }

  function cycleBrowser(dir) {
    const keys = Object.keys(BROWSER_PROJECTS);
    const next = (keys.indexOf(os.browserProj) + dir + keys.length) % keys.length;
    os.browserProj = keys[next];
    markScreenDirty();
  }

  function drawMenuBar(label) {
    sCtx.fillStyle = '#141417';
    sCtx.fillRect(0, 0, 1280, 44);
    sCtx.strokeStyle = 'rgba(255,255,255,0.08)';
    sCtx.lineWidth = 1;
    sCtx.beginPath(); sCtx.moveTo(0, 44); sCtx.lineTo(1280, 44); sCtx.stroke();

    sCtx.fillStyle = '#f7f6f2';
    sCtx.font = '700 15px "Plus Jakarta Sans", system-ui, sans-serif';
    sCtx.fillText('Govind Tripathi', 26, 28);
    sCtx.fillStyle = 'rgba(247,246,242,0.45)';
    sCtx.font = '400 14px "JetBrains Mono", monospace';
    sCtx.fillText(`/ ${label}`, 160, 28);

    // Clickable sleep button + live views + clock
    sCtx.textAlign = 'right';
    sCtx.fillStyle = '#d4c5a9';
    sCtx.fillText(`${os.liveVisitorText} views`, 1090, 28);
    sCtx.fillStyle = 'rgba(247,246,242,0.75)';
    sCtx.fillText(getIstString(), 1208, 28);
    sCtx.fillStyle = 'rgba(247,246,242,0.7)';
    sCtx.font = '500 16px system-ui, sans-serif';
    sCtx.fillText('⏻', 1252, 28);
    sCtx.textAlign = 'left';
    addZone(1224, 0, 54, 44, () => { os.asleep = true; markScreenDirty(); });
  }

  function drawDock() {
    const apps = [
      { id: 'editor', lbl: 'Code' },
      { id: 'terminal', lbl: 'Shell' },
      { id: 'browser', lbl: 'Work' },
      { id: 'notes', lbl: 'Notes' },
      { id: 'settings', lbl: 'Prefs' }
    ];
    const dw = 500, dh = 58, dx = (1280 - dw) / 2, dy = 724;
    roundRect(sCtx, dx, dy, dw, dh, 18);
    sCtx.fillStyle = 'rgba(20, 20, 24, 0.92)';
    sCtx.fill();
    sCtx.strokeStyle = 'rgba(247, 246, 242, 0.16)';
    sCtx.lineWidth = 1.5;
    sCtx.stroke();

    const slotW = dw / apps.length;
    apps.forEach((app, i) => {
      const x = dx + i * slotW;
      const active = os.activeApp === app.id;
      if (active) {
        roundRect(sCtx, x + 8, dy + 8, slotW - 16, dh - 16, 12);
        sCtx.fillStyle = 'rgba(212, 197, 169, 0.16)';
        sCtx.fill();
      }
      sCtx.fillStyle = active ? '#f7f6f2' : 'rgba(247,246,242,0.58)';
      sCtx.font = `${active ? '600' : '500'} 16px "Plus Jakarta Sans", system-ui, sans-serif`;
      sCtx.textAlign = 'center';
      sCtx.fillText(app.lbl, x + slotW / 2, dy + 35);
      if (active) {
        sCtx.fillStyle = '#d4c5a9';
        sCtx.beginPath(); sCtx.arc(x + slotW / 2, dy + dh - 7, 3, 0, Math.PI * 2); sCtx.fill();
      }
      addZone(x, dy, slotW, dh, () => {
        if (os.activeApp !== app.id) options.onKeySound?.('app');
        os.activeApp = app.id;
        markScreenDirty();
      });
    });
    sCtx.textAlign = 'left';
  }

  function renderScreen() {
    const W = 1280, H = 800;
    hitZones = [];
    sCtx.clearRect(0, 0, W, H);

    // Sleep Lock Screen
    if (os.asleep) {
      sCtx.fillStyle = '#070709';
      sCtx.fillRect(0, 0, W, H);
      sCtx.fillStyle = 'rgba(247,246,242,0.88)';
      sCtx.font = '300 108px "Plus Jakarta Sans", system-ui, sans-serif';
      sCtx.textAlign = 'center';
      sCtx.fillText(getIstString().slice(0, 5), 640, 390);
      sCtx.fillStyle = 'rgba(212,197,169,0.72)';
      sCtx.font = '400 18px "JetBrains Mono", monospace';
      sCtx.fillText('Click screen or press any key to wake', 640, 456);
      sCtx.textAlign = 'left';
      addZone(0, 0, W, H, () => { os.asleep = false; markScreenDirty(); });
      screenTexture.needsUpdate = true;
      os.dirty = false;
      return;
    }

    if (os.activeApp === 'architecture') {
      sCtx.fillStyle = '#0b0b0d';
      sCtx.fillRect(0, 0, W, H);
      sCtx.strokeStyle = 'rgba(255,255,255,0.05)';
      sCtx.lineWidth = 1;
      for (let x = 0; x < W; x += 80) { sCtx.beginPath(); sCtx.moveTo(x, 0); sCtx.lineTo(x, H); sCtx.stroke(); }
      for (let y = 0; y < H; y += 80) { sCtx.beginPath(); sCtx.moveTo(0, y); sCtx.lineTo(W, y); sCtx.stroke(); }
      screenTexture.needsUpdate = true;
      os.dirty = false;
      return;
    }

    if (os.activeApp === 'standby') {
      sCtx.fillStyle = '#09090b';
      sCtx.fillRect(0, 0, W, H);
      sCtx.fillStyle = '#f7f6f2';
      sCtx.font = '600 50px "Plus Jakarta Sans", system-ui, sans-serif';
      sCtx.textAlign = 'center';
      sCtx.fillText('Govind Tripathi', 640, 390);
      sCtx.fillStyle = '#d4c5a9';
      sCtx.font = '400 19px "JetBrains Mono", monospace';
      sCtx.fillText('govindtripathi62@gmail.com', 640, 444);
      sCtx.textAlign = 'left';
      addZone(0, 0, W, H, () => { os.activeApp = 'editor'; markScreenDirty(); });
      drawCursorAndOverlays();
      screenTexture.needsUpdate = true;
      os.dirty = false;
      return;
    }

    // Subtle luxury wallpaper behind OS windows
    const wall = sCtx.createRadialGradient(920, 220, 40, 640, 420, 860);
    wall.addColorStop(0, '#272623');
    wall.addColorStop(0.45, '#131316');
    wall.addColorStop(1, '#08080a');
    sCtx.fillStyle = wall;
    sCtx.fillRect(0, 0, W, H);
    sCtx.strokeStyle = 'rgba(212, 197, 169, 0.13)';
    sCtx.lineWidth = 1.5;
    [300, 460, 640].forEach((r) => { sCtx.beginPath(); sCtx.arc(980, 320, r, 0, Math.PI * 2); sCtx.stroke(); });

    if (os.activeApp === 'editor') {
      drawMenuBar(os.activeFile);
      roundRect(sCtx, 66, 76, 1148, 622, 16);
      sCtx.fillStyle = 'rgba(12, 12, 15, 0.94)';
      sCtx.fill();
      sCtx.strokeStyle = 'rgba(247,246,242,0.14)';
      sCtx.lineWidth = 1.5;
      sCtx.stroke();

      sCtx.strokeStyle = 'rgba(255,255,255,0.07)';
      sCtx.beginPath(); sCtx.moveTo(300, 76); sCtx.lineTo(300, 698); sCtx.stroke();

      sCtx.fillStyle = '#d4c5a9';
      sCtx.font = '500 13px "JetBrains Mono", monospace';
      sCtx.fillText('WORKSPACE', 96, 122);

      Object.keys(EDITOR_FILES).forEach((fname, i) => {
        const y = 148 + i * 44;
        const active = os.activeFile === fname;
        if (active) {
          roundRect(sCtx, 82, y, 200, 36, 8);
          sCtx.fillStyle = 'rgba(247,246,242,0.09)';
          sCtx.fill();
        }
        sCtx.fillStyle = active ? '#f7f6f2' : 'rgba(247,246,242,0.52)';
        sCtx.font = '400 16px "JetBrains Mono", monospace';
        sCtx.fillText(fname, 98, y + 23);
        addZone(82, y, 200, 36, () => { os.activeFile = fname; markScreenDirty(); });
      });

      const lines = editorBuffers[os.activeFile];
      sCtx.font = '400 19px "JetBrains Mono", monospace';
      lines.forEach((line, r) => {
        const y = 132 + r * 33;
        sCtx.fillStyle = 'rgba(255,255,255,0.22)';
        sCtx.fillText(String(r + 1).padStart(2, '0'), 330, y);
        sCtx.fillStyle = line.trim().startsWith('//') || line.trim().startsWith('#') ? '#8b8a84' : (line.includes('"') ? '#d4c5a9' : '#f7f6f2');
        sCtx.fillText(line, 376, y);
        if (r === lines.length - 1 && os.cursorBlink) {
          const cx = 376 + sCtx.measureText(line).width + 3;
          sCtx.fillStyle = '#d4c5a9';
          sCtx.fillRect(cx, y - 16, 2.5, 20);
        }
      });

      drawDock();
    } else if (os.activeApp === 'terminal') {
      drawMenuBar('gt-shell');
      roundRect(sCtx, 66, 76, 1148, 622, 16);
      sCtx.fillStyle = 'rgba(9, 9, 11, 0.96)';
      sCtx.fill();
      sCtx.strokeStyle = 'rgba(212,197,169,0.28)';
      sCtx.lineWidth = 1.5;
      sCtx.stroke();

      sCtx.fillStyle = '#d4c5a9';
      sCtx.font = '500 14px "JetBrains Mono", monospace';
      sCtx.fillText('TERMINAL  ·  Click keys or type commands (try: help, projects, open parishad, theme)', 96, 116);
      sCtx.strokeStyle = 'rgba(255,255,255,0.08)';
      sCtx.beginPath(); sCtx.moveTo(66, 134); sCtx.lineTo(1214, 134); sCtx.stroke();

      sCtx.font = '400 19px "JetBrains Mono", monospace';
      const visible = os.termHistory.slice(-16);
      visible.forEach((line, i) => {
        sCtx.fillStyle = line.startsWith('govind@rig') ? '#d4c5a9' : '#f4f4f1';
        sCtx.fillText(line.slice(0, 74), 96, 172 + i * 28);
      });

      const promptY = 172 + visible.length * 28 + 12;
      const promptTxt = `govind@rig ~ % ${os.termInput}`;
      sCtx.fillStyle = '#86efac';
      sCtx.fillText(promptTxt, 96, promptY);
      if (os.cursorBlink) {
        const cx = 96 + sCtx.measureText(promptTxt).width + 4;
        sCtx.fillStyle = '#f7f6f2';
        sCtx.fillRect(cx, promptY - 16, 9, 20);
      }
      drawDock();
    } else if (os.activeApp === 'browser') {
      const proj = BROWSER_PROJECTS[os.browserProj] || BROWSER_PROJECTS.voyage;
      drawMenuBar(proj.label);

      // Browser bar
      sCtx.fillStyle = '#151519';
      sCtx.fillRect(0, 44, W, 56);
      sCtx.strokeStyle = 'rgba(255,255,255,0.08)';
      sCtx.beginPath(); sCtx.moveTo(0, 100); sCtx.lineTo(1280, 100); sCtx.stroke();

      // Prev / Next buttons
      roundRect(sCtx, 22, 54, 42, 36, 8); sCtx.fillStyle = 'rgba(255,255,255,0.07)'; sCtx.fill();
      roundRect(sCtx, 72, 54, 42, 36, 8); sCtx.fill();
      sCtx.fillStyle = '#f7f6f2'; sCtx.font = '600 18px system-ui'; sCtx.textAlign = 'center';
      sCtx.fillText('←', 43, 78); sCtx.fillText('→', 93, 78);
      addZone(22, 54, 42, 36, () => cycleBrowser(-1));
      addZone(72, 54, 42, 36, () => cycleBrowser(1));

      // Project switcher pills in address bar
      const keys = Object.keys(BROWSER_PROJECTS);
      keys.forEach((pk, i) => {
        const px = 148 + i * 212;
        roundRect(sCtx, px, 54, 200, 36, 8);
        const active = pk === os.browserProj;
        sCtx.fillStyle = active ? '#f7f6f2' : 'rgba(255,255,255,0.06)';
        sCtx.fill();
        sCtx.fillStyle = active ? '#0b0b0d' : 'rgba(247,246,242,0.72)';
        sCtx.font = `${active ? '600' : '500'} 14px "JetBrains Mono", monospace`;
        sCtx.fillText(BROWSER_PROJECTS[pk].label, px + 100, 77);
        addZone(px, 54, 200, 36, () => { os.browserProj = pk; markScreenDirty(); });
      });

      // Open full case study button
      roundRect(sCtx, 1020, 54, 236, 36, 8);
      sCtx.fillStyle = '#d4c5a9'; sCtx.fill();
      sCtx.fillStyle = '#0b0b0d';
      sCtx.font = '600 14px "Plus Jakarta Sans", system-ui, sans-serif';
      sCtx.fillText('Open Case Study ↗', 1138, 77);
      sCtx.textAlign = 'left';
      addZone(1020, 54, 236, 36, () => options.onOpenProject?.(os.browserProj));

      const img = projectImages[proj.imgKey];
      if (img) {
        const boxY = 100, boxH = 612;
        const ir = img.width / img.height, br = W / boxH;
        let sx = 0, sy = 0, sw = img.width, sh = img.height;
        if (ir > br) { sw = img.height * br; sx = (img.width - sw) / 2; }
        else { sh = img.width / br; sy = (img.height - sh) / 2; }
        sCtx.drawImage(img, sx, sy, sw, sh, 0, boxY, W, boxH);
      }
      drawDock();
    } else if (os.activeApp === 'notes') {
      drawMenuBar('Notes');
      roundRect(sCtx, 140, 82, 1000, 614, 16);
      sCtx.fillStyle = '#141417'; sCtx.fill();
      sCtx.strokeStyle = 'rgba(212,197,169,0.22)'; sCtx.lineWidth = 1.5; sCtx.stroke();
      sCtx.fillStyle = '#d4c5a9';
      sCtx.font = '500 14px "JetBrains Mono", monospace';
      sCtx.fillText('SCRATCHPAD  ·  Saved to browser localStorage automatically', 180, 128);
      sCtx.font = '400 24px "Plus Jakarta Sans", system-ui, sans-serif';
      const lines = os.notesText.split('\n').slice(-13);
      lines.forEach((ln, i) => {
        const y = 186 + i * 38;
        sCtx.fillStyle = '#f7f6f2';
        sCtx.fillText(ln, 180, y);
        if (i === lines.length - 1 && os.cursorBlink) {
          const cx = 180 + sCtx.measureText(ln).width + 4;
          sCtx.fillStyle = '#d4c5a9'; sCtx.fillRect(cx, y - 20, 3, 24);
        }
      });
      drawDock();
    } else if (os.activeApp === 'settings') {
      drawMenuBar('Preferences');
      roundRect(sCtx, 190, 96, 900, 588, 18);
      sCtx.fillStyle = 'rgba(15, 15, 18, 0.96)'; sCtx.fill();
      sCtx.strokeStyle = 'rgba(247,246,242,0.14)'; sCtx.lineWidth = 1.5; sCtx.stroke();

      sCtx.fillStyle = '#f7f6f2';
      sCtx.font = '700 30px "Plus Jakarta Sans", system-ui, sans-serif';
      sCtx.fillText('System Preferences', 240, 156);

      // Finish selector
      sCtx.fillStyle = '#d4c5a9'; sCtx.font = '500 14px "JetBrains Mono", monospace';
      sCtx.fillText('CHASSIS FINISH', 240, 214);
      [['space-black', 'Obsidian'], ['silver', 'Pearl Silver'], ['titanium', 'Titanium']].forEach(([id, lbl], i) => {
        const bx = 240 + i * 270;
        roundRect(sCtx, bx, 234, 248, 56, 10);
        const active = state.finish === id;
        sCtx.fillStyle = active ? '#f7f6f2' : 'rgba(255,255,255,0.06)'; sCtx.fill();
        sCtx.fillStyle = active ? '#0b0b0d' : '#f7f6f2';
        sCtx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
        sCtx.textAlign = 'center'; sCtx.fillText(lbl, bx + 124, 268); sCtx.textAlign = 'left';
        addZone(bx, 234, 248, 56, () => { applyFinish(id); options.onFinishChange?.(id); markScreenDirty(); });
      });

      // Theme selector
      sCtx.fillStyle = '#d4c5a9'; sCtx.font = '500 14px "JetBrains Mono", monospace';
      sCtx.fillText('PORTFOLIO THEME', 240, 342);
      [['dark', 'Dark Studio'], ['light', 'Porcelain Light']].forEach(([id, lbl], i) => {
        const bx = 240 + i * 405;
        roundRect(sCtx, bx, 362, 383, 56, 10);
        const active = state.theme === id;
        sCtx.fillStyle = active ? '#f7f6f2' : 'rgba(255,255,255,0.06)'; sCtx.fill();
        sCtx.fillStyle = active ? '#0b0b0d' : '#f7f6f2';
        sCtx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
        sCtx.textAlign = 'center'; sCtx.fillText(lbl, bx + 191, 396); sCtx.textAlign = 'left';
        addZone(bx, 362, 383, 56, () => { applyTheme(id); options.onThemeChange?.(id); markScreenDirty(); });
      });

      // Brightness bar
      sCtx.fillStyle = '#d4c5a9'; sCtx.font = '500 14px "JetBrains Mono", monospace';
      sCtx.fillText(`DISPLAY BRIGHTNESS  ${Math.round(os.brightness * 100)}%`, 240, 474);
      roundRect(sCtx, 240, 496, 788, 18, 9);
      sCtx.fillStyle = 'rgba(255,255,255,0.12)'; sCtx.fill();
      roundRect(sCtx, 240, 496, 788 * ((os.brightness - 0.35) / 0.65), 18, 9);
      sCtx.fillStyle = '#d4c5a9'; sCtx.fill();
      addZone(240, 480, 788, 52, (ux) => {
        os.brightness = clamp(0.35 + ((ux - 240) / 788) * 0.65, 0.35, 1.0);
        markScreenDirty();
      });

      // Keyboard backlight toggle
      roundRect(sCtx, 240, 562, 383, 56, 10);
      sCtx.fillStyle = 'rgba(255,255,255,0.07)'; sCtx.fill();
      sCtx.fillStyle = '#f7f6f2'; sCtx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
      sCtx.textAlign = 'center'; sCtx.fillText(`Key Backlight: ${os.kbBacklight > 0.05 ? 'ON' : 'OFF'}`, 431, 596);
      addZone(240, 562, 383, 56, () => { os.kbBacklight = os.kbBacklight > 0.05 ? 0 : 0.42; markScreenDirty(); });

      roundRect(sCtx, 645, 562, 383, 56, 10);
      sCtx.fillStyle = 'rgba(212,197,169,0.22)'; sCtx.fill();
      sCtx.fillStyle = '#f7f6f2'; sCtx.fillText('Sleep Display', 836, 596); sCtx.textAlign = 'left';
      addZone(645, 562, 383, 56, () => { os.asleep = true; markScreenDirty(); });

      drawDock();
    }

    drawCursorAndOverlays();
    screenTexture.needsUpdate = true;
    os.dirty = false;
  }

  function drawCursorAndOverlays() {
    // Brightness dimming overlay
    if (os.brightness < 0.99) {
      sCtx.fillStyle = `rgba(0,0,0,${(1 - os.brightness).toFixed(2)})`;
      sCtx.fillRect(0, 0, 1280, 800);
    }

    // Transient OS toast (e.g. Brightness 88%, Caps Lock On)
    if (os.toast && performance.now() < os.toastUntil) {
      roundRect(sCtx, 490, 62, 300, 44, 12);
      sCtx.fillStyle = 'rgba(18, 18, 22, 0.92)'; sCtx.fill();
      sCtx.strokeStyle = 'rgba(212,197,169,0.45)'; sCtx.lineWidth = 1.5; sCtx.stroke();
      sCtx.fillStyle = '#f7f6f2';
      sCtx.font = '500 16px "JetBrains Mono", monospace';
      sCtx.textAlign = 'center';
      sCtx.fillText(os.toast, 640, 90);
      sCtx.textAlign = 'left';
    }

    // On-screen pointer cursor (driven by real mouse, trackpad, OR 3D wireless pebble mouse!)
    if (os.showCursor) {
      const cx = os.cursorX, cy = os.cursorY;
      sCtx.save();
      sCtx.translate(cx, cy);
      sCtx.beginPath();
      sCtx.moveTo(0, 0); sCtx.lineTo(0, 26); sCtx.lineTo(7, 20);
      sCtx.lineTo(13, 30); sCtx.lineTo(18, 27); sCtx.lineTo(12, 17);
      sCtx.lineTo(20, 16); sCtx.closePath();
      sCtx.fillStyle = '#ffffff'; sCtx.fill();
      sCtx.strokeStyle = '#000000'; sCtx.lineWidth = 2; sCtx.stroke();
      sCtx.restore();
    }
  }

  function triggerScreenClickAt(px, py) {
    os.cursorX = clamp(px, 0, 1279);
    os.cursorY = clamp(py, 0, 799);
    os.showCursor = true;
    for (let i = hitZones.length - 1; i >= 0; i--) {
      const z = hitZones[i];
      if (px >= z.x && px <= z.x + z.w && py >= z.y && py <= z.y + z.h) {
        options.onKeySound?.('click');
        z.action(px, py);
        markScreenDirty();
        return true;
      }
    }
    markScreenDirty();
    return false;
  }

  // =========================================================================
  // BUILD STUDIO STAGE & PHYSICAL HARDWARE
  // =========================================================================
  const stageGroup = new THREE.Group();
  scene.add(stageGroup);

  const shadowTex = createSoftShadowTexture();
  const laptopShadow = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.4), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.72, depthWrite: false }));
  laptopShadow.rotation.x = -Math.PI / 2; laptopShadow.position.set(0, 0.004, 0.04);
  stageGroup.add(laptopShadow);

  const plinthRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.86, 0.005, 12, 128),
    new THREE.MeshStandardMaterial({ color: 0x9b8f7a, metalness: 0.9, roughness: 0.28, transparent: true, opacity: 0.68 })
  );
  plinthRing.rotation.x = Math.PI / 2; plinthRing.position.y = 0.006;
  stageGroup.add(plinthRing);

  const deskMat = new THREE.Mesh(
    new THREE.ExtrudeGeometry(createRoundedRectShape(5.2, 3.0, 0.2), { depth: 0.015, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.005, bevelSegments: 3 }),
    deskMatMaterial
  );
  deskMat.rotation.x = Math.PI / 2; deskMat.position.set(0, 0.017, 0);
  stageGroup.add(deskMat);

  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(0, 0.02, 0);
  stageGroup.add(laptopGroup);

  const W = 3.126, D = 2.212, BASE_H = 0.118, CORNER_R = 0.14;
  const baseGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(W, D, CORNER_R), { depth: BASE_H, bevelEnabled: true, bevelThickness: 0.022, bevelSize: 0.022, bevelSegments: 5, curveSegments: 18 });
  baseGeo.rotateX(Math.PI / 2); baseGeo.center();
  const baseMesh = new THREE.Mesh(baseGeo, chassisMat);
  baseMesh.position.y = 0.024 + (BASE_H + 0.044) / 2;
  laptopGroup.add(baseMesh);

  const DECK_Y = 0.024 + BASE_H + 0.045;

  const footGeo = new THREE.CylinderGeometry(0.11, 0.115, 0.024, 20);
  [[-1.22, -0.78], [1.22, -0.78], [-1.22, 0.78], [1.22, 0.78]].forEach(([fx, fz]) => {
    const f = new THREE.Mesh(footGeo, rubberMat); f.position.set(fx, 0.012, fz); laptopGroup.add(f);
  });

  const thumbNotch = new THREE.Mesh(new RoundedBoxGeometry(0.6, 0.036, 0.08, 2, 0.012), wellMat);
  thumbNotch.position.set(0, DECK_Y - 0.028, D / 2 + 0.012); laptopGroup.add(thumbNotch);

  const addPort = (x, z, h, d) => {
    const p = new THREE.Mesh(new RoundedBoxGeometry(0.022, h, d, 2, Math.min(h, d) * 0.35), portMat);
    p.position.set(x, 0.098, z); laptopGroup.add(p);
  };
  const sx = W / 2 + 0.02;
  addPort(-sx, -0.68, 0.034, 0.145); addPort(-sx, -0.36, 0.028, 0.092); addPort(-sx, -0.17, 0.028, 0.092);
  const jack = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.026, 14), portMat);
  jack.rotation.z = Math.PI / 2; jack.position.set(-sx, 0.098, 0.14); laptopGroup.add(jack);
  addPort(sx, -0.58, 0.038, 0.15); addPort(sx, -0.26, 0.028, 0.092); addPort(sx, 0.08, 0.02, 0.24);

  const kbWell = new THREE.Mesh(new RoundedBoxGeometry(2.42, 0.012, 1.02, 2, 0.03), wellMat);
  kbWell.position.set(0, DECK_Y - 0.002, -0.32); laptopGroup.add(kbWell);

  const spkMat = new THREE.MeshBasicMaterial({ map: createSpeakerTexture(), transparent: true, opacity: 0.78 });
  [-1.36, 1.36].forEach((x) => {
    const spk = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 1.02), spkMat);
    spk.rotation.x = -Math.PI / 2; spk.position.set(x, DECK_Y + 0.002, -0.32); laptopGroup.add(spk);
  });

  // --- 77 INDIVIDUAL FUNCTIONAL KEYS WITH SPRING PRESS + CRISP ATLAS LEGENDS ---
  const keyDefs = [];
  const keyIndexByCode = new Map();
  KEY_ROWS.forEach((row, rIdx) => {
    const units = row.reduce((acc, item) => acc + item[2], 0);
    const gap = 0.022;
    const unitW = (2.3 - gap * (row.length - 1)) / units;
    let cx = -1.15;
    const z = -0.75 + rIdx * 0.162;
    const d = rIdx === 0 ? 0.095 : 0.132;
    row.forEach(([code, label, u, char = null, shiftChar = null]) => {
      const w = u * unitW;
      const idx = keyDefs.length;
      keyDefs.push({ code, label, x: cx + w / 2, z, w, d, char, shiftChar, press: 0, targetPress: 0 });
      keyIndexByCode.set(code, idx);
      cx += w + gap;
    });
  });

  const keyAtlasTex = createKeyLegendAtlas(keyDefs);
  const keyCapGeo = new RoundedBoxGeometry(1, 0.026, 1, 2, 0.08);
  const keyGlowGeo = new THREE.PlaneGeometry(1.03, 1.03);
  keyGlowGeo.rotateX(-Math.PI / 2);

  const keyHitMeshes = [];
  const keyGroups = [];
  const legendMat = new THREE.MeshBasicMaterial({ map: keyAtlasTex, transparent: true, opacity: 1.0, depthWrite: false, toneMapped: false });
  const keyDummy = new THREE.Object3D();
  const keyMesh = new THREE.InstancedMesh(keyCapGeo, keycapMat, keyDefs.length);
  const glowMesh = new THREE.InstancedMesh(keyGlowGeo, keyBacklightMat, keyDefs.length);
  laptopGroup.add(glowMesh, keyMesh);

  keyDefs.forEach((k, i) => {
    // Invisible scaled legend plane mapped to exact atlas cell (moves down with key press!)
    const col = i % 10, row = Math.floor(i / 10);
    const u0 = col / 10, u1 = (col + 1) / 10;
    const v0 = 1 - (row + 1) / 8, v1 = 1 - row / 8;
    const pGeo = new THREE.PlaneGeometry(k.w * 0.88, k.d * 0.84);
    pGeo.rotateX(-Math.PI / 2);
    const uv = pGeo.attributes.uv;
    uv.setXY(0, u0, v1); uv.setXY(1, u1, v1);
    uv.setXY(2, u0, v0); uv.setXY(3, u1, v0);
    const labelPlane = new THREE.Mesh(pGeo, legendMat);
    labelPlane.position.set(k.x, DECK_Y + 0.0295, k.z);
    laptopGroup.add(labelPlane);

    keyGroups.push(labelPlane);
    keyDummy.position.set(k.x, DECK_Y + 0.015, k.z);
    keyDummy.scale.set(k.w, 1, k.d);
    keyDummy.updateMatrix();
    keyMesh.setMatrixAt(i, keyDummy.matrix);
    keyDummy.position.set(k.x, DECK_Y + 0.0055, k.z);
    keyDummy.updateMatrix();
    glowMesh.setMatrixAt(i, keyDummy.matrix);

    labelPlane.userData = { keyIndex: i };
    keyHitMeshes.push(labelPlane);
  });
  keyMesh.instanceMatrix.needsUpdate = true;
  glowMesh.instanceMatrix.needsUpdate = true;

  function pressKeyByIndex(idx, emit = true) {
    const k = keyDefs[idx];
    if (!k) return;
    k.targetPress = 1;
    setTimeout(() => { k.targetPress = 0; }, 115);
    if (emit) {
      options.onKeySound?.('key', k.code);
      handleVirtualKey(k);
    }
  }

  // Trackpad (interactive!)
  const tpRing = new THREE.Mesh(new RoundedBoxGeometry(1.06, 0.006, 0.69, 2, 0.03), new THREE.MeshStandardMaterial({ color: 0x050507, metalness: 0.65, roughness: 0.38 }));
  tpRing.position.set(0, DECK_Y + 0.001, 0.63);
  const trackpad = new THREE.Mesh(new RoundedBoxGeometry(1.045, 0.007, 0.675, 2, 0.028), trackpadMat);
  trackpad.position.set(0, DECK_Y + 0.002, 0.63);
  let tpPress = 0;
  laptopGroup.add(tpRing, trackpad);

  // Hinge + Lid Pivot
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 2.22, 24), wellMat);
  hinge.rotation.z = Math.PI / 2; hinge.position.set(0, DECK_Y - 0.015, -D / 2 + 0.035);
  laptopGroup.add(hinge);

  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, DECK_Y - 0.005, -D / 2 + 0.035);
  laptopGroup.add(lidPivot);

  const LID_H = 2.09, LID_THICK = 0.054;
  const lidGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(W, LID_H, CORNER_R), { depth: LID_THICK, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 4, curveSegments: 16 });
  lidGeo.center();
  const lidShell = new THREE.Mesh(lidGeo, chassisMat);
  lidShell.position.set(0, LID_H / 2 + 0.02, -LID_THICK / 2 - 0.012);
  lidPivot.add(lidShell);

  const emblemC = document.createElement('canvas'); emblemC.width = 512; emblemC.height = 512;
  const ec = emblemC.getContext('2d'); ec.fillStyle = '#ffffff'; ec.font = '700 130px "Plus Jakarta Sans", sans-serif';
  ec.textAlign = 'center'; ec.textBaseline = 'middle'; ec.fillText('GT', 256, 256);
  const emblem = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.85), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(emblemC), transparent: true, opacity: 0.28 }));
  emblem.rotation.y = Math.PI; emblem.position.set(0, LID_H / 2 + 0.04, -LID_THICK - 0.026);
  lidPivot.add(emblem);

  const bezel = new THREE.Mesh(new THREE.ShapeGeometry(createRoundedRectShape(W - 0.02, LID_H - 0.02, CORNER_R - 0.02), 16), bezelGlassMat);
  bezel.position.set(0, LID_H / 2 + 0.02, 0.002); lidPivot.add(bezel);

  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.94, 1.84), screenMat);
  screenMesh.position.set(0, LID_H / 2 + 0.055, 0.005); lidPivot.add(screenMesh);

  const notch = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.068, 0.01, 2, 0.016), new THREE.MeshBasicMaterial({ color: 0x050507 }));
  notch.position.set(0, LID_H / 2 + 0.055 + 0.92 - 0.026, 0.007); lidPivot.add(notch);

  lidPivot.rotation.x = THREE.MathUtils.degToRad(90 - 105);

  // Interactive Rotary Control Dial (left desk)
  const dialGroup = new THREE.Group();
  dialGroup.position.set(-2.06, 0.024, 0.42);
  stageGroup.add(dialGroup);
  const dialBody = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.305, 0.22, 48), dialMat);
  dialBody.position.y = 0.12;
  const dialCap = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.255, 0.028, 48), accentMetalMat);
  dialCap.position.y = 0.24;
  const dialNotch = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.016, 0.11), new THREE.MeshBasicMaterial({ color: 0xf7f6f2 }));
  dialNotch.position.set(0, 0.256, -0.13);
  const dialShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.55, depthWrite: false }));
  dialShadow.rotation.x = -Math.PI / 2; dialShadow.position.y = 0.004;
  dialGroup.add(dialBody, dialCap, dialNotch, dialShadow);
  let manualDialAngle = 0;

  // Interactive Sliding Wireless Pebble Mouse (right desk)
  const mouseGroup = new THREE.Group();
  const mouseBasePos = { x: 2.06, z: 0.46 };
  mouseGroup.position.set(mouseBasePos.x, 0.024, mouseBasePos.z);
  mouseGroup.rotation.y = -0.14;
  stageGroup.add(mouseGroup);
  const mGeo = new THREE.SphereGeometry(0.32, 30, 22); mGeo.scale(0.86, 0.42, 1.46);
  const mouseBody = new THREE.Mesh(mGeo, mouseMat);
  mouseBody.position.y = 0.062;
  const scrollBar = new THREE.Mesh(new RoundedBoxGeometry(0.036, 0.018, 0.15, 2, 0.008), accentMetalMat);
  scrollBar.position.set(0, 0.19, -0.15);
  const mouseShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 1.4), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.5, depthWrite: false }));
  mouseShadow.rotation.x = -Math.PI / 2; mouseShadow.position.y = 0.004;
  mouseGroup.add(mouseBody, scrollBar, mouseShadow);
  let mouseClickDip = 0;

  // Monochrome Exploded CAD Plates (#stack)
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
  // STATE, THEME & FINISH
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
    currentScrollScreen: 'desktop',
    theme: 'dark',
    finish: 'space-black',
    explodeCurrent: 0,
    lastClockDraw: 0
  };

  function applyFinish(name) {
    state.finish = name;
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
      const nt = createPlateTexture(mesh.userData.idx, mesh.userData.title, mesh.userData.sub, isLight);
      mesh.userData.tex = nt; mesh.userData.topMat.map = nt; mesh.userData.topMat.needsUpdate = true;
    });
  }

  function setScreenMode(mode) {
    os.asleep = false;
    if (mode === 'desktop') os.activeApp = 'editor';
    else if (mode === 'architecture') os.activeApp = 'architecture';
    else if (mode === 'standby') os.activeApp = 'standby';
    else if (BROWSER_PROJECTS[mode]) { os.activeApp = 'browser'; os.browserProj = mode; }
    else if (['editor', 'terminal', 'browser', 'notes', 'settings'].includes(mode)) os.activeApp = mode;
    markScreenDirty();
  }

  // =========================================================================
  // INTERACTION ENGINE (Screen, 77 Keys, Trackpad, Wireless Mouse, Dial)
  // =========================================================================
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let activeDrag = null; // null | 'mouse' | 'trackpad' | 'dial'
  let dragStartX = 0, dragStartY = 0, dragMoved = false;

  function setPointer(e) {
    const r = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (!state.inspectMode) return;
    setPointer(e);
    raycaster.setFromCamera(pointer, camera);

    // 1. Check 3D Keys (check legend planes first so letters don't mask keycaps!)
    const lblHits = raycaster.intersectObjects(keyHitMeshes, false);
    if (lblHits.length > 0 && lblHits[0].object.userData.keyIndex !== undefined) {
      e.stopPropagation();
      controls.enabled = false;
      pressKeyByIndex(lblHits[0].object.userData.keyIndex, true);
      setTimeout(() => { if (state.inspectMode && !activeDrag) controls.enabled = true; }, 40);
      return;
    }
    const keyHits = raycaster.intersectObject(keyMesh, false);
    if (keyHits.length > 0 && keyHits[0].instanceId !== undefined) {
      e.stopPropagation();
      controls.enabled = false;
      pressKeyByIndex(keyHits[0].instanceId, true);
      setTimeout(() => { if (state.inspectMode && !activeDrag) controls.enabled = true; }, 40);
      return;
    }

    // 2. Check Screen direct click
    const screenHits = raycaster.intersectObject(screenMesh, false);
    if (screenHits.length > 0 && screenHits[0].uv) {
      const uv = screenHits[0].uv;
      const px = uv.x * 1280;
      const py = (1 - uv.y) * 800;
      controls.enabled = false;
      triggerScreenClickAt(px, py);
      setTimeout(() => { if (state.inspectMode && !activeDrag) controls.enabled = true; }, 40);
      return;
    }

    // 3. Check Wireless Mouse drag/click
    if (raycaster.intersectObjects([mouseBody, scrollBar], false).length > 0) {
      activeDrag = 'mouse'; dragStartX = e.clientX; dragStartY = e.clientY; dragMoved = false;
      controls.enabled = false;
      canvas.setPointerCapture?.(e.pointerId);
      mouseClickDip = 1;
      options.onKeySound?.('mouse');
      return;
    }

    // 4. Check Trackpad drag/click
    if (raycaster.intersectObject(trackpad, false).length > 0) {
      activeDrag = 'trackpad'; dragStartX = e.clientX; dragStartY = e.clientY; dragMoved = false;
      controls.enabled = false;
      canvas.setPointerCapture?.(e.pointerId);
      tpPress = 1;
      options.onKeySound?.('trackpad');
      return;
    }

    // 5. Check Rotary Control Dial drag
    if (raycaster.intersectObjects([dialBody, dialCap], false).length > 0) {
      activeDrag = 'dial'; dragStartX = e.clientX; dragStartY = e.clientY; dragMoved = false;
      controls.enabled = false;
      canvas.setPointerCapture?.(e.pointerId);
      return;
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!state.inspectMode) return;
    if (activeDrag) {
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      if (Math.hypot(dx, dy) > 3) dragMoved = true;
      dragStartX = e.clientX; dragStartY = e.clientY;

      if (activeDrag === 'mouse') {
        mouseGroup.position.x = clamp(mouseGroup.position.x + dx * 0.006, 1.72, 2.38);
        mouseGroup.position.z = clamp(mouseGroup.position.z + dy * 0.006, -0.35, 0.92);
        os.showCursor = true;
        os.cursorX = clamp(os.cursorX + dx * 2.8, 0, 1279);
        os.cursorY = clamp(os.cursorY + dy * 2.8, 0, 799);
        markScreenDirty();
      } else if (activeDrag === 'trackpad') {
        os.showCursor = true;
        os.cursorX = clamp(os.cursorX + dx * 3.1, 0, 1279);
        os.cursorY = clamp(os.cursorY + dy * 3.1, 0, 799);
        markScreenDirty();
      } else if (activeDrag === 'dial') {
        const prevStep = Math.round(os.brightness * 20);
        manualDialAngle += dx * 0.025;
        os.brightness = clamp(os.brightness + dx * 0.004, 0.35, 1.0);
        if (Math.round(os.brightness * 20) !== prevStep) options.onKeySound?.('dial');
        showOsToast(`Brightness ${Math.round(os.brightness * 100)}%`);
      }
      return;
    }

    // Hover feedback (cursor style + OS cursor tracking on screen!)
    setPointer(e);
    raycaster.setFromCamera(pointer, camera);
    const screenHits = raycaster.intersectObject(screenMesh, false);
    if (screenHits.length > 0 && screenHits[0].uv) {
      const uv = screenHits[0].uv;
      os.showCursor = true;
      os.cursorX = uv.x * 1280;
      os.cursorY = (1 - uv.y) * 800;
      markScreenDirty();
      const overBtn = hitZones.some((z) => os.cursorX >= z.x && os.cursorX <= z.x + z.w && os.cursorY >= z.y && os.cursorY <= z.y + z.h);
      canvas.style.cursor = overBtn ? 'pointer' : 'default';
      return;
    }
    if (raycaster.intersectObject(keyMesh, false).length > 0) {
      canvas.style.cursor = 'pointer';
    } else if (raycaster.intersectObjects([mouseBody, scrollBar, trackpad, dialBody, dialCap], false).length > 0) {
      canvas.style.cursor = 'grab';
    } else {
      canvas.style.cursor = 'grab';
    }
  });

  window.addEventListener('pointerup', () => {
    if (!activeDrag) return;
    if ((activeDrag === 'mouse' || activeDrag === 'trackpad') && !dragMoved) {
      triggerScreenClickAt(os.cursorX, os.cursorY);
    }
    activeDrag = null;
    mouseClickDip = 0;
    tpPress = 0;
    if (state.inspectMode) controls.enabled = true;
  });

  // Real physical keyboard drives the 3D laptop when Inspect mode is active!
  window.addEventListener('keydown', (e) => {
    if (!state.inspectMode) return;
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.getElementById('project-modal')?.classList.contains('active')) return;
    if (e.key === 'Escape') return; // let app.js exit inspect mode cleanly

    const idx = keyIndexByCode.get(e.code);
    if (idx !== undefined) {
      if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      pressKeyByIndex(idx, true);
    }
  });

  // Caret blink timer (only redraws if active text app is showing!)
  setInterval(() => {
    os.cursorBlink = !os.cursorBlink;
    if (!os.asleep && (os.activeApp === 'editor' || os.activeApp === 'terminal' || os.activeApp === 'notes')) {
      markScreenDirty();
    }
  }, 530);

  // Dynamic chapter scroll sync
  const CHAPTER_IDS = ['intro', 'about', 'proj-voyage', 'proj-pdfzen', 'proj-sahyatri', 'proj-parishad', 'stack', 'connect'];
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
    let a = KEYFRAMES[0], b = KEYFRAMES[KEYFRAMES.length - 1];
    for (let i = 0; i < KEYFRAMES.length - 1; i++) {
      if (p >= KEYFRAMES[i].t && p <= KEYFRAMES[i + 1].t) { a = KEYFRAMES[i]; b = KEYFRAMES[i + 1]; break; }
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
    const w = window.innerWidth, h = window.innerHeight;
    camera.aspect = w / h; camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileScreen() ? 1.5 : 2));
  });

  renderScreen();
  options.onReady?.();

  let lastFrame = performance.now();
  const stageWrap = document.getElementById('scene-3d-wrap');

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;
    const t = now * 0.001;
    const damp = 1 - Math.exp(-dt * 5.2);
    const fastDamp = 1 - Math.exp(-dt * 24);

    state.smoothProgress = lerp(state.smoothProgress, state.scrollProgress, damp);
    state.smoothMouseX = lerp(state.smoothMouseX, state.mouseX, 1 - Math.exp(-dt * 4));
    state.smoothMouseY = lerp(state.smoothMouseY, state.mouseY, 1 - Math.exp(-dt * 4));

    const mobile = isMobileScreen();
    const kf = sampleKeyframes(state.smoothProgress);

    if (stageWrap) {
      if (state.inspectMode || !mobile) stageWrap.style.opacity = '1';
      else stageWrap.style.opacity = clamp(1 - window.scrollY / (window.innerHeight * 0.55), 0.14, 1).toFixed(3);
    }

    if (!state.inspectMode && !mobile && kf.screen !== state.currentScrollScreen) {
      state.currentScrollScreen = kf.screen;
      setScreenMode(kf.screen);
    }

    // Refresh toast expiry & clock
    if (os.toast && now > os.toastUntil) { os.toast = ''; markScreenDirty(); }
    if (now - state.lastClockDraw > 15000) { state.lastClockDraw = now; markScreenDirty(); }
    if (os.dirty) renderScreen();

    // Lid-angle auto-sleep when closed below 24°
    if (state.inspectMode && state.manualLidDeg < 24 && !os.asleep) { os.asleep = true; markScreenDirty(); }

    // Smooth individual keycap spring physics
    let keysMoved = false;
    keyDefs.forEach((k, i) => {
      if (Math.abs(k.press - k.targetPress) > 0.002) {
        k.press = lerp(k.press, k.targetPress, fastDamp);
        const drop = k.press * 0.016;
        keyDummy.position.set(k.x, DECK_Y + 0.015 - drop, k.z);
        keyDummy.scale.set(k.w, 1, k.d);
        keyDummy.updateMatrix();
        keyMesh.setMatrixAt(i, keyDummy.matrix);
        keyGroups[i].position.y = DECK_Y + 0.0295 - drop;
        keysMoved = true;
      }
    });
    if (keysMoved) keyMesh.instanceMatrix.needsUpdate = true;

    // Trackpad & mouse click dip physics
    trackpad.position.y = lerp(trackpad.position.y, DECK_Y + 0.002 - tpPress * 0.004, fastDamp);
    mouseBody.position.y = lerp(mouseBody.position.y, 0.062 - mouseClickDip * 0.006, fastDamp);
    scrollBar.position.y = lerp(scrollBar.position.y, 0.19 - mouseClickDip * 0.006, fastDamp);

    // Backlight & rotary dial
    keyBacklightMat.opacity = os.asleep ? 0 : Math.max(0, os.kbBacklight + Math.sin(t * 1.1) * 0.04);
    dialGroup.rotation.y = state.inspectMode ? manualDialAngle : state.smoothProgress * Math.PI * 2.8;

    // Exploded CAD plates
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
      if (!activeDrag) controls.update();
    } else if (mobile) {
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
    setScreen: (m) => setScreenMode(m),
    setLidAngle: (deg) => {
      const prev = state.manualLidDeg;
      state.manualLidDeg = clamp(deg, 0, 128);
      if (prev >= 24 && state.manualLidDeg < 24) options.onKeySound?.('lid');
      if (state.manualLidDeg >= 24 && os.asleep) { os.asleep = false; options.onKeySound?.('power-wake'); markScreenDirty(); }
    },
    setVisitorCount: (val) => { os.liveVisitorText = String(val); markScreenDirty(); },
    focusLaptop: () => {
      const mob = isMobileScreen();
      controls.target.set(0, 0.82, 0.05);
      camera.position.set(0, mob ? 2.3 : 2.1, mob ? getFitDistance(1.9) : 4.95);
      controls.update();
    },
    setInspectMode: (enabled) => {
      state.inspectMode = Boolean(enabled);
      controls.enabled = state.inspectMode;
      canvas.style.pointerEvents = state.inspectMode ? 'auto' : 'none';
      canvas.style.cursor = state.inspectMode ? 'grab' : 'default';
      os.showCursor = state.inspectMode;
      if (state.inspectMode) {
        const mob = isMobileScreen();
        if (os.activeApp === 'standby' || os.activeApp === 'architecture') os.activeApp = 'editor';
        controls.target.set(0, 0.92, 0.05);
        camera.position.set(mob ? 0.5 : 0.0, mob ? 2.3 : 2.1, mob ? getFitDistance(2.15) : 4.9);
        controls.update();
        showOsToast('All keys, screen & mouse active');
      }
      markScreenDirty();
    }
  };

  window.PortfolioScene = api;
  return api;
}
