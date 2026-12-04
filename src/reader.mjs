import { documentFile, documentHref, documentKey, documents, explorerHref, resolveDocumentLink, sectionSlug } from './documents.mjs?v=0.2.5';
import { createTranslator, locales, resolveLanguage } from './i18n.mjs?v=0.3.0';
import { renderMarkdown } from './markdown.mjs';

const url = new URL(location.href);
const language = resolveLanguage(url.searchParams.get('lang'));
const { locale, message } = createTranslator(language);
const key = documentKey(url.searchParams.get('doc'));
const source = documents[key];
const relatedKey = key === 'metodologia' ? 'referencias' : 'metodologia';
const base = new URL('./', url);
const article = document.querySelector('#reading-content');
const status = document.querySelector('#reading-status');
const picker = document.querySelector('#language');
const sections = document.querySelector('#reading-sections');

document.documentElement.lang = language;
document.documentElement.dir = locale.dir;
article.lang = sections.lang = language;
article.dir = locale.dir;
document.title = `${message(source.label)} · Relational Atlas`;
for (const element of document.querySelectorAll('[data-i18n]')) {
  element.textContent = message(element.dataset.i18n);
}
for (const element of document.querySelectorAll('[data-i18n-label]')) {
  element.setAttribute('aria-label', message(element.dataset.i18nLabel));
}
for (const link of document.querySelectorAll('[data-explorer]')) link.href = explorerHref(language);
for (const link of document.querySelectorAll('[data-document]')) {
  link.href = documentHref(link.dataset.document, language);
  if (link.dataset.document === key) link.setAttribute('aria-current', 'page');
}
const related = document.querySelector('#related-document');
related.href = documentHref(relatedKey, language);
related.textContent = message(documents[relatedKey].label);
document.querySelector('#reading-links').hidden = false;
for (const [tag, optionLocale] of Object.entries(locales)) {
  const option = new Option(optionLocale.name, tag);
  option.lang = tag;
  option.dir = optionLocale.dir;
  picker.add(option);
}
picker.value = language;
document.querySelector('#language-control').hidden = false;
picker.addEventListener('change', () => {
  const next = resolveLanguage(picker.value);
  if (next !== language) location.assign(documentHref(key, next));
});

function indexHeadings() {
  const used = new Set();
  for (const heading of article.querySelectorAll('h2, h3')) {
    const root = sectionSlug(heading.textContent);
    let id = root;
    for (let suffix = 2; used.has(id); suffix += 1) id = `${root}-${suffix}`;
    used.add(id);
    heading.id = id;
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = `#${id}`;
    link.textContent = heading.textContent;
    item.append(link);
    sections.append(item);
  }
  document.querySelector('#reading-toc').hidden = !sections.hasChildNodes();
}

status.textContent = message('readingLoading');
status.hidden = false;
try {
  const sourceUrl = new URL(documentFile(key, language), base);
  const response = await fetch(sourceUrl);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  article.replaceChildren(renderMarkdown(await response.text(), href => resolveDocumentLink(href, base, language, key)));
  indexHeadings();
  status.textContent = '';
  status.hidden = true;
  // Fragment navigation may have run before the fetched headings existed.
  const section = [...article.querySelectorAll('[id]')].find(heading => `#${heading.id}` === url.hash);
  section?.scrollIntoView();
} catch {
  status.textContent = message('readingError');
} finally {
  article.setAttribute('aria-busy', 'false');
}
