import { axes, focuses, regions } from './catalog.mjs';
import { createCube } from './cube.mjs?v=0.3.0';
import { documentHref } from './documents.mjs?v=0.2.5';
import { createTranslator, locales, resolveLanguage } from './i18n.mjs?v=0.3.0';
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
const languagePicker = document.querySelector('#language');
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
let translator;

const t = (key, values) => translator.message(key, values);
const regionCopy = region => translator.locale.regions[region.id];
const icon = name =>
  `<svg class="ui-icon" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><use href="./assets/icons.svg?v=0.2.3#${name}"></use></svg>`;

const cube = createCube(canvas, select, zoom => {
  zoomButtons[0].disabled = zoom <= .7;
  zoomButtons[1].disabled = zoom >= 1.3;
});

for (const [tag, locale] of Object.entries(locales)) {
  const option = new Option(locale.name, tag);
  option.lang = tag;
  option.dir = locale.dir;
  languagePicker.add(option);
}

function changeLanguage(tag) {
  translator = createTranslator(tag);
  document.documentElement.lang = tag;
  document.documentElement.dir = translator.locale.dir;
  document.title = t('title');
  document.querySelector('meta[name="description"]').content = t('metaDescription');
  languagePicker.value = tag;
  announcement.textContent = '';
  for (const element of document.querySelectorAll('[data-i18n]')) {
    element.textContent = t(element.dataset.i18n);
  }
  for (const element of document.querySelectorAll('[data-i18n-label]')) {
    element.setAttribute('aria-label', t(element.dataset.i18nLabel));
  }
  for (const link of document.querySelectorAll('[data-document]')) {
    link.href = documentHref(link.dataset.document, tag);
  }
  document.querySelector('#open-quiz').href = `./quiz.html?${new URLSearchParams({ lang: tag })}`;
  document.querySelector('#cube-help').textContent = t(cube ? 'cubeHelp' : 'cubeUnavailable');
  const { axes: axisLabels, focuses: focusLabels } = translator.locale;
  for (const element of document.querySelectorAll('[data-axis]')) {
    element.textContent = axisLabels[element.dataset.axis];
  }
  document.querySelector('#axis-legend').innerHTML = axes.map(({ key, color, symbol }) => (
    `<li><span class="axis-key" style="--axis:${color}">${symbol}</span>${axisLabels[key]}</li>`
  )).join('');
  filters.innerHTML = ['todos', ...focuses].map(id => (
    `<button type="button" class="filter-button" data-filter="${id}">${focusLabels[id]}</button>`
  )).join('');
  render();
}

languagePicker.addEventListener('change', () => {
  const url = new URL(location.href);
  const tag = resolveLanguage(languagePicker.value);
  url.searchParams.set('lang', tag);
  history.replaceState(history.state, '', url);
  changeLanguage(tag);
});

function ranges(bounds, color) {
  return `<div class="range-grid">${axes.map(({ key }) => {
    const [start, end] = bounds[key];
    return `<div class="range">
      <h3>${translator.locale.axes[key]}</h3>
      <div class="range-track" aria-hidden="true"><span class="range-fill" style="--start:${start}%;--size:${end - start}%;--range-color:${color}"></span></div>
      <div class="range-values"><span><bdi>${translator.number(start)}–${translator.number(end)}</bdi></span><span>${t('rangeTotal', { max: translator.number(100) })}</span></div>
    </div>`;
  }).join('')}</div>`;
}

function properties(region) {
  const values = regionCopy(region).properties;
  return `<details class="region-properties"><summary>${t('properties')}</summary><dl>${region.properties.map(key => (
    `<dt>${translator.locale.properties[key]}</dt><dd>${values[key]}</dd>`
  )).join('')}</dl></details>`;
}

function detailHeader(symbol, title, action = '') {
  return `<div class="detail-header">
    <h2 id="detail-title">${icon(symbol)}<span>${title}</span></h2>
    ${action}
  </div>`;
}

