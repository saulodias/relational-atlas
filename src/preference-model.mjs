export const opennessAnswers = {
  opposed: -2,
  somewhatOpposed: -1,
  neutral: 0,
  somewhatOpen: 1,
  open: 2,
  depends: null,
  unsure: null,
};

export const preferenceScenarios = [
  { id: 'outsideDates', axis: 'exclusividade' },
  { id: 'outsideSex', axis: 'exclusividade' },
  { id: 'sharedTime', axis: 'compartilhamento' },
  { id: 'sharedExpenses', axis: 'compartilhamento' },
  { id: 'oneYearPlan', axis: 'compromisso' },
  { id: 'ongoingSupport', axis: 'compromisso' },
];

export function preferenceProfile(answers) {
  return preferenceScenarios.map(({ id, axis }) => ({
    id,
    axis,
    answer: Object.hasOwn(opennessAnswers, answers[id]) ? answers[id] : null,
  }));
}
