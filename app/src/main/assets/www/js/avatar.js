// Desenha a pessoa com as proporções medidas e qualquer corte em qualquer tipo de fio.
import { limitar } from './medidas.js';

const n = (v) => +v.toFixed(1);
function sorteio(semente) { let s = semente >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// Cabeça de referência em que os cortes foram desenhados.
const REF = { m: 66, topo: 88, queixo: 256 };

/** Geometria da cabeça a partir das medidas (viewBox 0 0 300 380). */
export function cabeca(med) {
  const r = limitar(med.r, 1.08, 1.7), L = 150 / Math.sqrt(r), H = 150 * Math.sqrt(r);
  const topo = 172 - H * 0.49, m = L / 2;
  return {
    r, H, m, topo, queixo: topo + H,
    t: m * limitar(med.t, 0.62, 1.02), x: m * limitar(med.x, 0.58, 1.02),
    yT: topo + H * limitar(med.yTesta, 0.14, 0.3), yM: topo + H * limitar(med.yMaca, 0.36, 0.56), yX: topo + H * limitar(med.yMax, 0.7, 0.88),
    macio: limitar((med.ang - 118) / 36, 0, 1),
  };
}

/** Curva suave por uma lista de pontos. */
function curva(pts, fechada = true, tensao = 0.5) {
  const N = pts.length, g = (i) => (fechada ? pts[(i + N) % N] : pts[limitar(i, 0, N - 1)]);
  let d = `M${n(pts[0][0])} ${n(pts[0][1])}`;
  for (let i = 0; i < (fechada ? N : N - 1); i++) {
    const [a, b, c, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)], k = tensao / 3;
    d += `C${n(b[0] + (c[0] - a[0]) * k)} ${n(b[1] + (c[1] - a[1]) * k)} ${n(c[0] - (e[0] - b[0]) * k)} ${n(c[1] - (e[1] - b[1]) * k)} ${n(c[0])} ${n(c[1])}`;
  }
  return d + (fechada ? 'Z' : '');
}

export function contornoRosto(g) {
  const baixo = g.H * (0.035 + 0.02 * (1 - g.macio));
  const dir = [[0, g.topo], [g.t * 0.62, g.topo + g.H * 0.05], [g.t * 0.98, g.yT], [g.m, g.yM], [g.x * 0.72 + g.m * 0.28, (g.yM + g.yX) / 2 + g.H * 0.04], [g.x, g.yX], [g.x * (0.5 + 0.06 * (1 - g.macio)), g.queixo - baixo]];
  const esq = dir.slice(1).reverse().map(([x, y]) => [-x, y]);
  return curva([...dir, [0, g.queixo], ...esq].map(([x, y]) => [150 + x, y]), true, 0.52 + 0.04 * g.macio);
}

