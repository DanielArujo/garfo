// Cérebro, parte 1: transforma 8 pontos do rosto em medidas e em formato.
// Sem tela e sem Android aqui dentro, para poder testar e trocar à vontade.

export const PONTOS = [
  { id: 'topo', nome: 'Começo da testa', dica: 'Bem no meio, onde o cabelo começa.' },
  { id: 'testaE', nome: 'Lado da testa', dica: 'Na ponta da testa, perto da têmpora.' },
  { id: 'testaD', nome: 'Lado da testa', dica: 'Na ponta da testa, perto da têmpora.' },
  { id: 'macaE', nome: 'Maçã do rosto', dica: 'Na borda do rosto, na altura dos olhos.' },
  { id: 'macaD', nome: 'Maçã do rosto', dica: 'Na borda do rosto, na altura dos olhos.' },
  { id: 'maxE', nome: 'Canto do maxilar', dica: 'Onde o osso faz a curva, abaixo da orelha.' },
  { id: 'maxD', nome: 'Canto do maxilar', dica: 'Onde o osso faz a curva, abaixo da orelha.' },
  { id: 'queixo', nome: 'Ponta do queixo', dica: 'O ponto mais baixo do rosto.' },
];

// RÉGUA PROVISÓRIA. Média e variação de cada medida na população.
// São pontos de partida, ainda NÃO calibrados com dados: é o primeiro item da
// revisão do algoritmo (ver docs/ALGORITMO.md).
export const REGUA = {
  versao: '0.1-provisoria',
  r: { media: 1.33, desvio: 0.08 },   // altura do rosto / largura nas maçãs
  t: { media: 0.80, desvio: 0.05 },   // largura da testa / largura nas maçãs
  x: { media: 0.78, desvio: 0.05 },   // largura do maxilar / largura nas maçãs
  ang: { media: 136, desvio: 7 },     // ângulo do maxilar, em graus (menor = mais marcado)
};

export const FORMATOS = {
  oval: { nome: 'oval', z: [0.3, 0.2, -0.2, 0.5], frase: 'Um pouco mais alto do que largo, com curvas suaves.' },
  redondo: { nome: 'redondo', z: [-1.4, 0.1, 0.3, 1.0], frase: 'Altura e largura parecidas, com queixo macio.' },
  quadrado: { nome: 'quadrado', z: [-1.0, 0.5, 1.3, -1.3], frase: 'Testa e maxilar largos, com cantos marcados.' },
  alongado: { nome: 'alongado', z: [1.6, 0.2, 0.4, 0.0], frase: 'Bem mais alto do que largo.' },
  coracao: { nome: 'coração', z: [0.0, 1.2, -1.3, 0.3], frase: 'Testa larga e queixo fino.' },
  losango: { nome: 'losango', z: [0.2, -1.3, -1.1, 0.0], frase: 'Maçãs largas, com testa e queixo mais finos.' },
  triangulo: { nome: 'triângulo', z: [-0.1, -1.2, 1.3, -0.3], frase: 'Maxilar mais largo do que a testa.' },
};

const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
const dot = (a, b) => a.x * b.x + a.y * b.y;
const len = (a) => Math.hypot(a.x, a.y);
const grau = (rad) => (rad * 180) / Math.PI;
export const limitar = (v, a, b) => Math.min(b, Math.max(a, v));

function anguloEm(v, a, b) {
  const p = sub(a, v), q = sub(b, v);
  return grau(Math.acos(limitar(dot(p, q) / (len(p) * len(q) || 1), -1, 1)));
}

/** Mede o rosto. A inclinação da cabeça não muda o resultado. */
export function medir(p) {
  const eixo = sub(p.queixo, p.topo);
  const altura = len(eixo);
  if (!(altura > 0)) return null;
  const v = { x: eixo.x / altura, y: eixo.y / altura };
  const u = { x: v.y, y: -v.x };
  const largura = (e, d) => Math.abs(dot(sub(d, e), u));
  const maca = largura(p.macaE, p.macaD);
  if (!(maca > 0)) return null;
  const pos = (e, d) => (dot(sub(e, p.topo), v) + dot(sub(d, p.topo), v)) / 2 / altura;
  const meio = (e, d) => dot(sub({ x: (e.x + d.x) / 2, y: (e.y + d.y) / 2 }, p.topo), u) / maca;
  return {
    r: altura / maca,
    t: largura(p.testaE, p.testaD) / maca,
    x: largura(p.maxE, p.maxD) / maca,
    ang: (anguloEm(p.maxE, p.macaE, p.queixo) + anguloEm(p.maxD, p.macaD, p.queixo)) / 2,
    yMaca: pos(p.macaE, p.macaD),
    yMax: pos(p.maxE, p.maxD),
    yTesta: pos(p.testaE, p.testaD),
    inclinacao: grau(Math.atan2(-eixo.x, eixo.y)),
    desvioMeio: Math.max(Math.abs(meio(p.macaE, p.macaD)), Math.abs(meio(p.maxE, p.maxD))),
    altura, maca,
  };
}

