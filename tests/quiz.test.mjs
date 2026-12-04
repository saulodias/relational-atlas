import assert from 'node:assert/strict';
import test from 'node:test';
import { axes, regions } from '../src/catalog.mjs';
import { answerSets, assessAnswers, matchingRegions, questions, resultPoint } from '../src/quiz-model.mjs';
import { opennessAnswers, preferenceProfile, preferenceScenarios } from '../src/preference-model.mjs';
import en from '../src/quiz-locales/en.mjs';
import es from '../src/quiz-locales/es.mjs';
import ptBR from '../src/quiz-locales/pt-BR.mjs';

const sample = {
  sexualAgreement: 'conditional', romanticAgreement: 'conditional', otherIntimacy: 'conditional',
  timeShared: 'most', resourcesShared: 'half', careShared: 'half',
  continuity: 'longTerm', plans: 'several', obligations: 'several',
};

test('o questionário tem três itens pontuáveis por eixo e contexto separado', () => {
  assert.equal(new Set(questions.map(({ id }) => id)).size, questions.length);
  for (const { key } of axes) assert.equal(questions.filter(({ axis }) => axis === key).length, 3);
  for (const question of questions) {
    const values = Object.values(answerSets[question.options]).filter(Number.isFinite);
    assert.equal(values.length > 0, Boolean(question.axis));
    assert.ok(values.every(value => value >= 0 && value <= 100));
  }
});

test('perguntas, opções e textos têm cobertura em três idiomas', () => {
  for (const copy of [ptBR, en, es]) {
    assert.deepEqual(Object.keys(copy).sort(), Object.keys(ptBR).sort());
    for (const { id, options, kind } of questions) {
      assert.ok(copy.kinds[kind]);
      assert.equal(copy.prompts[id].length, 2);
      for (const choice of Object.keys(answerSets[options])) assert.ok(copy.options[choice], choice);
    }
  }
});

test('a escala de preferências tem cinco posições e escolhas separadas para dúvida e condições', () => {
  assert.deepEqual(Object.values(opennessAnswers), [-2, -1, 0, 1, 2, null, null]);
  const allIds = [...questions, ...preferenceScenarios].map(({ id }) => id);
  assert.equal(new Set(allIds).size, allIds.length);
  for (const { key } of axes) assert.equal(preferenceScenarios.filter(({ axis }) => axis === key).length, 2);
  for (const { scenarios } of [ptBR, en, es]) {
    for (const { id, axis } of preferenceScenarios) {
      assert.ok(scenarios.prompts[id]);
      assert.ok(scenarios.themes[axis]);
    }
    for (const choice of Object.keys(opennessAnswers)) assert.ok(scenarios.options[choice], choice);
  }
});

test('o perfil conserva respostas distintas e não alimenta o ponto do vínculo', () => {
  const answers = { outsideDates: 'neutral', outsideSex: 'depends', sharedTime: 'unsure', sharedExpenses: 'open', oneYearPlan: 'invalid' };
  assert.deepEqual(preferenceProfile(answers).map(({ answer }) => answer), ['neutral', 'depends', 'unsure', 'open', null, null]);
  assert.equal(resultPoint(assessAnswers(answers)), null);
  assert.deepEqual(assessAnswers({ ...sample, ...answers }), assessAnswers(sample));
});

test('pontua apenas valores conhecidos e exige duas respostas por eixo', () => {
  const answers = { ...sample, sexualAgreement: 'noAgreement', romanticAgreement: 'notApplicable', otherIntimacy: 'unknown' };
  const result = assessAnswers(answers);
  assert.deepEqual(result.exclusividade, { score: null, answered: 0, total: 3 });
  assert.deepEqual(result.compartilhamento, { score: 60, answered: 3, total: 3 });
  assert.equal(resultPoint(result), null);
  const noSharedExpectation = assessAnswers({ ...sample, continuity: 'noSharedExpectation' });
  assert.deepEqual(noSharedExpectation.compromisso, { score: 75, answered: 2, total: 3 });
  const zeros = assessAnswers({ sexualAgreement: 'open', romanticAgreement: 'open' });
  assert.deepEqual(zeros.exclusividade, { score: 0, answered: 2, total: 3 });
});

test('a prática sexual e a preferência contextualizam sem alterar as coordenadas', () => {
  assert.ok('preferReserved' in answerSets.preference);
  assert.equal(answerSets.preference.preferReserved, null);
  const first = assessAnswers(sample);
  const second = assessAnswers({ ...sample, sexualPractice: 'yes', sexualPreference: 'preferReserved' });
  assert.deepEqual(first, second);
  assert.deepEqual(resultPoint(first), { exclusividade: 50, compartilhamento: 60, compromisso: 75 });
});

test('as regiões usam intervalos fechados e podem ter zero ou várias correspondências', () => {
  const point = resultPoint(assessAnswers(sample));
  assert.deepEqual(matchingRegions(point, regions).map(({ id }) => id), ['aberto', 'poliamor', 'swing', 'queerplatonica']);
  assert.deepEqual(matchingRegions({ exclusividade: 20, compartilhamento: 100, compromisso: 100 }, regions), []);
  assert.deepEqual(matchingRegions(null, regions), []);
});