// ---------- cortes: formas em volta da cabeça de referência (x a partir do centro) ----------
const sim = (d) => [...d, ...d.slice().reverse().filter(([x]) => x !== 0).map(([x, y]) => [-x, y])];
const faixa = (fora, dentro) => [...fora, ...dentro, ...dentro.slice().reverse().filter(([x]) => x !== 0).map(([x, y]) => [-x, y]), ...fora.slice().reverse().filter(([x]) => x !== 0).map(([x, y]) => [-x, y])];
const LINHA = [[61, 158], [54, 126], [30, 109], [0, 105]];
export const FORMAS = {
  raspado: { raspado: true },
  'degrade-alto': { lados: 'alto', liso: [[[-63, 118], [-66, 90], [-54, 68], [-22, 50], [22, 40], [54, 46], [68, 70], [66, 112], [56, 118], [46, 106], [12, 101], [-24, 106], [-50, 116]]], frente: [sim([[0, 46], [36, 47], [60, 62], [67, 92], [62, 116], [52, 118], [30, 110], [0, 107]])] },
  'degrade-baixo': { lados: 'baixo', frente: [faixa([[0, 68], [42, 74], [64, 104], [69, 146]], [[61, 146], [54, 124], [30, 110], [0, 107]])] },
  crop: { lados: 'alto', liso: [[[-65, 122], [-62, 94], [-40, 74], [0, 69], [40, 74], [62, 94], [65, 122], [54, 128], [46, 121], [36, 130], [26, 122], [14, 131], [4, 123], [-8, 131], [-18, 122], [-30, 130], [-42, 121], [-54, 128]]], frente: [sim([[0, 68], [40, 72], [64, 96], [65, 122], [52, 128], [30, 127], [0, 124]])] },
  social: { lados: 'baixo', frente: [[[-66, 138], [-63, 104], [-50, 84], [-44, 66], [-10, 50], [34, 48], [62, 64], [72, 100], [69, 140], [60, 134], [52, 112], [20, 104], [-20, 104], [-52, 116], [-60, 136]]] },
  medio: { tras: sim([[0, 60], [52, 66], [84, 102], [92, 150], [90, 200], [72, 226], [0, 220]]), frente: [faixa([[0, 62], [50, 68], [80, 106], [85, 160], [80, 192]], [[62, 178], [57, 142], [38, 122], [16, 116], [0, 100]])] },
  black: { tras: sim([[0, 42], [62, 52], [102, 92], [118, 150], [110, 206], [84, 242], [0, 236]]), frente: [faixa([[0, 60], [54, 70], [84, 110], [86, 156]], LINHA)] },
  tapered: { lados: 'alto', frente: [sim([[0, 50], [46, 56], [72, 80], [73, 106], [63, 120], [50, 118], [26, 110], [0, 107]])] },
  trancas: { trancas: true, frente: [faixa([[0, 74], [44, 79], [64, 108], [69, 158]], LINHA)] },
  pixie: { lados: 'baixo', frente: [[[-68, 150], [-70, 106], [-44, 72], [2, 58], [48, 66], [72, 102], [70, 152], [62, 146], [57, 120], [30, 122], [0, 138], [-34, 148], [-58, 144]]] },
  chanel: { tras: sim([[0, 60], [52, 65], [82, 104], [87, 160], [92, 224], [90, 254], [50, 258], [0, 256]]), frente: [faixa([[0, 63], [50, 68], [80, 108], [83, 170], [86, 226]], [[68, 222], [63, 170], [54, 130], [30, 109], [0, 96]])] },
  longbob: { tras: sim([[0, 56], [56, 61], [82, 104], [93, 160], [104, 214], [102, 264], [74, 290], [0, 288]]), frente: [faixa([[0, 60], [52, 66], [80, 108], [85, 160], [92, 206]], [[60, 184], [46, 160], [23, 130], [0, 94]])] },
  shag: { tras: sim([[0, 46], [58, 55], [90, 100], [98, 160], [90, 214], [100, 262], [84, 302], [0, 298]]), frente: [faixa([[0, 50], [54, 60], [84, 104], [88, 160], [84, 210]], [[62, 190], [46, 152], [20, 134], [0, 126]])] },
  camadas: { tras: sim([[0, 56], [56, 62], [82, 104], [88, 170], [96, 232], [108, 290], [104, 350], [0, 356]]), frente: [faixa([[0, 60], [50, 66], [78, 108], [83, 170], [88, 226]], [[68, 218], [61, 162], [51, 127], [29, 108], [0, 94]])] },
  reto: { tras: sim([[0, 60], [52, 66], [77, 104], [80, 170], [82, 260], [86, 352], [0, 356]]), frente: [faixa([[0, 63], [49, 69], [76, 108], [79, 170], [81, 240]], [[68, 232], [62, 166], [52, 128], [29, 108], [0, 94]])] },
};
/** Corte que representa o cabelo atual, pelo comprimento informado. */
export const formaDeHoje = (resp) => (resp.quimica === 'trancado' ? 'trancas' : { 0: 'raspado', 1: 'degrade-baixo', 2: Number(resp.fio) >= 6 ? 'black' : 'medio', 4: Number(resp.fio) >= 3 ? 'camadas' : 'reto' }[resp.hoje] || 'medio');

