import { axes, regions } from './catalog.mjs';
import { createCube } from './cube.mjs?v=0.3.0';
import { documentHref, explorerHref } from './documents.mjs?v=0.2.5';
import { createTranslator, locales, resolveLanguage } from './i18n.mjs?v=0.3.6';
import { answerSets, assessAnswers, matchingRegions, questions, resultPoint } from './quiz-model.mjs?v=0.3.2';
import { opennessAnswers, preferenceProfile, preferenceScenarios } from './preference-model.mjs?v=0.4.0';
import en from './quiz-locales/en.mjs?v=0.4.1';
import es from './quiz-locales/es.mjs?v=0.4.1';
import ptBR from './quiz-locales/pt-BR.mjs?v=0.4.1';

const translations = { 'pt-BR': ptBR, en, es };
const screen = document.querySelector('#quiz-screen');
const navigation = document.querySelector('#quiz-navigation');
const nextButton = navigation.querySelector('[data-action="next"]');
const nextLabel = document.querySelector('#quiz-next-label');
const picker = document.querySelector('#language');
const paths = { scenarios: preferenceScenarios, relationship: questions };
const answers = Object.create(null);
let language = resolveLanguage(new URL(location.href).searchParams.get('lang'));
let view = 'intro';
let mode = 'scenarios';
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

function renderIntro(text) {
  screen.innerHTML = `<section class="quiz-hero" aria-labelledby="quiz-title">
    <div class="quiz-feature">
      <div class="quiz-feature-copy">
        <h1 id="quiz-title" tabindex="-1">${text.heading} <em>${text.emphasis}</em></h1>
        <p id="quiz-scenarios-intro">${text.scenarios.intro}</p>
        <button type="button" data-action="begin-scenarios" class="quiz-primary" aria-describedby="quiz-scenarios-intro">${text.scenarios.begin}${icon('arrow-right')}</button>
      </div>
    </div>
    <section class="quiz-secondary" aria-labelledby="quiz-relationship-title">
      <div>
        <h2 id="quiz-relationship-title">${text.relationshipName}</h2>
        <p id="quiz-relationship-intro">${text.introduction}</p>
      </div>
      <button type="button" data-action="begin" class="quiz-secondary-action" aria-describedby="quiz-relationship-intro">${text.begin}${icon('arrow-right')}</button>
    </section>
    <p class="quiz-privacy">${text.privacy}</p>
  </section>`;
}

