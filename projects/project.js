(function () {
  // Inject slim scroll-progress bar cleanly across all 6 case-study pages
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.prepend(bar);

  let raf = 0;
  function updateProgress() {
    raf = 0;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    bar.style.transform = `scaleX(${Math.min(1, Math.max(0, window.scrollY / max)).toFixed(4)})`;
  }
  window.addEventListener('scroll', () => {
    if (!raf) raf = requestAnimationFrame(updateProgress);
  }, { passive: true });
  updateProgress();

  // Staggered scroll reveal observer
  const obs = new IntersectionObserver(
    (entries) => entries.forEach((e, idx) => {
      if (!e.isIntersecting) return;
      e.target.style.transitionDelay = `${Math.min(idx * 60, 180)}ms`;
      e.target.classList.add('is-visible');
      obs.unobserve(e.target);
    }),
    { threshold: 0.08 }
  );
  document.querySelectorAll('[data-reveal]').forEach((el) => obs.observe(el));
})();
