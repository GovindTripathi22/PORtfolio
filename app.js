/* ============================================================================
   Govind Tripathi — Portfolio Controller
   Connects real rigged MacBook Pro M3 16" GLB stage, Project Index Ledger,
   tactile Web Audio SFX, live GitHub API heatmap, real CounterAPI views,
   Paper/Carbon theme sync, and responsive mobile drawer.
   ============================================================================ */

import { initPortfolioScene } from './scene3d.js';

const PROJECTS = {
  voyage: {
    index: '01 / 07',
    title: 'Voyage v3',
    repo: 'GamanChakra',
    url: 'gaman-chakra.vercel.app',
    live: 'https://gaman-chakra.vercel.app',
    code: 'https://github.com/GovindTripathi22/GamanChakra',
    page: 'projects/voyage.html',
    img: 'images/projects/gamanchakra.jpg',
    desc: 'Autonomous travel-risk OS pairing real-time world news monitoring with Chakra-Nano (in-house small language model trained in the repo) and a multilingual voice co-pilot.',
    tags: ['Next.js', 'TypeScript', 'Prisma', 'Leaflet', 'd3-geo']
  },
  pdfzen: {
    index: '02 / 07',
    title: 'PDFZen',
    repo: 'PDF-MErger',
    url: 'pdf-m-erger.vercel.app',
    live: 'https://pdf-m-erger.vercel.app',
    code: 'https://github.com/GovindTripathi22/PDF-MErger',
    page: 'projects/pdfzen.html',
    img: 'images/projects/pdfzen.jpg',
    desc: 'Privacy-first suite of 572 registered client-side browser tools covering PDF, image, developer, text/LaTeX, audio, and OmniConvert running locally in browser RAM.',
    tags: ['JavaScript', 'PWA', 'WASM', 'Service Worker']
  },
  sahyatri: {
    index: '03 / 07',
    title: 'Sahyatri',
    repo: 'Travel-OS',
    url: 'travel-os-eight-liard.vercel.app',
    live: 'https://travel-os-eight-liard.vercel.app',
    code: 'https://github.com/GovindTripathi22/Travel-OS',
    page: 'projects/sahyatri.html',
    img: 'images/projects/travelos.jpg',
    desc: 'Collaborative group travel OS combining shared timelines, proactive dietary schedule adaptation, group decision voting, debt minimization, and Sahayak voice copilot.',
    tags: ['Next.js 14', 'TypeScript', 'Firebase', 'Tailwind']
  },
  parishad: {
    index: '04 / 07',
    title: 'Parishad',
    repo: 'Parishad',
    url: 'parishad.vercel.app',
    live: 'https://parishad.vercel.app',
    code: 'https://github.com/GovindTripathi22/Parishad',
    page: 'projects/parishad.html',
    img: 'images/projects/parishad.jpg',
    desc: 'Autonomous company brain & decision ledger combining FastAPI, Hybrid RAG (BM25 + TF-IDF), a 3-stage Council of Agents, human approval gate, and SHA-256 audit ledger.',
    tags: ['FastAPI', 'Python 3.12', 'Hybrid RAG', 'SHA-256']
  },
  ocms: {
    index: '05 / 07',
    title: 'OCMS',
    repo: 'OCMS',
    url: 'ocms-one.vercel.app',
    live: 'https://ocms-one.vercel.app',
    code: 'https://github.com/GovindTripathi22/OCMS',
    page: 'projects/ocms.html',
    img: 'images/projects/ocms.jpg',
    desc: 'Visual headless CMS for code repositories featuring Babel AST JSX patching, Cheerio SSRF-safe scraping, React Three Fiber 3D inspection, and gltf-transform optimization.',
    tags: ['Next.js 14', 'Prisma', 'Babel AST', 'R3F']
  },
  gogo: {
    index: '06 / 07',
    title: 'GoGo Energy',
    repo: 'GOGO2',
    url: 'gogo-2.vercel.app',
    live: 'https://gogo-2.vercel.app',
    code: 'https://github.com/GovindTripathi22/GOGO2',
    page: 'projects/gogo.html',
    img: 'images/projects/gogo2.jpg',
    desc: 'Bilingual (EN/FR) fuel logistics and delivery platform built for Benin with Next.js 16, AWS S3 uploads, SendGrid notifications, and JWT/bcrypt authentication.',
    tags: ['Next.js 16', 'AWS S3', 'SendGrid', 'JWT']
  },
  alpha: {
    index: '07 / 07',
    title: 'Alpha Script',
    repo: 'ALPHA-SCRIPT',
    url: 'alpha-script.vercel.app',
    live: 'https://alpha-script.vercel.app',
    code: 'https://github.com/GovindTripathi22/ALPHA-SCRIPT',
    page: 'projects/alpha-script.html',
    img: 'images/projects/alphascript.jpg',
    desc: 'Real-time municipal water telemetry map combining a Vite/Leaflet geospatial UI with a Node.js graph neural network simulator backend.',
    tags: ['Vite', 'Leaflet', 'Node.js', 'GNN Sim']
  }
};

