/* ============================================================================
   Govind Tripathi — Living 3D MacBook Pro M3 Studio Stage
   Palette-matched to Soft Lavender-White (#F4F0FF) + Electric Violet (#6D28FF)
   + Cyber Lime (#2CE629) + Warm Tangerine (#FF6B2B) studio props.
   Model: "MacBook Pro M3 16-inch 2024" by jackbaeten (CC-BY 4.0)
   Rig:   LidPivot hinge split & extras by William Laverty (MIT)
   ============================================================================ */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const PROJECTS = [
  { id: 'voyage',   code: '01', name: 'Voyage v3',    repo: 'GamanChakra',  stack: 'Next.js · Prisma · SLM',    url: 'gaman-chakra.vercel.app',          img: 'images/projects/gamanchakra.jpg' },
  { id: 'pdfzen',   code: '02', name: 'PDFZen',       repo: 'PDF-MErger',   stack: '572 Local Browser Tools',   url: 'pdf-m-erger.vercel.app',           img: 'images/projects/pdfzen.jpg' },
  { id: 'sahyatri', code: '03', name: 'Sahyatri',     repo: 'Travel-OS',    stack: 'Next.js 14 · Firebase',     url: 'travel-os-eight-liard.vercel.app', img: 'images/projects/travelos.jpg' },
  { id: 'parishad', code: '04', name: 'Parishad',     repo: 'Parishad',     stack: 'FastAPI · Hybrid RAG',      url: 'parishad.vercel.app',              img: 'images/projects/parishad.jpg' },
  { id: 'ocms',     code: '05', name: 'OCMS',         repo: 'OCMS',         stack: 'Next.js · R3F · Babel AST', url: 'ocms-one.vercel.app',              img: 'images/projects/ocms.jpg' },
  { id: 'gogo',     code: '06', name: 'GoGo Energy',  repo: 'GOGO2',        stack: 'Next.js 16 · AWS S3 · JWT', url: 'gogo-2.vercel.app',                img: 'images/projects/gogo2.jpg' },
  { id: 'alpha',    code: '07', name: 'Alpha Script', repo: 'ALPHA-SCRIPT', stack: 'Vite · Leaflet · GNN Sim',  url: 'alpha-script.vercel.app',          img: 'images/projects/alphascript.jpg' }
];

const CODE_SNIPPETS = {
  'parishad.py': [
    'from fastapi import FastAPI',
    'from council import run_consensus',
    '',
    'app = FastAPI(title="Parishad Brain")',
    '',
    '@app.post("/api/evaluate")',
    'async def evaluate(update: IncomingSpec):',
    '    docs = await hybrid_rag.search(update.text)',
    '    verdict = await run_consensus(update, docs)',
    '    return ledger.stage_draft(verdict)',
  ],
  'voyage.ts': [
    'import { scoreAdvisory } from "@/lib/chakra";',
    '',
    'export async function assessCorridor(city: string) {',
    '  const feeds = await fetchWorldAlerts(city);',
    '  const risk = await scoreAdvisory(feeds);',
    '  return { city, level: risk.level, feeds };',
    '}',
  ],
  'studio.js': [
    '// Living 3D MacBook Pro M3 Studio',
    'loader.load("./assets/models/macbook-rigged.glb", (g) => {',
    '  mountLidPivot(g.scene.getObjectByName("LidPivot"));',
    '  bindLiveScreen(g.scene.getObjectByName("Screen"));',
    '});',
  ]
};

const FINISH_PRESETS = {
  'space-black': { color: 0x1a1526, metalness: 0.94, roughness: 0.4,  env: 0.95 },
  'silver':      { color: 0xe6e3f0, metalness: 0.88, roughness: 0.27, env: 1.08 },
  'titanium':    { color: 0x9b92a8, metalness: 0.88, roughness: 0.34, env: 1.02 }
};

function createContactShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(256, 256, 40, 256, 256, 240);
  g.addColorStop(0, 'rgba(62, 24, 148, 0.32)');
  g.addColorStop(0.5, 'rgba(62, 24, 148, 0.14)');
  g.addColorStop(1, 'rgba(62, 24, 148, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  return new THREE.CanvasTexture(c);
}