/** Avisa quando as medidas não dão para confiar. Lista vazia = tudo certo. */
export function problemas(m) {
  if (!m) return ['Os pontos estão um em cima do outro. Arraste cada um para o lugar.'];
  const e = [];
  if (m.r < 0.95 || m.r > 1.95) e.push('A altura do rosto ficou estranha. Confira a testa e o queixo.');
  if (m.t > 1.12 || m.t < 0.5) e.push('Os pontos da testa parecem fora do lugar.');
  if (m.x > 1.1 || m.x < 0.45) e.push('Os pontos do maxilar parecem fora do lugar.');
  if (m.yMax < m.yMaca + 0.08) e.push('O maxilar precisa ficar abaixo das maçãs do rosto.');
  if (m.desvioMeio > 0.14) e.push('O rosto parece virado para um lado. Uma foto de frente mede melhor.');
  return e;
}

/** Quanto cada medida foge da média: 0 = na média, +1 = um desvio acima. */
export function desvios(m, regua = REGUA) {
  const z = (k) => limitar((m[k] - regua[k].media) / regua[k].desvio, -2.5, 2.5);
  return { r: z('r'), t: z('t'), x: z('x'), ang: z('ang') };
}

/**
 * Formato do rosto como mistura, não como caixinha: devolve todos os formatos
 * com um peso que soma 1, do mais parecido ao menos parecido.
 */
export function classificarRosto(m, regua = REGUA) {
  const z = desvios(m, regua);
  const vz = [z.r, z.t, z.x, z.ang];
  const peso = [1.1, 1, 1, 0.7];
  const bruto = Object.entries(FORMATOS).map(([id, f]) => {
    const d2 = f.z.reduce((s, c, i) => s + peso[i] * (vz[i] - c) ** 2, 0);
    return { id, d2 };
  });
  const menor = Math.min(...bruto.map((b) => b.d2));
  const ex = bruto.map((b) => ({ id: b.id, p: Math.exp(-(b.d2 - menor) / 1.6) }));
  const soma = ex.reduce((s, b) => s + b.p, 0);
  const lista = ex.map((b) => ({ id: b.id, peso: b.p / soma })).sort((a, b) => b.peso - a.peso);
  return { lista, principal: lista[0].id, segundo: lista[1].id, duvida: lista[0].peso - lista[1].peso < 0.18 };
}

/** Medidas de exemplo de um formato, para quem prefere escolher sem foto.
 *  `forca` acima de 1 exagera as diferenças, só para os desenhos de apoio. */
export function medidasDoFormato(id, forca = 1, regua = REGUA) {
  const [r, t, x, ang] = FORMATOS[id].z;
  const v = (k, z) => regua[k].media + forca * z * regua[k].desvio;
  return { r: v('r', r), t: v('t', t), x: v('x', x), ang: v('ang', ang), yMaca: 0.46, yMax: 0.8, yTesta: 0.2, inclinacao: 0, desvioMeio: 0, altura: 0, maca: 0 };
}

/** Pontos iniciais dentro de um oval (a guia da câmera), quando não há detecção. */
export function pontosNoOval(cx, cy, rx, ry) {
  const P = (dx, dy) => ({ x: cx + dx * rx, y: cy + dy * ry });
  return {
    topo: P(0, -0.82), queixo: P(0, 0.86), testaE: P(-0.7, -0.5), testaD: P(0.7, -0.5),
    macaE: P(-0.86, -0.04), macaD: P(0.86, -0.04), maxE: P(-0.67, 0.52), maxD: P(0.67, 0.52),
  };
}
