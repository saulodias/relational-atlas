export const documents = {
  metodologia: { file: 'METHODOLOGY.md', label: 'methodology' },
  referencias: { file: 'REFERENCES.md', label: 'referencesNav' },
};

export const documentFolders = { 'pt-BR': './', en: './docs/en/', es: './docs/es/' };

export function documentKey(value) {
  return Object.hasOwn(documents, value) ? value : 'metodologia';
}

export function documentFile(key, language) {
  const folder = Object.hasOwn(documentFolders, language) ? documentFolders[language] : documentFolders['pt-BR'];
  return folder + documents[documentKey(key)].file;
}

export function documentHref(key, language, hash = '') {
  const query = new URLSearchParams({ doc: documentKey(key) });
  if (language && language !== 'pt-BR') query.set('lang', language);
  return `./leitura.html?${query}${hash}`;
}

export function explorerHref(language) {
  const query = language === 'pt-BR' ? '' : `?${new URLSearchParams({ lang: language })}`;
  return `./${query}#explorador`;
}

export function resolveDocumentLink(href, base, language, key = 'metodologia') {
  if (href.startsWith('#')) return href;
  let url;
  try {
    url = new URL(href, new URL(documentFile(key, language), base));
  } catch {
    return null;
  }
  if (!['https:', 'http:'].includes(url.protocol)) return null;
  for (const target of Object.keys(documents)) {
    const matches = Object.keys(documentFolders).some(tag => {
      const source = new URL(documentFile(target, tag), base);
      return source.origin === url.origin && source.pathname === url.pathname;
    });
    if (matches) return documentHref(target, language, url.hash);
  }
  if (url.origin === base.origin && /\.md$/i.test(url.pathname)) return null;
  return url.href;
}

export function sectionSlug(text) {
  return text.toLowerCase().normalize('NFD').replace(/\p{Mark}/gu, '')
    .replace(/[^\p{Letter}\p{Number}]+/gu, '-').replace(/^-+|-+$/g, '') || 'secao';
}
