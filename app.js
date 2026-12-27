/* ============================================================================
   Govind Tripathi — Portfolio Controller
   Clean ES module wiring 3D hardware scene, mobile drawer, live telemetry,
   GitHub API + contributions grid, theme sync, and project modals.
   ============================================================================ */

import { initPortfolioScene } from './scene3d.js';

const PROJECT_PAGES = {
  voyage: 'projects/voyage.html',
  pdfzen: 'projects/pdfzen.html',
  sahyatri: 'projects/sahyatri.html',
  afgear: 'projects/af-gear.html',
  ocms: 'projects/ocms.html',
  gogo: 'projects/gogo.html'
};

const PROJECT_DATABASE = {
  voyage: {
    title: 'Voyage v3 (GamanChakra)',
    category: 'Travel-Risk OS · Next.js',
    desc: 'Autonomous travel-risk OS monitoring live world news with Chakra-Nano (in-house SLM), multilingual voice co-pilot, and automated advisories.',
    arch: 'Next.js App Router, Prisma, Leaflet/d3-geo maps, fast-xml-parser news feeds, and offline DRILL fallback.',
    tech: ['Next.js', 'TypeScript', 'Prisma', 'Leaflet'],
    img: 'images/projects/gamanchakra.jpg',
    github: 'https://github.com/GovindTripathi22/GamanChakra',
    demo: 'https://gaman-chakra.vercel.app'
  },
  pdfzen: {
    title: 'PDFZen',
    category: 'Client-Side Browser Tools',
    desc: 'Privacy-first suite of 572 registered tools (PDF, Image, Dev, Text/LaTeX, Audio & Converter) running locally in browser RAM.',
    arch: 'Zero-upload client-side processing with service worker caching, OmniConvert, and automated E2E audits.',
    tech: ['JavaScript', 'PWA', 'WASM', 'OmniConvert'],
    img: 'images/projects/pdfzen.jpg',
    github: 'https://github.com/GovindTripathi22/PDF-MErger',
    demo: 'https://pdf-m-erger.vercel.app'
  },
  sahyatri: {
    title: 'Sahyatri (Travel-OS)',
    category: 'Group Travel OS',
    desc: 'Collaborative group travel OS with proactive dietary schedule adaptation, group decision voting, debt minimization, and Sahayak voice copilot.',
    arch: 'Next.js 14, TypeScript, Tailwind CSS, and Firebase Auth.',
    tech: ['Next.js 14', 'TypeScript', 'Firebase', 'Tailwind'],
    img: 'images/projects/travelos.jpg',
    github: 'https://github.com/GovindTripathi22/Travel-OS',
    demo: 'https://travel-os-eight-liard.vercel.app'
  },
  afgear: {
    title: 'AF Gear',
    category: 'Custom Teamwear E-Commerce',
    desc: 'Custom athletic apparel storefront featuring 3D jersey preview, server-side checkout pricing, Supabase RLS, Clerk admin CMS, and WhatsApp orders.',
    arch: 'Next.js 16, React 19, React Three Fiber, Supabase PostgreSQL, Clerk RBAC, and Resend email receipts.',
    tech: ['Next.js 16', 'Three.js', 'Supabase', 'Clerk'],
    img: 'images/projects/afgear.jpg',
    github: 'https://github.com/GovindTripathi22/AF-Gear',
    demo: 'https://af-gear.vercel.app'
  }
};

