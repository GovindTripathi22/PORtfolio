(function () {
  const obs = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) e.target.classList.add('is-visible');
    }),
    { threshold: 0.08 }
  );
  document.querySelectorAll('[data-reveal]').forEach((el) => obs.observe(el));
})();
