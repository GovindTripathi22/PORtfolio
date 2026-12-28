/* ============================================================================
   Govind Tripathi — Real Rigged MacBook Pro M3 16-inch GLB Stage
   Uses GLTFLoader + MeshoptDecoder on ./assets/models/macbook-rigged.glb
   Model: "MacBook Pro M3 16-inch 2024" by jackbaeten (CC-BY 4.0)
   Rig:   LidPivot hinge split & extras by William Laverty (MIT)
   ============================================================================ */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const PROJECTS = [
  { id: 'voyage',   code: '01', name: 'Voyage v3',     repo: 'GamanChakra',  stack: 'Next.js · Prisma · SLM',    url: 'gaman-chakra.vercel.app',      img: 'images/projects/gamanchakra.jpg' },
  { id: 'pdfzen',   code: '02', name: 'PDFZen',        repo: 'PDF-MErger',   stack: '572 Local Browser Tools',   url: 'pdf-m-erger.vercel.app',       img: 'images/projects/pdfzen.jpg' },
  { id: 'sahyatri', code: '03', name: 'Sahyatri',      repo: 'Travel-OS',    stack: 'Next.js 14 · Firebase',     url: 'travel-os-eight-liard.vercel.app', img: 'images/projects/travelos.jpg' },
  { id: 'parishad', code: '04', name: 'Parishad',      repo: 'Parishad',     stack: 'FastAPI · Hybrid RAG',      url: 'parishad.vercel.app',          img: 'images/projects/parishad.jpg' },
  { id: 'ocms',     code: '05', name: 'OCMS',          repo: 'OCMS',         stack: 'Next.js · R3F · Babel AST', url: 'ocms-one.vercel.app',          img: 'images/projects/ocms.jpg' },
  { id: 'gogo',     code: '06', name: 'GoGo Energy',   repo: 'GOGO2',        stack: 'Next.js 16 · AWS S3 · JWT', url: 'gogo-2.vercel.app',            img: 'images/projects/gogo2.jpg' },
  { id: 'alpha',    code: '07', name: 'Alpha Script',  repo: 'ALPHA-SCRIPT', stack: 'Vite · Leaflet · GNN Sim',  url: 'alpha-script.vercel.app',      img: 'images/projects/alphascript.jpg' }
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
  'portfolio.js': [
    '// Real GLB MacBook Pro M3 16-inch',
    'const loader = new GLTFLoader();',
    'loader.setMeshoptDecoder(MeshoptDecoder);',
    'loader.load("./assets/models/macbook-rigged.glb", (g) => {',
    '  setupLidPivot(g.scene.getObjectByName("LidPivot"));',
    '  bindLiveScreen(g.scene.getObjectByName("Screen"));',
    '});',
  ]
};

const FINISH_PRESETS = {
  'space-black': { color: 0x16181c, metalness: 0.96, roughness: 0.44, env: 0.92 },
  'silver':      { color: 0xd0d3d8, metalness: 0.90, roughness: 0.30, env: 1.05 },
  'titanium':    { color: 0x8f877b, metalness: 0.90, roughness: 0.37, env: 0.98 }
};

function createContactShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(256, 256, 40, 256, 256, 240);
  g.addColorStop(0, 'rgba(0,0,0,0.42)');
  g.addColorStop(0.45, 'rgba(0,0,0,0.20)');
  g.addColorStop(0.8, 'rgba(0,0,0,0.04)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  const t = new THREE.CanvasTexture(c);
  t.needsUpdate = true;
  return t;
}

function buildStudioEnvironment(renderer, mode = 'light') {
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

  if (mode === 'dark') {
    envScene.background = new THREE.Color(0x0a0b0e);
    addPanel(10, 6, '#ffeeda', 1.6, [1, 3, 6], [-0.3, 0, 0]);
    addPanel(14, 1.8, '#dce6ff', 2.8, [0, 6.2, -3], [Math.PI / 2.2, 0, 0]);
    addPanel(1.5, 9, '#ffffff', 2.3, [-3.6, 1, 6.2], [0, 0, 0]);
    addPanel(1.2, 9, '#e6eeff', 1.8, [3.8, 0.5, 6.2], [0, 0, 0]);
    addPanel(6, 7, '#ffffff', 1.1, [8, 1.5, 2], [0, -Math.PI / 2, 0]);
    addPanel(6, 7, '#c4d2ff', 0.8, [-8, 1.5, 2], [0, Math.PI / 2, 0]);
  } else {
    envScene.background = new THREE.Color(0xdcd9d1);
    addPanel(14, 9, '#ffffff', 2.2, [0, 5.5, 5], [-0.45, 0, 0]);
    addPanel(20, 14, '#f5f3ee', 1.35, [0, 0.5, 8], [0, 0, 0]);
    addPanel(16, 2.4, '#ffffff', 1.8, [0, 6.4, -4], [Math.PI / 2.2, 0, 0]);
    addPanel(6, 8, '#ffffff', 1.1, [8, 1.5, 2], [0, -Math.PI / 2, 0]);
    addPanel(6, 8, '#eef1f8', 0.95, [-8, 1.5, 2], [0, Math.PI / 2, 0]);
    addPanel(16, 10, '#d9d5cc', 0.45, [0, -6, 0], [-Math.PI / 2, 0, 0]);
  }

  const rt = pmrem.fromScene(envScene, 0.025);
  pmrem.dispose();
  return rt;
}

