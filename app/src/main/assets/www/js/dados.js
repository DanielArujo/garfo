// Conteúdo do app: perguntas, fios, cortes e explicações.

// Escala de 8 tipos, do liso ao crespo, proposta por Loussouarn et al. (2007).
// O estudo numera os tipos; os apelidos em português são nossos.
export const FIOS = [
  { id: 1, nome: 'Liso' },
  { id: 2, nome: 'Levemente ondulado' },
  { id: 3, nome: 'Ondulado' },
  { id: 4, nome: 'Cacho aberto' },
  { id: 5, nome: 'Cacheado' },
  { id: 6, nome: 'Cacho fechado' },
  { id: 7, nome: 'Crespo' },
  { id: 8, nome: 'Crespo bem fechado' },
];

export const PERGUNTAS = [
  {
    titulo: 'Oi, eu sou o Garfo! Me conta da sua rotina.',
    itens: [
      { id: 'tempo', texto: 'Quanto tempo de manhã para o cabelo?', op: [['5', '5 minutos'], ['15', '15 minutos'], ['99', 'O que precisar']] },
      { id: 'corta', texto: 'Até onde você topa cortar?', op: [['pontas', 'Só as pontas'], ['queixo', 'Até o queixo'], ['curto', 'Bem curto']] },
      { id: 'onde', texto: 'Quais cortes você quer ver?', op: [['barbearia', 'De barbearia'], ['salao', 'De salão'], ['todos', 'Todos']] },
    ],
  },
  {
    titulo: 'Agora me fala desse cabelo.',
    itens: [
      { id: 'fio', texto: 'Qual fio parece mais com o seu?', dica: 'Pense nele lavado, seco e sem nada.', tipo: 'fios' },
      { id: 'hoje', texto: 'Como ele está hoje?', op: [['0', 'Raspado'], ['1', 'Curto'], ['2', 'Médio'], ['4', 'Longo']] },
      { id: 'quantidade', texto: 'Quanto cabelo você tem?', op: [['pouco', 'Pouco'], ['medio', 'Médio'], ['muito', 'Muito']] },
      { id: 'quimica', texto: 'Ele está natural?', op: [['natural', 'Natural'], ['quimica', 'Com química'], ['trancado', 'Trançado']] },
    ],
  },
];