function dentro([x, y], pol) {
  let c = false;
  for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) {
    const [a, b] = pol[i], [p, q] = pol[j];
    if (b > y !== q > y && x < ((p - a) * (y - b)) / (q - b) + a) c = !c;
  }
  return c;
}
/** Pontos espaçados ao longo do contorno. */
function percorrer(pol, passo) {
  const out = []; let sobra = 0;
  for (let i = 0; i < pol.length; i++) {
    const a = pol[i], b = pol[(i + 1) % pol.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let s = sobra;
    while (s < L) { out.push([a[0] + ((b[0] - a[0]) * s) / L, a[1] + ((b[1] - a[1]) * s) / L]); s += passo; }
    sobra = s - L;
  }
  return out;
}
const bola = (x, y, r) => `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0`;

/** Pinta uma massa de cabelo com a textura do fio (1 a 8). */
function massa(pol, fio, cor, brilho, semente) {
  const rnd = sorteio(semente);
  const cx = pol.reduce((s, p) => s + p[0], 0) / pol.length;
  if (fio <= 3) {
    const amp = [0, 0, 1.2, 3.4][fio];
    let d;
    if (amp) {
      const borda = percorrer(pol, 7);
      d = curva(borda.map(([x, y], i) => { const k = Math.sin(i * 1.25) * amp; return [x + Math.sign(x - cx) * k, y]; }), true, 0.5);
    } else d = curva(pol, true, 0.5);
    let f = '';
    const ys = pol.map((p) => p[1]), xs = pol.map((p) => p[0]);
    const y0 = Math.min(...ys), y1 = Math.max(...ys), x0 = Math.min(...xs), x1 = Math.max(...xs);
    for (let k = 0; k < 10; k++) {
      const fx = x0 + ((k + 0.5) / 10) * (x1 - x0); let traço = [];
      for (let y = y0 + 8; y < y1 - 6; y += 6) {
        const p = [fx + (fx - 150) * 0.12 * ((y - y0) / (y1 - y0)) + (amp ? Math.sin(y / 6.5 + k) * amp : 0), y];
        if (dentro(p, pol) && dentro([p[0] + 5, p[1]], pol) && dentro([p[0] - 5, p[1]], pol)) traço.push(p);
        else { if (traço.length > 3) f += curva(traço, false, 0.5); traço = []; }
      }
      if (traço.length > 3 && k % 2) f += curva(traço, false, 0.5);
    }
    return `<path d="${d}" fill="${cor}"/><path d="${f}" fill="none" stroke="${brilho}" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>`;
  }
  const r = { 4: 14, 5: 12, 6: 10.5, 7: 9, 8: 7.5 }[fio];
  let d = '', marcas = '';
  const pts = [];
  for (const [x, y] of percorrer(pol, r * 1.2)) { const k = r * (0.85 + rnd() * 0.3); d += bola(x, y, k); pts.push([x, y]); }
  const ys = pol.map((p) => p[1]), xs = pol.map((p) => p[0]);
  for (let y = Math.min(...ys); y < Math.max(...ys); y += r * 1.75)
    for (let x = Math.min(...xs) + (Math.round(y / r) % 2) * r * 0.9; x < Math.max(...xs); x += r * 1.85) {
      const p = [x + (rnd() - 0.5) * r * 0.5, y + (rnd() - 0.5) * r * 0.5];
      if (dentro(p, pol)) pts.push(p);
    }
  const usados = [];
  for (const [x, y] of pts) {
    if (usados.some((u) => Math.hypot(u[0] - x, u[1] - y) < r * 1.25)) continue;
    usados.push([x, y]); const k = r * 0.46, g = rnd() > 0.5 ? 1 : -1;
    marcas += `M${n(x - g * k)} ${n(y + k * 0.25)}a${n(k)} ${n(k)} 0 1 ${g > 0 ? 1 : 0} ${n(g * k * 1.65)} ${n(k * 0.6)}`;
  }
  return `<path d="${curva(pol, true, 0.5)}" fill="${cor}"/><path d="${d}" fill="${cor}"/><path d="${marcas}" fill="none" stroke="${brilho}" stroke-width="${fio >= 7 ? 2 : 2.6}" stroke-linecap="round" opacity=".8"/>`;
}

// ---------- cores ----------
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const misturar = (a, b, k) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * k).toString(16).padStart(2, '0')).join('');
const luz = (h) => hex(h).reduce((s, v, i) => s + v * [0.3, 0.59, 0.11][i], 0) / 255;

let contador = 0;
/**
 * SVG da pessoa com um corte.
 * @param o.med medidas, o.forma id em FORMAS, o.fio 1 a 8, o.pele/o.cabelo cores
 * @param o.foto {src, w, h, pontos} usa o rosto da foto no lugar do desenho
 */