function renderDetails(selected, restoreFocus) {
  const [first, second] = selected;
  const restore = restoreFocus && details.contains(document.activeElement);
  const compareButton = text => `<button class="action-button" data-compare type="button">${text}</button>`;
  if (comparing && second) {
    const overlap = intersect(first.bounds, second.bounds);
    details.innerHTML = `
      ${detailHeader('columns-2', t('sideBySide'), compareButton(t('endCompare')))}
      <p class="detail-copy">${t('comparisonCopy')}</p>
      <div class="comparison-grid">${selected.map(region => (
        `<article class="comparison-item"><h3><span class="region-dot comparison-dot" style="--hue:${region.color}" aria-hidden="true"></span>${regionCopy(region).name}</h3>${ranges(region.bounds, region.color)}${properties(region)}</article>`
      )).join('')}</div>
      <div class="overlap"><h3>${t('overlap')}</h3>${overlap
        ? `<p>${t('overlapCopy')}</p>${ranges(overlap, '#a78abf')}`
        : `<p>${t('separateCopy')}</p>`}</div>`;
  } else if (first) {
    const copy = regionCopy(first);
    details.innerHTML = `
      ${detailHeader(comparing ? 'columns-2' : 'scan', copy.name, compareButton(t(comparing ? 'endCompare' : 'compare')))}
      <p class="detail-copy">${comparing ? t('pickSecond') : copy.description}</p>
      ${ranges(first.bounds, first.color)}${properties(first)}`;
  } else {
    details.innerHTML = `
      ${detailHeader('layers', t('overlapTitle'))}
      <p class="detail-copy">${t('overviewCopy')}</p>`;
  }
  if (restore) details.querySelector('[data-compare]')?.focus();
}

function render({ restoreDetailFocus = false } = {}) {
  const matches = filterRegions(regions, focus);
  const selected = selection.map(id => byId.get(id));
  const focusedRegion = list.contains(document.activeElement) ? document.activeElement.dataset.region : null;
  count.textContent = translator.count(matches.length);
  for (const button of filters.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === focus));
  }
  list.innerHTML = matches.map(region => {
    const index = selection.indexOf(region.id);
    const indicator = comparing ? translator.number(index + 1) : icon('check');
    const { name, short } = regionCopy(region);
    return `<li><button class="region-button" type="button" data-region="${region.id}" aria-pressed="${index >= 0}" style="--hue:${region.color}">
      <span class="region-dot" aria-hidden="true"></span>
      <span><span class="region-name">${name}</span><span class="region-short">${short}</span></span>
      <span class="region-indicator" aria-hidden="true">${index >= 0 ? indicator : ''}</span>
    </button></li>`;
  }).join('');
  if (focusedRegion) list.querySelector(`[data-region="${focusedRegion}"]`)?.focus({ preventScroll: true });
  overview.disabled = !selection.length;
  stageDetail.hidden = !selected.length;
  if (selected.length === 2) stageDetail.textContent = t('comparisonLink');
  if (selected.length === 1) stageDetail.textContent = t('detailsLink', { name: regionCopy(selected[0]).name });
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
    const [first, second] = selection.map(id => regionCopy(byId.get(id)).name);
    announcement.textContent = t('compareStatus', { first, second });
  } else {
    const name = regionCopy(byId.get(selection[0])).name;
    announcement.textContent = t(comparing ? 'secondStatus' : 'selectedStatus', { name });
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
  announcement.textContent = t('filterStatus', { filter: button.textContent, count: translator.count(matches.length) });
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
  announcement.textContent = t('overviewStatus');
});

details.addEventListener('click', event => {
  if (!event.target.closest('[data-compare]')) return;
  comparing = !comparing;
  if (!comparing) selection = selection.slice(0, 1);
  render({ restoreDetailFocus: true });
  announcement.textContent = t(comparing ? 'pickSecond' : 'compareEnded');
});

for (const button of orbitButtons) {
  button.addEventListener('click', () => cube?.rotate(...orbit[button.dataset.orbit]));
}
for (const button of zoomButtons) {
  button.addEventListener('click', () => cube?.zoom(Number(button.dataset.zoom)));
}
reset.addEventListener('click', () => {
  cube?.reset();
  announcement.textContent = t('resetStatus');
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
  const current = navigation.find(link => link.hash && link.hash === location.hash) ?? navigation[0];
  for (const link of navigation) {
    if (link === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('hashchange', updateNavigation);
updateNavigation();

if (!cube) {
  for (const button of [reset, ...orbitButtons, ...zoomButtons]) button.disabled = true;
}
changeLanguage(resolveLanguage(new URLSearchParams(location.search).get('lang')));
document.querySelector('#language-control').hidden = false;
