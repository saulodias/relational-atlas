import { axes } from './catalog.mjs';

// As opções sem pontuação são mantidas distintas no estado do questionário.
const uncertainty = { unknown: null, notApplicable: null };
const shared = { none: 0, smallPart: 25, half: 50, most: 75, nearlyAll: 100, ...uncertainty };
export const answerSets = {
  agreement: { open: 0, conditional: 50, reserved: 100, noAgreement: null, ...uncertainty },
  shared,
  horizon: { oneOff: 0, nearTerm: 25, comingMonths: 50, longTerm: 75, indefinite: 100, noSharedExpectation: null, ...uncertainty },
  future: { noFuture: 0, one: 25, aFew: 50, several: 75, extensive: 100, ...uncertainty },
  practice: { no: null, yes: null, ...uncertainty },
  preference: { preferOpen: null, preferConditional: null, preferReserved: null, noPreference: null, ...uncertainty },
};

export const questions = [
  { id: 'sexualAgreement', axis: 'exclusividade', kind: 'agreement', options: 'agreement' },
  { id: 'romanticAgreement', axis: 'exclusividade', kind: 'agreement', options: 'agreement' },
  { id: 'otherIntimacy', axis: 'exclusividade', kind: 'agreement', options: 'agreement' },
  { id: 'timeShared', axis: 'compartilhamento', kind: 'practice', options: 'shared' },
  { id: 'resourcesShared', axis: 'compartilhamento', kind: 'practice', options: 'shared' },
  { id: 'careShared', axis: 'compartilhamento', kind: 'practice', options: 'shared' },
  { id: 'continuity', axis: 'compromisso', kind: 'agreement', options: 'horizon' },
  { id: 'plans', axis: 'compromisso', kind: 'agreement', options: 'future' },
  { id: 'obligations', axis: 'compromisso', kind: 'agreement', options: 'future' },
  { id: 'sexualPractice', kind: 'practice', options: 'practice' },
  { id: 'sexualPreference', kind: 'preference', options: 'preference' },
];

export function assessAnswers(answers) {
  const result = {};
  for (const { key } of axes) {
    const items = questions.filter(question => question.axis === key);
    const values = items.map(({ id, options }) => answerSets[options][answers[id]])
      .filter(Number.isFinite);
    const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
    result[key] = {
      score: values.length >= 2 ? Math.round(mean / 5) * 5 : null,
      answered: values.length,
      total: items.length,
    };
  }
  return result;
}

export function resultPoint(assessment) {
  if (axes.some(({ key }) => assessment[key].score === null)) return null;
  return Object.fromEntries(axes.map(({ key }) => [key, assessment[key].score]));
}

export function matchingRegions(point, regions) {
  if (!point) return [];
  return regions.filter(region => axes.every(({ key }) => {
    const [low, high] = region.bounds[key];
    return point[key] >= low && point[key] <= high;
  }));
}