export function avatar(o) {
  const g = cabeca(o.med), F = FORMAS[o.forma] || FORMAS.medio, id = `av${++contador}`;
  const pele = o.pele || '#B9805A', sombra = misturar(pele, '#3B1508', 0.2);
  // pele e cabelo de tons parecidos: escurece o cabelo para o rosto não sumir
  const perto = Math.hypot(...hex(pele).map((v, i) => v - hex(o.cabelo || '#2E1C14')[i])), cabelo = misturar(o.cabelo || '#2E1C14', '#000000', perto < 60 ? 0.55 * (1 - perto / 60) + 0.1 : 0);
  const brilho = luz(cabelo) > 0.5 ? misturar(cabelo, '#000000', 0.18) : misturar(cabelo, '#FFFFFF', 0.2);
  const roupa = o.roupa || '#FF8A3D', fio = limitar(Number(o.fio) || 4, 1, 8), tinta = '#160A06';
  const kx = g.m / REF.m, cheio = { pouco: 0.95, medio: 1, muito: 1.06 }[o.quantidade] || 1;
  const mapa = (vol) => ([x, y]) => [150 + x * kx * vol, y <= REF.topo ? g.topo - (REF.topo - y) * (y < 70 ? cheio : 1) : y <= REF.queixo ? g.topo + ((y - REF.topo) * g.H) / (REF.queixo - REF.topo) : g.queixo + (y - REF.queixo)];
  const s = [];
  if (F.tras) s.push(massa(F.tras.map(mapa(cheio)), fio, cabelo, brilho, 7));
  if (F.lados) s.push(`<path d="${curva(sim([[0, 78], [46, 84], [64, 106], [67, 134], [0, 136]]).map(mapa(1)), true, 0.4)}" fill="${cabelo}"/>`);
  if (F.trancas) {
    const M = mapa(1);
    for (const lado of [-1, 1]) [84, 71, 58].forEach((x, i) => {
      const [bx, by] = M([lado * x * 0.8, 120]), px = 150 + lado * (x + 4) * kx, fim = 330 - (i % 2) * 14;
      s.push(`<path d="M${n(bx - 8)} ${n(by)}Q${n(px - 10)} ${n(by + 50)} ${n(px - 7)} ${fim}Q${n(px)} ${fim + 10} ${n(px + 7)} ${fim}Q${n(px + 10)} ${n(by + 50)} ${n(bx + 8)} ${n(by)}Z" fill="${cabelo}"/>`);
      let z = ''; for (let y = by + 46; y < fim - 6; y += 14) z += `M${n(px - 6)} ${n(y)}l6 6l6 -6`;
      s.push(`<path d="${z}" fill="none" stroke="${brilho}" stroke-width="2.6" stroke-linecap="round"/>`);
    });
  }
  // pescoço, roupa, orelhas
  const q = g.queixo, pw = limitar(g.x * 0.56, 22, 32), b = Math.max(q + 24, 268);
  s.push(`<path d="M${n(150 - pw)} ${n(q - 34)}V${n(b + 6)}Q150 ${n(b + 30)} ${n(150 + pw)} ${n(b + 6)}V${n(q - 34)}Z" fill="${sombra}"/>`);
  s.push(`<path d="M28 400C32 ${n(b + 26)} 78 ${n(b + 10)} ${n(148 - pw)} ${n(b)}Q150 ${n(b + 30)} ${n(152 + pw)} ${n(b)}C222 ${n(b + 10)} 268 ${n(b + 26)} 272 400Z" fill="${roupa}"/>`);
  for (const l of [-1, 1]) s.push(`<ellipse cx="${n(150 + l * (g.m + 2))}" cy="${n(g.yM + 10)}" rx="10" ry="15.500" fill="${pele}"/>`);
  const rosto = contornoRosto(g);
  if (o.foto) {
    const p = o.foto.pontos, dx = p.queixo.x - p.topo.x, dy = p.queixo.y - p.topo.y, esc = g.H / Math.hypot(dx, dy), rot = (Math.atan2(dx, dy) * 180) / Math.PI;
    s.push(`<clipPath id="${id}"><path d="${rosto}"/></clipPath><path d="${rosto}" fill="${pele}"/><g clip-path="url(#${id})"><image href="${o.foto.src}" width="${o.foto.w}" height="${o.foto.h}" transform="translate(150 ${n(g.topo)}) rotate(${n(rot)}) scale(${esc.toFixed(5)}) translate(${n(-p.topo.x)} ${n(-p.topo.y)})"/></g>`);
  } else {
    s.push(`<path d="${rosto}" fill="${pele}"/>`);
    const ex = g.m * 0.43, ey = g.yM + 4, lab = misturar(pele, '#8E1F2B', 0.5), cel = luz(cabelo) > 0.6 ? misturar(cabelo, '#000000', 0.25) : cabelo;
    for (const l of [-1, 1]) {
      const x = 150 + l * ex;
      s.push(`<ellipse cx="${n(150 + l * g.m * 0.54)}" cy="${n(ey + 27)}" rx="10" ry="6.500" fill="${lab}" opacity=".24"/><ellipse cx="${n(x)}" cy="${n(ey)}" rx="6.300" ry="8.300" fill="${tinta}"/><circle cx="${n(x + 2)}" cy="${n(ey - 3)}" r="2.300" fill="#fff"/><path d="M${n(x - 12)} ${n(ey - 19 + (l < 0 ? 2 : 0))}q${l < 0 ? 10 : 14} -9 24 ${l < 0 ? -2 : 2}" fill="none" stroke="${cel}" stroke-width="5" stroke-linecap="round"/>`);
    }
    const nariz = g.topo + g.H * 0.655, boca = g.topo + g.H * 0.775;
    s.push(`<path d="M144 ${n(nariz)}q6 6 12 0" fill="none" stroke="${sombra}" stroke-width="4" stroke-linecap="round"/>`);
    s.push(o.boca === 'reta' ? `<path d="M137 ${n(boca + 2)}h26" stroke="${lab}" stroke-width="4.500" stroke-linecap="round"/>` : `<path d="M133 ${n(boca)}q17 18 34 0q-17 5 -34 0z" fill="#fff" stroke="${lab}" stroke-width="4" stroke-linejoin="round"/>`);
  }
  // laterais curtas e raspado: cabelo rente à cabeça
  if (F.lados || F.raspado) {
    s.push(`<clipPath id="${id}c"><path d="${rosto}"/></clipPath><g clip-path="url(#${id}c)">`);
    const M = mapa(1), L = (pts) => curva(pts.map(M), true, 0.45);
    if (F.raspado) s.push(`<path d="${L(faixa([[0, 60], [90, 70], [96, 150], [90, 172]], [[60, 172], [58, 150], [52, 126], [30, 111], [0, 108]]))}" fill="${cabelo}" opacity=".72"/>`);
    else {
      const fim = F.lados === 'alto' ? [130, 148, 170] : [152, 166, 180];
      fim.forEach((y, i) => { for (const l of [-1, 1]) s.push(`<path d="${curva([[l * 40, 80], [l * 92, 80], [l * 92, y], [l * 59, y], [l * 54, 124], [l * 40, 110]].map(M), true, 0.12)}" fill="${cabelo}" opacity="${[0.66, 0.42, 0.28][i]}"/>`); });
    }
    s.push('</g>');
  }
  ((fio <= 3 && F.liso) || F.frente || []).forEach((f, i) => s.push(massa(f.map(mapa(1)), fio, cabelo, brilho, 31 + i)));
  if (o.extra) s.push(o.extra(g));
  const vb = o.vb || '0 10 300 340';
  return `<svg viewBox="${vb}" preserveAspectRatio="${o.par || 'xMidYMax meet'}" ${o.rotulo ? `role="img" aria-label="${o.rotulo}"` : 'aria-hidden="true"'}>${s.join('')}</svg>`;
}

