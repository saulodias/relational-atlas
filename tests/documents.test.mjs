import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { lexer } from '../assets/vendor/marked-17.0.5.mjs';
import {
  documentFile, documentFolders, documentHref, documentKey, documents, explorerHref,
  resolveDocumentLink, sectionSlug,
} from '../src/documents.mjs';
import { locales } from '../src/i18n.mjs';

const base = new URL('https://saulodias.github.io/relational-atlas/');
const readDocument = (key, language) => readFileSync(new URL(`../${documentFile(key, language)}`, import.meta.url), 'utf8');

test('as rotas do leitor usam apenas os documentos cadastrados e preservam o idioma', () => {
  assert.equal(documentKey('referencias'), 'referencias');
  assert.equal(documentKey('../AGENTS.md'), 'metodologia');
  assert.equal(documentKey('constructor'), 'metodologia');
  assert.equal(documentHref('referencias', 'en'), './leitura.html?doc=referencias&lang=en');
  assert.equal(documentHref('metodologia', 'pt-BR'), './leitura.html?doc=metodologia');
  assert.equal(explorerHref('es'), './?lang=es#explorador');
  assert.equal(documentFile('referencias', 'en'), './docs/en/REFERENCES.md');
  assert.equal(documentFile('metodologia', 'es'), './docs/es/METHODOLOGY.md');
  assert.equal(documentFile('referencias', 'constructor'), './REFERENCES.md');
});

test('links de Markdown entre documentos ficam no leitor e fontes externas mantêm o destino', () => {
  assert.equal(resolveDocumentLink('REFERENCES.md#lacunas', base, 'es'), './leitura.html?doc=referencias&lang=es#lacunas');
  assert.equal(resolveDocumentLink('../../REFERENCES.md', base, 'es'), './leitura.html?doc=referencias&lang=es');
  assert.equal(resolveDocumentLink('#eixos-propostos', base, 'es'), '#eixos-propostos');
  assert.equal(resolveDocumentLink('https://doi.org/10.3389/fpsyg.2021.619640', base, 'es'), 'https://doi.org/10.3389/fpsyg.2021.619640');
  assert.equal(resolveDocumentLink('README.md', base, 'en'), null);
  assert.equal(resolveDocumentLink('file:///METHODOLOGY.md', base, 'en'), null);
});

test('o sumário gera âncoras legíveis para os títulos em português', () => {
  assert.equal(sectionSlug('  Práticas, permissões e preferências  '), 'praticas-permissoes-e-preferencias');
  assert.equal(sectionSlug('Modelos concorrentes e validação'), 'modelos-concorrentes-e-validacao');
});

test('cada idioma tem documentos completos com a mesma estrutura de seções', () => {
  assert.deepEqual(Object.keys(documentFolders).sort(), Object.keys(locales).sort());
  for (const key of Object.keys(documents)) {
    const depths = language => lexer(readDocument(key, language)).filter(token => token.type === 'heading')
      .map(token => token.depth);
    const original = depths('pt-BR');
    assert.equal(original[0], 1);
    assert.ok(original.includes(2));
    for (const language of Object.keys(locales)) {
      assert.deepEqual(depths(language), original, `${language}: ${key}`);
    }
  }
});

test('as edições preservam autores, títulos, datas e links de todas as referências', () => {
  const entries = language => readDocument('referencias', language).match(/^- \*\*.+$/gm);
  const original = entries('pt-BR');
  assert.ok(original?.length);
  for (const language of Object.keys(locales)) assert.deepEqual(entries(language), original, language);
});
