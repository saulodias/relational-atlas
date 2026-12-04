const stack = document.querySelector('.home-stack');
const layers = [...stack.querySelectorAll('[data-pin-layer]')];

function measure(layer) {
  layer.style.setProperty('--layer-height', `${layer.offsetHeight}px`);
}

layers.forEach(measure);
stack.dataset.layered = '';

const layout = new ResizeObserver(entries => {
  for (const entry of entries) measure(entry.target);
});
layers.forEach(layer => layout.observe(layer, { box: 'border-box' }));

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