// Efeito visual de cada corte, de 0 (nenhum) a 3 (muito):
//   topo   volume no alto        lat     volume nas têmporas
//   queixo volume no maxilar     franja  quanto cobre a testa
//   suave  textura e movimento
// fio: o quanto o corte funciona em cada um dos 8 tipos, de 0 a 1.
// min: minutos por dia em fio liso/ondulado (1 a 3), cacheado (4 a 6) e crespo (7 e 8).
// comp: comprimento do corte (0 raspado, 1 curto, 2 médio, 3 no ombro, 4 longo).
// Valores provisórios, definidos por regra de visagismo. Ver docs/ALGORITMO.md.
export const CORTES = [
  { id: 'degrade-alto', curto: 'Degradê alto', nome: 'Degradê alto com volume', onde: 'barbearia', comp: 1,
    ef: { topo: 3, lat: 0, queixo: 0, franja: 0, suave: 1 }, fio: [0.7, 0.85, 1, 1, 1, 0.95, 0.9, 0.85], min: [12, 7, 7],
    ficha: ['Laterais e nuca em degradê alto, começando na pele', 'Topo com cerca de 6 a 8 cm, mais longo na frente', 'Textura no topo com tesoura, sem desfiar demais'], volta: 'a cada 3 semanas' },
  { id: 'degrade-baixo', curto: 'Degradê baixo', nome: 'Degradê baixo clássico', onde: 'barbearia', comp: 1,
    ef: { topo: 1, lat: 1, queixo: 0, franja: 0, suave: 1 }, fio: [1, 1, 1, 0.95, 0.95, 0.95, 1, 1], min: [4, 4, 4],
    ficha: ['Degradê baixo, só perto da orelha e da nuca', 'Laterais na tesoura ou máquina 3', 'Topo com cerca de 3 a 4 cm'], volta: 'a cada 4 semanas' },
  { id: 'crop', curto: 'Crop', nome: 'Crop com franja curta', onde: 'barbearia', comp: 1,
    ef: { topo: 1, lat: 0, queixo: 0, franja: 2.5, suave: 1.5 }, fio: [0.9, 1, 1, 1, 0.95, 0.85, 0.8, 0.7], min: [5, 5, 5],
    ficha: ['Laterais em degradê médio', 'Topo curto e texturizado, puxado para a frente', 'Franja curta, acima da sobrancelha'], volta: 'a cada 3 semanas' },
  { id: 'social', curto: 'Social', nome: 'Social com risca lateral', onde: 'barbearia', comp: 1,
    ef: { topo: 2, lat: 1, queixo: 0, franja: 0, suave: 0 }, fio: [1, 1, 0.9, 0.6, 0.45, 0.35, 0.3, 0.3], min: [10, 15, 20],
    ficha: ['Laterais na tesoura, sem marcar a pele', 'Topo com cerca de 6 cm, penteado para o lado', 'Risca no lado em que o cabelo já abre sozinho'], volta: 'a cada 4 semanas' },
  { id: 'raspado', curto: 'Raspado', nome: 'Raspado na máquina', onde: 'barbearia', comp: 0,
    ef: { topo: 0, lat: 0, queixo: 0, franja: 0, suave: 0 }, fio: [0.85, 0.9, 0.95, 1, 1, 1, 1, 1], min: [1, 1, 1],
    ficha: ['Máquina 2 ou 3 no topo', 'Máquina 1 nas laterais', 'Contorno limpo na testa e na nuca'], volta: 'a cada 2 semanas' },
  { id: 'medio', curto: 'Médio', nome: 'Médio natural', onde: 'todos', comp: 2,
    ef: { topo: 1, lat: 2.5, queixo: 1, franja: 1, suave: 2.5 }, fio: [0.8, 0.95, 1, 1, 1, 0.85, 0.6, 0.5], min: [8, 10, 15],
    ficha: ['Comprimento até o fim da orelha', 'Laterais cheias, sem máquina', 'Camadas leves para dar movimento'], volta: 'a cada 7 semanas' },
  { id: 'black', curto: 'Black', nome: 'Black arredondado', onde: 'todos', comp: 2,
    ef: { topo: 2, lat: 3, queixo: 2.5, franja: 0, suave: 3 }, fio: [0, 0, 0, 0.1, 0.6, 0.9, 1, 1], min: [20, 15, 14],
    ficha: ['Formato redondo, cheio até a altura do queixo', 'Cortar com o cabelo seco e armado', 'Só acertar o contorno, sem afinar as pontas'], volta: 'a cada 8 semanas' },
  { id: 'tapered', curto: 'Tapered', nome: 'Tapered', onde: 'todos', comp: 1,
    ef: { topo: 2.5, lat: 0.5, queixo: 0, franja: 0.5, suave: 2 }, fio: [0, 0, 0.1, 0.4, 0.9, 1, 1, 1], min: [15, 10, 10],
    ficha: ['Nuca e laterais bem curtas, em degradê suave', 'Topo cheio, com o cacho definido', 'Transição arredondada, sem linha marcada'], volta: 'a cada 4 semanas' },
  { id: 'trancas', curto: 'Tranças', nome: 'Tranças soltas', onde: 'todos', comp: 4, alonga: true,
    ef: { topo: 0.5, lat: 1, queixo: 1.5, franja: 0, suave: 0.5 }, fio: [0, 0, 0, 0.2, 0.6, 0.9, 1, 1], min: [5, 5, 5],
    ficha: ['Tranças soltas de espessura média', 'Comprimento abaixo do ombro', 'Pedir sem apertar a raiz, principalmente na testa'], volta: 'refazer em 4 a 6 semanas' },
  { id: 'pixie', curto: 'Pixie', nome: 'Pixie com franja lateral', onde: 'salao', comp: 1,
    ef: { topo: 2, lat: 0.5, queixo: 0, franja: 2, suave: 1.5 }, fio: [0.9, 1, 1, 0.9, 0.8, 0.7, 0.6, 0.55], min: [8, 10, 12],
    ficha: ['Nuca e laterais curtas, na tesoura', 'Topo com cerca de 7 cm', 'Franja longa, jogada para o lado'], volta: 'a cada 5 semanas' },
  { id: 'chanel', curto: 'Chanel', nome: 'Chanel na altura do queixo', onde: 'salao', comp: 2.5,
    ef: { topo: 0.5, lat: 1, queixo: 3, franja: 0, suave: 0.5 }, fio: [1, 1, 0.9, 0.8, 0.7, 0.6, 0.5, 0.45], min: [10, 15, 20],
    ficha: ['Base reta na altura do queixo', 'Sem camadas, ou só uma leve por dentro', 'Risca lateral suave'], volta: 'a cada 7 semanas' },
  { id: 'longbob', curto: 'Long bob', nome: 'Long bob com franja cortina', onde: 'salao', comp: 3,
    ef: { topo: 0.5, lat: 2.5, queixo: 2, franja: 2.5, suave: 2.5 }, fio: [0.8, 1, 1, 1, 0.9, 0.7, 0.5, 0.4], min: [14, 12, 18],
    ficha: ['Comprimento entre o queixo e o ombro', 'Franja cortina aberta no meio, até a maçã do rosto', 'Camadas longas para o volume abrir dos lados'], volta: 'a cada 8 semanas' },
  { id: 'shag', curto: 'Shag', nome: 'Shag em camadas', onde: 'salao', comp: 3,
    ef: { topo: 2, lat: 2.5, queixo: 1, franja: 2, suave: 3 }, fio: [0.65, 0.9, 1, 1, 1, 0.9, 0.7, 0.6], min: [10, 8, 12],
    ficha: ['Comprimento no ombro', 'Muitas camadas, as mais curtas no topo', 'Franja repicada, misturada às laterais'], volta: 'a cada 8 semanas' },
  { id: 'camadas', curto: 'Em camadas', nome: 'Longo em camadas', onde: 'salao', comp: 4,
    ef: { topo: 1, lat: 1, queixo: 2, franja: 0.5, suave: 2.5 }, fio: [0.9, 1, 1, 1, 0.95, 0.85, 0.75, 0.7], min: [15, 15, 22],
    ficha: ['Manter o comprimento', 'Camadas a partir do queixo', 'Pontas leves, sem ficar ralo'], volta: 'a cada 10 semanas' },
  { id: 'reto', curto: 'Longo reto', nome: 'Longo reto', onde: 'salao', comp: 4,
    ef: { topo: 0, lat: 0.5, queixo: 1, franja: 0, suave: 0 }, fio: [1, 1, 0.8, 0.6, 0.5, 0.45, 0.4, 0.4], min: [12, 18, 25],
    ficha: ['Manter o comprimento', 'Base reta, sem camadas', 'Risca no meio'], volta: 'a cada 10 semanas' },
];
export const corte = (id) => CORTES.find((c) => c.id === id);

