import { lexer } from '../assets/vendor/marked-17.0.5.mjs';

const tags = { paragraph: 'p', blockquote: 'blockquote', strong: 'strong', em: 'em', del: 'del' };

// Use Marked for parsing. Build DOM nodes instead of interpreting HTML from the document.
export function renderMarkdown(source, linkHref) {
  const fragment = document.createDocumentFragment();

  function appendTokens(parent, tokens) {
    for (const token of tokens) {
      let element;
      switch (token.type) {
        case 'heading':
          element = document.createElement(`h${token.depth}`);
          break;
        case 'list':
          element = document.createElement(token.ordered ? 'ol' : 'ul');
          if (token.ordered) element.start = token.start;
          for (const item of token.items) appendTokens(element, [item]);
          break;
        case 'list_item':
          element = document.createElement('li');
          break;
        case 'link': {
          const href = linkHref(token.href);
          element = document.createElement(href ? 'a' : 'span');
          if (href) element.href = href;
          if (token.title) element.title = token.title;
          break;
        }
        case 'codespan':
          element = document.createElement('code');
          element.textContent = token.text;
          break;
        case 'code': {
          element = document.createElement('pre');
          const code = document.createElement('code');
          code.textContent = token.text;
          element.append(code);
          break;
        }
        case 'br':
        case 'hr':
          element = document.createElement(token.type);
          break;
        case 'html':
        case 'space':
          continue;
        default:
          element = Object.hasOwn(tags, token.type) ? document.createElement(tags[token.type]) : null;
      }
      if (token.tokens) appendTokens(element ?? parent, token.tokens);
      else if (!element && typeof token.text === 'string') parent.append(token.text);
      if (element) parent.append(element);
    }
  }

  appendTokens(fragment, lexer(source));
  return fragment;
}