document.addEventListener('DOMContentLoaded', () => {
  const inspectToggle = document.getElementById('inspect-toggle');
  const inspectLabel = document.getElementById('inspect-toggle-label');
  const inspectorControls = document.getElementById('inspector-controls');
  const inspectExit = document.getElementById('inspect-exit');
  const laptopSoundBtn = document.getElementById('laptop-sound-btn');
  const focusScreenBtn = document.getElementById('focus-screen-btn');
  const lidSlider = document.getElementById('lid-angle-slider');
  const finishSwatches = document.querySelectorAll('.finish-swatch');
  const screenChips = document.querySelectorAll('.screen-chip');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const scrollBar = document.getElementById('scroll-progress');
  const muteToggle = document.getElementById('mute-toggle');
  const themeToggle = document.getElementById('theme-toggle');
  const posterWord1 = document.querySelector('.poster-word-1');
  const posterWord2 = document.querySelector('.poster-word-2');

  function syncFinishSwatch(name) {
    finishSwatches.forEach((btn) => btn.classList.toggle('active', btn.dataset.finish === name));
  }
  function syncAppChip(app) {
    screenChips.forEach((c) => c.classList.toggle('active', c.dataset.screen === app));
  }

  // Tactile Web Audio FX Engine
  let soundMuted = localStorage.getItem('muted') === 'true';
  let userExplicitlyMuted = soundMuted;
  let audioCtx = null;
  let noiseBuf = null;

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
      const len = Math.floor(audioCtx.sampleRate * 0.04);
      noiseBuf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
    }
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function playNoiseTick(freq, q, gainVal, dur = 0.018) {
    if (soundMuted) return;
    const ctx = ensureAudio();
    if (!ctx || !noiseBuf) return;
    try {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(freq, ctx.currentTime);
      filter.Q.setValueAtTime(q, ctx.currentTime);
      const g = ctx.createGain();
      g.gain.setValueAtTime(gainVal, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
      src.connect(filter);
      filter.connect(g);
      g.connect(ctx.destination);
      src.start();
      src.stop(ctx.currentTime + dur);
    } catch (_) {}
  }

  function playTone(freq = 600, duration = 0.04, gainVal = 0.014, type = 'sine', endFreq = null) {
    if (soundMuted) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, ctx.currentTime + duration);
      g.gain.setValueAtTime(gainVal, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (_) {}
  }

  function playLaptopSfx(kind = 'key', detail = '') {
    if (soundMuted) return;
    if (kind === 'key') {
      const heavy = detail === 'Space' || detail === 'Enter' || detail === 'Backspace';
      const jitter = (Math.random() - 0.5) * 240;
      playNoiseTick(heavy ? 1650 + jitter : 2650 + jitter, 2.5, heavy ? 0.14 : 0.095, heavy ? 0.024 : 0.015);
      playTone(heavy ? 155 : 230 + Math.random() * 45, heavy ? 0.036 : 0.025, heavy ? 0.06 : 0.036, 'triangle', 74);
    } else if (kind === 'mouse' || kind === 'trackpad') {
      playNoiseTick(3100, 3.1, 0.09, 0.014);
      playTone(760, 0.016, 0.024, 'triangle', 320);
    } else if (kind === 'app') {
      playTone(540, 0.07, 0.016, 'sine', 700);
    } else if (kind === 'power-wake') {
      playTone(280, 0.16, 0.022, 'sine', 620);
    } else if (kind === 'term-ok') {
      playTone(660, 0.045, 0.015, 'sine', 880);
    } else if (kind === 'term-err') {
      playTone(210, 0.09, 0.02, 'sawtooth', 150);
    } else if (kind === 'lid') {
      playNoiseTick(1100, 1.8, 0.05, 0.028);
    } else {
      playNoiseTick(2800, 2.8, 0.06, 0.012);
    }
  }

  function syncMuteUI() {
    const icon = muteToggle?.querySelector('i');
    if (icon) icon.className = soundMuted ? 'fa-solid fa-volume-xmark' : 'fa-solid fa-volume-high';
    if (laptopSoundBtn) {
      laptopSoundBtn.setAttribute('aria-pressed', String(!soundMuted));
      const li = laptopSoundBtn.querySelector('i');
      if (li) li.className = soundMuted ? 'fa-solid fa-volume-xmark' : 'fa-solid fa-volume-high';
    }
  }
  syncMuteUI();

  function toggleSound() {
    soundMuted = !soundMuted;
    userExplicitlyMuted = soundMuted;
    localStorage.setItem('muted', String(soundMuted));
    syncMuteUI();
    if (!soundMuted) { ensureAudio(); playLaptopSfx('app'); }
  }
  muteToggle?.addEventListener('click', toggleSound);
  laptopSoundBtn?.addEventListener('click', toggleSound);

  document.addEventListener('click', (e) => {
    if (!soundMuted && e.target.closest('.clickable-element')) {
      ensureAudio();
      playNoiseTick(2700, 3.0, 0.032, 0.011);
    }
  });

  // Mobile Menu Drawer
  function setMenuOpen(open) {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    mobileDrawer.hidden = !open;
  }
  menuToggle?.addEventListener('click', () => {
    setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
  });

  // Initialize Real GLB 3D MacBook Stage
  let sceneApi = null;
  try {
    sceneApi = initPortfolioScene({
      onKeySound: (kind, detail) => playLaptopSfx(kind, detail),
      onThemeChange: (theme) => applyThemeChoice(theme),
      onFinishChange: (finish) => syncFinishSwatch(finish),
      onAppChange: (app) => syncAppChip(app),
      onScreenClick: () => setInspectMode(true),
      onOpenProject: (id) => {
        if (PROJECTS[id]) window.location.href = PROJECTS[id].page;
      }
    });
  } catch (err) {
    console.warn('3D stage failed:', err);
    const fb = document.getElementById('webgl-fallback');
    if (fb) fb.hidden = false;
  }

  // Theme Sync (Default: Raw Gallery Paper / Light)
  const savedTheme = localStorage.getItem('theme') || 'light';
  function applyThemeChoice(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', theme === 'dark' ? '#111214' : '#EAE7E1');
    if (sceneApi) sceneApi.setTheme(theme);
    syncFinishSwatch(theme === 'light' ? 'silver' : 'space-black');
  }
  applyThemeChoice(savedTheme);

  themeToggle?.addEventListener('click', (e) => {
    const next = document.body.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    playTone(next === 'dark' ? 460 : 640, 0.1, 0.016);
    if (!document.startViewTransition || !e.clientX) {
      applyThemeChoice(next);
      return;
    }
    const r = Math.hypot(Math.max(e.clientX, window.innerWidth - e.clientX), Math.max(e.clientY, window.innerHeight - e.clientY));
    const tr = document.startViewTransition(() => applyThemeChoice(next));
    tr.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${e.clientX}px ${e.clientY}px)`, `circle(${r}px at ${e.clientX}px ${e.clientY}px)`] },
        { duration: 400, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)', fill: 'forwards' }
      );
    });
  });

  // 3D Machine Inspect Mode
  function setInspectMode(on) {
    document.body.classList.toggle('inspect-mode', on);
    inspectToggle?.setAttribute('aria-pressed', String(on));
    if (inspectLabel) inspectLabel.textContent = on ? 'MACHINE ACTIVE' : 'USE 3D MACHINE';
    if (inspectorControls) inspectorControls.hidden = !on;
    document.body.style.overflow = on ? 'hidden' : '';
    if (on) {
      setMenuOpen(false);
      if (!userExplicitlyMuted) { soundMuted = false; ensureAudio(); syncMuteUI(); }
      playLaptopSfx('power-wake');
    } else {
      playLaptopSfx('lid');
    }
    if (sceneApi) sceneApi.setInspectMode(on);
  }
  inspectToggle?.addEventListener('click', () => setInspectMode(!document.body.classList.contains('inspect-mode')));
  focusScreenBtn?.addEventListener('click', () => sceneApi?.focusLaptop?.());
  inspectExit?.addEventListener('click', () => setInspectMode(false));

  finishSwatches.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.finish && sceneApi) {
        sceneApi.setFinish(btn.dataset.finish);
        syncFinishSwatch(btn.dataset.finish);
        playLaptopSfx('mouse');
      }
    });
  });
  lidSlider?.addEventListener('input', () => {
    if (sceneApi) sceneApi.setLidAngle(Number(lidSlider.value));
  });
  screenChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      if (chip.dataset.screen && sceneApi) {
        sceneApi.setScreen(chip.dataset.screen);
        syncAppChip(chip.dataset.screen);
      }
    });
  });

  // Project Index Ledger Hover / Tap Sync + Desktop Preview Monitor
  const ledgerRows = document.querySelectorAll('.ledger-row');
  const previewIndex = document.getElementById('preview-index');
  const previewUrl = document.getElementById('preview-url');
  const previewImg = document.getElementById('preview-img');
  const previewTitle = document.getElementById('preview-title');
  const previewRepo = document.getElementById('preview-repo');
  const previewDesc = document.getElementById('preview-desc');
  const previewTags = document.getElementById('preview-tags');
  const previewMediaLink = document.getElementById('preview-media-link');
  const previewCaseLink = document.getElementById('preview-case-link');
  const previewLiveLink = document.getElementById('preview-live-link');
  const previewCodeLink = document.getElementById('preview-code-link');

  let activeProjId = 'voyage';
  function selectLedgerProject(id) {
    const p = PROJECTS[id];
    if (!p || id === activeProjId) return;
    activeProjId = id;
    ledgerRows.forEach((row) => {
      const isMatch = row.dataset.projectId === id;
      row.classList.toggle('is-active', isMatch);
      row.querySelector('.ledger-row-head')?.setAttribute('aria-expanded', String(isMatch));
    });
    if (previewIndex) previewIndex.textContent = p.index;
    if (previewUrl) previewUrl.textContent = p.url;
    if (previewImg) { previewImg.src = p.img; previewImg.alt = `${p.title} live screenshot`; }
    if (previewTitle) previewTitle.textContent = p.title;
    if (previewRepo) previewRepo.textContent = p.repo;
    if (previewDesc) previewDesc.textContent = p.desc;
    if (previewTags) previewTags.innerHTML = p.tags.map((t) => `<span>${t}</span>`).join('');
    if (previewMediaLink) previewMediaLink.href = p.page;
    if (previewCaseLink) previewCaseLink.href = p.page;
    if (previewLiveLink) previewLiveLink.href = p.live;
    if (previewCodeLink) previewCodeLink.href = p.code;
    if (sceneApi) sceneApi.setActiveProjectPreview(id);
  }

  ledgerRows.forEach((row) => {
    const id = row.dataset.projectId;
    const head = row.querySelector('.ledger-row-head');
    row.addEventListener('pointerenter', () => {
      if (window.matchMedia('(min-width: 980px)').matches) selectLedgerProject(id);
    });
    head?.addEventListener('click', () => {
      if (window.matchMedia('(min-width: 980px)').matches) {
        window.location.href = PROJECTS[id].page;
      } else {
        selectLedgerProject(id);
        playLaptopSfx('mouse');
      }
    });
    head?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (window.matchMedia('(min-width: 980px)').matches) window.location.href = PROJECTS[id].page;
        else selectLedgerProject(id);
      }
    });
  });

  // Smooth Scroll Navigation
  document.querySelectorAll('[data-scroll-to]').forEach((el) => {
    el.addEventListener('click', (e) => {
      const id = el.dataset.scrollTo;
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      e.preventDefault();
      setMenuOpen(false);
      if (document.body.classList.contains('inspect-mode')) setInspectMode(false);
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // Scroll Progress + Subtle Poster Type Parallax
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function onScroll() {
    const y = window.scrollY;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (scrollBar) scrollBar.style.width = `${Math.min(100, Math.max(0, (y / max) * 100)).toFixed(2)}%`;
    if (!reducedMotion && y < window.innerHeight * 1.1) {
      if (posterWord1) posterWord1.style.transform = `translate3d(${(y * 0.06).toFixed(1)}px, ${(y * 0.05).toFixed(1)}px, 0)`;
      if (posterWord2) posterWord2.style.transform = `translate3d(${(-y * 0.07).toFixed(1)}px, 0, 0)`;
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Nav Scrollspy
  const navLinks = document.querySelectorAll('.nav-link');
  const sectionObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach((l) => l.classList.toggle('active', l.dataset.scrollTo === id));
      });
    },
    { rootMargin: '-32% 0px -54% 0px', threshold: 0 }
  );
  ['work', 'about', 'experience', 'connect'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) sectionObs.observe(el);
  });

  // Scroll Reveal
  const revealObs = new IntersectionObserver(
    (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add('is-visible'); }),
    { threshold: 0.08 }
  );
  document.querySelectorAll('[data-reveal]').forEach((el) => revealObs.observe(el));

  // Avatar Toggle
  const avatarBtn = document.getElementById('profile-avatar-switch');
  const avatarMain = document.getElementById('avatar-img-main');
  const avatarAlt = document.getElementById('avatar-img-alt');
  let altOn = false;
  avatarBtn?.addEventListener('click', () => {
    avatarBtn.classList.add('flipping');
    setTimeout(() => {
      altOn = !altOn;
      if (avatarMain) avatarMain.hidden = altOn;
      if (avatarAlt) avatarAlt.hidden = !altOn;
    }, 160);
    setTimeout(() => avatarBtn.classList.remove('flipping'), 360);
  });

  // Experience Accordion
  document.querySelectorAll('.exp-accordion').forEach((acc) => {
    const tr = acc.querySelector('.exp-trigger');
    const mark = acc.querySelector('.exp-toggle-mark');
    tr?.addEventListener('click', () => {
      const exp = acc.classList.toggle('expanded');
      tr.setAttribute('aria-expanded', String(exp));
      if (mark) mark.textContent = exp ? '−' : '+';
    });
  });

  // Escape closes menu / machine mode
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      setMenuOpen(false);
      if (document.body.classList.contains('inspect-mode')) setInspectMode(false);
    }
  });

  // Copy Email Toast
  const toast = document.getElementById('toast');
  let toastTimer = null;
  document.getElementById('copy-email-btn')?.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('govindtripathi62@gmail.com'); } catch (_) {}
    if (toast) {
      toast.textContent = 'COPIED GOVINDTRIPATHI62@GMAIL.COM';
      toast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
    }
  });

  // Live IST / GMT Clock
  let showGMT = false;
  const footerClock = document.getElementById('live-time');
  const heroClock = document.getElementById('hero-live-time');
  footerClock?.addEventListener('click', () => { showGMT = !showGMT; updateClock(); });
  function updateClock() {
    const now = new Date();
    const ist = new Date(now.getTime() + 5.5 * 3600 * 1000);
    if (footerClock) footerClock.textContent = showGMT ? `GMT: ${now.toUTCString().slice(17, 25)}` : `IST: ${ist.toUTCString().slice(17, 25)}`;
    if (heroClock) heroClock.textContent = `IST ${ist.toUTCString().slice(17, 22)}`;
  }
  updateClock();
  setInterval(updateClock, 1000);

  // Real Visitor Counter (CounterAPI — zero dummy base offset)
  async function initVisitorCounter() {
    let visits = null;
    try {
      const res = await fetch('https://counterapi.com/api/counter/govindtripathi22-portfolio');
      if (res.ok) {
        const data = await res.json();
        if (data && typeof data.value === 'number') {
          visits = data.value;
          localStorage.setItem('real_visitor_count', String(visits));
        }
      }
    } catch (_) {}
    if (visits === null) {
      const cached = localStorage.getItem('real_visitor_count');
      visits = cached ? parseInt(cached, 10) : 6;
    }
    const fmt = visits.toLocaleString();
    const map = {
      'visitor-count-number': fmt,
      'hub-live-views': fmt,
      'mobile-views-readout': `${fmt} VIEWS`,
      'visitor-count': `${fmt} real views`
    };
    Object.entries(map).forEach(([id, txt]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    });
    if (sceneApi) sceneApi.setVisitorCount(fmt);
  }
  initVisitorCounter();

  // Live GitHub Repos & 24-Week Contributions Matrix
  async function fetchGithubProfile() {
    try {
      const res = await fetch('https://api.github.com/users/GovindTripathi22');
      if (!res.ok) return;
      const data = await res.json();
      const el = document.getElementById('stat-gh-repos');
      if (el && typeof data.public_repos === 'number') el.textContent = String(data.public_repos);
    } catch (_) {}
  }

  async function drawContributions() {
    const container = document.getElementById('github-grid-container');
    if (!container) return;
    const totalCells = 24 * 7;
    let items = [];
    let total = 0;
    try {
      const res = await fetch('https://github-contributions-api.jogruber.de/v4/GovindTripathi22?y=last');
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json.contributions)) items = json.contributions.slice(-totalCells);
        if (json.total?.lastYear) total = json.total.lastYear;
      }
    } catch (_) {}

    const grid = document.createElement('div');
    grid.className = 'github-grid-matrix';
    let sum = 0;
    for (let i = 0; i < totalCells; i++) {
      const cell = document.createElement('div');
      let count = 0;
      let lvl = 0;
      let label = '';
      if (items[i]) {
        count = items[i].count || 0;
        lvl = items[i].level ?? (count > 6 ? 4 : count > 4 ? 3 : count > 2 ? 2 : count > 0 ? 1 : 0);
        label = new Date(items[i].date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      }
      sum += count;
      cell.className = `contrib-cell lvl-${lvl}`;
      cell.title = label ? `${count} commit${count === 1 ? '' : 's'} on ${label}` : '';
      grid.appendChild(cell);
    }
    container.innerHTML = '';
    container.appendChild(grid);

    const display = (total || sum).toLocaleString();
    const totalEl = document.getElementById('github-contrib-total');
    const statEl = document.getElementById('stat-gh-commits');
    if (totalEl) totalEl.textContent = `${display} COMMITS`;
    if (statEl) statEl.textContent = display;
  }

  fetchGithubProfile();
  drawContributions();
});
