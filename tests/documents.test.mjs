import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { lexer } from '../assets/vendor/marked-17.0.5.mjs';
import { documentHref, documentKey, documents, explorerHref, resolveDocumentLink, sectionSlug } from '../src/documents.mjs';

const base = new URL('https://saulodias.github.io/relational-atlas/');

test('as rotas do leitor usam apenas os documentos cadastrados e preservam o idioma', () => {
  assert.equal(documentKey('referencias'), 'referencias');
  assert.equal(documentKey('../AGENTS.md'), 'metodologia');
  assert.equal(documentKey('constructor'), 'metodologia');
  assert.equal(documentHref('referencias', 'en'), './leitura.html?doc=referencias&lang=en');
  assert.equal(documentHref('metodologia', 'pt-BR'), './leitura.html?doc=metodologia');
  assert.equal(explorerHref('es'), './?lang=es#explorador');
});

test('links de Markdown entre documentos ficam no leitor e fontes externas mantêm o destino', () => {
  assert.equal(resolveDocumentLink('REFERENCES.md#lacunas', base, 'es'), './leitura.html?doc=referencias&lang=es#lacunas');
  assert.equal(resolveDocumentLink('#eixos-propostos', base, 'es'), '#eixos-propostos');
  assert.equal(resolveDocumentLink('https://doi.org/10.3389/fpsyg.2021.619640', base, 'es'), 'https://doi.org/10.3389/fpsyg.2021.619640');
  assert.equal(resolveDocumentLink('README.md', base, 'en'), null);
  assert.equal(resolveDocumentLink('file:///METHODOLOGY.md', base, 'en'), null);
});

test('o sumário gera âncoras legíveis para os títulos em português', () => {
  assert.equal(sectionSlug('  Práticas, permissões e preferências  '), 'praticas-permissoes-e-preferencias');
  assert.equal(sectionSlug('Modelos concorrentes e validação'), 'modelos-concorrentes-e-validacao');
});

test('os arquivos publicados incluem título e seções reconhecidos pelo leitor Markdown', () => {
  for (const { file } of Object.values(documents)) {
    const tokens = lexer(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'));
    const headings = tokens.filter(token => token.type === 'heading');
    assert.equal(headings[0]?.depth, 1, file);
    assert.ok(headings.some(heading => heading.depth === 2), file);
  }
});
