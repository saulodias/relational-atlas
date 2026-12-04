export const axes = [
  { key: 'exclusividade', symbol: 'X', color: '#ff8f77' },
  { key: 'compartilhamento', symbol: 'Y', color: '#bca4ff' },
  { key: 'compromisso', symbol: 'Z', color: '#73dcc7' },
];

export const focuses = ['acordos', 'vinculos'];

// Coordenadas ilustrativas em passo de 10. A ordem das chaves acompanha os eixos.
export const regions = [
  {
    id: 'monogamia', focus: 'acordos', color: '#ff8f77',
    bounds: { exclusividade: [80, 100], compartilhamento: [20, 90], compromisso: [30, 100] },
    properties: ['composicao', 'institucionalizacao'],
  },
  {
    id: 'aberto', focus: 'acordos', color: '#c4a8ff',
    bounds: { exclusividade: [30, 70], compartilhamento: [20, 80], compromisso: [30, 90] },
    properties: ['transparencia', 'composicao'],
  },
  {
    id: 'poliamor', focus: 'vinculos', color: '#73dcc7',
    bounds: { exclusividade: [0, 50], compartilhamento: [20, 90], compromisso: [40, 100] },
    properties: ['hierarquia', 'composicao'],
  },
  {
    id: 'swing', focus: 'acordos', color: '#f8ca74',
    bounds: { exclusividade: [50, 80], compartilhamento: [30, 90], compromisso: [40, 90] },
    properties: ['composicao', 'transparencia'],
  },
  {
    id: 'amizade-intima', focus: 'vinculos', color: '#84baff',
    bounds: { exclusividade: [0, 60], compartilhamento: [0, 50], compromisso: [10, 80] },
    properties: ['reciprocidade'],
  },
  {
    id: 'queerplatonica', focus: 'vinculos', color: '#f49cca',
    bounds: { exclusividade: [10, 80], compartilhamento: [20, 90], compromisso: [40, 100] },
    properties: ['poder-decisorio', 'institucionalizacao'],
  },
];