document.addEventListener('DOMContentLoaded', () => {
  // Declare DOM refs up front (zero TDZ risk)
  const inspectToggle = document.getElementById('inspect-toggle');
  const inspectLabel = document.getElementById('inspect-toggle-label');
  const inspectorControls = document.getElementById('inspector-controls');
  const inspectExit = document.getElementById('inspect-exit');
  const focusScreenBtn = document.getElementById('focus-screen-btn');
  const inspectorHint = document.getElementById('inspector-hint');
  const lidSlider = document.getElementById('lid-angle-slider');
  const finishSwatches = document.querySelectorAll('.finish-swatch');
  const screenChips = document.querySelectorAll('.screen-chip');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const scrollBar = document.getElementById('scroll-progress');
  const muteToggle = document.getElementById('mute-toggle');
  const themeToggle = document.getElementById('theme-toggle');

  function syncFinishSwatch(name) {
    finishSwatches.forEach((btn) => btn.classList.toggle('active', btn.dataset.finish === name));
  }

  // Audio FX (muted by default)
  let soundMuted = localStorage.getItem('muted') !== 'false';
  const clickAudio = new Audio('click.mp3');
  clickAudio.volume = 0.22;

  function playTone(freq = 600, duration = 0.04, gainVal = 0.014) {
    if (soundMuted) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      g.gain.setValueAtTime(gainVal, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (_) {}
  }

  function syncMuteUI() {
    const icon = muteToggle?.querySelector('i');
    if (icon) icon.className = soundMuted ? 'fa-solid fa-volume-xmark' : 'fa-solid fa-volume-high';
  }
  syncMuteUI();
  muteToggle?.addEventListener('click', () => {
    soundMuted = !soundMuted;
    localStorage.setItem('muted', String(soundMuted));
    syncMuteUI();
    if (!soundMuted) playTone(520, 0.08, 0.02);
  });
  document.addEventListener('click', (e) => {
    if (!soundMuted && e.target.closest('.clickable-element')) {
      try { clickAudio.currentTime = 0; clickAudio.play().catch(() => {}); } catch (_) {}
    }
  });

  // Mobile Menu Drawer
  function setMenuOpen(open) {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    mobileDrawer.hidden = !open;
  }
  menuToggle?.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') === 'true';
    setMenuOpen(!open);
  });

  // Initialize 3D Stage with full OS & mechanical sound callbacks
  let sceneApi = null;
  try {
    sceneApi = initPortfolioScene({
      onKeySound: (kind) => {
        if (kind === 'key') playTone(320 + Math.random() * 90, 0.025, 0.018);
        else playTone(780, 0.022, 0.014);
      },
      onThemeChange: (theme) => applyThemeChoice(theme),
      onFinishChange: (finish) => syncFinishSwatch(finish),
      onOpenProject: (id) => {
        if (PROJECT_PAGES[id]) window.location.href = PROJECT_PAGES[id];
        else { setInspectMode(false); setTimeout(() => openModal(id), 120); }
      }
    });
  } catch (err) {
    console.warn('3D scene failed:', err);
    const fb = document.getElementById('webgl-fallback');
    if (fb) fb.hidden = false;
  }

  // Theme Toggle (syncs UI + 3D workstation finish)
  const savedTheme = localStorage.getItem('theme') || 'dark';
  function applyThemeChoice(theme) {
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', theme === 'light' ? '#f6f5f1' : '#050506');
    if (sceneApi) sceneApi.setTheme(theme);
    syncFinishSwatch(theme === 'light' ? 'silver' : 'space-black');
  }
  applyThemeChoice(savedTheme);

  themeToggle?.addEventListener('click', (e) => {
    const next = document.body.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    playTone(next === 'dark' ? 480 : 640, 0.12, 0.018);
    if (!document.startViewTransition || !e.clientX) {
      applyThemeChoice(next);
      return;
    }
    const r = Math.hypot(Math.max(e.clientX, window.innerWidth - e.clientX), Math.max(e.clientY, window.innerHeight - e.clientY));
    const tr = document.startViewTransition(() => applyThemeChoice(next));
    tr.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${e.clientX}px ${e.clientY}px)`, `circle(${r}px at ${e.clientX}px ${e.clientY}px)`] },
        { duration: 650, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)', fill: 'forwards' }
      );
    });
  });

  // 3D Inspector / Interactive Laptop Mode
  function setInspectMode(on) {
    document.body.classList.toggle('inspect-mode', on);
    inspectToggle?.setAttribute('aria-pressed', String(on));
    if (inspectLabel) inspectLabel.textContent = on ? 'Interactive' : 'Use 3D Laptop';
    if (inspectorControls) inspectorControls.hidden = !on;
    if (focusScreenBtn) focusScreenBtn.hidden = !on;
    if (inspectorHint) inspectorHint.hidden = !on;
    if (inspectExit) inspectExit.hidden = !on;
    if (on) setMenuOpen(false);
    if (sceneApi) sceneApi.setInspectMode(on);
  }
  inspectToggle?.addEventListener('click', () => {
    setInspectMode(inspectToggle.getAttribute('aria-pressed') !== 'true');
  });
  focusScreenBtn?.addEventListener('click', () => sceneApi?.focusLaptop?.());
  inspectExit?.addEventListener('click', () => setInspectMode(false));

  finishSwatches.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.finish && sceneApi) {
        sceneApi.setFinish(btn.dataset.finish);
        syncFinishSwatch(btn.dataset.finish);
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
        screenChips.forEach((c) => c.classList.toggle('active', c === chip));
      }
    });
  });

  // Smooth Scroll Links & Drawer Close
  document.querySelectorAll('[data-scroll-to], .rail-tick').forEach((el) => {
    el.addEventListener('click', (e) => {
      const id = el.dataset.scrollTo || el.dataset.target;
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      e.preventDefault();
      setMenuOpen(false);
      if (document.body.classList.contains('inspect-mode')) setInspectMode(false);
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // Scroll progress bar
  function updateProgress() {
    if (!scrollBar) return;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollBar.style.width = `${Math.min(100, Math.max(0, (window.scrollY / max) * 100)).toFixed(2)}%`;
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  // Scrollspy for Desktop Nav & Chapter Rail
  const railTicks = document.querySelectorAll('.rail-tick');
  const navLinks = document.querySelectorAll('.nav-link');
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        railTicks.forEach((t) => t.classList.toggle('active', t.dataset.target === id));
        const mapped = id.startsWith('proj-') ? 'proj-voyage' : (id === 'intro' ? '__none__' : id);
        navLinks.forEach((l) => l.classList.toggle('active', l.dataset.scrollTo === mapped));
      });
    },
    { rootMargin: '-36% 0px -48% 0px', threshold: 0 }
  );
  document.querySelectorAll('section.chapter[id]').forEach((s) => sectionObserver.observe(s));

  // Scroll Reveal
  const revealObserver = new IntersectionObserver(
    (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add('is-visible'); }),
    { threshold: 0.1 }
  );
  document.querySelectorAll('[data-reveal]').forEach((el) => revealObserver.observe(el));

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
    }, 170);
    setTimeout(() => avatarBtn.classList.remove('flipping'), 360);
  });

  // Experience Accordion
  document.querySelectorAll('.exp-accordion').forEach((acc) => {
    const tr = acc.querySelector('.exp-trigger');
    tr?.addEventListener('click', () => {
      const exp = acc.classList.toggle('expanded');
      tr.setAttribute('aria-expanded', String(exp));
    });
  });

  // Project Modal
  const modal = document.getElementById('project-modal');
  function openModal(id) {
    const data = PROJECT_DATABASE[id];
    if (!data || !modal) return;
    document.getElementById('modal-proj-tag').textContent = data.category;
    document.getElementById('modal-proj-title').textContent = data.title;
    document.getElementById('modal-proj-desc').textContent = data.desc;
    document.getElementById('modal-proj-arch').textContent = data.arch;
    document.getElementById('modal-proj-img').src = data.img;
    document.getElementById('modal-proj-img').alt = `${data.title} preview`;
    const tech = document.getElementById('modal-proj-tech');
    tech.innerHTML = '';
    data.tech.forEach((t) => {
      const s = document.createElement('span');
      s.textContent = t;
      tech.appendChild(s);
    });
    const demo = document.getElementById('modal-demo-link');
    demo.style.display = data.demo ? 'inline-flex' : 'none';
    if (data.demo) demo.href = data.demo;
    document.getElementById('modal-github-link').href = data.github;

    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    modal?.classList.remove('active');
    modal?.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  document.querySelectorAll('[data-project-id]').forEach((el) => {
    el.addEventListener('click', () => openModal(el.dataset.projectId));
  });
  document.getElementById('modal-close')?.addEventListener('click', closeModal);
  document.getElementById('modal-backdrop')?.addEventListener('click', closeModal);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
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
      toast.textContent = 'Copied govindtripathi62@gmail.com';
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

  // Real Visitor Counter (CounterAPI — no dummy base offset)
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
    const ids = {
      'visitor-count-number': fmt,
      'hub-live-views': fmt,
      'mobile-views-readout': `${fmt} views`,
      'visitor-count': `${fmt} real views`
    };
    Object.entries(ids).forEach(([id, txt]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    });
    if (sceneApi) sceneApi.setVisitorCount(fmt);
  }
  initVisitorCounter();

  // Live GitHub Profile & 24-Week Contributions Grid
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
    if (totalEl) totalEl.textContent = `${display} commits`;
    if (statEl) statEl.textContent = display;
  }

  fetchGithubProfile();
  drawContributions();
});
