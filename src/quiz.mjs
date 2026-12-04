import { axes, regions } from './catalog.mjs';
import { createCube } from './cube.mjs?v=0.3.0';
import { documentHref, explorerHref } from './documents.mjs?v=0.2.5';
import { createTranslator, locales, resolveLanguage } from './i18n.mjs?v=0.3.6';
import { answerSets, assessAnswers, matchingRegions, questions, resultPoint } from './quiz-model.mjs?v=0.3.2';
import en from './quiz-locales/en.mjs?v=0.3.10';
import es from './quiz-locales/es.mjs?v=0.3.10';
import ptBR from './quiz-locales/pt-BR.mjs?v=0.3.10';

const translations = { 'pt-BR': ptBR, en, es };
const screen = document.querySelector('#quiz-screen');
const navigation = document.querySelector('#quiz-navigation');
const nextButton = navigation.querySelector('[data-action="next"]');
const nextLabel = document.querySelector('#quiz-next-label');
const picker = document.querySelector('#language');
const total = questions.length;
const answers = Object.create(null);
let language = resolveLanguage(new URL(location.href).searchParams.get('lang'));
let view = 'intro';
let step = 0;
let resultCube;

const icon = name =>
  `<svg class="ui-icon" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><use href="./assets/icons.svg?v=0.2.3#${name}"></use></svg>`;
const format = (text, fields) => text.replace(/\{(\w+)\}/g, (_, key) => fields[key]);

for (const [tag, locale] of Object.entries(locales)) {
  const option = new Option(locale.name, tag);
  option.lang = tag;
  option.dir = locale.dir;
  picker.add(option);
}

function updateLanguage() {
  const text = translations[language];
  document.documentElement.lang = language;
  document.documentElement.dir = locales[language].dir;
  document.title = text.title;
  picker.value = language;
  picker.setAttribute('aria-label', text.language);
  document.querySelector('.brand').setAttribute('aria-label', text.home);
  document.querySelector('#quiz-method').href = documentHref('metodologia', language);
  for (const link of document.querySelectorAll('[data-explore]')) link.href = explorerHref(language);
  for (const element of document.querySelectorAll('[data-quiz-copy]')) {
    element.textContent = text[element.dataset.quizCopy];
  }
}

function renderIntro(text, atlas) {
  screen.innerHTML = `<section class="quiz-hero" aria-labelledby="quiz-title">
    <div class="quiz-hero-main">
      <p class="eyebrow quiz-eyebrow">${icon('list-checks')}${text.quiz}</p>
      <h1 id="quiz-title" tabindex="-1">${text.heading} <em>${text.emphasis}</em></h1>
      <p class="quiz-lead">${text.introduction}</p>
      <button type="button" data-action="begin" class="quiz-primary">${text.begin}</button>
      <ul class="quiz-meta">
        <li>${format(text.questionCount, { total: atlas.number(total) })}</li>
        <li>${text.private}</li>
      </ul>
      <p class="quiz-privacy">${text.privacy}</p>
    </div>
    <ul class="quiz-axis-stack" aria-label="${atlas.message('axesLabel')}">
      ${axes.map(({ key, symbol, color }) => `<li class="quiz-axis-card" style="--axis:${color}">
        <span class="quiz-axis-symbol" aria-hidden="true">${symbol}</span>
        <div><strong>${atlas.locale.axes[key]}</strong><p>${text.axisNotes[key]}</p></div>
      </li>`).join('')}
    </ul>
  </section>`;
}

