(function () {
  const saved = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  document.body.setAttribute('data-theme', saved);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', saved === 'dark' ? '#111214' : '#EAE7E1');

  const toggle = document.getElementById('theme-toggle');
  function apply(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#111214' : '#EAE7E1');
  }

  toggle?.addEventListener('click', (e) => {
    const next = document.body.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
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
        {
          clipPath: [
            `circle(0px at ${e.clientX}px ${e.clientY}px)`,
            `circle(${r}px at ${e.clientX}px ${e.clientY}px)`
          ]
        },
        {
          duration: 400,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)',
          fill: 'forwards'
        }
      );
    });
  });

  const obs = new IntersectionObserver(
    (entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add('is-visible');
    }),
    { threshold: 0.08 }
  );
  document.querySelectorAll('[data-reveal]').forEach((el) => obs.observe(el));
})();
