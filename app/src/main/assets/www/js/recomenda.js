// Cérebro, parte 2: escolhe os cortes e guarda o motivo de cada escolha.
import { CORTES, MOTIVOS, CUIDADOS } from './dados.js';
import { desvios, limitar } from './medidas.js';

export const EFEITOS = ['topo', 'lat', 'queixo', 'franja', 'suave'];

/**
 * O que ajudaria este rosto, por efeito. Positivo = quer mais; negativo = quer menos.
 * Usa as medidas contínuas, não o nome do formato: um rosto "quase redondo"
 * recebe uma versão mais leve da mesma recomendação.
 */
export function necessidades(m) {
  const z = desvios(m);
  return {
    topo: -0.9 * z.r,
    lat: 0.8 * z.r - 0.6 * z.t + 0.3 * z.x,
    queixo: 0.4 * z.r - 0.9 * z.x,
    franja: 0.8 * z.r + 0.6 * z.t,
    suave: Math.max(0, -0.7 * z.ang),
  };
}

const grupoFio = (f) => (f <= 3 ? 0 : f <= 6 ? 1 : 2);

/** Comprimento mínimo que a pessoa aceita. */
function minimoAceito(resp) {
  const hoje = Number(resp.hoje);
  if (resp.corta === 'curto') return 0;
  if (resp.corta === 'queixo') return Math.min(2, hoje);
  return Math.max(0, hoje - 1);
}

export function avaliar(c, m, resp) {
  const nec = necessidades(m);
  // Contribuição de cada efeito: necessidade x quanto o corte foge do meio da escala.
  const partes = EFEITOS.map((e) => ({ e, v: nec[e] * ((c.ef[e] - 1.5) / 1.5), quer: nec[e] }));
  const soma = partes.reduce((s, p) => s + p.v, 0);
  const visual = 1 / (1 + Math.exp(-0.9 * soma));                       // 0 a 1, 0,5 = neutro

  const fio = Number(resp.fio);
  const combinaFio = c.fio[fio - 1];
  const minutos = c.min[grupoFio(fio)];
  const limite = Number(resp.tempo);
  const rotina = minutos <= limite ? 1 : limitar(1 - (minutos - limite) / 20, 0.25, 1);
  const quantidade = resp.quantidade === 'pouco' && c.ef.lat + c.ef.queixo >= 4 ? 0.85
    : resp.quantidade === 'muito' && c.id === 'chanel' ? 0.9 : 1;
  const crescer = !c.alonga && c.comp > Number(resp.hoje) + 0.6;

  const nota = (0.35 + 0.65 * visual) * combinaFio * (0.55 + 0.45 * rotina) * quantidade * (crescer ? 0.6 : 1);

  const chave = (p) => `${p.e}${p.quer > 0 ? '+' : '-'}`;
  const ajuda = partes.filter((p) => p.v > 0.12 && MOTIVOS[chave(p)]).sort((a, b) => b.v - a.v);
  const atrapalha = partes.filter((p) => p.v < -0.35 && CUIDADOS[chave(p)]).sort((a, b) => a.v - b.v);
  return {
    id: c.id, corte: c, nota, visual, combinaFio, minutos, rotina, crescer,
    motivos: ajuda.slice(0, 3).map(chave),
    cuidado: atrapalha.length ? chave(atrapalha[0]) : null,
    dentes: limitar(Math.round(nota * 5.6), 1, 5),
  };
}

/** Cortes em ordem. Só entram os que servem para o fio e para o que a pessoa aceita. */
export function recomendar(m, resp) {
  const min = minimoAceito(resp);
  const doLugar = (c) => resp.onde === 'todos' || c.onde === 'todos' || c.onde === resp.onde;
  const serve = (c) => c.fio[Number(resp.fio) - 1] >= 0.4;
  const todos = CORTES.filter(serve).map((c) => avaliar(c, m, resp)).sort((a, b) => b.nota - a.nota);
  const bons = todos.filter((a) => doLugar(a.corte) && a.corte.comp >= min);
  // Nunca devolve menos de 3: completa com o que mais se aproxima do pedido.
  const resto = todos.filter((a) => !bons.includes(a));
  const afasta = (a) => (doLugar(a.corte) ? 0 : 2) + Math.max(0, min - a.corte.comp);
  resto.sort((a, b) => afasta(a) - afasta(b) || b.nota - a.nota);
  while (bons.length < 3 && resto.length) bons.push({ ...resto.shift(), foraDoPedido: true });
  return bons;
}