function renderQuestion(text, atlas) {
  const question = paths[mode][step];
  const total = paths[mode].length;
  const scenario = mode === 'scenarios';
  const [prompt, help] = scenario ? [text.scenarios.prompts[question.id], text.scenarios.help] : text.prompts[question.id];
  const progress = format(text.progress, { step: atlas.number(step + 1), total: atlas.number(total) });
  const axis = axes.find(axis => axis.key === question.axis);
  const color = axis?.color ?? '#bca4ff';
  const section = scenario ? text.scenarios.themes[question.axis] : axis ? atlas.locale.axes[axis.key] : text.context;
  const topic = scenario ? section : `${section} · ${text.kinds[question.kind]}`;
  const selected = answers[question.id];
  const isScale = scenario || question.options === 'shared' || question.options === 'future';
  const layout = isScale ? ' quiz-choice-list--scale' : question.options === 'horizon' ? ' quiz-choice-list--horizon' : '';
  const scaleLayout = scenario ? ' quiz-choice-list--openness' : '';
  const answersForQuestion = scenario ? opennessAnswers : answerSets[question.options];
  const labels = scenario ? text.scenarios.options : text.options;
  const uncertainty = scenario ? ['depends', 'unsure'] : ['unknown', 'notApplicable'];
  const choices = Object.keys(answersForQuestion).filter(answer => !uncertainty.includes(answer));
  const choice = (answer, level = 0) => `<label class="quiz-option">
    <input class="sr-only" type="radio" name="quiz-answer" value="${answer}" ${answer === selected ? 'checked' : ''}>
    ${level ? `<span class="quiz-scale-dot" style="--level:${level}" aria-hidden="true"></span>` : ''}
    <span class="quiz-option-text">${labels[answer]}</span>
    ${scenario && level ? '' : `<span class="quiz-choice-check" aria-hidden="true">${icon('check')}</span>`}
  </label>`;

  screen.innerHTML = `<section class="quiz-question${scenario ? ' quiz-question--scenario' : ''}" aria-labelledby="quiz-title" style="--quiz-accent:${color}">
    <div class="quiz-question-meta"><span>${topic}</span><span>${progress}</span></div>
    <progress max="${total}" value="${step + 1}" aria-label="${progress}"></progress>
    <h1 id="quiz-title" tabindex="-1">${prompt}</h1>
    <p id="quiz-help" class="quiz-question-help">${help}</p>
    <fieldset class="quiz-options" aria-describedby="quiz-help">
      <legend class="sr-only">${prompt}</legend>
      <div class="quiz-choice-list${layout}${scaleLayout}">${choices.map((answer, index) => {
        const level = scenario ? 2 * Math.abs(opennessAnswers[answer]) + 1 : isScale ? index + 1 : 0;
        return choice(answer, level);
      }).join('')}</div>
      <div class="quiz-uncertainty">${uncertainty.map(answer => choice(answer)).join('')}</div>
    </fieldset>
  </section>`;
  const submit = scenario ? text.scenarios.submit : text.submit;
  nextLabel.textContent = step === total - 1 ? submit : text.next;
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

function resultActions(text) {
  return `<div class="quiz-actions quiz-end-actions">
    <button type="button" data-action="review" class="action-button">${text.review}</button>
    <button type="button" data-action="restart" class="quiz-back">${text.restart}</button>
    <a href="${explorerHref(language)}">${text.explore}</a>
  </div>`;
}

function renderPreferences(text, atlas) {
  const copy = text.scenarios;
  const profile = preferenceProfile(answers);
  const answered = profile.filter(({ answer }) => answer !== null).length;
  const count = format(copy.coverage, { answered: atlas.number(answered), total: atlas.number(profile.length) });
  screen.innerHTML = `<section class="quiz-results quiz-preferences" aria-labelledby="quiz-title">
    <header class="quiz-result-heading">
      <p class="eyebrow quiz-eyebrow">${icon('list-checks')}${count}</p>
      <h1 id="quiz-title" tabindex="-1">${copy.resultTitle}</h1>
      <p>${copy.resultCopy}</p>
    </header>
    <div class="quiz-profile">
      ${axes.map(({ key }) => `<section class="quiz-profile-group">
        <h2>${copy.themes[key]}</h2>
        <dl>${profile.filter(({ axis }) => axis === key).map(({ id, answer }) =>
          `<div><dt>${copy.prompts[id]}</dt><dd>${answer === null ? copy.skipped : copy.options[answer]}</dd></div>`).join('')}</dl>
      </section>`).join('')}
    </div>
    ${resultActions(text)}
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
    ${resultActions(text)}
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
  if (view === 'intro') renderIntro(text);
  if (view === 'question') renderQuestion(text, atlas);
  if (view === 'result' && mode === 'scenarios') renderPreferences(text, atlas);
  if (view === 'result' && mode === 'relationship') renderResult(text, atlas);
  if (focusHeading) {
    document.querySelector('#quiz-title').focus({ preventScroll: true });
    if (view !== 'question') screen.scrollIntoView({ block: 'start' });
  }
}

function resetQuiz() {
  for (const id of Object.keys(answers)) delete answers[id];
  view = 'intro';
  mode = 'scenarios';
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
  if (view !== 'question' || event.target.name !== 'quiz-answer') return;
  const question = paths[mode][step];
  const choices = mode === 'scenarios' ? opennessAnswers : answerSets[question.options];
  if (!Object.hasOwn(choices, event.target.value)) return;
  answers[question.id] = event.target.value;
  nextButton.disabled = false;
});

document.querySelector('.quiz-main').addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  switch (button.dataset.action) {
    case 'begin-scenarios':
    case 'begin':
    case 'review':
      if (button.dataset.action === 'begin-scenarios') mode = 'scenarios';
      if (button.dataset.action === 'begin') mode = 'relationship';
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
      delete answers[paths[mode][step].id];
      if (step === paths[mode].length - 1) view = 'result';
      else step += 1;
      break;
    case 'next':
      if (!answers[paths[mode][step].id]) return;
      if (step === paths[mode].length - 1) view = 'result';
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
