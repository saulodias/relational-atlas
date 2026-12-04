import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const page = read('../index.html');
const reader = read('../leitura.html');
const quiz = read('../quiz.html');
const app = read('../src/app.mjs');
const quizApp = read('../src/quiz.mjs');
const sprite = read('../assets/icons.svg');

test('os ícones têm dimensões e traço mesmo sem a folha de estilos', () => {
  const icons = [...(page + reader + quiz + app + quizApp).matchAll(/<svg\b[^>]*\bui-icon\b[^>]*>(.*?)<\/svg>/gs)];
  const ids = new Set([...sprite.matchAll(/<symbol id="([^"]+)"/g)].map(match => match[1]));
  assert.ok(icons.length > 0);
  for (const [icon, contents] of icons) {
    const width = Number(icon.match(/\bwidth="(\d+)"/)?.[1]);
    const height = Number(icon.match(/\bheight="(\d+)"/)?.[1]);
    assert.ok(width > 0 && width <= 24 && height === width, icon);
    assert.match(icon, /\bfill="none"/);
    assert.match(icon, /\bstroke="currentColor"/);
    const id = contents.match(/\bhref="\.\/assets\/icons\.svg\?v=[\d.]+#([^"]+)"/)?.[1];
    assert.ok(id === '${name}' || ids.has(id), icon);
  }
});

test('as URLs das dependências de entrada usam a versão da página', () => {
  const version = page.match(/class="footer-version">v([\d.]+)</)?.[1];
  assert.ok(version);
  assert.ok(page.includes(`href="./styles.css?v=${version}"`));
  assert.ok(page.includes(`src="./src/app.mjs?v=${version}"`));
  assert.ok(reader.includes(`href="./styles.css?v=${version}"`));
  assert.ok(reader.includes(`src="./src/reader.mjs?v=${version}"`));
  assert.ok(quiz.includes(`href="./styles.css?v=${version}"`));
  assert.ok(quiz.includes(`src="./src/quiz.mjs?v=${version}"`));
});
