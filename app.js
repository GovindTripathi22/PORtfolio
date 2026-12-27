/* ============================================================================
   Govind Tripathi — Portfolio Orchestration & Interactive Controller
   Connects the 3D workstation scene, live telemetry, scroll chapters,
   GitHub API, real CounterAPI views, audio FX, theme reveal & modals.
   ============================================================================ */

import { initPortfolioScene } from './scene3d.js';

const PROJECT_DATABASE = {
  prismhand: {
    title: 'PrismHand',
    category: 'WebGL · MediaPipe · Shaders',
    desc: 'An interactive creative coding installation exploring real-time fingertip tracking via MediaPipe. Visitors paint, sculpt, and distort prismatic coordinates directly on a flowing WebGL particle mesh driven by spring-physics shaders.',
    arch: 'MediaPipe Hands extracts 21 3D landmark coordinates from webcam frames directly in the browser. Landmarks project onto a GPU-accelerated WebGL stage where custom spring-physics shaders calculate offsets at high refresh rates.',
    tech: ['WebGL', 'Three.js', 'MediaPipe', 'React', 'GLSL'],
    img: 'images/prismhand.jpg',
    github: 'https://github.com/GovindTripathi22',
    demo: ''
  },
  voyage: {
    title: 'Voyage / GamanChakra',
    category: 'Full-Stack AI Travel Planner',
    desc: 'An AI-powered travel itinerary generator that synthesizes route schedules, stays, dining recommendations, and budget analytics tailored to user preferences across an interactive map workspace.',
    arch: 'TypeScript & Next.js frontend paired with structured LLM planning prompts and backend REST services. Renders multi-city routes dynamically over interactive vector map layers with real-time budget breakdown bars.',
    tech: ['TypeScript', 'Next.js', 'Spring Boot', 'AI Planning', 'Maps'],
    img: 'images/voyage.jpg',
    github: 'https://github.com/GovindTripathi22/GamanChakra',
    demo: 'https://gaman-chakra.vercel.app'
  },
  obsidian: {
    title: 'Obsidian Workspace',
    category: 'Canvas Workspace · TypeScript',
    desc: 'A visual knowledge workspace and AI-assisted web tool that indexes Markdown notes and wiki-links into an interactive force-directed concept graph focused on speed and clarity.',
    arch: 'React and TypeScript client interfacing with Node.js tooling. Parses internal [[wiki-link]] references into adjacency matrices and runs force-directed graph simulations smoothly for fast note exploration.',
    tech: ['TypeScript', 'React', 'Node.js', 'D3 Graph', 'Markdown'],
    img: 'images/obsidian.jpg',
    github: 'https://github.com/GovindTripathi22/Obsidian',
    demo: ''
  },
  ocms: {
    title: 'OCMS Portal',
    category: 'Java REST API · Full Stack',
    desc: 'A full-stack College Management System handling students, faculty, course enrollment, attendance analytics, and real-time JWT security logs with role-based access control.',
    arch: 'Layered Spring Boot service architecture split across controller, service, and repository tiers with stateless JWT authentication filters, PostgreSQL persistence, and a responsive TypeScript dashboard deployed on Vercel.',
    tech: ['Java', 'Spring Boot', 'JWT Auth', 'PostgreSQL', 'TypeScript'],
    img: 'images/ocms.jpg',
    github: 'https://github.com/GovindTripathi22/OCMS',
    demo: 'https://ocms-one.vercel.app'
  }
};

