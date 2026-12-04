export const axes = [
  { key: 'exclusividade', symbol: 'X', label: 'Exclusividade', color: '#ff8f77' },
  { key: 'compartilhamento', symbol: 'Y', label: 'Compartilhamento', color: '#bca4ff' },
  { key: 'compromisso', symbol: 'Z', label: 'Compromisso', color: '#73dcc7' },
];

export const focuses = [
  { id: 'acordos', label: 'Acordos' },
  { id: 'vinculos', label: 'Vínculos' },
];

// Coordenadas ilustrativas em passo de 10. A ordem das chaves acompanha os eixos.
export const regions = [
  {
    id: 'monogamia', name: 'Monogamia', focus: 'acordos', color: '#ff8f77',
    short: 'Exclusividade sexual e romântica',
    description: 'Os participantes reservam entre si experiências sexuais e vínculos românticos. A rotina compartilhada e os planos de continuidade podem variar bastante.',
    bounds: { exclusividade: [80, 100], compartilhamento: [20, 90], compromisso: [30, 100] },
    properties: { composição: 'Dois participantes no vínculo focal', institucionalização: 'Variável' },
  },
  {
    id: 'aberto', name: 'Relacionamento aberto', focus: 'acordos', color: '#c4a8ff',
    short: 'Abertura sexual negociada',
    description: 'Nesta acepção, o acordo permite experiências sexuais com outras pessoas. Os participantes podem reservar vínculos românticos entre si e negociar quando e como comunicar encontros.',
    bounds: { exclusividade: [30, 70], compartilhamento: [20, 80], compromisso: [30, 90] },
    properties: { transparência: 'As regras sobre o que é comunicado podem variar', composição: 'O exemplo parte de um vínculo focal' },
  },
  {
    id: 'poliamor', name: 'Poliamor', focus: 'vinculos', color: '#73dcc7',
    short: 'Possibilidade de múltiplos vínculos amorosos',
    description: 'Há abertura acordada para mais de um vínculo amoroso. Cada vínculo pode ter seus próprios compromissos, e as pessoas podem compartilhar moradia e recursos em graus diferentes.',
    bounds: { exclusividade: [0, 50], compartilhamento: [20, 90], compromisso: [40, 100] },
    properties: { hierarquia: 'Pode ser explícita, emergente ou ausente', composição: 'Duas ou mais pessoas na rede considerada' },
  },
  {
    id: 'swing', name: 'Swing', focus: 'acordos', color: '#f8ca74',
    short: 'Experiências sexuais compartilhadas com terceiros',
    description: 'A abertura sexual ocorre em contextos combinados, frequentemente com participação conjunta. Os acordos sobre outros contextos e sobre vínculos românticos podem variar.',
    bounds: { exclusividade: [50, 80], compartilhamento: [30, 90], compromisso: [40, 90] },
    properties: { composição: 'O exemplo parte de um par focal e inclui outras pessoas nos encontros', transparência: 'Os limites das experiências são combinados' },
  },
  {
    id: 'amizade-intima', name: 'Amizade com intimidade sexual', focus: 'vinculos', color: '#84baff',
    short: 'Amizade que inclui experiências sexuais',
    description: 'Uma amizade inclui intimidade sexual. Pode haver compromissos duradouros de amizade, com ou sem acordos de exclusividade para a intimidade.',
    bounds: { exclusividade: [0, 60], compartilhamento: [0, 50], compromisso: [10, 80] },
    properties: { reciprocidade: 'Expectativas e acordos podem ser simétricos ou diferentes entre participantes' },
  },
  {
    id: 'queerplatonica', name: 'Parceria queerplatônica', focus: 'vinculos', color: '#f49cca',
    short: 'Parceria fora da distinção usual entre amizade e romance',
    description: 'As pessoas definem uma parceria com sentido próprio, para além da distinção comum entre amizade e romance. A parceria pode envolver planos e responsabilidades em comum, e ter diferentes acordos sobre intimidade.',
    bounds: { exclusividade: [10, 80], compartilhamento: [20, 90], compromisso: [40, 100] },
    properties: { 'poder decisório': 'Depende de como os participantes negociam decisões', institucionalização: 'Variável' },
  },
];