function renderQuestion(text, atlas) {
  const question = questions[step];
  const [prompt, help] = text.prompts[question.id];
  const progress = format(text.progress, { step: atlas.number(step + 1), total: atlas.number(total) });
  const axis = axes.find(axis => axis.key === question.axis);
  const color = axis?.color ?? '#bca4ff';
  const section = axis ? atlas.locale.axes[axis.key] : text.context;
  const selected = answers[question.id];
  const isScale = question.options === 'shared' || question.options === 'future';
  const layout = isScale ? ' quiz-choice-list--scale' : question.options === 'horizon' ? ' quiz-choice-list--horizon' : '';
  const choices = Object.keys(answerSets[question.options]);
  const uncertainty = ['unknown', 'notApplicable'];
  const choice = (answer, level = 0) => `<label class="quiz-option">
    <input class="sr-only" type="radio" name="quiz-answer" value="${answer}" ${answer === selected ? 'checked' : ''}>
    ${level ? `<span class="quiz-scale-dot" style="--level:${level}" aria-hidden="true"></span>` : ''}
    <span class="quiz-option-text">${text.options[answer]}</span>
    <span class="quiz-choice-check" aria-hidden="true">${icon('check')}</span>
  </label>`;

  screen.innerHTML = `<section class="quiz-question" aria-labelledby="quiz-title" style="--quiz-accent:${color}">
    <div class="quiz-question-meta"><span>${section} · ${text.kinds[question.kind]}</span><span>${progress}</span></div>
    <progress max="${total}" value="${step + 1}" aria-label="${progress}"></progress>
    <h1 id="quiz-title" tabindex="-1">${prompt}</h1>
    <p id="quiz-help" class="quiz-question-help">${help}</p>
    <fieldset class="quiz-options" aria-describedby="quiz-help">
      <legend class="sr-only">${prompt}</legend>
      <div class="quiz-choice-list${layout}">${choices.filter(answer => !uncertainty.includes(answer)).map((answer, index) =>
        choice(answer, isScale ? index + 1 : 0)).join('')}</div>
      <div class="quiz-uncertainty">${uncertainty.map(answer => choice(answer)).join('')}</div>
    </fieldset>
  </section>`;
  nextLabel.textContent = step === total - 1 ? text.submit : text.next;
  nextButton.disabled = !selected;
}

function renderContext(text) {
  const rows = [
    ['sexualAgreement', 'agreement'], ['sexualPractice', 'practice'], ['sexualPreference', 'preference'],
  ].filter(([id]) => answers[id]);
  if (!rows.some(([, kind]) => kind !== 'agreement')) return '';
  return `<section class="quiz-panel" aria-labelledby="quiz-context">
    <h2 id="quiz-context">${text.contextTitle}</h2>
    <p>${text.contextCopy}</p>
    <dl class="quiz-context-list">${rows.map(([id, kind]) =>
      `<div><dt>${text.kinds[kind]}</dt><dd>${text.options[answers[id]]}</dd></div>`).join('')}</dl>
  </section>`;
}

