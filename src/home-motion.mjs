const nativeScrollAnimation = CSS.supports('animation-timeline: view()') &&
  CSS.supports('view-timeline-name: --chapter') && CSS.supports('animation-range: cover');

// The same decorative motion on browsers without scroll-driven animations.
if (!nativeScrollAnimation) {
  const chapters = [...document.querySelectorAll('.home-chapter')];
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let frame = 0;

  function update() {
    frame = 0;
    const height = innerHeight;
    const positions = chapters.map(chapter => {
      const rect = chapter.getBoundingClientRect();
      const progress = (height - rect.top) / (height + rect.height);
      return 2 * Math.max(0, Math.min(1, progress)) - 1;
    });
    chapters.forEach((chapter, index) => {
      chapter.style.setProperty('--chapter-position', positions[index].toFixed(3));
    });
  }

  function schedule() {
    if (!frame && motion.matches) frame = requestAnimationFrame(update);
  }

  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  motion.addEventListener('change', schedule);
  schedule();
}
