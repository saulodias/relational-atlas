const nativeParallax = CSS.supports('animation-timeline: scroll(root block)');
const surface = document.querySelector('.home-surface');
const folds = [...document.querySelectorAll('.home-fold')];
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const clamp = value => Math.max(0, Math.min(1, value));
let frame = 0;

function foldAmount(top, height, remaining) {
  const start = height * 0.94;
  // Unfold fully even if the end of the page arrives before the usual hinge point.
  const travel = Math.max(1, Math.min(height * 0.64, start - top + remaining));
  const open = clamp((start - top) / travel);
  return remaining <= 0 ? 0 : 1 - open * open;
}

function update() {
  frame = 0;
  const root = document.documentElement;
  const height = root.clientHeight;
  const maxScroll = Math.max(0, root.scrollHeight - height);
  const scroll = Math.max(0, Math.min(maxScroll, scrollY));
  const remaining = maxScroll - scroll;
  const angles = folds.map(fold => foldAmount(fold.getBoundingClientRect().top, height, remaining));

  folds.forEach((fold, index) => fold.style.setProperty('--fold', angles[index]));
  if (!nativeParallax) {
    // Match the ranges of the two CSS color fades.
    const progress = scroll / Math.max(1, maxScroll);
    surface.style.setProperty('--violet-opacity', clamp((progress - 0.04) / 0.34));
    surface.style.setProperty('--green-opacity', clamp((progress - 0.62) / 0.38));
    surface.style.setProperty('--art-position', 2 * progress - 1);
  }
}

function schedule() {
  if (!frame && motion.matches) frame = requestAnimationFrame(update);
}

addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', schedule);
motion.addEventListener('change', schedule);
// Filters and region details can change how much of the page is scrollable.
new ResizeObserver(schedule).observe(document.body);
schedule();
