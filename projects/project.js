/* Shared theme sync + reveal handler for dedicated project case-study pages */
(() => {
  const saved = localStorage.getItem('theme') || 'dark';
  document.body.setAttribute('data-theme', saved);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', saved === 'light' ? '#f6f5f1' : '#050506');

  const btn = document.getElementById('theme-toggle');
  function apply(next) {
    document.body.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    if (meta) meta.setAttribute('content', next === 'light' ? '#f6f5f1' : '#050506');
  }

  btn?.addEventListener('click', (e) => {
    const next = document.body.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    if (!document.startViewTransition || !e.clientX) {
      apply(next);
      return;
    }
    const r = Math.hypot(
      Math.max(e.clientX, window.innerWidth - e.clientX),
      Math.max(e.clientY, window.innerHeight - e.clientY)
    );
    const tr = document.startViewTransition(() => apply(next));
    tr.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${e.clientX}px ${e.clientY}px)`, `circle(${r}px at ${e.clientX}px ${e.clientY}px)`] },
        { duration: 600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)', fill: 'forwards' }
      );
    });
  });

  const obs = new IntersectionObserver(
    (entries) => entries.forEach((en) => { if (en.isIntersecting) en.target.classList.add('is-visible'); }),
    { threshold: 0.08 }
  );
  document.querySelectorAll('[data-reveal]').forEach((el) => obs.observe(el));
})();
