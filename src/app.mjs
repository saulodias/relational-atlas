import { axes, focuses, regions } from './catalog.mjs';
import { createCube } from './cube.mjs';
import { filterRegions, intersect, toggleComparison, visibleSelection } from './model.mjs';

const filters = document.querySelector('#filters');
const list = document.querySelector('#region-list');
const count = document.querySelector('#catalog-count');
const overview = document.querySelector('#overview');
const details = document.querySelector('#details');
const stageDetail = document.querySelector('#stage-detail-link');
const announcement = document.querySelector('#announcement');
const canvas = document.querySelector('#cube');
const reset = document.querySelector('#reset-view');
const zoomButtons = [...document.querySelectorAll('[data-zoom]')];
const orbitButtons = [...document.querySelectorAll('[data-orbit]')];
const byId = new Map(regions.map(region => [region.id, region]));
const orbit = {
  left: [-.22, 0],
  right: [.22, 0],
  up: [0, -.19],
  down: [0, .19],
};

let focus = 'todos';
let selection = [];
let comparing = false;

const cube = createCube(canvas, select, zoom => {
  zoomButtons[0].disabled = zoom <= .7;
  zoomButtons[1].disabled = zoom >= 1.3;
});

document.querySelector('#axis-legend').innerHTML = axes.map(axis => (
  `<li><span class="axis-key" style="--axis:${axis.color}">${axis.symbol}</span>${axis.label}</li>`
)).join('');

filters.innerHTML = [{ id: 'todos', label: 'Todos' }, ...focuses].map(({ id, label }) => (
  `<button type="button" class="filter-button" data-filter="${id}" aria-pressed="false">${label}</button>`
)).join('');

function ranges(bounds, color) {
  return `<div class="range-grid">${axes.map(({ key, label }) => {
    const [start, end] = bounds[key];
    return `<div class="range">
      <h3>${label}</h3>
      <div class="range-track" aria-hidden="true"><span class="range-fill" style="--start:${start}%;--size:${end - start}%;--range-color:${color}"></span></div>
      <div class="range-values"><span>${start}–${end}</span><span>de 100</span></div>
    </div>`;
  }).join('')}</div>`;
}

function properties(region) {
  const entries = Object.entries(region.properties);
  return `<details class="region-properties"><summary>Propriedades complementares</summary><dl>${entries.map(([name, value]) => (
    `<dt>${name}</dt><dd>${value}</dd>`
  )).join('')}</dl></details>`;
}

function detailHeader(label, title, action = '') {
  return `<div class="detail-header"><div>
    <p class="detail-kicker">${label}</p>
    <h2 id="detail-title">${title}</h2>
  </div>${action}</div>`;
}

function renderDetails(selected, restoreFocus) {
  const [first, second] = selected;
  const restore = restoreFocus && details.contains(document.activeElement);
  if (comparing && second) {
    const overlap = intersect(first.bounds, second.bounds);
    details.innerHTML = `
      ${detailHeader('Comparação', 'Regiões lado a lado', '<button class="action-button" data-compare type="button">Encerrar comparação</button>')}
      <p class="detail-copy">Faixas ilustrativas na mesma escala. Selecione outro arranjo para trocar a segunda região.</p>
      <div class="comparison-grid">${selected.map(region => (
        `<article class="comparison-item"><h3><span class="region-dot" style="--hue:${region.color};display:inline-block;margin:0 .4rem 0 0" aria-hidden="true"></span>${region.name}</h3>${ranges(region.bounds, region.color)}${properties(region)}</article>`
      )).join('')}</div>
      <div class="overlap"><h3>Faixas em comum</h3>${overlap
        ? `<p>As regiões se encontram nos intervalos abaixo, inclusive nos limites.</p>${ranges(overlap, '#a78abf')}`
        : '<p>As regiões ficam separadas em pelo menos um dos três eixos.</p>'}</div>`;
  } else if (first) {
    const action = comparing ? 'Encerrar comparação' : 'Comparar arranjos';
    details.innerHTML = `
      ${detailHeader(comparing ? 'Comparação' : 'Região selecionada', first.name, `<button class="action-button" data-compare type="button">${action}</button>`)}
      <p class="detail-copy">${comparing ? 'Selecione outro arranjo no catálogo ou no cubo para comparar.' : first.description}</p>
      ${ranges(first.bounds, first.color)}${properties(first)}`;
  } else {
    details.innerHTML = `
      ${detailHeader('Guia de leitura', 'Regiões sobrepostas')}
      <p class="detail-copy">Cada cor representa um arranjo. Selecione uma região para ver suas faixas nos três eixos e compará-las com outro arranjo. A escala de 0 a 100 é ilustrativa.</p>`;
  }
  if (restore) details.querySelector('[data-compare]')?.focus();
}