export function initPortfolioScene(callbacks = {}) {
  const {
    onKeySound = () => {},
    onThemeChange = () => {},
    onFinishChange = () => {},
    onAppChange = () => {},
    onOpenProject = () => {}
  } = callbacks;

  const wrap = document.getElementById('scene-3d-wrap');
  const canvas = document.getElementById('scene-3d-canvas');
  const loaderEl = document.getElementById('stage-loader');
  const loaderBar = document.getElementById('stage-loader-bar');
  const loaderText = document.getElementById('stage-loader-text');
  if (!wrap || !canvas) return null;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Renderer
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);

  // Studio Lights
  const ambLight = new THREE.AmbientLight(0xffffff, 0.45);
  const keyLight = new THREE.DirectionalLight(0xfff6ea, 1.4);
  keyLight.position.set(4.5, 7.5, 5.8);
  const fillLight = new THREE.DirectionalLight(0xdbe5ff, 0.45);
  fillLight.position.set(-5.5, 3.2, 4.2);
  const rimLight = new THREE.DirectionalLight(0xffffff, 0.9);
  rimLight.position.set(-1.5, 5.5, -6.5);
  scene.add(ambLight, keyLight, fillLight, rimLight);

  let currentEnvRT = null;
  let currentTheme = document.body.getAttribute('data-theme') || 'light';
  let currentFinish = currentTheme === 'light' ? 'silver' : 'space-black';

  function applyLighting(theme) {
    if (currentEnvRT) currentEnvRT.dispose();
    currentEnvRT = buildStudioEnvironment(renderer, theme);
    scene.environment = currentEnvRT.texture;
    if (theme === 'dark') {
      ambLight.intensity = 0.22;
      keyLight.intensity = 1.25;
      keyLight.color.set(0xffeeda);
      fillLight.intensity = 0.24;
      rimLight.intensity = 1.15;
      renderer.toneMappingExposure = 1.0;
    } else {
      ambLight.intensity = 0.5;
      keyLight.intensity = 1.15;
      keyLight.color.set(0xffffff);
      fillLight.intensity = 0.42;
      rimLight.intensity = 0.85;
      renderer.toneMappingExposure = 1.02;
    }
  }
  applyLighting(currentTheme);

  // Interactive Root Group
  const laptopRoot = new THREE.Group();
  scene.add(laptopRoot);

  // Ground contact shadow beneath MacBook base
  const shadowMat = new THREE.MeshBasicMaterial({
    map: createContactShadowTexture(),
    transparent: true,
    opacity: 0.42,
    depthWrite: false
  });
  const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.6), shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -0.96;
  laptopRoot.add(shadowPlane);

  // State
  let rig = null;
  let bodyMaterials = [];
  let inspectMode = false;
  let focusedView = false;
  let targetOpen = 0.92; // 0 = closed, 1 = open (lidOpenX)
  let currentOpen = 0.72; // gentle opening glide on load
  let brightness = 1.0;
  let activeApp = 'browser';
  let activeProjectIdx = 0;
  let visitorCount = '--';

  // Camera orbit state
  let orbitYaw = -0.22;
  let orbitPitch = 0.24;
  let targetYaw = -0.22;
  let targetPitch = 0.24;
  let pointerX = 0;
  let pointerY = 0;
  let camZTarget = 7.65;
  let camZNow = 8.4;
  let camYTarget = 0.52;
  let camYNow = 0.56;
  let lookAtTarget = new THREE.Vector3(0, -0.02, 0);
  let lookAtNow = new THREE.Vector3(0, -0.02, 0);

  // OS interactive state
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 1280;
  screenCanvas.height = 800;
  const sCtx = screenCanvas.getContext('2d');
  const screenTex = new THREE.CanvasTexture(screenCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  screenTex.anisotropy = 4;
  // glTF meshes use top-left origin; verify orientation visually in QA
  screenTex.flipY = true;

  let activeFile = 'parishad.py';
  let codeLines = [...CODE_SNIPPETS[activeFile]];
  let notesLines = [
    'SHIP LOG — 2026',
    '----------------',
    '[x] Parishad deployed live to parishad.vercel.app',
    '[x] Replaced procedural laptop with rigged M3 GLB',
    '[x] 7 real Vercel screenshots linked & audited',
    '[ ] Try typing in SHELL or clicking a project in WORK',
  ];
  let termInput = '';
  let termLog = [
    'govind@macbook-pro ~ % system --status',
    'hardware  : MacBook Pro M3 16" (CC-BY 4.0 jackbaeten)',
    'projects  : 7 live Vercel deployments',
    'type "help", "ls", "open parishad", "theme", "finish silver"',
  ];
  let hitZones = []; // { x, y, w, h, action }

  // Preload all 7 real project screenshots for the 3D OS screen
  const projectImgs = {};
  PROJECTS.forEach((p) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      projectImgs[p.id] = img;
      renderScreen();
    };
    img.src = p.img;
  });

  function drawRounded(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }

  function renderScreen() {
    const W = 1280, H = 800;
    const isDark = currentTheme === 'dark';
    const bg = isDark ? '#111214' : '#EAE7E1';
    const panel = isDark ? '#181A1D' : '#FFFFFF';
    const ink = isDark ? '#F1EFEA' : '#111111';
    const ink2 = isDark ? '#9B9890' : '#55534D';
    const rule = isDark ? 'rgba(241,239,234,0.16)' : 'rgba(17,17,17,0.14)';
    const accent = '#D9381E';
    hitZones = [];

    sCtx.fillStyle = bg;
    sCtx.fillRect(0, 0, W, H);

    // Top notch-safe menu bar (48px tall so nothing touches physical MacBook notch)
    sCtx.fillStyle = isDark ? '#0B0C0E' : '#111111';
    sCtx.fillRect(0, 0, W, 48);
    sCtx.fillStyle = '#F1EFEA';
    sCtx.font = '600 18px "IBM Plex Mono", monospace';
    sCtx.fillText('GT/26 · GOVIND OS', 28, 31);

    const now = new Date();
    const ist = new Date(now.getTime() + 5.5 * 3600 * 1000);
    sCtx.textAlign = 'right';
    sCtx.fillStyle = '#A6A49E';
    sCtx.fillText(`${visitorCount} VIEWS · IST ${ist.toUTCString().slice(17, 22)}`, W - 28, 31);
    sCtx.textAlign = 'left';

    // Top OS App Bar (below notch bar: y = 48..104)
    sCtx.fillStyle = panel;
    sCtx.fillRect(0, 48, W, 56);
    sCtx.strokeStyle = rule;
    sCtx.lineWidth = 2;
    sCtx.beginPath(); sCtx.moveTo(0, 104); sCtx.lineTo(W, 104); sCtx.stroke();

    const tabs = [
      { id: 'browser', label: '01 WORK' },
      { id: 'editor', label: '02 CODE' },
      { id: 'terminal', label: '03 SHELL' },
      { id: 'notes', label: '04 NOTES' },
      { id: 'settings', label: '05 PREFS' }
    ];
    let tx = 28;
    tabs.forEach((tab) => {
      const tw = 166;
      const active = activeApp === tab.id;
      sCtx.fillStyle = active ? accent : 'transparent';
      sCtx.fillRect(tx, 48, tw, 56);
      sCtx.fillStyle = active ? '#FFFFFF' : ink2;
      sCtx.font = '600 17px "IBM Plex Mono", monospace';
      sCtx.fillText(tab.label, tx + 22, 82);
      hitZones.push({ x: tx, y: 48, w: tw, h: 56, action: () => setScreen(tab.id) });
      tx += tw + 8;
    });

    // Subtle status dot right
    sCtx.fillStyle = accent;
    sCtx.beginPath(); sCtx.arc(W - 44, 76, 6, 0, Math.PI * 2); sCtx.fill();

    // Main App Body (y = 104..H)
    const bodyY = 104;
    const bodyH = H - bodyY;

    if (activeApp === 'browser') {
      const proj = PROJECTS[activeProjectIdx];
      // Left project selector rail
      const railW = 300;
      sCtx.fillStyle = panel;
      sCtx.fillRect(0, bodyY, railW, bodyH);
      sCtx.strokeStyle = rule;
      sCtx.beginPath(); sCtx.moveTo(railW, bodyY); sCtx.lineTo(railW, H); sCtx.stroke();

      PROJECTS.forEach((p, idx) => {
        const ry = bodyY + 18 + idx * 88;
        const sel = idx === activeProjectIdx;
        if (sel) {
          sCtx.fillStyle = accent;
          sCtx.fillRect(0, ry - 4, railW, 78);
        }
        sCtx.fillStyle = sel ? 'rgba(255,255,255,0.85)' : ink2;
        sCtx.font = '600 15px "IBM Plex Mono", monospace';
        sCtx.fillText(`${p.code} /`, 24, ry + 26);
        sCtx.fillStyle = sel ? '#FFFFFF' : ink;
        sCtx.font = '800 24px "Archivo", sans-serif';
        sCtx.fillText(p.name.toUpperCase(), 24, ry + 56);
        if (!sel) {
          sCtx.strokeStyle = rule;
          sCtx.beginPath(); sCtx.moveTo(20, ry + 78); sCtx.lineTo(railW - 20, ry + 78); sCtx.stroke();
        }
        hitZones.push({
          x: 0, y: ry - 4, w: railW, h: 78,
          action: () => { activeProjectIdx = idx; onKeySound('mouse'); renderScreen(); }
        });
      });

      // Right live screenshot showcase
      const px = railW + 40;
      const pw = W - railW - 80;
      sCtx.fillStyle = ink2;
      sCtx.font = '500 16px "IBM Plex Mono", monospace';
      sCtx.fillText(`https://${proj.url}`, px, bodyY + 42);
      sCtx.fillStyle = ink;
      sCtx.font = '900 34px "Archivo", sans-serif';
      sCtx.fillText(proj.name.toUpperCase(), px, bodyY + 86);
      sCtx.fillStyle = accent;
      sCtx.font = '600 16px "IBM Plex Mono", monospace';
      sCtx.fillText(proj.stack, px, bodyY + 114);

      // Screenshot container
      const ix = px, iy = bodyY + 136, iw = pw, ih = 450;
      sCtx.fillStyle = '#0c0d10';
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
      sCtx.strokeStyle = ink;
      sCtx.lineWidth = 3;
      sCtx.strokeRect(ix, iy, iw, ih);

      // Open Case Study button
      const bx = px, by = iy + ih + 22, bw = 270, bh = 58;
      sCtx.fillStyle = ink;
      sCtx.fillRect(bx, by, bw, bh);
      sCtx.fillStyle = bg;
      sCtx.font = '600 18px "IBM Plex Mono", monospace';
      sCtx.fillText('OPEN CASE STUDY →', bx + 28, by + 35);
      hitZones.push({
        x: bx, y: by, w: bw, h: bh,
        action: () => { onKeySound('app'); onOpenProject(proj.id); }
      });

      sCtx.fillStyle = ink2;
      sCtx.font = '500 16px "IBM Plex Mono", monospace';
      sCtx.fillText(`REPO: ${proj.repo}`, bx + bw + 28, by + 35);

    } else if (activeApp === 'editor') {
      const sideW = 280;
      sCtx.fillStyle = panel;
      sCtx.fillRect(0, bodyY, sideW, bodyH);
      sCtx.strokeStyle = rule;
      sCtx.beginPath(); sCtx.moveTo(sideW, bodyY); sCtx.lineTo(sideW, H); sCtx.stroke();

      sCtx.fillStyle = ink2;
      sCtx.font = '600 14px "IBM Plex Mono", monospace';
      sCtx.fillText('WORKSPACE', 26, bodyY + 42);

      Object.keys(CODE_SNIPPETS).forEach((fname, i) => {
        const fy = bodyY + 72 + i * 56;
        const active = fname === activeFile;
        if (active) {
          sCtx.fillStyle = accent;
          sCtx.fillRect(0, fy, sideW, 48);
        }
        sCtx.fillStyle = active ? '#FFFFFF' : ink;
        sCtx.font = '500 18px "IBM Plex Mono", monospace';
        sCtx.fillText(fname, 26, fy + 31);
        hitZones.push({
          x: 0, y: fy, w: sideW, h: 48,
          action: () => { activeFile = fname; codeLines = [...CODE_SNIPPETS[fname]]; onKeySound('mouse'); renderScreen(); }
        });
      });

      // Code content
      sCtx.fillStyle = ink2;
      sCtx.font = '500 15px "IBM Plex Mono", monospace';
      sCtx.fillText(`${activeFile}  ·  type directly on your keyboard`, sideW + 36, bodyY + 42);

      codeLines.slice(0, 14).forEach((line, idx) => {
        const ly = bodyY + 96 + idx * 40;
        sCtx.fillStyle = isDark ? '#585650' : '#9B9890';
        sCtx.font = '400 20px "IBM Plex Mono", monospace';
        sCtx.fillText(String(idx + 1).padStart(2, '0'), sideW + 36, ly);
        sCtx.fillStyle = line.trim().startsWith('#') || line.trim().startsWith('//') ? accent : ink;
        sCtx.fillText(line.slice(0, 56), sideW + 84, ly);
      });
      const lastY = bodyY + 96 + Math.min(codeLines.length - 1, 13) * 40;
      const lastLine = codeLines[Math.min(codeLines.length - 1, 13)] || '';
      const cw = sCtx.measureText(lastLine.slice(0, 56)).width;
      sCtx.fillStyle = accent;
      sCtx.fillRect(sideW + 88 + cw, lastY - 20, 10, 26);

    } else if (activeApp === 'terminal') {
      sCtx.fillStyle = '#0E0F11';
      sCtx.fillRect(0, bodyY, W, bodyH);
      const startY = bodyY + 56;
      const visible = termLog.slice(-13);
      visible.forEach((line, i) => {
        const ly = startY + i * 42;
        sCtx.fillStyle = line.startsWith('govind@') ? '#E84A2F' : (line.startsWith('error') ? '#FF6B57' : '#EAE7E1');
        sCtx.font = '500 22px "IBM Plex Mono", monospace';
        sCtx.fillText(line.slice(0, 74), 40, ly);
      });
      const py = startY + visible.length * 42 + 12;
      sCtx.fillStyle = '#E84A2F';
      sCtx.font = '600 22px "IBM Plex Mono", monospace';
      const prompt = 'govind@macbook-pro ~ % ';
      sCtx.fillText(prompt + termInput, 40, py);
      const pw = sCtx.measureText(prompt + termInput).width;
      sCtx.fillStyle = '#EAE7E1';
      sCtx.fillRect(46 + pw, py - 20, 12, 26);

    } else if (activeApp === 'notes') {
      sCtx.fillStyle = isDark ? '#16171A' : '#FBF9F4';
      sCtx.fillRect(0, bodyY, W, bodyH);
      sCtx.fillStyle = accent;
      sCtx.font = '600 16px "IBM Plex Mono", monospace';
      sCtx.fillText('NOTES / TYPE TO APPEND — BACKSPACE TO EDIT', 56, bodyY + 52);
      notesLines.slice(0, 12).forEach((line, i) => {
        const ly = bodyY + 114 + i * 48;
        sCtx.fillStyle = i === 0 ? ink : ink2;
        sCtx.font = i === 0 ? '900 32px "Archivo", sans-serif' : '500 24px "IBM Plex Mono", monospace';
        sCtx.fillText(line.slice(0, 58), 56, ly);
      });

    } else if (activeApp === 'settings') {
      sCtx.fillStyle = ink;
      sCtx.font = '900 36px "Archivo", sans-serif';
      sCtx.fillText('HARDWARE & THEME PREFERENCES', 56, bodyY + 76);

      // Theme buttons
      const themes = [
        { id: 'light', label: 'PAPER (LIGHT)', x: 56 },
        { id: 'dark', label: 'CARBON (DARK)', x: 340 }
      ];
      sCtx.fillStyle = ink2;
      sCtx.font = '600 15px "IBM Plex Mono", monospace';
      sCtx.fillText('DISPLAY THEME', 56, bodyY + 148);
      themes.forEach((t) => {
        const active = currentTheme === t.id;
        sCtx.fillStyle = active ? accent : panel;
        sCtx.fillRect(t.x, bodyY + 168, 256, 72);
        sCtx.strokeStyle = ink;
        sCtx.lineWidth = 2;
        sCtx.strokeRect(t.x, bodyY + 168, 256, 72);
        sCtx.fillStyle = active ? '#FFFFFF' : ink;
        sCtx.font = '600 20px "IBM Plex Mono", monospace';
        sCtx.fillText(t.label, t.x + 28, bodyY + 212);
        hitZones.push({
          x: t.x, y: bodyY + 168, w: 256, h: 72,
          action: () => { setTheme(t.id); onThemeChange(t.id); onKeySound('app'); }
        });
      });

      // Chassis finish buttons
      sCtx.fillStyle = ink2;
      sCtx.font = '600 15px "IBM Plex Mono", monospace';
      sCtx.fillText('ANODIZED CHASSIS FINISH', 56, bodyY + 308);
      const finishes = [
        { id: 'silver', label: 'SILVER', x: 56 },
        { id: 'titanium', label: 'TITANIUM', x: 340 },
        { id: 'space-black', label: 'SPACE BLACK', x: 624 }
      ];
      finishes.forEach((f) => {
        const active = currentFinish === f.id;
        sCtx.fillStyle = active ? ink : panel;
        sCtx.fillRect(f.x, bodyY + 328, 256, 72);
        sCtx.strokeStyle = ink;
        sCtx.lineWidth = 2;
        sCtx.strokeRect(f.x, bodyY + 328, 256, 72);
        sCtx.fillStyle = active ? bg : ink;
        sCtx.font = '600 20px "IBM Plex Mono", monospace';
        sCtx.fillText(f.label, f.x + 28, bodyY + 372);
        hitZones.push({
          x: f.x, y: bodyY + 328, w: 256, h: 72,
          action: () => { setFinish(f.id); onFinishChange(f.id); onKeySound('app'); }
        });
      });

      sCtx.fillStyle = ink2;
      sCtx.font = '500 18px "IBM Plex Mono", monospace';
      sCtx.fillText('MODEL: MacBook Pro M3 16-inch (jackbaeten · CC-BY 4.0)', 56, bodyY + 478);
      sCtx.fillText('RIG:   LidPivot + Screen meshopt GLB (William Laverty · MIT)', 56, bodyY + 516);
      sCtx.fillText(`VIEWS: ${visitorCount} real visits (CounterAPI)`, 56, bodyY + 554);
    }

    screenTex.needsUpdate = true;
  }

  function runTerminal(raw) {
    const cmd = raw.trim();
    const low = cmd.toLowerCase();
    termLog.push(`govind@macbook-pro ~ % ${cmd}`);
    if (!cmd) { onKeySound('term-ok'); return; }
    if (low === 'help') {
      termLog.push('commands: ls · open <project> · whoami · views · clear');
      termLog.push('hardware: theme <light|dark> · finish <silver|titanium|black> · lid <0-125>');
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
      termLog.push('Govind Tripathi · B.Tech CS · Full-Stack & 3D Developer (India)');
      onKeySound('term-ok');
    } else if (low.startsWith('open ')) {
      const arg = low.slice(5).trim();
      const idx = PROJECTS.findIndex((p) => p.id === arg || p.name.toLowerCase().includes(arg) || p.repo.toLowerCase().includes(arg));
      if (idx >= 0) {
        activeProjectIdx = idx;
        setScreen('browser');
        termLog.push(`opening ${PROJECTS[idx].name}...`);
        onKeySound('app');
      } else {
        termLog.push(`error: unknown project "${arg}" — try "ls"`);
        onKeySound('term-err');
      }
    } else if (low.startsWith('theme ')) {
      const t = low.includes('dark') || low.includes('carbon') ? 'dark' : 'light';
      setTheme(t);
      onThemeChange(t);
      termLog.push(`theme -> ${t}`);
      onKeySound('term-ok');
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
      termLog.push(`error: command not found "${cmd}" — try "help"`);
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
          if (m.userData && m.userData.spaceBlack) {
            bodyMaterials.push(m);
          }
        });
      });

      const screenMat = new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false });
      if (screenMesh && screenMesh.isMesh) {
        screenMesh.material = screenMat;
      }

      // Fit scale matching rigged-macbook-3d
      model.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(model);
      const c = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const fitScale = 3.95 / maxDim;

      const wrapGroup = new THREE.Group();
      wrapGroup.scale.setScalar(fitScale);
      model.position.set(-c.x, -c.y, -c.z);
      wrapGroup.add(model);
      laptopRoot.add(wrapGroup);

      // Update contact shadow right under base
      const worldBox = new THREE.Box3().setFromObject(wrapGroup);
      shadowPlane.position.y = worldBox.min.y - 0.04;

      const e = (pivot && pivot.userData) || {};
      rig = {
        pivot,
        screenMesh,
        screenMat,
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
        loaderText.textContent = `LOADING HARDWARE · ${pct}%`;
      }
    },
    (err) => {
      console.error('Failed to load MacBook GLB:', err);
      if (loaderEl) loaderEl.hidden = true;
      const fb = document.getElementById('webgl-fallback');
      if (fb) fb.hidden = false;
    }
  );

  // Responsive framing so full MacBook Pro silhouette & trackpad stay cleanly framed
  function getBaseDistance() {
    const w = wrap.clientWidth || window.innerWidth;
    const h = wrap.clientHeight || window.innerHeight;
    const aspect = w / Math.max(1, h);
    if (aspect < 0.72) return inspectMode ? (focusedView ? 6.6 : 11.4) : 13.8;
    if (aspect < 1.0) return inspectMode ? (focusedView ? 5.8 : 9.2) : 10.6;
    if (aspect < 1.35) return inspectMode ? (focusedView ? 4.4 : 7.0) : 8.2;
    return inspectMode ? (focusedView ? 4.15 : 6.45) : 7.65;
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

  // Pointer drag orbit + direct screen UV raycasting
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let dragging = false;
  let downX = 0, downY = 0;
  let startYaw = 0, startPitch = 0;

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    downX = e.clientX;
    downY = e.clientY;
    startYaw = targetYaw;
    startPitch = targetPitch;
  });

  window.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    }
    if (!dragging) return;
    const dx = e.clientX - downX;
    const dy = e.clientY - downY;
    targetYaw = Math.max(-1.6, Math.min(1.6, startYaw + dx * 0.0065));
    targetPitch = Math.max(-0.2, Math.min(0.95, startPitch + dy * 0.005));
  });

  window.addEventListener('pointerup', (e) => {
    if (!dragging) return;
    dragging = false;
    const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
    if (moved < 6 && rig && rig.screenMesh) {
      const rect = canvas.getBoundingClientRect();
      ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObject(rig.screenMesh, false);
      if (hits.length > 0 && hits[0].uv) {
        const u = hits[0].uv.x;
        const v = hits[0].uv.y;
        const sx = u * 1280;
        const sy = (1 - v) * 800;
        const hit = hitZones.find((z) => sx >= z.x && sx <= z.x + z.w && sy >= z.y && sy <= z.y + z.h);
        if (hit) hit.action();
        else if (!inspectMode) callbacks.onScreenClick?.();
      }
    }
  });

  // Keyboard input inside interactive 3D machine mode
  window.addEventListener('keydown', (e) => {
    if (!inspectMode) return;
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (e.key === 'Escape') return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (activeApp === 'terminal') {
      if (e.key === 'Enter') { e.preventDefault(); onKeySound('key', 'Enter'); runTerminal(termInput); termInput = ''; renderScreen(); }
      else if (e.key === 'Backspace') { e.preventDefault(); onKeySound('key', 'Backspace'); termInput = termInput.slice(0, -1); renderScreen(); }
      else if (e.key.length === 1) { e.preventDefault(); onKeySound('key', e.key === ' ' ? 'Space' : e.key); termInput += e.key; renderScreen(); }
    } else if (activeApp === 'editor') {
      if (e.key === 'Enter') { e.preventDefault(); onKeySound('key', 'Enter'); codeLines.push(''); renderScreen(); }
      else if (e.key === 'Backspace') {
        e.preventDefault(); onKeySound('key', 'Backspace');
        if (codeLines.length) {
          const i = codeLines.length - 1;
          if (codeLines[i].length > 0) codeLines[i] = codeLines[i].slice(0, -1);
          else if (codeLines.length > 1) codeLines.pop();
        }
        renderScreen();
      } else if (e.key.length === 1) {
        e.preventDefault(); onKeySound('key', e.key === ' ' ? 'Space' : e.key);
        codeLines[codeLines.length - 1] = (codeLines[codeLines.length - 1] || '') + e.key;
        renderScreen();
      }
    } else if (activeApp === 'notes') {
      if (e.key === 'Enter') { e.preventDefault(); onKeySound('key', 'Enter'); notesLines.push(''); renderScreen(); }
      else if (e.key === 'Backspace') {
        e.preventDefault(); onKeySound('key', 'Backspace');
        const i = notesLines.length - 1;
        if (notesLines[i].length > 0) notesLines[i] = notesLines[i].slice(0, -1);
        else if (notesLines.length > 1) notesLines.pop();
        renderScreen();
      } else if (e.key.length === 1) {
        e.preventDefault(); onKeySound('key', e.key === ' ' ? 'Space' : e.key);
        notesLines[notesLines.length - 1] = (notesLines[notesLines.length - 1] || '') + e.key;
        renderScreen();
      }
    }
  });

  // Public API
  function setFinish(name) {
    const preset = FINISH_PRESETS[name];
    if (!preset) return;
    currentFinish = name;
    bodyMaterials.forEach((m) => {
      if (m.color) m.color.setHex(preset.color);
      if ('metalness' in m) m.metalness = preset.metalness;
      if ('roughness' in m) m.roughness = preset.roughness;
      if ('envMapIntensity' in m) m.envMapIntensity = preset.env;
      m.needsUpdate = true;
    });
    if (activeApp === 'settings') renderScreen();
  }

  function setTheme(theme) {
    currentTheme = theme;
    applyLighting(theme);
    setFinish(theme === 'light' ? 'silver' : 'space-black');
    shadowMat.opacity = theme === 'dark' ? 0.6 : 0.36;
    renderScreen();
  }

  function setLidAngle(deg) {
    // Slider 0..125 maps cleanly onto closed..open (slightly past authored open)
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

  function setActiveProjectPreview(id) {
    const idx = PROJECTS.findIndex((p) => p.id === id);
    if (idx < 0) return;
    activeProjectIdx = idx;
    if (activeApp === 'browser') renderScreen();
  }

  function setInspectMode(on) {
    inspectMode = on;
    focusedView = false;
    if (on) {
      targetYaw = 0;
      targetPitch = 0.14;
      camYTarget = 0.36;
      lookAtTarget.set(0, 0.14, 0);
      targetOpen = Math.max(targetOpen, 0.98);
      brightness = 1;
    } else {
      targetYaw = -0.22;
      targetPitch = 0.24;
      camYTarget = 0.52;
      lookAtTarget.set(0, -0.02, 0);
    }
    setTimeout(resize, 60);
    renderScreen();
  }

  function focusLaptop() {
    focusedView = !focusedView;
    if (focusedView) {
      targetYaw = 0;
      targetPitch = 0.06;
      camYTarget = 0.45;
      lookAtTarget.set(0, 0.45, -0.35);
    } else {
      targetYaw = 0;
      targetPitch = 0.14;
      camYTarget = 0.32;
      lookAtTarget.set(0, 0.18, 0);
    }
    camZTarget = getBaseDistance();
    onKeySound('mouse');
  }

  function setVisitorCount(fmt) {
    visitorCount = fmt;
    renderScreen();
  }

  // Render Loop
  let rafId = 0;
  const clock = new THREE.Clock();

  function animate() {
    rafId = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Smoothly lerp hinge + dynamic seat lift
    currentOpen += (targetOpen - currentOpen) * 0.085;
    if (rig && rig.pivot) {
      const s = rig.seat;
      rig.pivot.rotation.x = s.closedX + (s.openX - s.closedX) * currentOpen;
      const th = rig.pivot.rotation.x;
      const screenBottomY = s.hingeY + s.relY * Math.cos(th) - s.relZ * Math.sin(th);
      const lift = Math.max(0, s.targetY - screenBottomY);
      rig.pivot.position.y = s.hingeY + lift;
      rig.screenMat.color.setScalar(brightness);
    }

    // Subtle idle float + pointer parallax in hero mode
    const idleFloat = reducedMotion || inspectMode ? 0 : Math.sin(t * 1.1) * 0.032;
    const parallaxX = inspectMode || dragging ? 0 : pointerX * 0.12;
    const parallaxY = inspectMode || dragging ? 0 : pointerY * 0.05;

    orbitYaw += ((targetYaw + parallaxX) - orbitYaw) * 0.07;
    orbitPitch += ((targetPitch + parallaxY) - orbitPitch) * 0.07;

    laptopRoot.rotation.y = orbitYaw;
    laptopRoot.rotation.x = orbitPitch;
    laptopRoot.position.y = idleFloat + (inspectMode ? 0.08 : -0.02);

    camZNow += (camZTarget - camZNow) * 0.08;
    camYNow += (camYTarget - camYNow) * 0.08;
    lookAtNow.lerp(lookAtTarget, 0.08);
    camera.position.set(0, camYNow, camZNow);
    camera.lookAt(lookAtNow);

    renderer.render(scene, camera);
  }
  animate();

  return {
    setTheme,
    setFinish,
    setLidAngle,
    setScreen,
    setActiveProjectPreview,
    setInspectMode,
    focusLaptop,
    setVisitorCount,
    destroy: () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('resize', resize);
      if (currentEnvRT) currentEnvRT.dispose();
      renderer.dispose();
    }
  };
}
