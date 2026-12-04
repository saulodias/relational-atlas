const stack = document.querySelector('.home-stack');
const layers = [...stack.querySelectorAll('[data-pin-layer]')];
const [intro, map] = layers;
const mapView = map.querySelector('.viewport');
const reading = stack.querySelector('.home-reading');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const arrivalRange = { start: .98, end: .79 };
const departureRange = { start: .78, end: .32 };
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

function fadeProgress(top, height, remaining, range) {
  const start = height * range.start;
  // Complete the fade even if the next layer cannot reach the target position.
  const end = Math.max(height * range.end, top - remaining);
  return remaining <= 0 ? 1 : ease((start - top) / Math.max(1, start - end));
}

function fadeContent(layer, progress) {
  const opacity = 1 - progress;
  layer.style.setProperty('--content-opacity', opacity);
  layer.style.setProperty('--content-pointer-events', opacity > .08 ? 'auto' : 'none');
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
  const mapArrival = fadeProgress(mapTop, height, remaining, arrivalRange);
  const readingArrival = fadeProgress(readingBounds.top, height, remaining, arrivalRange);

  intro.style.setProperty('--contour-depth', mapDepth);
  mapView.style.setProperty('--map-depth', mapDepth);
  map.style.setProperty('--arrival', mapArrival);
  reading.style.setProperty('--contour-depth', readingDepth);
  reading.style.setProperty('--arrival', readingArrival);
  fadeContent(intro, fadeProgress(mapTop, height, remaining, departureRange));
  fadeContent(map, fadeProgress(readingBounds.top, height, remaining, departureRange));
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