function render({ restoreDetailFocus = false } = {}) {
  const matches = filterRegions(regions, focus);
  const selected = selection.map(id => byId.get(id));
  const focusedRegion = list.contains(document.activeElement) ? document.activeElement.dataset.region : null;
  count.textContent = `${matches.length} ${matches.length === 1 ? 'arranjo' : 'arranjos'}`;
  for (const button of filters.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === focus));
  }
  list.innerHTML = matches.map(region => {
    const index = selection.indexOf(region.id);
    const indicator = comparing ? index + 1 : '✓';
    return `<li><button class="region-button" type="button" data-region="${region.id}" aria-pressed="${index >= 0}" style="--hue:${region.color}">
      <span class="region-dot" aria-hidden="true"></span>
      <span><span class="region-name">${region.name}</span><span class="region-short">${region.short}</span></span>
      <span class="region-indicator" aria-hidden="true">${index >= 0 ? indicator : ''}</span>
    </button></li>`;
  }).join('');
  if (focusedRegion) list.querySelector(`[data-region="${focusedRegion}"]`)?.focus({ preventScroll: true });
  overview.disabled = !selection.length;
  stageDetail.hidden = !selected.length;
  stageDetail.textContent = selected.length === 2 ? 'Ver comparação' : (selected[0] ? `Ver ficha de ${selected[0].name}` : '');
  const displayed = !selected.length || (comparing && selected.length === 1) ? matches : selected;
  cube?.setVolumes(displayed.map(region => ({ region, selected: selection.includes(region.id) })));
  renderDetails(selected, restoreDetailFocus);
}

function select(id) {
  if (comparing) {
    if (selection.length === 1 && selection[0] === id) return;
    selection = toggleComparison(selection, id);
  } else {
    if (selection[0] === id) return;
    selection = [id];
  }
  render();
  if (selection.length === 2) {
    announcement.textContent = `Comparação entre ${selection.map(key => byId.get(key).name).join(' e ')}.`;
  } else {
    const name = byId.get(selection[0]).name;
    announcement.textContent = comparing ? `${name}. Selecione um segundo arranjo.` : `Região selecionada. ${name}.`;
  }
}

filters.addEventListener('click', event => {
  const button = event.target.closest('[data-filter]');
  if (!button || focus === button.dataset.filter) return;
  focus = button.dataset.filter;
  const matches = filterRegions(regions, focus);
  selection = visibleSelection(selection, matches);
  if (!selection.length) comparing = false;
  render();
  announcement.textContent = `${matches.length} arranjos no filtro ${button.textContent}.`;
});

list.addEventListener('click', event => {
  const button = event.target.closest('[data-region]');
  if (button) select(button.dataset.region);
});

overview.addEventListener('click', () => {
  selection = [];
  comparing = false;
  render();
  filters.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
  announcement.textContent = 'Todas as regiões do filtro estão visíveis.';
});

details.addEventListener('click', event => {
  if (!event.target.closest('[data-compare]')) return;
  comparing = !comparing;
  if (!comparing) selection = selection.slice(0, 1);
  render({ restoreDetailFocus: true });
  announcement.textContent = comparing ? 'Selecione um segundo arranjo para comparar.' : 'Comparação encerrada.';
});

for (const button of orbitButtons) {
  button.addEventListener('click', () => cube?.rotate(...orbit[button.dataset.orbit]));
}
for (const button of zoomButtons) {
  button.addEventListener('click', () => cube?.zoom(Number(button.dataset.zoom)));
}
reset.addEventListener('click', () => {
  cube?.reset();
  announcement.textContent = 'Vista inicial restaurada.';
});
canvas.addEventListener('keydown', event => {
  const direction = orbit[event.key.replace('Arrow', '').toLowerCase()];
  if (direction && event.key.startsWith('Arrow')) {
    event.preventDefault();
    cube?.rotate(...direction);
  }
  if (event.key === '+' || event.key === '-') cube?.zoom(event.key === '+' ? 1 : -1);
  if (event.key === 'Home') {
    event.preventDefault();
    reset.click();
  }
});

const navigation = [...document.querySelectorAll('.header-inner nav a')];
function updateNavigation() {
  const current = navigation.find(link => link.hash === location.hash) ?? navigation[0];
  for (const link of navigation) {
    if (link === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('hashchange', updateNavigation);
updateNavigation();

if (!cube) {
  for (const button of [reset, ...orbitButtons, ...zoomButtons]) button.disabled = true;
  document.querySelector('#cube-help').textContent = 'O cubo está indisponível neste navegador. As regiões e faixas podem ser exploradas pelo catálogo.';
}
render();
