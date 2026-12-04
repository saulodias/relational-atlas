if (!CSS.supports('animation-timeline: scroll(root block)')) {
  const surface = document.querySelector('.home-surface');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let frame = 0;

  // Match the ranges of the two CSS color fades.
  const clamp = value => Math.max(0, Math.min(1, value));

  function update() {
    frame = 0;
    const root = document.documentElement;
    const progress = clamp(scrollY / Math.max(1, root.scrollHeight - root.clientHeight));
    surface.style.setProperty('--violet-opacity', clamp((progress - 0.04) / 0.34));
    surface.style.setProperty('--green-opacity', clamp((progress - 0.62) / 0.38));
    surface.style.setProperty('--art-position', 2 * progress - 1);
  }

  function schedule() {
    if (!frame && motion.matches) frame = requestAnimationFrame(update);
  }

  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  motion.addEventListener('change', schedule);
  // Filters and region details can also change how much of the page is scrollable.
  new ResizeObserver(schedule).observe(document.body);
  schedule();
}