function renderResult(text, atlas) {
  const assessment = assessAnswers(answers);
  const point = resultPoint(assessment);
  const matches = matchingRegions(point, regions);
  screen.innerHTML = `<section class="quiz-results" aria-labelledby="quiz-title">
    <header class="quiz-result-heading">
      <p class="eyebrow quiz-eyebrow">${icon('layers')}${text.summary}</p>
      <h1 id="quiz-title" tabindex="-1">${text.resultTitle}</h1>
      <p>${text.resultCopy}</p>
    </header>
    <div class="quiz-result-grid">
      <dl class="quiz-scores quiz-panel">
        ${axes.map(({ key, color, symbol }) => {
          const { score, answered, total } = assessment[key];
          const coverage = format(text.coverage, { answered: atlas.number(answered), total: atlas.number(total) });
          const value = score === null ? text.insufficient : `${atlas.number(score)} / ${atlas.number(100)}`;
          return `<div class="quiz-score" style="--axis:${color}">
            <dt><span aria-hidden="true">${symbol}</span> ${atlas.locale.axes[key]}</dt>
            <dd>${value} <small>${coverage}</small>
            ${score === null ? '' : `<div class="quiz-score-track" aria-hidden="true"><span style="--amount:${score}%"></span></div>`}</dd>
          </div>`;
        }).join('')}
      </dl>
      ${point ? `<figure class="quiz-chart">
        <div class="viewport"><canvas id="quiz-result-cube" tabindex="0" role="img" aria-label="${text.plotLabel}" aria-describedby="quiz-plot-caption"></canvas></div>
        <figcaption id="quiz-plot-caption">${text.plotCaption}</figcaption>
        <button type="button" class="stage-button quiz-rotate" data-action="rotate">${icon('rotate-ccw')}${text.rotateView}</button>
      </figure>` : ''}
    </div>
    ${point ? `<section class="quiz-panel" aria-labelledby="quiz-matches">
      <h2 id="quiz-matches">${icon('layers')}${text.matches}</h2>
      <p>${matches.length ? text.matchCopy : text.noMatches}</p>
      ${matches.length ? `<ul class="quiz-matches">${matches.map(region =>
        `<li style="--hue:${region.color}"><span class="region-dot" aria-hidden="true"></span>${atlas.locale.regions[region.id].name}</li>`).join('')}</ul>` : ''}
    </section>` : `<p class="quiz-panel quiz-missing">${text.partial}</p>`}
    ${renderContext(text)}
    <div class="quiz-actions quiz-end-actions">
      <button type="button" data-action="review" class="action-button">${text.review}</button>
      <button type="button" data-action="restart" class="quiz-back">${text.restart}</button>
      <a href="${explorerHref(language)}">${text.explore}</a>
    </div>
  </section>`;

  if (point) {
    const canvas = document.querySelector('#quiz-result-cube');
    resultCube = createCube(canvas);
    if (!resultCube) canvas.closest('figure').hidden = true;
    resultCube?.setVolumes(matches.map(region => ({ region, selected: false })));
    resultCube?.setPoint(axes.map(({ key }) => point[key] / 100));
    const rotations = { ArrowLeft: [-.22, 0], ArrowRight: [.22, 0], ArrowUp: [0, -.19], ArrowDown: [0, .19] };
    canvas.addEventListener('keydown', event => {
      if (!Object.hasOwn(rotations, event.key)) return;
      event.preventDefault();
      resultCube?.rotate(...rotations[event.key]);
    });
  }
}

function render(focusHeading = false) {
  resultCube?.destroy();
  resultCube = null;
  const text = translations[language];
  const atlas = createTranslator(language);
  document.body.dataset.quizView = view;
  navigation.hidden = view !== 'question';
  if (view === 'intro') renderIntro(text, atlas);
  if (view === 'question') renderQuestion(text, atlas);
  if (view === 'result') renderResult(text, atlas);
  if (focusHeading) {
    document.querySelector('#quiz-title').focus({ preventScroll: true });
    if (view !== 'question') screen.scrollIntoView({ block: 'start' });
  }
}

function resetQuiz() {
  for (const id of Object.keys(answers)) delete answers[id];
  view = 'intro';
  step = 0;
}

window.addEventListener('pagehide', resetQuiz);
window.addEventListener('pageshow', event => {
  if (event.persisted) render();
});

picker.addEventListener('change', () => {
  language = resolveLanguage(picker.value);
  const url = new URL(location.href);
  url.searchParams.set('lang', language);
  history.replaceState(history.state, '', url);
  updateLanguage();
  render();
});

screen.addEventListener('change', event => {
  const question = questions[step];
  if (view !== 'question' || event.target.name !== 'quiz-answer' ||
      !Object.hasOwn(answerSets[question.options], event.target.value)) return;
  answers[question.id] = event.target.value;
  nextButton.disabled = false;
});

document.querySelector('.quiz-main').addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  switch (button.dataset.action) {
    case 'begin':
    case 'review':
      view = 'question';
      step = 0;
      break;
    case 'restart':
      resetQuiz();
      break;
    case 'back':
      if (step > 0) step -= 1;
      else view = 'intro';
      break;
    case 'skip':
      delete answers[questions[step].id];
      if (step === total - 1) view = 'result';
      else step += 1;
      break;
    case 'next':
      if (!answers[questions[step].id]) return;
      if (step === total - 1) view = 'result';
      else step += 1;
      break;
    case 'rotate':
      resultCube?.rotate(.22, 0);
      return;
    default:
      return;
  }
  render(true);
});

updateLanguage();
document.querySelector('#language-control').hidden = false;
render();
