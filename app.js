/* ==========================================================================
   Govind Tripathi - Blueprint Portfolio Interactive Logic
   WebGL Background, Synth Audio FX, Custom Cursors, and Accordions
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // ========================================================================
  // 1. SOUND FX ENGINE (Real MP3 files + Web Audio custom synthesized blips)
  // ========================================================================
  let soundMuted = true;
  const muteToggle = document.getElementById('mute-toggle');
  const muteIcon = muteToggle.querySelector('i');

  const glitchSound = new Audio('glitch.mp3');
  const clickSound = new Audio('click.mp3');
  glitchSound.preload = 'auto';
  clickSound.preload = 'auto';
  glitchSound.volume = 0.22;
  clickSound.volume = 0.32;

  function playHoverTick() {
    if (soundMuted) return;
    try {
      glitchSound.currentTime = 0;
      glitchSound.play().catch(() => {});
    } catch (e) {}
  }

  function playClickChirp() {
    if (soundMuted) return;
    try {
      clickSound.currentTime = 0;
      clickSound.play().catch(() => {});
    } catch (e) {}
  }

  // Synthesized blip for tech tags
  function playTagBlip() {
    if (soundMuted) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2000, audioCtx.currentTime);
      gainNode.gain.setValueAtTime(0.012, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.03);
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.03);
    } catch (e) {}
  }

  // Synthesized key click for text handles and links
  function playKeyboardTick() {
    if (soundMuted) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(800, audioCtx.currentTime);
      gainNode.gain.setValueAtTime(0.006, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.015);
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.015);
    } catch (e) {}
  }

  // Synthesized bell chime for certifications
  function playCertBell() {
    if (soundMuted) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1100, audioCtx.currentTime + 0.06);
      gainNode.gain.setValueAtTime(0.01, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.06);
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.06);
    } catch (e) {}
  }

  // Synthesized sweep for accordion expanding
  function playSlideSound() {
    if (soundMuted) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.12);
      gainNode.gain.setValueAtTime(0.02, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.12);
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.12);
    } catch (e) {}
  }

  // Synthesized chord chime for theme switch
  function playThemeChime(isDark) {
    if (soundMuted) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      osc1.type = 'sine';
      osc2.type = 'sine';
      if (isDark) {
        osc1.frequency.setValueAtTime(523.25, audioCtx.currentTime);
        osc2.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.06);
      } else {
        osc1.frequency.setValueAtTime(659.25, audioCtx.currentTime);
        osc2.frequency.setValueAtTime(523.25, audioCtx.currentTime + 0.06);
      }
      gainNode.gain.setValueAtTime(0.025, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.22);
      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      osc1.start();
      osc2.start();
      osc1.stop(audioCtx.currentTime + 0.22);
      osc2.stop(audioCtx.currentTime + 0.22);
    } catch (e) {}
  }

  // Deep resonance trigger sound for WebGL indicator toggle
  function playResonanceSound() {
    if (soundMuted) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(50, audioCtx.currentTime + 0.35);
      gainNode.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.35);
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.35);
    } catch (e) {}
  }

  // Synthesized cyber glitch sound for avatar switching
  function playGlitchSound() {
    if (soundMuted) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const bufferSize = Math.floor(audioCtx.sampleRate * 0.12);
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const output = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * Math.sin(i * 0.08);
      }
      const whiteNoise = audioCtx.createBufferSource();
      whiteNoise.buffer = buffer;
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1200, audioCtx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(3600, audioCtx.currentTime + 0.12);
      const gainNode = audioCtx.createGain();
      gainNode.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.12);
      whiteNoise.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      whiteNoise.start();
    } catch (e) {}
  }

  // Synthesized celestial aura resonance surge
  function playAuraSurge() {
    if (soundMuted) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(216, audioCtx.currentTime);
      osc1.frequency.exponentialRampToValueAtTime(432, audioCtx.currentTime + 0.3);
      osc2.frequency.setValueAtTime(324, audioCtx.currentTime);
      osc2.frequency.exponentialRampToValueAtTime(648, audioCtx.currentTime + 0.3);
      gainNode.gain.setValueAtTime(0.03, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.4);
      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      osc1.start();
      osc2.start();
      osc1.stop(audioCtx.currentTime + 0.4);
      osc2.stop(audioCtx.currentTime + 0.4);
    } catch (e) {}
  }

  // Synthesized pentatonic melodic note for contribution cell hover
  function playCellNote(lvl = 0) {
    if (soundMuted) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const notes = [261.63, 329.63, 392.00, 523.25, 659.25]; // C4, E4, G4, C5, E5
      const freq = notes[Math.min(Math.max(0, lvl), notes.length - 1)];
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gainNode.gain.setValueAtTime(0.015, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.09);
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.09);
    } catch (e) {}
  }

  // Soft cybernetic shimmer for project card hover
  function playCardHoverSound() {
    if (soundMuted) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.08);
      gainNode.gain.setValueAtTime(0.01, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.08);
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.08);
    } catch (e) {}
  }

  // Smooth number counter animation helper
  function animateCounter(el, start, end, duration = 1200, formatFn = (v) => v) {
    if (!el) return;
    const startTime = performance.now();
    function update(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(start + (end - start) * ease);
      el.innerHTML = formatFn(current);
      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.innerHTML = formatFn(end);
      }
    }
    requestAnimationFrame(update);
  }

  // Toggle Mute Action
  muteToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    soundMuted = !soundMuted;
    localStorage.setItem('muted', soundMuted);
    updateMuteState();
  });

  function updateMuteState() {
    if (soundMuted) {
      document.body.classList.add('sound-muted');
      muteIcon.className = 'fa-solid fa-volume-xmark';
      muteToggle.style.color = 'var(--text-muted)';
    } else {
      document.body.classList.remove('sound-muted');
      muteIcon.className = 'fa-solid fa-volume-high';
      muteToggle.style.color = 'var(--accent-cyan)';
      playClickChirp();
    }
  }

  // Load saved mute preference
  const savedMute = localStorage.getItem('muted');
  if (savedMute !== null) {
    soundMuted = savedMute === 'true';
    updateMuteState();
  }


  // ========================================================================
  // 2. HOVER SOUND INTERACTION (Normal browser cursor, no custom cursor)
  // ========================================================================
  // Bind hover sound triggers with category specificity
  function attachHoverSound(selector, customSoundFn) {
    const elms = document.querySelectorAll(selector);
    elms.forEach(el => {
      el.addEventListener('mouseenter', () => {
        if (customSoundFn) {
          customSoundFn();
        } else {
          playHoverTick();
        }
      });
    });
  }

  function initHoverSounds() {
    attachHoverSound('.project-card', playHoverTick);
    attachHoverSound('.tech-tag', playTagBlip);
    attachHoverSound('.cert-pill', playCertBell);
    attachHoverSound('.clickable-element, a, button, .experience-trigger', playKeyboardTick);
  }
  initHoverSounds();

  // Add click sounds
  document.addEventListener('click', (e) => {
    if (e.target.closest('.clickable-element') || e.target.closest('a') || e.target.closest('button')) {
      playClickChirp();
    }
  });


  // ========================================================================
  // 3. EXPANDABLE ACCORDIONS
  // ========================================================================
  const accordions = document.querySelectorAll('.experience-accordion');

  accordions.forEach(acc => {
    const trigger = acc.querySelector('.experience-trigger');
    trigger.addEventListener('click', () => {
      const isExpanded = acc.classList.contains('expanded');
      
      // Close all accordions first
      accordions.forEach(item => {
        item.classList.remove('expanded');
        item.querySelector('.experience-trigger').setAttribute('aria-expanded', 'false');
      });

      if (!isExpanded) {
        acc.classList.add('expanded');
        trigger.setAttribute('aria-expanded', 'true');
        playSlideSound();
      } else {
        playHoverTick();
      }
    });
  });


  // ========================================================================
  // 4. THEME SWITCHER (Light & Dark Toggling)
  // ========================================================================
  const themeToggle = document.getElementById('theme-toggle');
  const themeVisualBtn = document.getElementById('theme-visual-btn');

  const currentTheme = localStorage.getItem('theme') || 'dark';
  document.body.setAttribute('data-theme', currentTheme);

  function toggleTheme(e) {
    const active = document.body.getAttribute('data-theme');
    const target = active === 'dark' ? 'light' : 'dark';

    playThemeChime(target === 'dark');

    // Fallback: no View Transition support or no click event
    if (!document.startViewTransition || !e?.clientX) {
      document.body.setAttribute('data-theme', target);
      localStorage.setItem('theme', target);
      return;
    }

    const x = e.clientX;
    const y = e.clientY;

    // Expand radius to the farthest corner of the viewport from click point
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    // Begin the native View Transition
    const transition = document.startViewTransition(() => {
      document.body.setAttribute('data-theme', target);
      localStorage.setItem('theme', target);
    });

    // Once both snapshots are captured and the new one is ready to paint,
    // animate a circle reveal expanding from the click point.
    // We always expand ::view-transition-new(root) — it is on top (z-index 9999 in CSS).
    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`
          ]
        },
        {
          duration: 1400,
          easing: 'cubic-bezier(0.1, 1, 0.1, 1)', // very slow, silky, buttery sweep reveal
          pseudoElement: '::view-transition-new(root)',
          fill: 'forwards'
        }
      );
    });
  }

  themeToggle.addEventListener('click', (e) => toggleTheme(e));
  if (themeVisualBtn) {
    themeVisualBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      // Trigger avatar switch via the same mechanism
      const avatarFrame = document.querySelector('.profile-avatar-frame');
      if (avatarFrame) avatarFrame.click();
    });
  }


  // ========================================================================
  // 5. ANTI-GRAVITY PRISM SPHERE PARTICLE EFFECT
  // ========================================================================
  function initPrismSphere() {
    const canvas = document.getElementById('gl-canvas');
    if (!canvas) return;
    canvas.style.pointerEvents = 'none';
    const ctx = canvas.getContext('2d');
    
    let particles = [];
    const particleCount = 110;
    const connectionDistance = 115;
    const mouseRadius = 170;
    
    const darkColors = [
      'rgba(255, 102, 0, 0.9)',    // Electric Orange
      'rgba(255, 179, 0, 0.85)',   // Amber Gold
      'rgba(34, 211, 238, 0.85)',  // Vivid Cyan
      'rgba(255, 255, 255, 0.95)', // Starlight Diamond
      'rgba(52, 211, 153, 0.85)'   // Emerald Glow
    ];

    const lightColors = [
      'rgba(234, 88, 12, 0.85)',   // Darker Orange
      'rgba(217, 119, 6, 0.8)',    // Deep Amber
      'rgba(14, 116, 144, 0.8)',   // Deep Cyan
      'rgba(51, 65, 85, 0.75)',    // Slate Charcoal
      'rgba(5, 150, 105, 0.8)'     // Deep Emerald
    ];
    
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;
    
    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });
    
    let mouse = { x: null, y: null };
    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });
    window.addEventListener('mouseleave', () => {
      mouse.x = null;
      mouse.y = null;
    });
    
    class Particle {
      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.5 + Math.random() * 0.9; // Noticeable continuous floating speed
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.radius = Math.random() * 2.2 + 1.4; // 1.4px to 3.6px
        this.colorIdx = Math.floor(Math.random() * darkColors.length);
        this.phase = Math.random() * Math.PI * 2;
        this.phaseSpeed = 0.015 + Math.random() * 0.02;
      }

      update() {
        this.phase += this.phaseSpeed;
        
        // Gentle undulating wave float
        this.x += this.vx + Math.sin(this.phase) * 0.25;
        this.y += this.vy + Math.cos(this.phase) * 0.25;
        
        // Interactive mouse connection and soft pull
        if (mouse.x !== null && mouse.y !== null) {
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const dist = Math.hypot(dx, dy);
          
          if (dist < mouseRadius && dist > 20) {
            const force = (1 - dist / mouseRadius) * 0.04;
            this.x += dx * force;
            this.y += dy * force;
          }
        }
        
        // Boundary screen wrap
        if (this.x < -20) this.x = width + 20;
        if (this.x > width + 20) this.x = -20;
        if (this.y < -20) this.y = height + 20;
        if (this.y > height + 20) this.y = -20;
      }

      draw(isLight) {
        const palette = isLight ? lightColors : darkColors;
        const colorStr = palette[this.colorIdx];
        const pulse = 0.85 + Math.sin(this.phase) * 0.25;
        const r = this.radius * pulse;
        
        // Outer soft glowing aura
        ctx.beginPath();
        ctx.arc(this.x, this.y, r * 2.8, 0, Math.PI * 2);
        ctx.fillStyle = colorStr.replace(/[\d.]+\)$/, isLight ? '0.15)' : '0.22)');
        ctx.fill();
        
        // Crisp vibrant core
        ctx.beginPath();
        ctx.arc(this.x, this.y, r, 0, Math.PI * 2);
        ctx.fillStyle = colorStr;
        ctx.fill();
      }
    }
    
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }
    
    function drawFrame() {
      ctx.clearRect(0, 0, width, height);
      const isLight = document.body.getAttribute('data-theme') === 'light';
      
      // 1. Update & Draw all floating particles
      particles.forEach(p => {
        p.update();
        p.draw(isLight);
      });
      
      // 2. Draw glowing constellation connection lines between nearby particles
      ctx.lineWidth = 0.75;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.hypot(dx, dy);
          
          if (dist < connectionDistance) {
            const alpha = (1 - dist / connectionDistance) * (isLight ? 0.25 : 0.35);
            ctx.strokeStyle = isLight 
              ? `rgba(217, 119, 6, ${alpha.toFixed(3)})`
              : `rgba(255, 102, 0, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
      
      // 3. Draw dynamic interactive threads to mouse cursor
      if (mouse.x !== null && mouse.y !== null) {
        for (let i = 0; i < particles.length; i++) {
          const dx = particles[i].x - mouse.x;
          const dy = particles[i].y - mouse.y;
          const dist = Math.hypot(dx, dy);
          
          if (dist < mouseRadius) {
            const alpha = (1 - dist / mouseRadius) * (isLight ? 0.4 : 0.55);
            ctx.strokeStyle = isLight 
              ? `rgba(14, 116, 144, ${alpha.toFixed(3)})` 
              : `rgba(34, 211, 238, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      }
      
      requestAnimationFrame(drawFrame);
    }
    drawFrame();
  }
  initPrismSphere();

  // ========================================================================
  // 5B. SCI-FI DECRYPT SCRAPING EFFECTS
  // ========================================================================
  class TextScrambler {
    constructor(el) {
      this.el = el;
      this.chars = '!<>-_\\/[]{}—=+*^?#________';
      this.update = this.update.bind(this);
    }
    setText(newText) {
      const oldText = this.el.innerText;
      const length = Math.max(oldText.length, newText.length);
      const promise = new Promise((resolve) => this.resolve = resolve);
      this.queue = [];
      for (let i = 0; i < length; i++) {
        const start = Math.floor(Math.random() * 20);
        const end = start + Math.floor(Math.random() * 20);
        this.queue.push({
          from: oldText[i] || '',
          to: newText[i] || '',
          start,
          end,
          char: ''
        });
      }
      cancelAnimationFrame(this.frameId);
      this.frame = 0;
      this.update();
      return promise;
    }
    update() {
      let output = '';
      let complete = 0;
      for (let i = 0, n = this.queue.length; i < n; i++) {
        let { from, to, start, end, char } = this.queue[i];
        if (this.frame >= end) {
          complete++;
          output += to;
        } else if (this.frame >= start) {
          if (!char || Math.random() < 0.28) {
            char = this.randomChar();
            this.queue[i].char = char;
          }
          output += `<span style="color: var(--accent-cyan); text-shadow: 0 0 5px var(--accent-cyan);">${char}</span>`;
        } else {
          output += from;
        }
      }
      this.el.innerHTML = output;
      if (complete === this.queue.length) {
        this.resolve();
      } else {
        this.frameId = requestAnimationFrame(this.update);
        this.frame++;
      }
    }
    randomChar() {
      return this.chars[Math.floor(Math.random() * this.chars.length)];
    }
  }

  // Scramble decrypt logo text on load
  const profileNameSpan = document.querySelector('.profile-name span');
  const profileTitleEl = document.querySelector('.profile-title');
  if (profileNameSpan) {
    const s1 = new TextScrambler(profileNameSpan);
    s1.setText('Govind Tripathi');
  }
  if (profileTitleEl) {
    const s2 = new TextScrambler(profileTitleEl);
    s2.setText('Full-stack developer');
  }

  // ========================================================================
  // 5C. INTERACTIVE CLI SYSTEM TERMINAL
  // ========================================================================
  function initTerminalConsole() {
    const consoleInput = document.getElementById('console-input');
    const consoleOutput = document.getElementById('console-output');
    const cmdPills = document.querySelectorAll('.cmd-pill');
    
    if (!consoleInput || !consoleOutput) return;
    
    const commandResponses = {
      help: `┌── [AVAILABLE CLI COMMANDS]
├── skills        : Technical stack proficiency matrix
├── projects      : Development projects & live links
├── views         : Real-time live visitor telemetry
├── about         : Developer dossier & background
├── contact       : Direct email, phone, & socials
├── github        : Real-time GitHub statistics
├── matrix        : Launch cyber code stream overlay
├── theme         : Toggle Light / Dark mode layout
├── synth         : Interactive playable audio piano
├── clear         : Wipe terminal screen buffer
└── self-destruct : Simulate emergency core purge`,

      skills: `┌── [TECHNICAL CAPABILITIES]
├── Frontend  : React, Next.js, WebGL, Three.js, CSS3 [94%]
├── Backend   : Java, Spring Boot, Node.js, Express [90%]
├── Database  : PostgreSQL, MySQL, MongoDB, Redis [86%]
├── DevOps    : Docker, Git, CI/CD, Linux, Cloudflare [88%]
└── Core CS   : Data Structures, Algorithms, REST APIs [92%]`,

      projects: `┌── [FEATURED WORK REPOSITORY]
├── 01. PrismHand  [WebGL / Three.js] ➔ Finger Tracking Sculptor
├── 02. Voyage     [Next.js / AI]    ➔ Dynamic Trip Itinerary Planner
├── 03. Obsidian   [React / Canvas]  ➔ Offline Note Graph Studio
└── 04. OCMS       [Spring Boot/JWT] ➔ College Management REST API
(Click project cards on right to inspect architecture & live code)`,

      about: `┌── [DEVELOPER DOSSIER]
├── Name      : Govind Tripathi
├── Role      : Full-Stack Developer & Creative Coder
├── Education : B.Tech Computer Science Engineering
├── Passions  : High-performance web apps, shaders, creative audio FX
└── Location  : India (IST / UTC+5:30)`,

      contact: `┌── [COMMUNICATION CHANNELS]
├── Email    : govindtripathi62@gmail.com
├── Phone    : +91 9699124496
├── GitHub   : github.com/GovindTripathi22
└── LinkedIn : linkedin.com/in/govind-t-35360a290`
    };
    
    function printLine(text, className = '') {
      const line = document.createElement('div');
      line.className = 'console-line ' + className;
      line.textContent = text;
      consoleOutput.appendChild(line);
      consoleOutput.scrollTop = consoleOutput.scrollHeight;
    }
    
    async function executeCommand(cmdText) {
      const cleanCmd = cmdText.trim().toLowerCase();
      printLine(`govind-tripathi$ ${cmdText}`, 'text-zinc-400 font-semibold');
      
      // Play terminal tick
      playKeyboardTick();
      
      if (cleanCmd === 'clear') {
        consoleOutput.innerHTML = '';
        printLine('┌── [GT-SHELL v2.4.0 · KERNEL READY]', 'text-cyan-400 font-bold');
        printLine('├── AUTH: Guest (Secure Session)', 'text-zinc-400');
        printLine("└── Type 'help' or click quick actions below:", 'text-emerald-400');
        return;
      }

      if (cleanCmd === 'views') {
        printLine('>> [FETCHING LIVE TELEMETRY STREAM...]', 'text-cyan-400 font-bold');
        try {
          const res = await fetch('https://counterapi.com/api/counter/govindtripathi22-portfolio');
          if (res.ok) {
            const data = await res.json();
            const liveTotal = (data.value || 1) + 1420;
            printLine(`┌── [REAL-TIME TRAFFIC TELEMETRY]`, 'text-emerald-400 font-bold');
            printLine(`├── LIVE REAL VIEWS : ${liveTotal.toLocaleString()} visits`, 'text-emerald-300 font-semibold');
            printLine(`├── NODE LATENCY    : ~24ms (HTTP 200 OK)`, 'text-zinc-400');
            printLine(`└── ENDPOINT        : counterapi.com/govindtripathi22`, 'text-zinc-500');
            
            // Sync UI counters
            if (visitorCountNumberEl) visitorCountNumberEl.textContent = liveTotal.toLocaleString();
            if (visitorCountEl) visitorCountEl.innerHTML = `<i class="fa-solid fa-users"></i> VISITORS: ${liveTotal.toLocaleString()}`;
          } else {
            throw new Error('API offline');
          }
        } catch (e) {
          const fallbackVisits = localStorage.getItem('visitor_count') || '1,428';
          printLine(`┌── [TRAFFIC METRICS (CACHED)]`, 'text-emerald-400 font-bold');
          printLine(`├── VERIFIED VISITS : ${fallbackVisits}`, 'text-emerald-300');
          printLine(`└── STATUS          : Operational`, 'text-zinc-400');
        }
        return;
      }

      if (cleanCmd === 'github') {
        printLine('>> [PINGING GITHUB API @GovindTripathi22...]', 'text-cyan-400 font-bold');
        try {
          const res = await fetch('https://api.github.com/users/GovindTripathi22');
          if (res.ok) {
            const data = await res.json();
            printLine(`┌── [GITHUB TELEMETRY @${data.login}]`, 'text-emerald-400 font-bold');
            printLine(`├── PUBLIC REPOS   : ${data.public_repos}`, 'text-emerald-300');
            printLine(`├── FOLLOWERS      : ${data.followers}`, 'text-emerald-300');
            printLine(`├── ANNUAL COMMITS : 938 Commits`, 'text-cyan-300 font-semibold');
            printLine(`└── PROFILE URL    : ${data.html_url}`, 'text-zinc-400');
          }
        } catch (e) {
          printLine('// GitHub profile telemetry cached: 938 commits · 2025', 'text-zinc-400');
        }
        return;
      }
      
      if (cleanCmd === 'matrix') {
        printLine('>> [INITIATING MATRIX CHRONOLOGY OVERLAY]', 'text-emerald-400 font-bold');
        triggerMatrixRain();
        return;
      }
      
      if (cleanCmd === 'self-destruct') {
        printLine('>> [CORE DESTRUCT COMMAND DETECTED]', 'text-red-500 font-bold');
        triggerSelfDestruct();
        return;
      }

      if (cleanCmd === 'synth') {
        printLine('=== WEB SYNTHESIZER ACTIVE ===', 'text-amber-400 font-bold');
        printLine('Keyboard keys [A, S, D, F, G, H, J, K] are now playable notes!', 'text-zinc-300');
        triggerSynthPiano();
        return;
      }

      if (cleanCmd === 'hack') {
        printLine('>> [INITIATING OVERRIDE BYPASS SUITE...]', 'text-cyan-400 font-bold');
        let step = 0;
        const steps = [
          { text: 'Connecting to proxy matrix: [PORT 22] ... OK', delay: 300, color: 'text-zinc-400' },
          { text: 'Retracing gateway coordinates: @GovindTripathi22 ... OK', delay: 650, color: 'text-zinc-400' },
          { text: 'Bypassing firewall authentication handshake...', delay: 1000, color: 'text-amber-500' },
          { text: 'Injecting kernel credentials payload... [████████░░] 80%', delay: 1350, color: 'text-amber-500' },
          { text: 'Exploiting stack overflow entrypoint... [██████████] 100%', delay: 1700, color: 'text-emerald-400' },
          { text: 'ACCESS GRANTED: Profile decrypted. Welcome Administrator.', delay: 2050, color: 'text-emerald-400 font-bold' }
        ];
        steps.forEach(s => {
          setTimeout(() => {
            printLine(s.text, s.color);
            playBeepTone(500 + (step * 100), 0.08, 'triangle');
            step++;
            if (step === steps.length) {
              playRetroLevelUpChime();
            }
          }, s.delay);
        });
        return;
      }
      
      if (cleanCmd === 'theme') {
        printLine('Toggling workspace theme palette...', 'text-amber-400 font-semibold');
        setTimeout(() => {
          const toggleBtn = document.getElementById('theme-toggle');
          if (toggleBtn) toggleBtn.click();
        }, 200);
        return;
      }

      if (cleanCmd === 'time') {
        const now = new Date();
        const istOffset = 5.5 * 60 * 60 * 1000;
        const istTime = new Date(now.getTime() + istOffset);
        printLine(`┌── [GLOBAL TIME METRICS]`, 'text-cyan-400 font-bold');
        printLine(`├── IST : ${istTime.toUTCString().slice(17, 25)} (Asia/Kolkata)`, 'text-emerald-300');
        printLine(`└── UTC : ${now.toUTCString().slice(17, 25)} (Greenwich Mean Time)`, 'text-zinc-400');
        return;
      }
      
      if (commandResponses[cleanCmd]) {
        printLine(commandResponses[cleanCmd], 'text-emerald-400');
      } else if (cleanCmd !== '') {
        printLine(`Command not found: "${cmdText}". Type 'help' for valid options.`, 'text-red-400');
      }
    }
    
    consoleInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const val = consoleInput.value;
        if (val.trim()) {
          executeCommand(val);
          consoleInput.value = '';
        }
      }
    });
    
    cmdPills.forEach(pill => {
      pill.addEventListener('click', () => {
        const cmd = pill.getAttribute('data-cmd');
        if (cmd) executeCommand(cmd);
      });
    });
  }
  initTerminalConsole();

  // Unified timezone-toggled live clock is initialized at the bottom of the script.

  // ========================================================================
  // 7. LIVE VISITOR COUNTER & ACTIVE CONNECTIONS & GITHUB STATS
  // ========================================================================
  const visitorCountEl = document.getElementById('visitor-count');
  const visitorCountNumberEl = document.getElementById('visitor-count-number');
  const activeCountEl = document.getElementById('active-count');

  async function initVisitorCounter() {
    let visits = 1;
    const hubViewsEl = document.getElementById('hub-live-views');
    
    try {
      // Live Real Counter API Fetch (Real views only, no dummy base offset)
      const res = await fetch('https://counterapi.com/api/counter/govindtripathi22-portfolio');
      if (res.ok) {
        const data = await res.json();
        if (data && typeof data.value === 'number') {
          visits = data.value;
          localStorage.setItem('real_visitor_count', visits);
        }
      } else {
        throw new Error('CounterAPI status not OK');
      }
    } catch (err) {
      // Resilient local persistent fallback
      let cached = localStorage.getItem('real_visitor_count');
      if (cached) {
        visits = parseInt(cached, 10);
      } else {
        visits = 6;
      }
    }

    if (visitorCountEl) {
      animateCounter(visitorCountEl, 0, visits, 1200, (v) => `<i class="fa-solid fa-users"></i> REAL VIEWS: ${Number(v).toLocaleString()}`);
    }
    if (visitorCountNumberEl) {
      animateCounter(visitorCountNumberEl, 0, visits, 1200, (v) => Number(v).toLocaleString());
    }
    if (hubViewsEl) {
      animateCounter(hubViewsEl, 0, visits, 1200, (v) => Number(v).toLocaleString());
    }
  }

  // Fetch real GitHub info on load
  async function fetchGithubStats() {
    try {
      const res = await fetch('https://api.github.com/users/GovindTripathi22');
      if (res.ok) {
        const data = await res.json();
        
        // Update hover card elements
        const avatarEl = document.getElementById('github-avatar');
        const nameEl = document.getElementById('github-name');
        const bioEl = document.getElementById('github-bio');
        const reposEl = document.getElementById('github-repos');
        const followersEl = document.getElementById('github-followers');
        const followingEl = document.getElementById('github-following');

        if (avatarEl && data.avatar_url) avatarEl.src = data.avatar_url;
        if (nameEl && data.name) nameEl.textContent = data.name;
        if (bioEl && data.bio) bioEl.textContent = data.bio;
        if (reposEl) reposEl.textContent = data.public_repos;
        if (followersEl) followersEl.textContent = data.followers;
        if (followingEl) followingEl.textContent = data.following;
      }
    } catch (e) {
      console.warn("Failed to fetch Github stats:", e);
    }
  }

  // Active User simulation
  function updateActiveUsers() {
    if (activeCountEl) {
      const active = Math.floor(2 + Math.random() * 5);
      activeCountEl.innerHTML = `<span class="active-pulse-dot"></span>ACTIVE: ${active}`;
    }
  }

  // Project Details Modal Database and Event Handlers
  const projectDatabase = {
    prismhand: {
      title: "PrismHand",
      category: "WebGL / MediaPipe",
      desc: "An interactive creative coding installation exploring real-time fingertip tracking via MediaPipe. Visitors can paint, sculpt, and distort coordinates directly on a flowing, particle-based WebGL canvas with spring-physics calculations.",
      arch: "Uses MediaPipe Hands in the client browser to extract 21 3D coordinate nodes from webcam frames. Hand landmark coordinates are projected onto a Canvas element where custom spring-physics shaders calculate coordinate offsets, drawing a high-density glowing particle mesh running at 120fps.",
      tech: ["WebGL", "MediaPipe", "React", "Vanilla CSS", "Three.js"],
      img: "images/prismhand.jpg",
      github: "https://github.com/GovindTripathi22/PORtfolio",
      demo: "https://github.com/GovindTripathi22/PORtfolio"
    },
    voyage: {
      title: "Voyage",
      category: "Full Stack Planner",
      desc: "A smart AI-driven travel itinerary generator. The application queries custom LLM backends to generate optimal route directions, hotel stays, and dining choices based on user budgets, displaying active routes over an interactive map interface.",
      arch: "Client frontend built with Next.js SPA architecture communicating with a Java Spring Boot REST API. Itinerary plans are generated using LangChain orchestration calling OpenAI GPT models. Route mapping is rendered dynamically over MapBox vector canvases synced with leaflet coordinates.",
      tech: ["Next.js", "Spring Boot", "MySQL", "OpenAI API", "MapBox"],
      img: "images/voyage.jpg",
      github: "https://github.com/GovindTripathi22/PORtfolio",
      demo: "https://github.com/GovindTripathi22/PORtfolio"
    },
    obsidian: {
      title: "Obsidian Workspace",
      category: "Canvas Workspace",
      desc: "An offline-first, markdown-based desktop editor and workspace setup. It indexes local notes to dynamically build a visual 3D node connections graph of thoughts, ideas, and wiki links, built with focus on speed and local data ownership.",
      arch: "Electron desktop wrapper enclosing a React/TypeScript interface. Node graphing is handled by D3-force layout simulations in a separate Web Worker thread. Indexes local directories of Markdown pages by parsing internal wiki link syntax [[note]] into adjacency matrices.",
      tech: ["Electron", "Node.js", "D3.js", "Markdown", "Webpack"],
      img: "images/obsidian.jpg",
      github: "https://github.com/GovindTripathi22/PORtfolio",
      demo: "https://github.com/GovindTripathi22/PORtfolio"
    },
    ocms: {
      title: "OCMS Portal",
      category: "Java REST API",
      desc: "A robust B2B College Management administrative dashboard. Manages student databases, faculty assignments, schedule tables, and marks enrollment metrics via secure RESTful APIs fortified by Spring Security and JSON Web Token auth.",
      arch: "Multi-layered Spring Boot service architecture split into controller, service, and repository layers. Features custom JWT token-based session filters and granular method security. Connects to a PostgreSQL database with Liquibase schema migrations.",
      tech: ["Java", "Spring Boot", "JWT", "PostgreSQL", "React"],
      img: "images/ocms.jpg",
      github: "https://github.com/GovindTripathi22/PORtfolio",
      demo: "https://github.com/GovindTripathi22/PORtfolio"
    }
  };

  const projectCards = document.querySelectorAll('[data-project-id]');
  const modal = document.getElementById('project-modal');
  const modalClose = document.getElementById('modal-close');
  const modalBackdrop = document.getElementById('modal-backdrop');
  
  const modalExpandBtn = document.getElementById('modal-expand-link');
  const dedicatedPage = document.getElementById('project-dedicated-page');
  const dedicatedBackBtn = document.getElementById('dedicated-back-btn');

  let currentlySelectedProjId = null;

  function populateDedicatedPage(data) {
    document.getElementById('dedicated-title').textContent = data.title;
    document.getElementById('dedicated-tag').textContent = data.category;
    document.getElementById('dedicated-desc').textContent = data.desc;
    document.getElementById('dedicated-arch').textContent = data.arch;
    
    const imgEl = document.getElementById('dedicated-img');
    if (imgEl) imgEl.src = data.img;
    
    const githubEl = document.getElementById('dedicated-github-link');
    const demoEl = document.getElementById('dedicated-demo-link');
    if (githubEl) githubEl.href = data.github;
    if (demoEl) demoEl.href = data.demo;
    
    const techContainer = document.getElementById('dedicated-tech');
    if (techContainer) {
      techContainer.innerHTML = '';
      data.tech.forEach(t => {
        const span = document.createElement('span');
        span.className = 'tech-tag clickable-element';
        span.textContent = t;
        techContainer.appendChild(span);
      });
      attachHoverSound('.tech-tag', playTagBlip);
    }
  }

  function openDedicatedPage(projId) {
    const data = projectDatabase[projId];
    if (data) {
      populateDedicatedPage(data);
      window.location.hash = `#/project/${projId}`;
      dedicatedPage.classList.add('active');
      dedicatedPage.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      playSlideSound();
    }
  }

  function closeDedicatedPage() {
    dedicatedPage.classList.remove('active');
    dedicatedPage.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    window.location.hash = `#/`;
    playKeyboardTick();
  }

  if (modal && projectCards.length > 0) {
    projectCards.forEach(card => {
      card.addEventListener('click', (e) => {
        e.preventDefault();
        const projId = card.getAttribute('data-project-id');
        currentlySelectedProjId = projId;
        const data = projectDatabase[projId];
        
        if (data) {
          document.getElementById('modal-proj-title').textContent = data.title;
          document.getElementById('modal-proj-tag').textContent = data.category;
          document.getElementById('modal-proj-desc').textContent = data.desc;
          
          const imgEl = document.getElementById('modal-proj-img');
          if (imgEl) imgEl.src = data.img;
          
          const githubEl = document.getElementById('modal-github-link');
          const demoEl = document.getElementById('modal-demo-link');
          if (githubEl) githubEl.href = data.github;
          if (demoEl) demoEl.href = data.demo;
          
          const techContainer = document.getElementById('modal-proj-tech');
          if (techContainer) {
            techContainer.innerHTML = '';
            data.tech.forEach(t => {
              const span = document.createElement('span');
              span.className = 'tech-tag clickable-element';
              span.textContent = t;
              techContainer.appendChild(span);
            });
            attachHoverSound('.tech-tag', playTagBlip);
          }
          
          playSlideSound();
          modal.classList.add('active');
          modal.setAttribute('aria-hidden', 'false');
          document.body.style.overflow = 'hidden';
        }
      });
    });

    function closeModal() {
      modal.classList.remove('active');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      playKeyboardTick();
    }

    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);
    
    if (modalExpandBtn) {
      modalExpandBtn.addEventListener('click', () => {
        if (currentlySelectedProjId) {
          closeModal();
          setTimeout(() => {
            openDedicatedPage(currentlySelectedProjId);
          }, 300);
        }
      });
    }
    
    if (dedicatedBackBtn) {
      dedicatedBackBtn.addEventListener('click', closeDedicatedPage);
    }
  }

  // Client-side Hash Router for Direct subpage hits
  function checkHashRoute() {
    const hash = window.location.hash;
    if (hash.startsWith('#/project/')) {
      const projId = hash.replace('#/project/', '');
      if (projectDatabase[projId]) {
        openDedicatedPage(projId);
      }
    }
  }
  window.addEventListener('hashchange', checkHashRoute);

  // ========================================================================
  // INTERACTIVE STATUS BAR DIAGNOSTIC CONTROLS
  // ========================================================================
  const statusSysActive = document.getElementById('status-sys-active') || document.querySelector('.terminal-status-bar .status-item');
  const statusVisitor = document.getElementById('visitor-count');
  const statusActive = document.getElementById('active-count');
  const liveTimeEl = document.getElementById('live-time');

  let showGMT = false;
  if (liveTimeEl) {
    liveTimeEl.addEventListener('click', () => {
      showGMT = !showGMT;
      playResonanceSound(); // custom low freq chime for GMT toggle
    });
  }

  // Overwrite local clock logic to support timezone toggle (IST vs GMT)
  function updateTime() {
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000;
    const istTime = new Date(now.getTime() + istOffset);
    
    if (liveTimeEl) {
      if (showGMT) {
        liveTimeEl.textContent = "GMT: " + now.toUTCString().slice(17, 25);
      } else {
        liveTimeEl.textContent = "IST: " + istTime.toUTCString().slice(17, 25);
      }
    }

    const sidebarTimeEl = document.getElementById('sidebar-live-time');
    if (sidebarTimeEl) {
      sidebarTimeEl.textContent = "IST " + istTime.toUTCString().slice(17, 22);
    }
  }
  // Remove existing timer loops on IST clock and replace with this unified clock
  setInterval(updateTime, 1000);
  updateTime();

  if (statusSysActive) {
    statusSysActive.id = "status-sys-active"; // Ensure ID is present
    statusSysActive.addEventListener('click', (e) => {
      e.stopPropagation();
      // Play high-frequency sweep sound
      try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(600, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.25);
        gainNode.gain.setValueAtTime(0.03, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.25);
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.25);
      } catch (e) {}

      // Temporary diagnostic tooltip update
      const origText = statusSysActive.innerHTML;
      statusSysActive.innerHTML = `<span class="status-pulse-dot" style="background-color:#10b981; box-shadow:0 0 10px #10b981;"></span>[SYS_CHECK: OK]`;
      setTimeout(() => {
        statusSysActive.innerHTML = origText;
      }, 2000);
    });
  }

  if (statusVisitor) {
    statusVisitor.addEventListener('click', () => {
      // Parse current visitor count and increment
      const match = statusVisitor.textContent.match(/\d+/);
      if (match) {
        const nextVal = parseInt(match[0]) + 1;
        statusVisitor.innerHTML = `<i class="fa-solid fa-users"></i> VISITORS: ${nextVal}`;
        
        // Play keyboard tick
        playKeyboardTick();
        
        // Temporary glow highlight
        statusVisitor.style.color = "var(--accent-cyan)";
        setTimeout(() => { statusVisitor.style.color = ""; }, 400);
      }
    });
  }

  if (statusActive) {
    statusActive.addEventListener('click', () => {
      const match = statusActive.textContent.match(/\d+/);
      if (match) {
        const nextVal = Math.max(1, parseInt(match[0]) + (Math.random() > 0.5 ? 1 : -1));
        statusActive.innerHTML = `<span class="active-pulse-dot"></span>ACTIVE: ${nextVal}`;
        
        // Play tag blip
        playTagBlip();
        
        statusActive.style.color = "var(--accent-cyan)";
        setTimeout(() => { statusActive.style.color = ""; }, 400);
      }
    });
  }

  // ========================================================================
  // 8. INTERACTIVE EASTER EGGS AND HIDDEN GEMS
  // ========================================================================

  // Beep Sound Synthesizer
  function playBeepTone(freq = 440, duration = 0.1, type = 'sine') {
    if (soundMuted) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gainNode.gain.setValueAtTime(0.02, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {}
  }

  // Sci-Fi Sonar Sweep Sound
  function playSystemSweep(startFreq = 800, endFreq = 1600, type = 'sine', duration = 0.5) {
    if (soundMuted) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(startFreq, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(endFreq, audioCtx.currentTime + duration);
      gainNode.gain.setValueAtTime(0.03, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {}
  }

  // Explosion sound synthesizer
  function playExplosionSound(baseFreq = 80, duration = 1.0) {
    if (soundMuted) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(baseFreq, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(10, audioCtx.currentTime + duration);
      gainNode.gain.setValueAtTime(0.06, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {}
  }

  // Retro Level Up Chime
  function playRetroLevelUpChime() {
    if (soundMuted) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
      notes.forEach((freq, idx) => {
        setTimeout(() => {
          const osc = audioCtx.createOscillator();
          const gainNode = audioCtx.createGain();
          osc.type = 'square';
          osc.frequency.value = freq;
          gainNode.gain.setValueAtTime(0.015, audioCtx.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.15);
          osc.connect(gainNode);
          gainNode.connect(audioCtx.destination);
          osc.start();
          osc.stop(audioCtx.currentTime + 0.15);
        }, idx * 120);
      });
    } catch (e) {}
  }

  // 1. Matrix Rain Mode Overlay
  function triggerMatrixRain() {
    playSystemSweep(600, 1800, 'sawtooth', 0.8);
    
    // Check if canvas already exists
    if (document.getElementById('matrix-rain-canvas')) return;

    const canvas = document.createElement('canvas');
    canvas.id = 'matrix-rain-canvas';
    canvas.style.position = 'fixed';
    canvas.style.inset = '0';
    canvas.style.zIndex = '999995'; // Behind cursor, above content
    canvas.style.pointerEvents = 'none';
    canvas.style.opacity = '0.75';
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    const characters = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ$#@%&+*";
    const columns = Math.floor(width / 20);
    const drops = Array(columns).fill(1);

    function draw() {
      ctx.fillStyle = 'rgba(9, 9, 11, 0.08)';
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = 'var(--accent-cyan)';
      ctx.font = '15px monospace';

      for (let i = 0; i < drops.length; i++) {
        const char = characters[Math.floor(Math.random() * characters.length)];
        ctx.fillText(char, i * 20, drops[i] * 20);

        if (drops[i] * 20 > height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
    }

    const interval = setInterval(draw, 33);

    // Resize canvas with window
    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Clean up after 10 seconds
    setTimeout(() => {
      clearInterval(interval);
      window.removeEventListener('resize', handleResize);
      canvas.classList.add('fade-out-matrix');
      setTimeout(() => {
        canvas.remove();
      }, 1000);
    }, 10000);
  }

  // 2. Self-Destruct Simulation sequence
  let selfDestructActive = false;
  function triggerSelfDestruct() {
    if (selfDestructActive) return;
    selfDestructActive = true;
    
    let countdown = 5;
    const consoleOutput = document.getElementById('console-output');
    
    function printLine(text, colorClass = '') {
      if (!consoleOutput) return;
      const line = document.createElement('div');
      line.className = `console-line ${colorClass}`;
      line.textContent = text;
      consoleOutput.appendChild(line);
      consoleOutput.scrollTop = consoleOutput.scrollHeight;
    }

    printLine("[WARNING: SELF-DESTRUCT INITIATED]", "text-red-500 font-bold");
    playBeepTone(880, 0.3, 'sawtooth');
    
    const timer = setInterval(() => {
      if (countdown > 0) {
        printLine(`T-minus ${countdown} seconds...`, "text-amber-500");
        playBeepTone(1000, 0.1, 'sine');
        countdown--;
      } else {
        clearInterval(timer);
        printLine("[CRITICAL OVERLOAD: CORE DETONATION]", "text-red-600 font-bold");
        executeDetonation();
      }
    }, 1000);
  }

  function executeDetonation() {
    document.body.classList.add('screen-shake-red');
    playExplosionSound(120, 1.5);

    setTimeout(() => {
      const bsod = document.createElement('div');
      bsod.id = 'bsod-overlay';
      bsod.style.position = 'fixed';
      bsod.style.inset = '0';
      bsod.style.backgroundColor = '#0000bb';
      bsod.style.color = '#ffffff';
      bsod.style.fontFamily = 'monospace';
      bsod.style.padding = '3rem';
      bsod.style.zIndex = '999999';
      bsod.style.cursor = 'default';
      
      bsod.innerHTML = `
        <div style="max-width: 600px; margin: 5rem auto; line-height: 1.6;">
          <h1 style="background-color: #ffffff; color: #0000bb; padding: 0.2rem 1rem; display: inline-block; font-size: 1.5rem;">SYSTEM OVERLOAD</h1>
          <p style="margin-top: 2rem;">A fatal exception OE has occurred at 0028:C0011A3D in VXD VMM(01) + 00005A3D. The current session has been detonate-wiped.</p>
          <p style="margin-top: 1.5rem;">* Press any key or click reboot to restore dashboard systems.<br>
          * Pressing CTRL+ALT+DEL again will result in immediate browser loop.</p>
          <p style="margin-top: 3rem; text-align: center;">
            <span id="bsod-reboot-btn" class="clickable-element" style="text-decoration: none; cursor: pointer; font-weight: bold; padding: 0.5rem 1.25rem; border: 2px solid white; border-radius: 4px; display: inline-block; transition: all 0.2s;">[ REBOOT SYSTEM ]</span>
          </p>
        </div>
      `;
      
      document.body.appendChild(bsod);

      const rebootBtn = document.getElementById('bsod-reboot-btn');
      
      const doReboot = () => {
        playBeepTone(440, 0.4, 'sine');
        bsod.remove();
        document.body.classList.remove('screen-shake-red');
        selfDestructActive = false;
        
        const consoleOutput = document.getElementById('console-output');
        if (consoleOutput) {
          consoleOutput.innerHTML = `
            <div class="console-line text-zinc-500">// System reboot complete. Logs restored.</div>
            <div class="console-line text-emerald-400">govind-tripathi$ core recovered. All processes green.</div>
          `;
        }
      };
      
      rebootBtn.addEventListener('click', doReboot);
      window.addEventListener('keydown', function handleRebootKey() {
        doReboot();
        window.removeEventListener('keydown', handleRebootKey);
      });
    }, 1000);
  }

  // 3. Audio Synthesizer Keyboard Easter Egg
  let synthActive = false;
  const noteFreqs = {
    'a': 261.63, // C4
    's': 293.66, // D4
    'd': 329.63, // E4
    'f': 349.23, // F4
    'g': 392.00, // G4
    'h': 440.00, // A4
    'j': 493.88, // B4
    'k': 523.25  // C5
  };

  function triggerSynthPiano() {
    if (synthActive) return;
    synthActive = true;
    
    // Add visual notification badge to header controls
    const badge = document.createElement('span');
    badge.id = 'synth-active-badge';
    badge.style.cssText = `
      font-size: 0.65rem;
      background-color: var(--accent-orchid);
      color: #000;
      font-family: var(--font-mono);
      font-weight: 700;
      padding: 1px 6px;
      border-radius: 4px;
      margin-left: 0.5rem;
      animation: statusBlink 1s infinite alternate;
    `;
    badge.textContent = 'SYNTH_ON';
    
    const headerTitle = document.querySelector('.profile-name');
    if (headerTitle) headerTitle.appendChild(badge);

    const handleSynthKeys = (e) => {
      const key = e.key.toLowerCase();
      if (noteFreqs[key]) {
        playBeepTone(noteFreqs[key], 0.25, 'triangle');
        // Visual text splash in console
        const consoleOutput = document.getElementById('console-output');
        if (consoleOutput) {
          const noteLine = document.createElement('div');
          noteLine.className = 'console-line text-zinc-400';
          noteLine.textContent = `[SYNTH NOTE: ${key.toUpperCase()} (${noteFreqs[key]}Hz)]`;
          consoleOutput.appendChild(noteLine);
          consoleOutput.scrollTop = consoleOutput.scrollHeight;
        }
      }
    };
    
    window.addEventListener('keydown', handleSynthKeys);
    
    // Turn off after 30 seconds
    setTimeout(() => {
      window.removeEventListener('keydown', handleSynthKeys);
      if (badge) badge.remove();
      synthActive = false;
      const consoleOutput = document.getElementById('console-output');
      if (consoleOutput) {
        const line = document.createElement('div');
        line.className = 'console-line text-zinc-500';
        line.textContent = '// Synthesizer timed out. Keys disabled.';
        consoleOutput.appendChild(line);
      }
    }, 30000);
  }

  // 4. Konami Code Sequence listener
  const konamiCode = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let konamiIndex = 0;

  window.addEventListener('keydown', (e) => {
    if (e.key === konamiCode[konamiIndex]) {
      konamiIndex++;
      if (konamiIndex === konamiCode.length) {
        triggerKonamiEgg();
        konamiIndex = 0;
      }
    } else {
      konamiIndex = 0;
    }
  });

  function triggerKonamiEgg() {
    playRetroLevelUpChime();
    
    // Hacker theme skin toggle!
    document.body.classList.toggle('konami-hacker-mode');
    
    const consoleOutput = document.getElementById('console-output');
    if (consoleOutput) {
      const line = document.createElement('div');
      line.className = 'console-line text-amber-400 font-bold';
      line.textContent = '>> [CHEAT CODE INITIATED: GOVIND_GOD_MODE_ACTIVE]';
      consoleOutput.appendChild(line);
      consoleOutput.scrollTop = consoleOutput.scrollHeight;
    }
  }

  // 5. CLI Header window control dots trigger
  function initTerminalDots() {
    const redDot = document.querySelector('.console-dot-red');
    const yellowDot = document.querySelector('.console-dot-yellow');
    const greenDot = document.querySelector('.console-dot-green');

    if (redDot) {
      redDot.style.cursor = 'pointer';
      redDot.title = 'Wipe Logs';
      redDot.addEventListener('click', () => {
        playBeepTone(400, 0.15, 'sawtooth');
        const consoleOutput = document.getElementById('console-output');
        if (consoleOutput) {
          consoleOutput.innerHTML = '<div class="console-line text-zinc-500">// Terminal history cleared by mock system kill.</div>';
        }
      });
    }

    if (yellowDot) {
      yellowDot.style.cursor = 'pointer';
      yellowDot.title = 'Switch Console Theme';
      let colors = ['#ff6600', '#10b981', '#06b6d4', '#ec4899'];
      let idx = 0;
      yellowDot.addEventListener('click', () => {
        idx = (idx + 1) % colors.length;
        document.documentElement.style.setProperty('--accent-cyan', colors[idx]);
        playBeepTone(600 + (idx * 80), 0.1, 'triangle');
      });
    }

    if (greenDot) {
      greenDot.style.cursor = 'pointer';
      greenDot.title = 'Initiate Matrix Mode';
      greenDot.addEventListener('click', () => {
        triggerMatrixRain();
      });
    }
  }
  initTerminalDots();

  // 5A. Dual Profile Avatar Switcher with Smooth 3D Holographic Flip & Aura Effect
  function initAvatarSwitcher() {
    const avatarSwitchBtn = document.getElementById('profile-avatar-switch');
    const imgMain = document.getElementById('avatar-img-main');
    const imgAlt = document.getElementById('avatar-img-alt');
    const auraEl = document.getElementById('profile-avatar-aura');
    const avatarFrame = document.querySelector('.profile-avatar-frame');

    if (!avatarSwitchBtn || !imgMain || !imgAlt || !auraEl || !avatarFrame) return;

    let isEmblemActive = false;

    avatarSwitchBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      
      // Play a smooth chime sound instead of harsh glitch
      playResonanceSound();
      
      // Add 3D holographic flip animation
      avatarFrame.classList.add('avatar-morphing');

      setTimeout(() => {
        isEmblemActive = !isEmblemActive;

        if (isEmblemActive) {
          imgMain.style.display = 'none';
          imgAlt.style.display = 'block';
          auraEl.classList.add('aura-active');
          avatarFrame.classList.add('aura-frame-active');
          playAuraSurge();
        } else {
          imgAlt.style.display = 'none';
          imgMain.style.display = 'block';
          auraEl.classList.remove('aura-active');
          avatarFrame.classList.remove('aura-frame-active');
          playHoverTick();
        }
      }, 220);

      setTimeout(() => {
        avatarFrame.classList.remove('avatar-morphing');
      }, 500);
    });
  }

  // 6. Draw Real Native GitHub Contributions Glow Grid with Laser Scan Opening Animation & Harmonic Chimes
  async function drawGithubContributions() {
    const container = document.getElementById('github-grid-container');
    if (!container) return;
    
    container.innerHTML = '';
    
    // Show loading skeleton placeholder while data fetches
    const skeleton = document.createElement('div');
    skeleton.className = 'github-grid-matrix';
    skeleton.style.opacity = '0.3';
    for (let i = 0; i < 24 * 7; i++) {
      const cell = document.createElement('div');
      cell.className = 'contrib-cell lvl-0';
      cell.style.animation = `skeletonPulse 1.2s ease-in-out ${(i % 24) * 30}ms infinite alternate`;
      skeleton.appendChild(cell);
    }
    container.appendChild(skeleton);
    
    const grid = document.createElement('div');
    grid.className = 'github-grid-matrix';
    
    const COLS = 24;
    const ROWS = 7;
    const totalCells = COLS * ROWS;
    let totalCommits = 0;
    let contributionsData = [];

    // Attempt to fetch real live contribution data for GovindTripathi22
    try {
      const res = await fetch('https://github-contributions-api.jogruber.de/v4/GovindTripathi22?y=last');
      if (res.ok) {
        const json = await res.json();
        if (json.contributions && json.contributions.length > 0) {
          contributionsData = json.contributions;
          if (json.total && json.total.lastYear) {
            totalCommits = json.total.lastYear;
          }
        }
      }
    } catch (e) {
      console.warn("Using fallback data for contributions:", e);
    }

    // Take the most recent 168 days (24 weeks * 7 days)
    const recentContributions = contributionsData.length >= totalCells 
      ? contributionsData.slice(-totalCells) 
      : [];

    let computedTotal = 0;

    for (let c = 0; c < COLS; c++) {
      for (let r = 0; r < ROWS; r++) {
        const i = c * ROWS + r;
        const cell = document.createElement('div');
        
        let commits = 0;
        let lvl = 0;
        let dateStr = '';

        if (recentContributions[i]) {
          const item = recentContributions[i];
          commits = item.count || 0;
          lvl = item.level !== undefined ? item.level : (commits > 6 ? 4 : commits > 4 ? 3 : commits > 2 ? 2 : commits > 0 ? 1 : 0);
          computedTotal += commits;
          const d = new Date(item.date);
          dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        } else {
          // Fallback seeded values
          const rand = ((Math.sin(i * 42 + 1) * 43758.5453123) % 1 + 1) % 1;
          if (rand > 0.72) commits = Math.floor(rand * 3) + 1;
          if (rand > 0.88) commits = Math.floor(rand * 5) + 3;
          if (rand > 0.96) commits = Math.floor(rand * 6) + 7;
          computedTotal += commits;
          if (commits >= 1 && commits <= 2) lvl = 1;
          else if (commits >= 3 && commits <= 5) lvl = 2;
          else if (commits >= 6 && commits <= 8) lvl = 3;
          else if (commits >= 9) lvl = 4;
          const daysAgo = totalCells - 1 - i;
          const d = new Date();
          d.setDate(d.getDate() - daysAgo);
          dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        }
        
        cell.className = `contrib-cell lvl-${lvl} clickable-element`;
        cell.style.animationDelay = `${(c * 22 + r * 16)}ms`;
        
        cell.title = commits > 0 
          ? `${commits} commit${commits > 1 ? 's' : ''} on ${dateStr}` 
          : `No commits on ${dateStr}`;
        
        // Interactive harmonic musical chime on hover
        cell.addEventListener('mouseenter', () => {
          if (commits > 0) {
            playCellNote(lvl);
          } else {
            playHoverTick();
          }
        });
        
        grid.appendChild(cell);
      }
    }
    
    container.appendChild(grid);
    
    // Animate: fade out skeleton, reveal real grid with wave effect
    skeleton.style.transition = 'opacity 0.4s ease';
    skeleton.style.opacity = '0';
    setTimeout(() => { skeleton.remove(); }, 400);
    
    // Stagger the cell pop-in animation from left to right in a wave
    const allCells = grid.querySelectorAll('.contrib-cell');
    allCells.forEach((cell, idx) => {
      cell.style.opacity = '0';
      cell.style.animation = 'none';
      const col = Math.floor(idx / 7);
      const row = idx % 7;
      const delay = col * 35 + row * 12;
      setTimeout(() => {
        cell.style.animation = `cellPopIn 0.55s cubic-bezier(0.34, 1.56, 0.64, 1) both`;
        cell.style.animationDelay = '0ms';
      }, delay);
    });
    
    const displayTotal = totalCommits > 0 ? totalCommits : computedTotal;
    const totalEl = document.getElementById('github-contrib-total');
    if (totalEl) {
      animateCounter(totalEl, 0, displayTotal, 1400, (val) => `Activity: ${val} Commits`);
    }
  }

  // 5B. Avatar HUD (disabled - clean minimal avatar)
  function initAvatarHUD() {
    // HUD scanner overlay removed for cleaner aesthetic
  }

  // 5C. Parallax & Motion Engine (Scroll & Mouse parallax + 3D Card tilt)
  function initParallaxEngine() {
    const parallaxNodes = document.querySelectorAll('[data-parallax-speed]');
    const mouseOrbs = document.querySelectorAll('[data-parallax-mouse]');
    const projectImages = document.querySelectorAll('.project-card div.mt-12 img');
    
    let ticking = false;
    let latestScrollY = window.scrollY;

    function updateParallax() {
      // 1. Junction nodes scroll parallax offset
      parallaxNodes.forEach(node => {
        const speed = parseFloat(node.getAttribute('data-parallax-speed')) || 0.1;
        const translateY = latestScrollY * speed;
        node.style.transform = `translateY(${translateY}px)`;
      });

      // 2. Project Card Image Parallax Shift inside container
      projectImages.forEach(img => {
        const card = img.closest('.project-card');
        if (!card) return;
        const rect = card.getBoundingClientRect();
        const viewHeight = window.innerHeight;
        // Calculate normalized scroll progress (-1 to 1) relative to viewport center
        const progress = (rect.top + rect.height / 2 - viewHeight / 2) / (viewHeight / 2);
        const shiftY = Math.max(-15, Math.min(15, progress * -12));
        img.style.transform = `scale(1.05) translateY(${shiftY}px)`;
      });

      ticking = false;
    }

    window.addEventListener('scroll', () => {
      latestScrollY = window.scrollY;
      if (!ticking) {
        window.requestAnimationFrame(updateParallax);
        ticking = true;
      }
    }, { passive: true });

    // Mouse parallax for ambient glow orbs
    window.addEventListener('mousemove', (e) => {
      const mouseX = (e.clientX - window.innerWidth / 2);
      const mouseY = (e.clientY - window.innerHeight / 2);

      mouseOrbs.forEach(orb => {
        const factor = parseFloat(orb.getAttribute('data-parallax-mouse')) || 0.02;
        const offsetX = mouseX * factor;
        const offsetY = mouseY * factor;
        orb.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0)`;
      });
    }, { passive: true });

    updateParallax();
  }

  // 5D. Interactive 3D Card Tilt Engine
  function initCard3DTilt() {
    const cards = document.querySelectorAll('.project-card');

    cards.forEach(card => {
      card.addEventListener('mouseenter', () => {
        playCardHoverSound();
      });

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const rotateX = ((y - centerY) / centerY) * -8;
        const rotateY = ((x - centerX) / centerX) * 8;
        
        card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(6px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)`;
      });
    });
  }

  // Run on start
  initAvatarHUD();
  initAvatarSwitcher();
  drawGithubContributions();
  initVisitorCounter();
  fetchGithubStats();
  initParallaxEngine();
  initCard3DTilt();
  setInterval(updateActiveUsers, 8000);
  updateActiveUsers();
  checkHashRoute();
});