/** A foto original, no mesmo tamanho e posição do avatar, para comparar. */
export function fotoAlinhada(foto, med, o = {}) {
  const g = cabeca(med), p = foto.pontos, dx = p.queixo.x - p.topo.x, dy = p.queixo.y - p.topo.y;
  const esc = g.H / Math.hypot(dx, dy), rot = (Math.atan2(dx, dy) * 180) / Math.PI;
  return `<svg viewBox="${o.vb || '0 10 300 340'}" preserveAspectRatio="${o.par || 'xMidYMax meet'}" role="img" aria-label="Sua foto de hoje"><image href="${foto.src}" width="${foto.w}" height="${foto.h}" transform="translate(150 ${n(g.topo)}) rotate(${n(rot)}) scale(${esc.toFixed(5)}) translate(${n(-p.topo.x)} ${n(-p.topo.y)})"/></svg>`;
}

/** Cor da lista mais próxima da cor lida na foto; `null` quando não parece nenhuma delas. */
export function corProxima(cor, lista, maximo) {
  if (!/^#[0-9a-f]{6}$/i.test(cor || '')) return null;
  const a = hex(cor), d = (c) => { const b = hex(c); return Math.hypot((a[0] - b[0]) * 0.9, (a[1] - b[1]) * 1.2, (a[2] - b[2]) * 0.9); };
  const melhor = lista.reduce((x, y) => (d(y) < d(x) ? y : x));
  return d(melhor) <= maximo ? melhor : null;
}
