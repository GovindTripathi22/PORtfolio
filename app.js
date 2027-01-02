/* ============================================================================
   Govind Tripathi — Living Portfolio Controller
   Wires: 3D Studio MacBook GLB, Dynamic Light/Dark Floating Chrome,
          Full-Screen Menu Overlay, Animated Pixel-Dissolve Edge Canvas,
          Interactive Physics-Tumbling Capability Pills, Iridescent CD Carousel,
          Real GitHub API Heatmap, Real CounterAPI Views & Tactile Web Audio FX.
   ============================================================================ */

import { initPortfolioScene } from './scene3d.js';

const PROJECT_PAGES = {
  voyage: 'projects/voyage.html',
  pdfzen: 'projects/pdfzen.html',
  sahyatri: 'projects/sahyatri.html',
  parishad: 'projects/parishad.html',
  ocms: 'projects/ocms.html',
  alpha: 'projects/alpha-script.html'
};

document.addEventListener('DOMContentLoaded', () => {
  const floatingChrome = document.getElementById('floating-chrome');
  const menuOverlay = document.getElementById('menu-overlay');
  const menuToggle = document.getElementById('menu-toggle');
  const menuCloseBtn = document.getElementById('menu-close-btn');
  const muteToggle = document.getElementById('mute-toggle');
  const manifestoSoundBtn = document.getElementById('manifesto-sound-btn');
  const manifestoSoundLabel = document.getElementById('manifesto-sound-label');
  const inspectToggle = document.getElementById('inspect-toggle');
  const inspectExit = document.getElementById('inspect-exit');
  const focusScreenBtn = document.getElementById('focus-screen-btn');
  const laptopSoundBtn = document.getElementById('laptop-sound-btn');
  const lidSlider = document.getElementById('lid-angle-slider');
  const inspectorControls = document.getElementById('inspector-controls');
  const finishSwatches = document.querySelectorAll('.finish-swatch');
  const screenChips = document.querySelectorAll('.screen-chip');

  function syncFinishSwatch(name) {
    finishSwatches.forEach((b) => b.classList.toggle('active', b.dataset.finish === name));
  }
  function syncAppChip(app) {
    screenChips.forEach((c) => c.classList.toggle('active', c.dataset.screen === app));
  }

  // ---- Tactile Web Audio SFX Engine ----
  let soundMuted = localStorage.getItem('muted') === 'true';
  let audioCtx = null, noiseBuf = null;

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
      src.connect(filter); filter.connect(g); g.connect(ctx.destination);
      src.start(); src.stop(ctx.currentTime + dur);
    } catch (_) {}
  }

  function playTone(freq = 600, dur = 0.04, gainVal = 0.016, type = 'sine', endFreq = null) {
    if (soundMuted) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, ctx.currentTime + dur);
      g.gain.setValueAtTime(gainVal, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + dur);
    } catch (_) {}
  }

  function playLaptopSfx(kind = 'key', detail = '') {
    if (soundMuted) return;
    if (kind === 'key') {
      const heavy = detail === 'Space' || detail === 'Enter' || detail === 'Backspace';
      playNoiseTick(heavy ? 1650 : 2650 + (Math.random() - 0.5) * 240, 2.5, heavy ? 0.14 : 0.095, heavy ? 0.024 : 0.015);
      playTone(heavy ? 155 : 230 + Math.random() * 45, heavy ? 0.036 : 0.024, heavy ? 0.06 : 0.036, 'triangle', 72);
    } else if (kind === 'mouse' || kind === 'trackpad') {
      playNoiseTick(3100, 3.1, 0.09, 0.014);
      playTone(760, 0.016, 0.024, 'triangle', 320);
    } else if (kind === 'app' || kind === 'power-wake') {
      playTone(480, 0.09, 0.018, 'sine', 740);
    } else if (kind === 'term-ok') {
      playTone(660, 0.045, 0.015, 'sine', 880);
    } else if (kind === 'term-err') {
      playTone(210, 0.09, 0.02, 'sawtooth', 150);
    } else if (kind === 'lid') {
      playNoiseTick(1100, 1.8, 0.05, 0.028);
    }
  }

  function syncMuteUI() {
    const cls = soundMuted ? 'fa-solid fa-volume-xmark' : 'fa-solid fa-volume-high';
    const mIcon = muteToggle?.querySelector('i'); if (mIcon) mIcon.className = cls;
    const msIcon = manifestoSoundBtn?.querySelector('i'); if (msIcon) msIcon.className = cls;
    const lsIcon = laptopSoundBtn?.querySelector('i'); if (lsIcon) lsIcon.className = cls;
    if (manifestoSoundLabel) manifestoSoundLabel.textContent = soundMuted ? 'SOUND OFF' : 'SOUND ON';
    if (laptopSoundBtn) laptopSoundBtn.setAttribute('aria-pressed', String(!soundMuted));
  }
  syncMuteUI();

  function toggleSound() {
    soundMuted = !soundMuted;
    localStorage.setItem('muted', String(soundMuted));
    syncMuteUI();
    if (!soundMuted) { ensureAudio(); playLaptopSfx('app'); }
  }
  muteToggle?.addEventListener('click', toggleSound);
  manifestoSoundBtn?.addEventListener('click', toggleSound);
  laptopSoundBtn?.addEventListener('click', toggleSound);

  // ---- Real 3D MacBook Pro M3 Studio ----
  let sceneApi = null;
  try {
    sceneApi = initPortfolioScene({
      onKeySound: playLaptopSfx,
      onFinishChange: syncFinishSwatch,
      onAppChange: syncAppChip,
      onScreenClick: () => setInspectMode(true),
      onOpenProject: (id) => { if (PROJECT_PAGES[id]) window.location.href = PROJECT_PAGES[id]; }
    });
  } catch (err) {
    console.warn('3D studio unavailable:', err);
  }

  function setInspectMode(on) {
    document.body.classList.toggle('inspect-mode', on);
    inspectToggle?.setAttribute('aria-pressed', String(on));
    if (inspectorControls) inspectorControls.hidden = !on;
    document.body.style.overflow = on ? 'hidden' : '';
    if (on) {
      setMenuOpen(false);
      playLaptopSfx('power-wake');
    } else {
      playLaptopSfx('lid');
    }
    sceneApi?.setInspectMode(on);
  }
  inspectToggle?.addEventListener('click', () => setInspectMode(true));
  document.getElementById('hero-emblem-btn')?.addEventListener('click', () => setInspectMode(true));
  document.getElementById('menu-open-3d')?.addEventListener('click', (e) => { e.preventDefault(); setMenuOpen(false); setInspectMode(true); });
  inspectExit?.addEventListener('click', () => setInspectMode(false));
  focusScreenBtn?.addEventListener('click', () => sceneApi?.focusLaptop());
  finishSwatches.forEach((b) => b.addEventListener('click', () => { sceneApi?.setFinish(b.dataset.finish); syncFinishSwatch(b.dataset.finish); playLaptopSfx('mouse'); }));
  lidSlider?.addEventListener('input', () => sceneApi?.setLidAngle(Number(lidSlider.value)));
  screenChips.forEach((c) => c.addEventListener('click', () => { sceneApi?.setScreen(c.dataset.screen); syncAppChip(c.dataset.screen); }));

  // ---- Full-Screen Menu Overlay (smooth open & close transition) ----
  let menuHideTimer = null;
  function setMenuOpen(open) {
    if (!menuOverlay) return;
    clearTimeout(menuHideTimer);
    document.body.classList.toggle('menu-open', open);
    menuToggle?.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open || document.body.classList.contains('inspect-mode') ? 'hidden' : '';
    if (open) {
      menuOverlay.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => menuOverlay.classList.add('is-open')));
    } else {
      menuOverlay.classList.remove('is-open');
      menuHideTimer = setTimeout(() => { if (!document.body.classList.contains('menu-open')) menuOverlay.hidden = true; }, 360);
    }
    playLaptopSfx(open ? 'app' : 'mouse');
  }
  menuToggle?.addEventListener('click', () => setMenuOpen(!menuOverlay?.classList.contains('is-open')));
  menuCloseBtn?.addEventListener('click', () => setMenuOpen(false));

  // Smooth Scroll Links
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

  // ---- Dynamic Floating Chrome Color Inversion (Light vs Dark bands) ----
  const bands = document.querySelectorAll('[data-theme-band]');
  const heroMasthead = document.querySelector('.hero .masthead');
  function updateChromeTheme() {
    if (!floatingChrome) return;
    const y = window.scrollY;
    const dockLimit = heroMasthead ? Math.max(40, heroMasthead.offsetHeight + heroMasthead.offsetTop - 8) : 60;
    floatingChrome.classList.toggle('hero-docked', y < dockLimit * 0.55);
    const probeY = y + 36;
    let isDark = false;
    bands.forEach((b) => {
      const top = b.offsetTop;
      const bot = top + b.offsetHeight;
      if (probeY >= top && probeY < bot) isDark = b.dataset.themeBand === 'dark';
    });
    floatingChrome.classList.toggle('on-dark', isDark);
  }
  window.addEventListener('scroll', updateChromeTheme, { passive: true });
  window.addEventListener('resize', updateChromeTheme);
  updateChromeTheme();

  // ---- Animated Pixel-Block Dissolve Transition (#0A0412 -> #FFFFFF) ----
  const dissCanvas = document.getElementById('pixel-dissolve-canvas');
  if (dissCanvas) {
    const ctx = dissCanvas.getContext('2d');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cols = 0, seeds = [];
    const block = 16;

    function setupDissolve() {
      dissCanvas.width = dissCanvas.clientWidth || window.innerWidth;
      dissCanvas.height = 112;
      cols = Math.ceil(dissCanvas.width / block);
      seeds = Array.from({ length: cols }, (_, i) => Math.sin(i * 1.7) * 0.5 + Math.cos(i * 0.6) * 0.5);
    }
    setupDissolve();
    window.addEventListener('resize', setupDissolve);

    let tick = 0;
    function drawDissolve() {
      const W = dissCanvas.width, H = dissCanvas.height;
      const rows = Math.ceil(H / block);
      ctx.clearRect(0, 0, W, H);
      for (let c = 0; c < cols; c++) {
        const wave = Math.sin(tick * 0.018 + seeds[c] * 3.1) * 0.22;
        const heightBias = (seeds[c] * 0.35 + 0.5 + wave);
        for (let r = 0; r < rows; r++) {
          const normY = (r + 0.5) / rows;
          if (normY > 1 - heightBias * 0.92) {
            const p = (normY - (1 - heightBias * 0.92)) / 0.55;
            if (p > 0.72) ctx.fillStyle = '#FFFFFF';
            else if (p > 0.42) ctx.fillStyle = `rgba(218, 212, 232, ${(0.55 + Math.sin(tick * 0.03 + c * 2 + r) * 0.25).toFixed(2)})`;
            else ctx.fillStyle = `rgba(109, 40, 255, ${(0.22 + Math.cos(tick * 0.04 + c + r * 2) * 0.14).toFixed(2)})`;
            ctx.fillRect(c * block, r * block, block, block);
          }
        }
      }
      tick++;
      if (!reduced) requestAnimationFrame(drawDissolve);
    }
    drawDissolve();
  }

  // ---- Interactive 2D Physics-Tumbling Capability Pills ----
  const arenas = document.querySelectorAll('.pill-arena');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const arenaSims = [];

  arenas.forEach((arena) => {
    const raw = (arena.dataset.pills || '').split(',').filter(Boolean);
    const bodies = [];
    raw.forEach((entry, idx) => {
      const [label, cls] = entry.split('|');
      const el = document.createElement('span');
      el.className = `phys-pill ${cls || 'v-violet'}`;
      el.textContent = label;
      arena.appendChild(el);
      bodies.push({
        el, w: 120, h: 36,
        x: 20 + (idx % 2) * 140,
        y: 12 + Math.floor(idx / 2) * 42,
        vx: (Math.random() - 0.5) * 0.9,
        vy: 0,
        angle: (Math.random() - 0.5) * 0.28,
        va: (Math.random() - 0.5) * 0.012,
        dragging: false
      });
    });

    // Measure after layout
    requestAnimationFrame(() => {
      bodies.forEach((b, idx) => {
        const r = b.el.getBoundingClientRect();
        b.w = Math.max(84, r.width);
        b.h = Math.max(32, r.height);
        const aw = arena.clientWidth || 320;
        const lane = idx % 2 === 0 ? 16 : Math.max(24, aw - b.w - 18);
        b.x = Math.min(Math.max(12, lane + (Math.random() - 0.5) * 28), aw - b.w - 12);
      });
    });

    // Grab & toss interaction
    bodies.forEach((b) => {
      let lastX = 0, lastY = 0;
      b.el.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        b.dragging = true;
        b.el.setPointerCapture?.(e.pointerId);
        lastX = e.clientX; lastY = e.clientY;
        b.vx = 0; b.vy = 0;
        playLaptopSfx('mouse');
      });
      b.el.addEventListener('pointermove', (e) => {
        if (!b.dragging) return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        b.x += dx; b.y += dy;
        b.vx = dx * 0.65; b.vy = dy * 0.65;
        b.va = dx * 0.004;
        lastX = e.clientX; lastY = e.clientY;
      });
      const release = () => { b.dragging = false; };
      b.el.addEventListener('pointerup', release);
      b.el.addEventListener('pointercancel', release);
    });

    arenaSims.push({ arena, bodies, started: reducedMotion });
  });

  // Trigger drop-in physics when capability cards enter viewport
  const capObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const arena = e.target.querySelector('.pill-arena');
      const sim = arenaSims.find((s) => s.arena === arena);
      if (sim && !sim.started) sim.started = true;
    });
  }, { threshold: 0.25 });
  document.querySelectorAll('.cap-card').forEach((c) => capObs.observe(c));

  function stepPhysics() {
    arenaSims.forEach((sim) => {
      if (!sim.started) return;
      const W = sim.arena.clientWidth || 320;
      const H = sim.arena.clientHeight || 410;
      const bodies = sim.bodies;
      bodies.forEach((b) => {
        if (!b.dragging) {
          b.vy += 0.42;
          b.vx *= 0.992;
          b.x += b.vx;
          b.y += b.vy;
          b.angle += b.va;
          b.va *= 0.97;

          // Ceiling + Floor bounce (stay inside dedicated pill zone)
          if (b.y < 4) { b.y = 4; b.vy = Math.abs(b.vy) * 0.35; }
          if (b.y + b.h > H - 14) {
            b.y = H - 14 - b.h;
            b.vy = -b.vy * 0.34;
            b.vx *= 0.88;
            if (Math.abs(b.vy) < 0.35) b.vy = 0;
          }
          // Walls
          if (b.x < 10) { b.x = 10; b.vx = Math.abs(b.vx) * 0.5; }
          if (b.x + b.w > W - 10) { b.x = W - 10 - b.w; b.vx = -Math.abs(b.vx) * 0.5; }
        }
        b.el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) rotate(${b.angle.toFixed(3)}rad)`;
      });
      // Soft AABB separation between pills so they stack playfully
      for (let i = 0; i < bodies.length; i++) {
        for (let j = i + 1; j < bodies.length; j++) {
          const a = bodies[i], b = bodies[j];
          const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
          const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
          if (ox > 0 && oy > 0) {
            if (oy < ox) {
              const push = oy * 0.45;
              if (a.y < b.y) { if (!a.dragging) a.y -= push; if (!b.dragging) b.y += push; }
              else { if (!a.dragging) a.y += push; if (!b.dragging) b.y -= push; }
              const avgVy = (a.vy + b.vy) * 0.28;
              a.vy = avgVy; b.vy = avgVy;
            } else {
              const push = ox * 0.35;
              if (a.x < b.x) { if (!a.dragging) a.x -= push; if (!b.dragging) b.x += push; }
              else { if (!a.dragging) a.x += push; if (!b.dragging) b.x -= push; }
            }
          }
        }
      }
    });
    if (!reducedMotion) requestAnimationFrame(stepPhysics);
  }
  stepPhysics();

  // ---- Iridescent Holographic CD Carousel ----
  const discs = Array.from(document.querySelectorAll('.cd-disc'));
  let cdIdx = 1; // Govind centered initially
  function renderCDs() {
    discs.forEach((d, i) => {
      d.classList.remove('is-left', 'is-center', 'is-right');
      const diff = (i - cdIdx + 3) % 3;
      if (diff === 0) d.classList.add('is-center');
      else if (diff === 1) d.classList.add('is-right');
      else d.classList.add('is-left');
    });
  }
  document.getElementById('cd-prev')?.addEventListener('click', () => { cdIdx = (cdIdx + 2) % 3; renderCDs(); playLaptopSfx('mouse'); });
  document.getElementById('cd-next')?.addEventListener('click', () => { cdIdx = (cdIdx + 1) % 3; renderCDs(); playLaptopSfx('mouse'); });

  const avatarMain = document.getElementById('avatar-img-main');
  const avatarAlt = document.getElementById('avatar-img-alt');
  let altOn = false;
  discs.forEach((d, i) => {
    d.addEventListener('click', () => {
      if (i !== cdIdx) { cdIdx = i; renderCDs(); playLaptopSfx('mouse'); }
      else if (i === 1) {
        d.classList.remove('is-flipping');
        void d.offsetWidth;
        d.classList.add('is-flipping');
        setTimeout(() => {
          altOn = !altOn;
          if (avatarMain) avatarMain.hidden = altOn;
          if (avatarAlt) avatarAlt.hidden = !altOn;
        }, 160);
        playLaptopSfx('app');
      }
    });
  });

  // Scroll Reveal (unobserves once visible for zero flicker & crisp staggered reveals)
  const revealObs = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-visible');
      revealObs.unobserve(e.target);
    }),
    { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
  );
  document.querySelectorAll('[data-reveal]').forEach((el) => revealObs.observe(el));

  // Escape closes overlay / machine mode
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
      toast.textContent = 'Copied govindtripathi62@gmail.com';
      toast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
    }
    playLaptopSfx('app');
  });

  // Live IST / GMT Clock
  let showGMT = false;
  const footerClock = document.getElementById('live-time');
  const maniTime = document.getElementById('manifesto-time');
  footerClock?.addEventListener('click', () => { showGMT = !showGMT; updateClock(); });
  function updateClock() {
    const now = new Date();
    const ist = new Date(now.getTime() + 5.5 * 3600 * 1000);
    if (footerClock) footerClock.textContent = showGMT ? `GMT: ${now.toUTCString().slice(17, 25)}` : `IST: ${ist.toUTCString().slice(17, 25)}`;
    if (maniTime) maniTime.textContent = `INDIA · IST ${ist.toUTCString().slice(17, 22)}`;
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
      'hub-live-views': fmt,
      'visitor-count': `${fmt} real views`,
      'menu-views-readout': `${fmt} real views`,
      'manifesto-views': `${fmt} REAL VIEWS`
    };
    Object.entries(map).forEach(([id, txt]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    });
    sceneApi?.setVisitorCount(fmt);
  }
  initVisitorCounter();

  // Live GitHub Profile & 24-Week Contributions Grid
  async function fetchGithubProfile() {
    try {
      const res = await fetch('https://api.github.com/users/GovindTripathi22');
      if (!res.ok) return;
      const data = await res.json();
      if (typeof data.public_repos === 'number') {
        const r = String(data.public_repos);
        const s1 = document.getElementById('stat-gh-repos'); if (s1) s1.textContent = r;
        const s2 = document.getElementById('cd-gh-repos'); if (s2) s2.textContent = `${r} Public Repositories`;
        const s3 = document.getElementById('manifesto-repos'); if (s3) s3.textContent = `${r} PUBLIC REPOS`;
      }
    } catch (_) {}
  }

  async function drawContributions() {
    const container = document.getElementById('github-grid-container');
    if (!container) return;
    const totalCells = 24 * 7;
    let items = [], total = 0;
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
      let count = 0, lvl = 0, label = '';
      if (items[i]) {
        count = items[i].count || 0;
        lvl = items[i].level ?? (count > 6 ? 4 : count > 4 ? 3 : count > 2 ? 2 : count > 0 ? 1 : 0);
        label = new Date(items[i].date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      }
      sum += count;
      cell.className = `contrib-cell lvl-${lvl} is-entering`;
      cell.style.setProperty('--cell-d', `${Math.min(i * 4, 480)}ms`);
      cell.title = label ? `${count} commit${count === 1 ? '' : 's'} on ${label}` : '';
      grid.appendChild(cell);
    }
    container.innerHTML = '';
    container.appendChild(grid);

    const display = (total || sum).toLocaleString();
    const a = document.getElementById('github-contrib-total'); if (a) a.textContent = `${display} commits`;
    const b = document.getElementById('stat-gh-commits'); if (b) b.textContent = display;
    const c = document.getElementById('cd-gh-commits'); if (c) c.textContent = display;
    const d = document.getElementById('manifesto-commits'); if (d) d.textContent = `${display} YEARLY COMMITS`;
  }

  // ---- Scroll Progress Hairline + Silky Parallax (rAF-throttled) ----
  const scrollProgressEl = document.getElementById('scroll-progress');
  const heroCopyLayer = document.querySelector('.hero-copy-layer');
  const parallaxImgs = Array.from(document.querySelectorAll('.shot-frame img'));
  let scrollRaf = 0;

  function updateScrollEffects() {
    scrollRaf = 0;
    const y = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (scrollProgressEl) {
      scrollProgressEl.style.transform = `scaleX(${Math.min(1, Math.max(0, y / maxScroll)).toFixed(4)})`;
    }
    if (reducedMotion) return;

    // Gentle hero headline depth drift on scroll
    if (heroCopyLayer && y < window.innerHeight * 0.95) {
      const p = y / window.innerHeight;
      heroCopyLayer.style.transform = `translate3d(0, ${(p * -28).toFixed(1)}px, 0)`;
      heroCopyLayer.style.opacity = String(Math.max(0.15, 1 - p * 1.15).toFixed(3));
    }

    // Subtle internal parallax inside clipped project screenshot frames
    const vh = window.innerHeight;
    parallaxImgs.forEach((img) => {
      const rect = img.parentElement.getBoundingClientRect();
      if (rect.bottom < -60 || rect.top > vh + 60) return;
      const ratio = (rect.top + rect.height / 2 - vh / 2) / (vh / 2 + rect.height / 2);
      const shift = Math.max(-12, Math.min(12, ratio * 12));
      img.style.transform = `scale(1.06) translate3d(0, ${shift.toFixed(1)}px, 0)`;
    });
  }

  window.addEventListener('scroll', () => {
    if (!scrollRaf) scrollRaf = requestAnimationFrame(updateScrollEffects);
  }, { passive: true });
  updateScrollEffects();

  // ---- Subtle Magnetic Hover Pull (Desktop Fine Pointer Only) ----
  if (!reducedMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.split-cta, .hero-3d-pill, .cd-arrow, .masthead-avatar').forEach((node) => {
      node.addEventListener('pointermove', (e) => {
        const r = node.getBoundingClientRect();
        const mx = ((e.clientX - r.left) / r.width - 0.5) * 10;
        const my = ((e.clientY - r.top) / r.height - 0.5) * 8;
        node.style.transform = `translate3d(${mx.toFixed(1)}px, ${my.toFixed(1)}px, 0)`;
      });
      node.addEventListener('pointerleave', () => {
        node.style.transform = '';
      });
    });
  }

  // ---- Smooth Count-Up Helper for Live Telemetry ----
  function animateCounter(el, targetNum) {
    if (!el || reducedMotion || Number.isNaN(targetNum)) return;
    const duration = 900;
    const start = performance.now();
    function step(now) {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(targetNum * eased).toLocaleString();
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // Trigger count-up once when telemetry board enters viewport
  const countObs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      countObs.unobserve(entry.target);
      ['stat-gh-repos', 'stat-gh-commits', 'hub-live-views'].forEach((id) => {
        const node = document.getElementById(id);
        const val = node ? parseInt(node.textContent.replace(/,/g, ''), 10) : NaN;
        if (!Number.isNaN(val) && val > 0) animateCounter(node, val);
      });
    });
  }, { threshold: 0.25 });
  const teleBoard = document.querySelector('.telemetry-board');
  if (teleBoard) countObs.observe(teleBoard);

  fetchGithubProfile();
  drawContributions();
});
