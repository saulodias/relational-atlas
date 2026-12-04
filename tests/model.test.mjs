import assert from 'node:assert/strict';
import test from 'node:test';
import { axes, focuses, regions } from '../src/catalog.mjs';
import { filterRegions, intersect, toggleComparison, visibleSelection } from '../src/model.mjs';

const byId = new Map(regions.map(region => [region.id, region]));

test('catálogo tem identificadores únicos, filtros válidos e três intervalos fechados por região', () => {
  assert.equal(byId.size, regions.length);
  for (const region of regions) {
    assert.ok(/^[a-z-]+$/.test(region.id), region.id);
    assert.ok(/^#[0-9a-f]{6}$/i.test(region.color), region.id);
    assert.ok(focuses.includes(region.focus), region.id);
    assert.deepEqual(Object.keys(region.bounds), axes.map(axis => axis.key));
    assert.ok(region.properties.length);
    assert.equal(new Set(region.properties).size, region.properties.length);
    for (const [start, end] of Object.values(region.bounds)) {
      assert.ok(Number.isInteger(start) && Number.isInteger(end));
      assert.ok(0 <= start && start < end && end <= 100);
    }
  }
});

test('interseção usa os três eixos e é independente da ordem', () => {
  const open = byId.get('aberto').bounds;
  const polyamory = byId.get('poliamor').bounds;
  const expected = { exclusividade: [30, 50], compartilhamento: [20, 80], compromisso: [40, 90] };
  assert.deepEqual(intersect(open, polyamory), expected);
  assert.deepEqual(intersect(polyamory, open), expected);
  assert.deepEqual(intersect(open, open), open);
});

test('interseção distingue contato em uma fronteira de regiões separadas', () => {
  const monogamy = byId.get('monogamia').bounds;
  assert.equal(intersect(monogamy, byId.get('aberto').bounds), null);
  assert.deepEqual(intersect(monogamy, byId.get('swing').bounds), {
    exclusividade: [80, 80], compartilhamento: [30, 90], compromisso: [40, 90],
  });
});

test('filtros preservam a ordem das regiões e removem somente seleções fora do filtro', () => {
  assert.deepEqual(filterRegions(regions, 'todos'), regions);
  const agreements = filterRegions(regions, 'acordos');
  assert.deepEqual(agreements.map(region => region.id), ['monogamia', 'aberto', 'swing']);
  assert.deepEqual(visibleSelection(['poliamor', 'monogamia'], agreements), ['monogamia']);
  assert.deepEqual(visibleSelection(['swing', 'aberto'], agreements), ['swing', 'aberto']);
});

test('comparação mantém a primeira região ao trocar a segunda e permite desfazer seleções', () => {
  const first = ['monogamia'];
  const pair = toggleComparison(first, 'aberto');
  assert.deepEqual(pair, ['monogamia', 'aberto']);
  assert.deepEqual(first, ['monogamia']);
  assert.deepEqual(toggleComparison(pair, 'swing'), ['monogamia', 'swing']);
  assert.deepEqual(toggleComparison(pair, 'aberto'), first);
  assert.deepEqual(toggleComparison(pair, 'monogamia'), ['aberto']);
});
