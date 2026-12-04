export const documents = {
  metodologia: { file: 'METHODOLOGY.md', label: 'methodology' },
  referencias: { file: 'REFERENCES.md', label: 'referencesNav' },
};

export function documentKey(value) {
  return Object.hasOwn(documents, value) ? value : 'metodologia';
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

export function resolveDocumentLink(href, base, language) {
  if (href.startsWith('#')) return href;
  let url;
  try {
    url = new URL(href, base);
  } catch {
    return null;
  }
  if (!['https:', 'http:'].includes(url.protocol)) return null;
  for (const [key, { file }] of Object.entries(documents)) {
    const source = new URL(file, base);
    if (source.origin === url.origin && source.pathname === url.pathname) {
      return documentHref(key, language, url.hash);
    }
  }
  if (url.origin === base.origin && /\.md$/i.test(url.pathname)) return null;
  return url.href;
}

export function sectionSlug(text) {
  return text.toLowerCase().normalize('NFD').replace(/\p{Mark}/gu, '')
    .replace(/[^\p{Letter}\p{Number}]+/gu, '-').replace(/^-+|-+$/g, '') || 'secao';
}
