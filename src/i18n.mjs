import en from './locales/en.mjs?v=0.2.4';
import es from './locales/es.mjs?v=0.2.4';
import ptBR from './locales/pt-BR.mjs?v=0.2.4';

export const defaultLanguage = 'pt-BR';
export const locales = { [defaultLanguage]: ptBR, en, es };

export function resolveLanguage(value) {
  return Object.hasOwn(locales, value) ? value : defaultLanguage;
}

export function createTranslator(language) {
  const tag = resolveLanguage(language);
  const locale = locales[tag];
  const numbers = new Intl.NumberFormat(tag);
  const message = (key, values = {}) => locale.messages[key].replace(
    /\{(\w+)\}/g, (_, token) => values[token],
  );
  const number = value => numbers.format(value);
  return {
    locale,
    message,
    number,
    count: value => message(value === 1 ? 'countOne' : 'countOther', { count: number(value) }),
  };
}