// Explicações por comparação. A chave é o efeito e a direção em que ele ajuda.
export const MOTIVOS = {
  'topo+': { desenho: 'cartola', titulo: 'O topo funciona como uma cartola', texto: 'A altura em cima puxa o olhar para o alto, e o rosto parece mais longo.' },
  'topo-': { desenho: 'sofa', titulo: 'O topo baixo funciona como um sofá', texto: 'Sem altura em cima, o conjunto fica mais baixo, e o rosto não parece tão comprido.' },
  'lat+': { desenho: 'arvore', titulo: 'Os lados funcionam como copa de árvore', texto: 'O volume nas laterais soma largura onde o rosto é mais estreito.' },
  'lat-': { desenho: 'lapis', titulo: 'Os lados baixos funcionam como um lápis', texto: 'Sem volume nas laterais, o contorno fica mais fino.' },
  'queixo+': { desenho: 'sino', titulo: 'O comprimento funciona como um sino', texto: 'O volume abre perto do queixo e completa a parte em que o rosto afina.' },
  'queixo-': { desenho: 'sorvete', titulo: 'O corte funciona como uma casquinha', texto: 'Cheio em cima e leve embaixo, ele tira o peso da região do maxilar.' },
  'franja+': { desenho: 'cortina', titulo: 'A franja funciona como cortina', texto: 'Ela cobre um pedaço da testa, e o rosto parece mais curto em cima.' },
  'franja-': { desenho: 'janela', titulo: 'A testa livre funciona como janela aberta', texto: 'Com a testa à mostra, o rosto ganha altura.' },
  'suave+': { desenho: 'nuvem', titulo: 'A textura funciona como uma nuvem', texto: 'O movimento dos fios deixa as linhas do maxilar mais suaves.' },
};
export const CUIDADOS = {
  'topo+': 'Ele deixa o topo baixo, então não ajuda a alongar o rosto.',
  'topo-': 'Ele sobe no topo. Peça um pouco menos de altura.',
  'lat+': 'Ele é baixo dos lados. Peça para não raspar demais.',
  'lat-': 'Ele abre dos lados. Peça para tirar um pouco de volume nas têmporas.',
  'queixo+': 'Ele não preenche a região do queixo.',
  'queixo-': 'Ele junta volume no maxilar. Peça pontas mais leves ali.',
  'franja+': 'Ele deixa a testa toda à mostra.',
  'franja-': 'A franja encurta o rosto. Dá para usar mais aberta ou de lado.',
  'suave+': 'Ele tem linhas retas, que marcam mais o maxilar.',
};

export const ESTUDOS = [
  { tag: 'Estudo', texto: 'Os 8 tipos de fio vêm de medidas feitas em 2.449 pessoas de 22 países.', fonte: 'Loussouarn e equipe, 2007', url: 'https://pubmed.ncbi.nlm.nih.gov/17919196' },
  { tag: 'Técnica', texto: 'A relação entre formato do rosto e corte vem do visagismo, a prática de equilibrar volumes. É experiência de profissionais, não uma lei da ciência.', fonte: 'Prática de barbeiros e cabeleireiros' },
];

// Cores do desenho. A foto sugere a mais próxima; a pessoa pode trocar.
export const PELES = ['#F8DCC8', '#F0C6A4', '#E3B088', '#D29A6E', '#BC8155', '#A46B43', '#8A5636', '#70442C', '#5A3523', '#48291B'];
export const CABELOS = [['#1C1310', 'Preto'], ['#3A2218', 'Castanho escuro'], ['#5E3A24', 'Castanho'], ['#8A5A34', 'Castanho claro'], ['#B98A4E', 'Loiro escuro'], ['#DDB973', 'Loiro'], ['#EBDCB8', 'Platinado'], ['#8E3B1E', 'Ruivo'], ['#8C8A8C', 'Grisalho'], ['#DEDCDC', 'Branco'], ['#2F5FA8', 'Azul'], ['#C2478A', 'Rosa']];