function buildStudioEnvironment(renderer, dark = false) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envScene = new THREE.Scene();

  const addPanel = (w, h, color, intensity, pos, rot) => {
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    if (rot) mesh.rotation.set(rot[0], rot[1], rot[2]);
    envScene.add(mesh);
  };

  if (dark) {
    envScene.background = new THREE.Color(0x0d0618);
    addPanel(10, 6, '#e9d5ff', 1.7, [1, 3, 6], [-0.3, 0, 0]);
    addPanel(14, 1.8, '#8b5cf6', 2.6, [0, 6.2, -3], [Math.PI / 2.2, 0, 0]);
    addPanel(1.5, 9, '#ffffff', 2.2, [-3.6, 1, 6.2], [0, 0, 0]);
    addPanel(1.2, 9, '#c4b5fd', 1.9, [3.8, 0.5, 6.2], [0, 0, 0]);
    addPanel(6, 7, '#a3e635', 0.8, [8, 1.5, 2], [0, -Math.PI / 2, 0]);
  } else {
    envScene.background = new THREE.Color(0xede6ff);
    addPanel(16, 10, '#ffffff', 2.1, [0, 5.5, 5], [-0.45, 0, 0]);
    addPanel(20, 14, '#f8f5ff', 1.35, [0, 0.5, 8], [0, 0, 0]);
    addPanel(16, 2.4, '#d8b4fe', 1.5, [0, 6.4, -4], [Math.PI / 2.2, 0, 0]);
    addPanel(6, 8, '#ffffff', 1.2, [8, 1.5, 2], [0, -Math.PI / 2, 0]);
    addPanel(6, 8, '#ffe4d6', 0.9, [-8, 1.5, 2], [0, Math.PI / 2, 0]);
    addPanel(16, 10, '#dfd4ff', 0.65, [0, -6, 0], [-Math.PI / 2, 0, 0]);
  }

  const rt = pmrem.fromScene(envScene, 0.025);
  pmrem.dispose();
  return rt;
}