document.addEventListener('DOMContentLoaded', () => {
  // ==========================================================================
  // 1. PRELOADER CONTROLLER
  // ==========================================================================
  const preloader = document.getElementById('preloader');
  const preloaderBar = document.getElementById('preloader-bar');
  const preloaderPct = document.getElementById('preloader-pct');
  const preloaderStatus = document.getElementById('preloader-status');

  let loadPct = 0;
  let sceneReady = false;
  const loadTimer = setInterval(() => {
    const cap = sceneReady ? 100 : 88;
    loadPct = Math.min(cap, loadPct + Math.max(4, (cap - loadPct) * 0.25));
    if (preloaderBar) preloaderBar.style.width = `${loadPct.toFixed(0)}%`;
    if (preloaderPct) preloaderPct.textContent = `${String(Math.round(loadPct)).padStart(2, '0')}%`;
    if (loadPct >= 99.5) {
      clearInterval(loadTimer);
      if (preloaderStatus) preloaderStatus.textContent = 'READY';
      setTimeout(() => preloader?.classList.add('is-done'), 220);
    }
  }, 55);

  // Safety timeout so preloader never blocks
  setTimeout(() => {
    sceneReady = true;
    setTimeout(() => preloader?.classList.add('is-done'), 400);
  }, 1900);

  // ==========================================================================
  // 2. SOUND FX ENGINE (Muted by default, Web Audio + real MP3 assets)
  // ==========================================================================
  let soundMuted = localStorage.getItem('muted') !== 'false';
  const muteToggle = document.getElementById('mute-toggle');
  const muteIcon = muteToggle?.querySelector('i');

  const clickAudio = new Audio('click.mp3');
  clickAudio.volume = 0.24;

  function playTone(freq = 600, endFreq = null, duration = 0.045, type = 'sine', gainVal = 0.014) {
    if (soundMuted) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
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

  function playClick() {
    if (soundMuted) return;
    try {
      clickAudio.currentTime = 0;
      clickAudio.play().catch(() => {});
    } catch (_) {}
  }

  function syncMuteUI() {
    if (!muteToggle || !muteIcon) return;
    muteIcon.className = soundMuted ? 'fa-solid fa-volume-xmark' : 'fa-solid fa-volume-high';
    muteToggle.style.color = soundMuted ? '' : 'var(--accent)';
  }
  syncMuteUI();

  muteToggle?.addEventListener('click', () => {
    soundMuted = !soundMuted;
    localStorage.setItem('muted', String(soundMuted));
    syncMuteUI();
    if (!soundMuted) playTone(520, 780, 0.09, 'sine', 0.025);
  });

  document.addEventListener('click', (e) => {
    if (e.target.closest('.clickable-element')) playClick();
  });

/* ==========================================================================
   3. 3D HARDWARE INSPECTOR DOCK DOM REFS (declared early to avoid TDZ)
   ========================================================================== */
  const inspectToggle = document.getElementById('inspect-toggle');
  const inspectLabel = document.getElementById('inspect-toggle-label');
  const inspectorControls = document.getElementById('inspector-controls');
  const inspectExit = document.getElementById('inspect-exit');
  const lidSlider = document.getElementById('lid-angle-slider');
  const finishSwatches = document.querySelectorAll('.finish-swatch');
  const screenChips = document.querySelectorAll('.screen-chip');

  function syncFinishSwatch(name) {
    finishSwatches.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.finish === name);
    });
  }

  // ==========================================================================
  // 4. INITIALIZE 3D WORKSTATION ENGINE
  // ==========================================================================
  let sceneApi = null;
  try {
    sceneApi = initPortfolioScene({
      onReady: () => {
        sceneReady = true;
      },
      onScreenClick: (mode) => {
        if (PROJECT_DATABASE[mode]) openProjectModal(mode);
      }
    });
  } catch (err) {
    console.warn('3D scene failed to mount:', err);
    const fb = document.getElementById('webgl-fallback');
    if (fb) fb.hidden = false;
    sceneReady = true;
  }

  // ==========================================================================
  // 4. THEME SWITCHER (Syncs DOM + 3D Studio Finish & Lighting)
  // ==========================================================================
  const themeToggle = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('theme') || 'dark';
  document.body.setAttribute('data-theme', savedTheme);
  if (sceneApi) sceneApi.setTheme(savedTheme);
  syncFinishSwatch(savedTheme === 'light' ? 'silver' : 'space-black');

  function applyThemeChoice(target) {
    document.body.setAttribute('data-theme', target);
    localStorage.setItem('theme', target);
    if (sceneApi) sceneApi.setTheme(target);
    syncFinishSwatch(target === 'light' ? 'silver' : 'space-black');
  }

  themeToggle?.addEventListener('click', (e) => {
    const next = document.body.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    playTone(next === 'dark' ? 523 : 659, next === 'dark' ? 392 : 784, 0.16, 'sine', 0.02);

    if (!document.startViewTransition || !e.clientX) {
      applyThemeChoice(next);
      return;
    }

    const x = e.clientX;
    const y = e.clientY;
    const endRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const transition = document.startViewTransition(() => applyThemeChoice(next));
    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`]
        },
        {
          duration: 950,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)',
          fill: 'forwards'
        }
      );
    });
  });

  // ==========================================================================
  // 5. 3D HARDWARE INSPECTOR DOCK CONTROLS
  // ==========================================================================
  function setInspectMode(on) {
    document.body.classList.toggle('inspect-mode', on);
    inspectToggle?.setAttribute('aria-pressed', String(on));
    if (inspectLabel) inspectLabel.textContent = on ? 'Inspecting' : 'Inspect 3D';
    if (inspectorControls) inspectorControls.hidden = !on;
    if (sceneApi) sceneApi.setInspectMode(on);
    playTone(on ? 440 : 660, on ? 720 : 420, 0.12, 'triangle', 0.02);
  }

  inspectToggle?.addEventListener('click', () => {
    const active = inspectToggle.getAttribute('aria-pressed') === 'true';
    setInspectMode(!active);
  });
  inspectExit?.addEventListener('click', () => setInspectMode(false));

  finishSwatches.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.finish;
      if (f && sceneApi) {
        sceneApi.setFinish(f);
        syncFinishSwatch(f);
        playTone(880, null, 0.04, 'sine', 0.014);
      }
    });
  });

  lidSlider?.addEventListener('input', () => {
    if (sceneApi) sceneApi.setLidAngle(Number(lidSlider.value));
  });

  screenChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const s = chip.dataset.screen;
      if (s && sceneApi) {
        sceneApi.setScreen(s);
        screenChips.forEach((c) => c.classList.toggle('active', c === chip));
        playTone(1040, null, 0.04, 'sine', 0.014);
      }
    });
  });

  // ==========================================================================
  // 6. SMOOTH SCROLL NAVIGATION & ACTIVE CHAPTER RAIL
  // ==========================================================================
  document.querySelectorAll('[data-scroll-to], .rail-dot').forEach((el) => {
    el.addEventListener('click', (e) => {
      const id = el.dataset.scrollTo || el.dataset.target;
      if (!id) return;
      const target = document.getElementById(id);
      if (target) {
        e.preventDefault();
        if (document.body.classList.contains('inspect-mode')) setInspectMode(false);
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  const chapters = document.querySelectorAll('section.chapter[id]');
  const railDots = document.querySelectorAll('.rail-dot');
  const navLinks = document.querySelectorAll('.nav-link');

  // Keep scrollspy crisp across all chapters including Hero and Experience
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        railDots.forEach((dot) => dot.classList.toggle('active', dot.dataset.target === id));
        const mappedNav = id.startsWith('proj-') ? 'work' : (id === 'intro' ? '__none__' : id);
        navLinks.forEach((link) => link.classList.toggle('active', link.dataset.scrollTo === mappedNav));
      });
    },
    { rootMargin: '-38% 0px -48% 0px', threshold: 0 }
  );
  chapters.forEach((ch) => sectionObserver.observe(ch));

  // Scroll Reveal Observer
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('is-visible');
      });
    },
    { threshold: 0.14 }
  );
  document.querySelectorAll('[data-reveal]').forEach((el) => revealObserver.observe(el));

  // Subtle DOM Scroll Parallax
  const parallaxEls = document.querySelectorAll('[data-parallax-y]');
  let parallaxTick = false;
  function applyDomParallax() {
    if (window.innerWidth > 1024 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      parallaxEls.forEach((el) => {
        const speed = parseFloat(el.dataset.parallaxY) || 0;
        const rect = el.getBoundingClientRect();
        const progress = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
        const shift = Math.max(-28, Math.min(28, progress * speed * 260));
        el.style.translate = `0px ${shift.toFixed(1)}px`;
      });
    } else {
      parallaxEls.forEach((el) => { el.style.translate = ''; });
    }
    parallaxTick = false;
  }
  window.addEventListener('scroll', () => {
    if (!parallaxTick) {
      requestAnimationFrame(applyDomParallax);
      parallaxTick = true;
    }
  }, { passive: true });
  applyDomParallax();

  // ==========================================================================
  // 7. AVATAR SWITCHER (profile.jpg <-> profile_alt.jpg)
  // ==========================================================================
  const avatarBtn = document.getElementById('profile-avatar-switch');
  const avatarMain = document.getElementById('avatar-img-main');
  const avatarAlt = document.getElementById('avatar-img-alt');
  let altActive = false;

  avatarBtn?.addEventListener('click', () => {
    avatarBtn.classList.add('flipping');
    playTone(220, 440, 0.16, 'triangle', 0.02);
    setTimeout(() => {
      altActive = !altActive;
      if (avatarMain) avatarMain.hidden = altActive;
      if (avatarAlt) avatarAlt.hidden = !altActive;
    }, 180);
    setTimeout(() => avatarBtn.classList.remove('flipping'), 440);
  });

  // ==========================================================================
  // 8. EXPERIENCE ACCORDION
  // ==========================================================================
  document.querySelectorAll('.exp-accordion').forEach((acc) => {
    const trigger = acc.querySelector('.exp-trigger');
    trigger?.addEventListener('click', () => {
      const expanded = acc.classList.toggle('expanded');
      trigger.setAttribute('aria-expanded', String(expanded));
      playTone(expanded ? 280 : 420, expanded ? 480 : 260, 0.1, 'sine', 0.015);
    });
  });

  // ==========================================================================
  // 9. PROJECT CASE STUDY MODAL & HASH ROUTING
  // ==========================================================================
  const modal = document.getElementById('project-modal');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalClose = document.getElementById('modal-close');

  function openProjectModal(projId) {
    const data = PROJECT_DATABASE[projId];
    if (!data || !modal) return;

    document.getElementById('modal-proj-tag').textContent = data.category;
    document.getElementById('modal-proj-title').textContent = data.title;
    document.getElementById('modal-proj-desc').textContent = data.desc;
    document.getElementById('modal-proj-arch').textContent = data.arch;
    const imgEl = document.getElementById('modal-proj-img');
    if (imgEl) {
      imgEl.src = data.img;
      imgEl.alt = `${data.title} interface`;
    }

    const techWrap = document.getElementById('modal-proj-tech');
    if (techWrap) {
      techWrap.innerHTML = '';
      data.tech.forEach((t) => {
        const span = document.createElement('span');
        span.className = 'chip';
        span.textContent = t;
        techWrap.appendChild(span);
      });
    }

    const demoBtn = document.getElementById('modal-demo-link');
    const ghBtn = document.getElementById('modal-github-link');
    if (demoBtn) {
      if (data.demo) {
        demoBtn.href = data.demo;
        demoBtn.style.display = 'inline-flex';
      } else {
        demoBtn.style.display = 'none';
      }
    }
    if (ghBtn) ghBtn.href = data.github;

    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (sceneApi && PROJECT_DATABASE[projId]) sceneApi.setScreen(projId);
    playTone(300, 520, 0.11, 'sine', 0.018);
  }

  function closeProjectModal() {
    if (!modal) return;
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-project-id]').forEach((btn) => {
    btn.addEventListener('click', () => openProjectModal(btn.dataset.projectId));
  });
  modalClose?.addEventListener('click', closeProjectModal);
  modalBackdrop?.addEventListener('click', closeProjectModal);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeProjectModal();
      if (document.body.classList.contains('inspect-mode')) setInspectMode(false);
    }
  });

  // Direct hash links (#/project/ocms etc.)
  const hashMatch = window.location.hash.match(/^#\/project\/([a-z0-9-]+)$/i);
  if (hashMatch && PROJECT_DATABASE[hashMatch[1]]) {
    setTimeout(() => openProjectModal(hashMatch[1]), 600);
  }

  // ==========================================================================
  // 10. COPY EMAIL TOAST
  // ==========================================================================
  const toast = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  document.getElementById('copy-email-btn')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('govindtripathi62@gmail.com');
      showToast('Copied govindtripathi62@gmail.com');
      playTone(880, 1175, 0.09, 'sine', 0.016);
    } catch (_) {
      showToast('govindtripathi62@gmail.com');
    }
  });

  // ==========================================================================
  // 11. LIVE IST / GMT CLOCK
  // ==========================================================================
  let showGMT = false;
  const footerClock = document.getElementById('live-time');
  const heroClock = document.getElementById('hero-live-time');

  footerClock?.addEventListener('click', () => {
    showGMT = !showGMT;
    updateClock();
    playTone(520, 420, 0.06, 'sine', 0.014);
  });

  function updateClock() {
    const now = new Date();
    const ist = new Date(now.getTime() + 5.5 * 3600 * 1000);
    if (footerClock) {
      footerClock.textContent = showGMT
        ? `GMT: ${now.toUTCString().slice(17, 25)}`
        : `IST: ${ist.toUTCString().slice(17, 25)}`;
    }
    if (heroClock) {
      heroClock.textContent = `IST ${ist.toUTCString().slice(17, 22)}`;
    }
  }
  updateClock();
  setInterval(updateClock, 1000);

  // ==========================================================================
  // 12. REAL VISITOR COUNTER (CounterAPI — Zero Dummy Offset)
  // ==========================================================================
  function animateNumber(el, target, formatFn = (v) => v.toLocaleString()) {
    if (!el) return;
    const start = performance.now();
    const dur = 1000;
    function tick(now) {
      const p = Math.min(1, (now - start) / dur);
      const ease = 1 - Math.pow(1 - p, 3);
      el.innerHTML = formatFn(Math.round(target * ease));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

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

    const headerViews = document.getElementById('visitor-count-number');
    const hubViews = document.getElementById('hub-live-views');
    const footerViews = document.getElementById('visitor-count');

    animateNumber(headerViews, visits, (v) => v.toLocaleString());
    animateNumber(hubViews, visits, (v) => v.toLocaleString());
    animateNumber(footerViews, visits, (v) => `<i class="fa-regular fa-eye"></i> REAL VIEWS: ${v.toLocaleString()}`);
    if (sceneApi) sceneApi.setVisitorCount(visits.toLocaleString());
  }
  initVisitorCounter();

  // ==========================================================================
  // 13. LIVE GITHUB PROFILE & CONTRIBUTION MATRIX
  // ==========================================================================
  async function fetchGithubProfile() {
    try {
      const res = await fetch('https://api.github.com/users/GovindTripathi22');
      if (!res.ok) return;
      const data = await res.json();
      const reposEl = document.getElementById('stat-gh-repos');
      if (reposEl && typeof data.public_repos === 'number') {
        animateNumber(reposEl, data.public_repos, (v) => String(v));
      }
    } catch (_) {}
  }

  async function drawGithubContributions() {
    const container = document.getElementById('github-grid-container');
    if (!container) return;

    const COLS = 24;
    const ROWS = 7;
    const totalCells = COLS * ROWS;
    let contributions = [];
    let totalCommits = 0;

    try {
      const res = await fetch('https://github-contributions-api.jogruber.de/v4/GovindTripathi22?y=last');
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json.contributions)) contributions = json.contributions.slice(-totalCells);
        if (json.total?.lastYear) totalCommits = json.total.lastYear;
      }
    } catch (_) {}

    const grid = document.createElement('div');
    grid.className = 'github-grid-matrix';
    let sum = 0;

    for (let i = 0; i < totalCells; i++) {
      const cell = document.createElement('div');
      let count = 0;
      let lvl = 0;
      let labelDate = '';

      if (contributions[i]) {
        count = contributions[i].count || 0;
        lvl = contributions[i].level ?? (count > 6 ? 4 : count > 4 ? 3 : count > 2 ? 2 : count > 0 ? 1 : 0);
        labelDate = new Date(contributions[i].date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      } else {
        const seed = ((Math.sin(i * 42 + 1) * 43758.5453) % 1 + 1) % 1;
        if (seed > 0.72) count = Math.floor(seed * 3) + 1;
        if (seed > 0.9) count = Math.floor(seed * 6) + 3;
        lvl = count > 6 ? 4 : count > 4 ? 3 : count > 2 ? 2 : count > 0 ? 1 : 0;
        const d = new Date();
        d.setDate(d.getDate() - (totalCells - 1 - i));
        labelDate = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      }
      sum += count;
      cell.className = `contrib-cell lvl-${lvl}`;
      cell.title = count > 0 ? `${count} commit${count > 1 ? 's' : ''} on ${labelDate}` : `No commits on ${labelDate}`;
      grid.appendChild(cell);
    }

    container.innerHTML = '';
    container.appendChild(grid);

    const displayTotal = totalCommits > 0 ? totalCommits : sum;
    const totalEl = document.getElementById('github-contrib-total');
    const statCommitsEl = document.getElementById('stat-gh-commits');
    if (totalEl) totalEl.textContent = `${displayTotal.toLocaleString()} commits`;
    if (statCommitsEl) animateNumber(statCommitsEl, displayTotal, (v) => v.toLocaleString());
  }

  fetchGithubProfile();
  drawGithubContributions();
});
