import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { axes, focuses, regions } from '../src/catalog.mjs';
import { createTranslator, defaultLanguage, locales, resolveLanguage } from '../src/i18n.mjs';

const fallback = locales[defaultLanguage];
const templates = ['../index.html', '../leitura.html'].map(path => readFileSync(new URL(path, import.meta.url), 'utf8'));
const templateKeys = [...templates.join('').matchAll(/data-i18n(?:-label)?="(\w+)"/g)].map(match => match[1]);
const tokens = text => [...text.matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort();

for (const [tag, locale] of Object.entries(locales)) {
  test(`${tag} cobre a interface e preserva os campos de interpolação`, () => {
    assert.deepEqual(Object.keys(locale.messages).sort(), Object.keys(fallback.messages).sort());
    for (const key of templateKeys) assert.ok(locale.messages[key], key);
    for (const [key, value] of Object.entries(locale.messages)) {
      assert.ok(value.trim(), key);
      assert.deepEqual(tokens(value), tokens(fallback.messages[key]), key);
    }
  });

  test(`${tag} cobre os eixos, filtros, fichas e propriedades do catálogo`, () => {
    assert.deepEqual(Object.keys(locale.axes).sort(), axes.map(axis => axis.key).sort());
    assert.deepEqual(Object.keys(locale.focuses).sort(), ['todos', ...focuses].sort());
    assert.deepEqual(Object.keys(locale.regions).sort(), regions.map(region => region.id).sort());
    for (const region of regions) {
      const copy = locale.regions[region.id];
      assert.ok(copy.name.trim() && copy.short.trim() && copy.description.trim(), region.id);
      assert.deepEqual(Object.keys(copy.properties).sort(), [...region.properties].sort());
      for (const key of region.properties) {
        assert.ok(locale.properties[key].trim() && copy.properties[key].trim(), key);
      }
    }
  });
}

test('idioma inválido usa a base em português e contagens usam o idioma selecionado', () => {
  assert.equal(resolveLanguage(null), 'pt-BR');
  assert.equal(resolveLanguage('unsupported'), 'pt-BR');
  assert.equal(resolveLanguage('constructor'), 'pt-BR');
  assert.equal(createTranslator('unsupported').count(6), '6 arranjos');
  assert.equal(createTranslator('en').count(1), '1 arrangement');
  assert.equal(createTranslator('es').count(6), '6 configuraciones');
  assert.equal(
    createTranslator('en').message('compareStatus', { first: 'Monogamy', second: 'Swinging' }),
    'Comparing Monogamy and Swinging.',
  );
});
