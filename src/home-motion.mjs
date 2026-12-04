const stack = document.querySelector('.home-stack');
const layers = [...stack.querySelectorAll('[data-pin-layer]')];
const [intro, map] = layers;
const mapView = map.querySelector('.viewport');
const reading = stack.querySelector('.home-reading');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
let frame = 0;

function measure(layer) {
  layer.style.setProperty('--layer-height', `${layer.offsetHeight}px`);
}

layers.forEach(measure);
stack.dataset.layered = '';

const layout = new ResizeObserver(entries => {
  for (const entry of entries) measure(entry.target);
  scheduleMotion();
});
layers.forEach(layer => layout.observe(layer, { box: 'border-box' }));
layout.observe(reading, { box: 'border-box' });

function ease(value) {
  const progress = Math.max(0, Math.min(1, value));
  return progress * progress * (3 - 2 * progress);
}

function arrival(top, height, remaining) {
  // Finish the fade even when the last section cannot reach the middle of the screen.
  const start = height * .98;
  const end = Math.max(height * .52, top - remaining);
  return remaining <= 0 ? 1 : ease((start - top) / Math.max(1, start - end));
}

function updateMotion() {
  frame = 0;
  if (!motion.matches) return;

  const root = document.documentElement;
  const height = root.clientHeight;
  const remaining = root.scrollHeight - height - scrollY;
  const mapTop = map.getBoundingClientRect().top;
  const mapBounds = mapView.getBoundingClientRect();
  const readingBounds = reading.getBoundingClientRect();
  const mapDepth = ease((height - mapBounds.top) / (height + mapBounds.height));
  const readingDepth = ease((height - readingBounds.top) / (height + readingBounds.height));

  intro.style.setProperty('--contour-depth', mapDepth);
  mapView.style.setProperty('--map-depth', mapDepth);
  map.style.setProperty('--arrival', arrival(mapTop, height, remaining));
  reading.style.setProperty('--contour-depth', readingDepth);
  reading.style.setProperty('--arrival', arrival(readingBounds.top, height, remaining));
}

function scheduleMotion() {
  if (!frame && motion.matches) frame = requestAnimationFrame(updateMotion);
}

addEventListener('scroll', scheduleMotion, { passive: true });
addEventListener('resize', scheduleMotion);
motion.addEventListener('change', scheduleMotion);
scheduleMotion();

function revealFragment() {
  const target = document.getElementById(location.hash.slice(1));
  const layer = target?.closest('[data-pin-layer]');
  if (!layer || getComputedStyle(layer).position !== 'sticky') return;

  // Find the anchor in normal flow even when its layer is covered on screen.
  stack.removeAttribute('data-layered');
  const bounds = layer.getBoundingClientRect();
  const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
  const anchor = target.getBoundingClientRect().top - margin;
  const pin = Math.max(bounds.top, bounds.bottom - document.documentElement.clientHeight);
  const destination = scrollY + Math.min(anchor, pin);
  stack.dataset.layered = '';
  scrollTo(0, destination);
}

addEventListener('hashchange', revealFragment);
requestAnimationFrame(revealFragment);