export function initPortfolioScene(callbacks = {}) {
  const {
    onKeySound = () => {},
    onFinishChange = () => {},
    onAppChange = () => {},
    onOpenProject = () => {},
    onScreenClick = () => {}
  } = callbacks;

  const wrap = document.getElementById('scene-3d-wrap');
  const canvas = document.getElementById('scene-3d-canvas');
  const loaderEl = document.getElementById('stage-loader');
  const loaderBar = document.getElementById('stage-loader-bar');
  const loaderText = document.getElementById('stage-loader-text');
  if (!wrap || !canvas) return null;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);

  // Soft playful studio lighting
  const ambLight = new THREE.AmbientLight(0xf6f0ff, 0.58);
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.25);
  keyLight.position.set(4.5, 7.2, 5.8);
  const violetFill = new THREE.DirectionalLight(0xc4b5fd, 0.72);
  violetFill.position.set(-5.8, 3.0, 4.2);
  const warmRim = new THREE.DirectionalLight(0xffcfad, 0.65);
  warmRim.position.set(2.2, 4.8, -6.5);
  scene.add(ambLight, keyLight, violetFill, warmRim);

  let currentEnvRT = null;
  let currentFinish = 'silver';

  function applyEnv(dark) {
    if (currentEnvRT) currentEnvRT.dispose();
    currentEnvRT = buildStudioEnvironment(renderer, dark);
    scene.environment = currentEnvRT.texture;
  }
  applyEnv(false);

  // Root groups
  const laptopRoot = new THREE.Group();
  const propsGroup = new THREE.Group();
  scene.add(propsGroup, laptopRoot);

  // Playful tactile matte/glossy vinyl-toy studio props around the MacBook (inspired by Digital Panda's lively diorama colors!)
  const floatProps = [];
  const makeProp = (geo, color, pos, rot, opts = {}) => {
    const mat = new THREE.MeshStandardMaterial({
      color,
      roughness: opts.roughness ?? 0.28,
      metalness: opts.metalness ?? 0.12
    });
    const m = new THREE.Mesh(geo, mat);
    m.position.set(pos[0], pos[1], pos[2]);
    if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
    propsGroup.add(m);
    floatProps.push({ mesh: m, baseY: pos[1], phase: Math.random() * Math.PI * 2, speed: 0.7 + Math.random() * 0.6 });
    return m;
  };
  // Electric violet torus ring (left back)
  makeProp(new THREE.TorusGeometry(0.46, 0.16, 28, 56), 0x6d28ff, [-2.75, 0.45, -1.25], [0.55, 0.4, 0.2], { roughness: 0.22, metalness: 0.18 });
  // Burnt-orange warm pillowy sphere (right back)
  makeProp(new THREE.SphereGeometry(0.42, 36, 36), 0xff6b2b, [2.72, 0.72, -1.35], [0, 0, 0], { roughness: 0.34, metalness: 0.05 });
  // Cyber-lime matte capsule (left front-low)
  makeProp(new THREE.CapsuleGeometry(0.18, 0.52, 16, 32), 0x2ce629, [-2.35, -0.58, 0.55], [0.3, 0.5, 1.1], { roughness: 0.35, metalness: 0.04 });
  // Deep indigo rounded box (right low)
  makeProp(new THREE.BoxGeometry(0.56, 0.56, 0.56), 0x2e1065, [2.45, -0.52, 0.42], [0.42, 0.65, 0.18], { roughness: 0.26, metalness: 0.22 });
  // Soft lilac chrome bead (top center-left, clear of bezel)
  makeProp(new THREE.SphereGeometry(0.18, 28, 28), 0xd8b4fe, [-2.05, 1.45, -1.65], [0, 0, 0], { roughness: 0.12, metalness: 0.85 });
  // Small orange ring bead (right high)
  makeProp(new THREE.TorusGeometry(0.2, 0.075, 20, 40), 0x8b5cf6, [1.95, 1.38, -1.65], [-0.6, 0.2, 0.5], { roughness: 0.2, metalness: 0.45 });

  // Soft violet contact shadow plane beneath laptop
  const shadowMat = new THREE.MeshBasicMaterial({
    map: createContactShadowTexture(),
    transparent: true,
    opacity: 0.72,
    depthWrite: false
  });
  const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.8), shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -1.0;
  laptopRoot.add(shadowPlane);

  // State
  let rig = null;
  let bodyMaterials = [];
  let inspectMode = false;
  let focusedView = false;
  let targetOpen = 0.96;
  let currentOpen = 0.72;
  let brightness = 1.0;
  let activeApp = 'browser';
  let activeProjectIdx = 0;
  let visitorCount = '--';

  let orbitYaw = -0.2;
  let orbitPitch = 0.22;
  let targetYaw = -0.2;
  let targetPitch = 0.22;
  let pointerX = 0;
  let pointerY = 0;
  let camZTarget = 6.9;
  let camZNow = 7.6;
  let camYTarget = 0.42;
  let camYNow = 0.48;
  let lookAtTarget = new THREE.Vector3(0, 0.02, 0);
  let lookAtNow = new THREE.Vector3(0, 0.02, 0);

  // High-DPI OS Canvas Texture
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 1280;
  screenCanvas.height = 800;
  const sCtx = screenCanvas.getContext('2d');
  const screenTex = new THREE.CanvasTexture(screenCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  screenTex.anisotropy = 4;
  screenTex.flipY = true;

  let activeFile = 'parishad.py';
  let codeLines = [...CODE_SNIPPETS[activeFile]];
  let notesLines = [
    'SHIP LOG — 2026',
    '----------------',
    '[x] 7 real live Vercel deployments online',
    '[x] Parishad deployed at parishad.vercel.app',
    '[x] Real rigged MacBook Pro M3 GLB loaded',
    '[ ] Try typing "help" inside SHELL tab',
  ];
  let termInput = '';
  let termLog = [
    'govind@studio ~ % neofetch --short',
    'os       : Govind OS (Lavender Edition)',
    'machine  : MacBook Pro M3 16" (CC-BY 4.0 jackbaeten)',
    'type "help", "ls", "open parishad", "finish black"',
  ];
  let hitZones = [];

  const projectImgs = {};
  PROJECTS.forEach((p) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => { projectImgs[p.id] = img; renderScreen(); };
    img.src = p.img;
  });

  function renderScreen() {
    const W = 1280, H = 800;
    const isDark = inspectMode || activeApp === 'terminal';
    const bg = isDark ? '#0D061A' : '#F4F0FF';
    const panel = isDark ? '#180E2B' : '#FFFFFF';
    const ink = isDark ? '#FFFFFF' : '#0A0412';
    const ink2 = isDark ? '#A8A0B8' : '#5B526E';
    const violet = '#6D28FF';
    const lime = '#2CE629';
    hitZones = [];

    sCtx.fillStyle = bg;
    sCtx.fillRect(0, 0, W, H);

    // Notch-safe top bar (y=0..48)
    sCtx.fillStyle = '#0A0412';
    sCtx.fillRect(0, 0, W, 48);
    sCtx.fillStyle = '#FFFFFF';
    sCtx.font = '700 17px "IBM Plex Mono", monospace';
    sCtx.fillText('GOVIND OS · STUDIO', 28, 30);
    sCtx.textAlign = 'right';
    sCtx.fillStyle = lime;
    sCtx.fillText(`${visitorCount} VIEWS`, W - 28, 30);
    sCtx.textAlign = 'left';

    // App tabs row (y=48..106)
    sCtx.fillStyle = panel;
    sCtx.fillRect(0, 48, W, 58);
    const tabs = [
      { id: 'browser',  label: 'WORK' },
      { id: 'editor',   label: 'CODE' },
      { id: 'terminal', label: 'SHELL' },
      { id: 'notes',    label: 'NOTES' },
      { id: 'settings', label: 'PREFS' }
    ];
    let tx = 28;
    tabs.forEach((tab) => {
      const tw = 152;
      const active = activeApp === tab.id;
      if (active) {
        sCtx.fillStyle = violet;
        sCtx.beginPath(); sCtx.roundRect(tx, 58, tw, 38, 19); sCtx.fill();
      }
      sCtx.fillStyle = active ? '#FFFFFF' : ink2;
      sCtx.font = '700 17px "Plus Jakarta Sans", sans-serif';
      sCtx.fillText(tab.label, tx + 44, 83);
      hitZones.push({ x: tx, y: 52, w: tw, h: 48, action: () => setScreen(tab.id) });
      tx += tw + 12;
    });

    const bodyY = 106;
    if (activeApp === 'browser') {
      const proj = PROJECTS[activeProjectIdx];
      const railW = 290;
      sCtx.fillStyle = panel;
      sCtx.fillRect(0, bodyY, railW, H - bodyY);

      PROJECTS.forEach((p, idx) => {
        const ry = bodyY + 18 + idx * 92;
        const sel = idx === activeProjectIdx;
        if (sel) {
          sCtx.fillStyle = violet;
          sCtx.beginPath(); sCtx.roundRect(14, ry, railW - 28, 74, 14); sCtx.fill();
        }
        sCtx.fillStyle = sel ? 'rgba(255,255,255,0.75)' : violet;
        sCtx.font = '700 14px "IBM Plex Mono", monospace';
        sCtx.fillText(p.code, 34, ry + 29);
        sCtx.fillStyle = sel ? '#FFFFFF' : ink;
        sCtx.font = '800 22px "Plus Jakarta Sans", sans-serif';
        sCtx.fillText(p.name, 34, ry + 56);
        hitZones.push({
          x: 14, y: ry, w: railW - 28, h: 74,
          action: () => { activeProjectIdx = idx; onKeySound('mouse'); renderScreen(); }
        });
      });

      const px = railW + 40;
      const pw = W - railW - 80;
      sCtx.fillStyle = violet;
      sCtx.font = '700 15px "IBM Plex Mono", monospace';
      sCtx.fillText(`https://${proj.url}`, px, bodyY + 42);
      sCtx.fillStyle = ink;
      sCtx.font = '400 54px "Instrument Serif", Georgia, serif';
      sCtx.fillText(proj.name, px, bodyY + 96);

      const ix = px, iy = bodyY + 122, iw = pw, ih = 456;
      sCtx.save();
      sCtx.beginPath(); sCtx.roundRect(ix, iy, iw, ih, 18); sCtx.clip();
      sCtx.fillStyle = '#0d0e12';
      sCtx.fillRect(ix, iy, iw, ih);
      const im = projectImgs[proj.id];
      if (im && im.complete) {
        const ir = im.width / im.height;
        const br = iw / ih;
        let sx = 0, sy = 0, sw = im.width, sh = im.height;
        if (ir > br) { sw = im.height * br; sx = (im.width - sw) / 2; }
        else { sh = im.width / br; sy = 0; }
        sCtx.drawImage(im, sx, sy, sw, sh, ix, iy, iw, ih);
      }
      sCtx.restore();

      const bx = px, by = iy + ih + 22, bw = 264, bh = 58;
      sCtx.fillStyle = '#0A0412';
      sCtx.beginPath(); sCtx.roundRect(bx, by, bw, bh, 14); sCtx.fill();
      sCtx.fillStyle = '#FFFFFF';
      sCtx.font = '700 17px "Plus Jakarta Sans", sans-serif';
      sCtx.fillText('OPEN CASE STUDY →', bx + 34, by + 35);
      hitZones.push({
        x: bx, y: by, w: bw, h: bh,
        action: () => { onKeySound('app'); onOpenProject(proj.id); }
      });

    } else if (activeApp === 'editor') {
      const sideW = 260;
      sCtx.fillStyle = panel;
      sCtx.fillRect(0, bodyY, sideW, H - bodyY);
      Object.keys(CODE_SNIPPETS).forEach((fname, i) => {
        const fy = bodyY + 34 + i * 62;
        const active = fname === activeFile;
        if (active) {
          sCtx.fillStyle = violet;
          sCtx.beginPath(); sCtx.roundRect(16, fy, sideW - 32, 48, 12); sCtx.fill();
        }
        sCtx.fillStyle = active ? '#FFFFFF' : ink;
        sCtx.font = '600 18px "IBM Plex Mono", monospace';
        sCtx.fillText(fname, 34, fy + 31);
        hitZones.push({
          x: 16, y: fy, w: sideW - 32, h: 48,
          action: () => { activeFile = fname; codeLines = [...CODE_SNIPPETS[fname]]; onKeySound('mouse'); renderScreen(); }
        });
      });
      codeLines.slice(0, 14).forEach((line, idx) => {
        const ly = bodyY + 72 + idx * 42;
        sCtx.fillStyle = isDark ? '#695C82' : '#968CA8';
        sCtx.font = '400 20px "IBM Plex Mono", monospace';
        sCtx.fillText(String(idx + 1).padStart(2, '0'), sideW + 36, ly);
        sCtx.fillStyle = line.trim().startsWith('#') || line.trim().startsWith('//') ? lime : ink;
        sCtx.fillText(line.slice(0, 56), sideW + 84, ly);
      });

    } else if (activeApp === 'terminal') {
      sCtx.fillStyle = '#0A0412';
      sCtx.fillRect(0, bodyY, W, H - bodyY);
      const startY = bodyY + 60;
      const visible = termLog.slice(-12);
      visible.forEach((line, i) => {
        const ly = startY + i * 44;
        sCtx.fillStyle = line.startsWith('govind@') ? '#9F75FF' : (line.startsWith('error') ? '#FF6B6B' : '#FFFFFF');
        sCtx.font = '500 22px "IBM Plex Mono", monospace';
        sCtx.fillText(line.slice(0, 72), 42, ly);
      });
      const py = startY + visible.length * 44 + 10;
      const prompt = 'govind@studio ~ % ';
      sCtx.fillStyle = lime;
      sCtx.font = '600 22px "IBM Plex Mono", monospace';
      sCtx.fillText(prompt + termInput, 42, py);
      const pw = sCtx.measureText(prompt + termInput).width;
      sCtx.fillStyle = '#FFFFFF';
      sCtx.fillRect(48 + pw, py - 20, 12, 26);

    } else if (activeApp === 'notes') {
      notesLines.slice(0, 12).forEach((line, i) => {
        const ly = bodyY + 84 + i * 50;
        sCtx.fillStyle = i === 0 ? violet : ink;
        sCtx.font = i === 0 ? '400 54px "Instrument Serif", Georgia, serif' : '500 22px "IBM Plex Mono", monospace';
        sCtx.fillText(line.slice(0, 56), 54, ly);
      });

    } else if (activeApp === 'settings') {
      sCtx.fillStyle = ink;
      sCtx.font = '400 56px "Instrument Serif", Georgia, serif';
      sCtx.fillText('Chassis Finish', 56, bodyY + 96);
      const finishes = [
        { id: 'silver', label: 'PEARL SILVER', x: 56 },
        { id: 'titanium', label: 'TITANIUM', x: 356 },
        { id: 'space-black', label: 'OBSIDIAN', x: 656 }
      ];
      finishes.forEach((f) => {
        const active = currentFinish === f.id;
        sCtx.fillStyle = active ? violet : panel;
        sCtx.beginPath(); sCtx.roundRect(f.x, bodyY + 136, 266, 86, 16); sCtx.fill();
        sCtx.fillStyle = active ? '#FFFFFF' : ink;
        sCtx.font = '700 20px "Plus Jakarta Sans", sans-serif';
        sCtx.fillText(f.label, f.x + 36, bodyY + 186);
        hitZones.push({
          x: f.x, y: bodyY + 136, w: 266, h: 86,
          action: () => { setFinish(f.id); onFinishChange(f.id); onKeySound('app'); }
        });
      });
      sCtx.fillStyle = ink2;
      sCtx.font = '500 18px "IBM Plex Mono", monospace';
      sCtx.fillText('MacBook Pro M3 16" — jackbaeten (CC-BY 4.0) / rigged by William Laverty (MIT)', 56, bodyY + 320);
    }

    screenTex.needsUpdate = true;
  }

  function runTerminal(raw) {
    const cmd = raw.trim();
    const low = cmd.toLowerCase();
    termLog.push(`govind@studio ~ % ${cmd}`);
    if (!cmd) { onKeySound('term-ok'); return; }
    if (low === 'help') {
      termLog.push('commands: ls · open <project> · whoami · views · clear');
      termLog.push('hardware: finish <silver|titanium|black> · lid <0-125>');
      onKeySound('term-ok');
    } else if (low === 'ls' || low === 'projects') {
      termLog.push(PROJECTS.map((p) => `${p.code}:${p.id}`).join('  '));
      onKeySound('term-ok');
    } else if (low === 'clear') {
      termLog = [];
      onKeySound('term-ok');
    } else if (low === 'views') {
      termLog.push(`real views: ${visitorCount}`);
      onKeySound('term-ok');
    } else if (low === 'whoami') {
      termLog.push('Govind Tripathi · Full-Stack & 3D Developer (India)');
      onKeySound('term-ok');
    } else if (low.startsWith('open ')) {
      const arg = low.slice(5).trim();
      const idx = PROJECTS.findIndex((p) => p.id === arg || p.name.toLowerCase().includes(arg));
      if (idx >= 0) {
        activeProjectIdx = idx;
        setScreen('browser');
        termLog.push(`opening ${PROJECTS[idx].name}...`);
        onKeySound('app');
      } else {
        termLog.push(`error: unknown "${arg}" — try "ls"`);
        onKeySound('term-err');
      }
    } else if (low.startsWith('finish ')) {
      const f = low.includes('black') ? 'space-black' : low.includes('titan') ? 'titanium' : 'silver';
      setFinish(f);
      onFinishChange(f);
      termLog.push(`finish -> ${f}`);
      onKeySound('term-ok');
    } else if (low.startsWith('lid ')) {
      const deg = Math.max(0, Math.min(125, parseFloat(low.slice(4)) || 106));
      setLidAngle(deg);
      termLog.push(`lid -> ${Math.round(deg)}deg`);
      onKeySound('lid');
    } else {
      termLog.push(`error: command not found "${cmd}"`);
      onKeySound('term-err');
    }
  }

  // Load real rigged MacBook Pro M3 GLB
  const gltfLoader = new GLTFLoader();
  gltfLoader.setMeshoptDecoder(MeshoptDecoder);
  gltfLoader.load(
    './assets/models/macbook-rigged.glb',
    (gltf) => {
      const model = gltf.scene;
      const pivot = model.getObjectByName('LidPivot');
      const screenMesh = model.getObjectByName('Screen');
      bodyMaterials = [];
      const seen = new Set();
      model.traverse((obj) => {
        if (!obj.isMesh) return;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (!m || seen.has(m)) return;
          seen.add(m);
          if (m.userData && m.userData.spaceBlack) bodyMaterials.push(m);
        });
      });

      const screenMat = new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false });
      if (screenMesh && screenMesh.isMesh) screenMesh.material = screenMat;

      model.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(model);
      const c = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const fitScale = 3.8 / maxDim;

      const wrapGroup = new THREE.Group();
      wrapGroup.scale.setScalar(fitScale);
      model.position.set(-c.x, -c.y, -c.z);
      wrapGroup.add(model);
      laptopRoot.add(wrapGroup);

      const worldBox = new THREE.Box3().setFromObject(wrapGroup);
      shadowPlane.position.y = worldBox.min.y - 0.04;

      const e = (pivot && pivot.userData) || {};
      rig = {
        pivot, screenMesh, screenMat,
        seat: {
          hingeY: pivot ? pivot.position.y : -0.5,
          relY: (e.screenBottomY ?? 1.25) - (pivot ? pivot.position.y : -0.5),
          relZ: (e.screenBottomZ ?? -13.2) - (pivot ? pivot.position.z : -12.2),
          targetY: e.seatTargetY ?? 0.7,
          openX: e.lidOpenX ?? 0,
          closedX: e.lidClosedX ?? 1.94
        }
      };

      setFinish(currentFinish);
      renderScreen();
      if (loaderBar) loaderBar.style.setProperty('--load-pct', '100%');
      if (loaderEl) loaderEl.classList.add('is-done');
    },
    (xhr) => {
      if (xhr.total && loaderBar && loaderText) {
        const pct = Math.min(99, Math.round((xhr.loaded / xhr.total) * 100));
        loaderBar.style.setProperty('--load-pct', `${pct}%`);
        loaderText.textContent = `LOADING 3D STUDIO · ${pct}%`;
      }
    },
    (err) => {
      console.error('GLB load failed:', err);
      if (loaderEl) loaderEl.hidden = true;
    }
  );

  function getBaseDistance() {
    const w = wrap.clientWidth || window.innerWidth;
    const h = wrap.clientHeight || window.innerHeight;
    const aspect = w / Math.max(1, h);
    if (aspect < 0.85) return inspectMode ? (focusedView ? 6.4 : 11.4) : 13.0;
    if (aspect < 1.35) return inspectMode ? (focusedView ? 4.4 : 7.0) : 7.9;
    if (aspect < 2.2)  return inspectMode ? (focusedView ? 4.15 : 6.4) : 7.1;
    return inspectMode ? (focusedView ? 4.15 : 6.4) : 6.4;
  }

  function resize() {
    const w = wrap.clientWidth || window.innerWidth;
    const h = wrap.clientHeight || window.innerHeight;
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    camZTarget = getBaseDistance();
  }
  resize();
  window.addEventListener('resize', resize);
  const ro = new ResizeObserver(resize);
  ro.observe(wrap);

  // Drag orbit + screen UV clicks
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let dragging = false, downX = 0, downY = 0, startYaw = 0, startPitch = 0;

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true; downX = e.clientX; downY = e.clientY;
    startYaw = targetYaw; startPitch = targetPitch;
  });
  window.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    }
    if (!dragging) return;
    targetYaw = Math.max(-1.4, Math.min(1.4, startYaw + (e.clientX - downX) * 0.0065));
    targetPitch = Math.max(-0.18, Math.min(0.85, startPitch + (e.clientY - downY) * 0.005));
  });
  window.addEventListener('pointerup', (e) => {
    if (!dragging) return;
    dragging = false;
    if (Math.hypot(e.clientX - downX, e.clientY - downY) < 6 && rig && rig.screenMesh) {
      const rect = canvas.getBoundingClientRect();
      ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObject(rig.screenMesh, false);
      if (hits.length > 0 && hits[0].uv) {
        const sx = hits[0].uv.x * 1280;
        const sy = (1 - hits[0].uv.y) * 800;
        const hit = hitZones.find((z) => sx >= z.x && sx <= z.x + z.w && sy >= z.y && sy <= z.y + z.h);
        if (hit && inspectMode) hit.action();
        else if (!inspectMode) onScreenClick();
      }
    }
  });

  window.addEventListener('keydown', (e) => {
    if (!inspectMode) return;
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (e.key === 'Escape' || e.metaKey || e.ctrlKey || e.altKey) return;
    if (activeApp === 'terminal') {
      if (e.key === 'Enter') { e.preventDefault(); onKeySound('key', 'Enter'); runTerminal(termInput); termInput = ''; renderScreen(); }
      else if (e.key === 'Backspace') { e.preventDefault(); onKeySound('key', 'Backspace'); termInput = termInput.slice(0, -1); renderScreen(); }
      else if (e.key.length === 1) { e.preventDefault(); onKeySound('key', e.key === ' ' ? 'Space' : e.key); termInput += e.key; renderScreen(); }
    } else if (activeApp === 'editor') {
      if (e.key === 'Enter') { e.preventDefault(); onKeySound('key', 'Enter'); codeLines.push(''); renderScreen(); }
      else if (e.key === 'Backspace') { e.preventDefault(); onKeySound('key', 'Backspace'); const i = codeLines.length - 1; if (codeLines[i].length > 0) codeLines[i] = codeLines[i].slice(0, -1); else if (codeLines.length > 1) codeLines.pop(); renderScreen(); }
      else if (e.key.length === 1) { e.preventDefault(); onKeySound('key', e.key === ' ' ? 'Space' : e.key); codeLines[codeLines.length - 1] += e.key; renderScreen(); }
    } else if (activeApp === 'notes') {
      if (e.key === 'Enter') { e.preventDefault(); onKeySound('key', 'Enter'); notesLines.push(''); renderScreen(); }
      else if (e.key === 'Backspace') { e.preventDefault(); onKeySound('key', 'Backspace'); const i = notesLines.length - 1; if (notesLines[i].length > 0) notesLines[i] = notesLines[i].slice(0, -1); else if (notesLines.length > 1) notesLines.pop(); renderScreen(); }
      else if (e.key.length === 1) { e.preventDefault(); onKeySound('key', e.key === ' ' ? 'Space' : e.key); notesLines[notesLines.length - 1] += e.key; renderScreen(); }
    }
  });

  function setFinish(name) {
    const p = FINISH_PRESETS[name];
    if (!p) return;
    currentFinish = name;
    bodyMaterials.forEach((m) => {
      if (m.color) m.color.setHex(p.color);
      if ('metalness' in m) m.metalness = p.metalness;
      if ('roughness' in m) m.roughness = p.roughness;
      if ('envMapIntensity' in m) m.envMapIntensity = p.env;
      m.needsUpdate = true;
    });
    if (activeApp === 'settings') renderScreen();
  }

  function setLidAngle(deg) {
    targetOpen = Math.max(0, Math.min(1.06, deg / 106));
    brightness = deg < 10 ? 0 : Math.min(1, deg / 32);
    const valEl = document.getElementById('lid-angle-val');
    if (valEl) valEl.textContent = `${Math.round(deg)}°`;
  }

  function setScreen(app) {
    activeApp = app;
    onAppChange(app);
    onKeySound('app');
    renderScreen();
  }

  function setInspectMode(on) {
    inspectMode = on;
    focusedView = false;
    applyEnv(on);
    if (on) {
      targetYaw = 0; targetPitch = 0.14; camYTarget = 0.36; lookAtTarget.set(0, 0.14, 0);
      targetOpen = Math.max(targetOpen, 0.98); brightness = 1;
      setFinish('space-black');
      onFinishChange('space-black');
    } else {
      targetYaw = -0.2; targetPitch = 0.22; camYTarget = 0.42; lookAtTarget.set(0, 0.02, 0);
      setFinish('silver');
      onFinishChange('silver');
    }
    setTimeout(resize, 60);
    renderScreen();
  }

  function focusLaptop() {
    focusedView = !focusedView;
    if (focusedView) { targetYaw = 0; targetPitch = 0.05; camYTarget = 0.44; lookAtTarget.set(0, 0.45, -0.35); }
    else { targetYaw = 0; targetPitch = 0.14; camYTarget = 0.36; lookAtTarget.set(0, 0.14, 0); }
    camZTarget = getBaseDistance();
    onKeySound('mouse');
  }

  function setVisitorCount(fmt) { visitorCount = fmt; renderScreen(); }

  let rafId = 0;
  const clock = new THREE.Clock();
  function animate() {
    rafId = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    currentOpen += (targetOpen - currentOpen) * 0.085;
    if (rig && rig.pivot) {
      const s = rig.seat;
      rig.pivot.rotation.x = s.closedX + (s.openX - s.closedX) * currentOpen;
      const th = rig.pivot.rotation.x;
      const screenBottomY = s.hingeY + s.relY * Math.cos(th) - s.relZ * Math.sin(th);
      rig.pivot.position.y = s.hingeY + Math.max(0, s.targetY - screenBottomY);
      rig.screenMat.color.setScalar(brightness);
    }

    // Playful diorama props gentle bob + parallax
    propsGroup.visible = !inspectMode || !focusedView;
    floatProps.forEach((fp) => {
      if (reducedMotion) return;
      fp.mesh.position.y = fp.baseY + Math.sin(t * fp.speed + fp.phase) * 0.11;
      fp.mesh.rotation.y += 0.004;
      fp.mesh.rotation.x += 0.002;
    });
    propsGroup.position.x += (-pointerX * 0.25 - propsGroup.position.x) * 0.06;
    propsGroup.position.y += (pointerY * 0.14 - propsGroup.position.y) * 0.06;

    const idleFloat = reducedMotion || inspectMode ? 0 : Math.sin(t * 1.15) * 0.036;
    const parallaxX = inspectMode || dragging ? 0 : pointerX * 0.14;
    const parallaxY = inspectMode || dragging ? 0 : pointerY * 0.05;

    orbitYaw += ((targetYaw + parallaxX) - orbitYaw) * 0.07;
    orbitPitch += ((targetPitch + parallaxY) - orbitPitch) * 0.07;
    laptopRoot.rotation.y = orbitYaw;
    laptopRoot.rotation.x = orbitPitch;
    laptopRoot.position.y = idleFloat + (inspectMode ? 0.08 : -0.04);

    camZNow += (camZTarget - camZNow) * 0.08;
    camYNow += (camYTarget - camYNow) * 0.08;
    lookAtNow.lerp(lookAtTarget, 0.08);
    camera.position.set(0, camYNow, camZNow);
    camera.lookAt(lookAtNow);

    renderer.render(scene, camera);
  }
  animate();

  return { setFinish, setLidAngle, setScreen, setInspectMode, focusLaptop, setVisitorCount };
}
