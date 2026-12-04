import { axes } from './catalog.mjs';

// Intervalos fechados. Contato numa fronteira também é uma interseção.
export function intersect(boundsA, boundsB) {
  const result = {};
  for (const { key } of axes) {
    const start = Math.max(boundsA[key][0], boundsB[key][0]);
    const end = Math.min(boundsA[key][1], boundsB[key][1]);
    if (start > end) return null;
    result[key] = [start, end];
  }
  return result;
}

export function filterRegions(regions, focus) {
  return focus === 'todos' ? regions : regions.filter(region => region.focus === focus);
}

export function visibleSelection(selection, regions) {
  const ids = new Set(regions.map(region => region.id));
  return selection.filter(id => ids.has(id));
}

export function toggleComparison(selection, id) {
  if (!selection.length) return [id];
  if (selection.includes(id)) return selection.filter(selectedId => selectedId !== id);
  return [selection[0], id];
}
