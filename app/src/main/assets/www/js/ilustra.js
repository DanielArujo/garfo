// Garfo, ícones, fios e os desenhos das comparações.
const K = '#2B1255', T = '#FF8A3D', W = '#FFFFFF';

export function garfo(o = {}) {
  const dentes = [26, 12, 6, 6, 12, 26].map((y, i) => `<rect x="${26 + i * 15}" y="${y}" width="9" height="80" rx="4.500" fill="${K}"/>`).join('');
  const boca = { feliz: `<path d="M54 118q16 16 32 0z" fill="#fff" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>`, oh: `<circle cx="70" cy="122" r="7" fill="${K}"/>`, serio: `<path d="M58 122h24" stroke="${K}" stroke-width="5" stroke-linecap="round"/>` }[o.cara || 'feliz'];
  const dir = o.braco === 'baixo' ? 'M118 122q16 4 14 22' : 'M118 120q18 -6 16 -28';
  const olho = o.olhar || 2;
  return `<svg class="garfo" viewBox="0 0 140 180" ${o.rotulo ? `role="img" aria-label="${o.rotulo}"` : 'aria-hidden="true"'}><g class="dentes">${dentes}</g><g fill="none" stroke="${K}" stroke-width="6" stroke-linecap="round"><path d="M22 122q-16 4 -14 22"/><path class="aceno" d="${dir}"/><path d="M54 150v22M86 150v22"/></g><rect x="18" y="74" width="104" height="80" rx="34" fill="${T}"/><circle cx="52" cy="102" r="12" fill="#fff"/><circle cx="88" cy="102" r="12" fill="#fff"/><g class="olhos"><circle cx="${52 + olho}" cy="103" r="6" fill="${K}"/><circle cx="${88 + olho}" cy="103" r="6" fill="${K}"/></g>${boca}</svg>`;
}

const D = {
  volta: 'M15 5l-7 7l7 7', ok: 'M5 12.500l4.500 4.500L19 7.500', salvar: 'M7 4h10v16l-5-4l-5 4z',
  imagem: 'M4 5h16v14H4zM4 16l5-5l4 4l3-3l4 4M15 9h.01', camera: 'M4 8h3.500l1.700-3h5.600l1.700 3H20v11H4zM12 10a3.500 3.500 0 1 0 0 7a3.500 3.500 0 0 0 0-7',
  livro: 'M4 5c3-1 6-1 8 1c2-2 5-2 8-1v14c-3-1-6-1-8 1c-2-2-5-2-8-1zM12 6v14', volume: 'M3 8c3-4 6 4 9 0s6 4 9 0M3 16c3-4 6 4 9 0s6 4 9 0',
  relogio: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M12 7v5l3.500 2', pessoa: 'M12 4a4 4 0 1 0 0 8a4 4 0 0 0 0-8M4 21c1-5 5-6 8-6s7 1 8 6',
  tesoura: 'M6 4a2.500 2.500 0 1 0 0 5a2.500 2.500 0 0 0 0-5M6 15a2.500 2.500 0 1 0 0 5a2.500 2.500 0 0 0 0-5M8 8l12 9M8 16L20 7',
  gota: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z', fio: 'M9 3c6 3-4 6 2 9s-4 6 2 9', setas: 'M9 6l-6 6l6 6M15 6l6 6l-6 6', lixo: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13M10.500 11v5M13.500 11v5',
  enviar: 'M12 15V4M8 8l4-4l4 4M5 13v6h14v-6', refazer: 'M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5', mais: 'M9 5l7 7l-7 7', lampada: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900V15h7v-1.100A6 6 0 0 0 12 3',
};
export const icone = (nome, t = 24) => `<svg class="ic" width="${t}" height="${t}" viewBox="0 0 24 24" fill="${nome === 'salvo' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.300" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${D[nome === 'salvo' ? 'salvar' : nome]}"/></svg>`;

/** Desenho de um fio, do 1 (liso) ao 8 (crespo bem fechado). */
export function fio(i, h = 58) {
  const amp = [0, 3, 5.5, 7.5, 8.5, 8, 7, 5.5][i - 1], ondas = [1, 1, 1.6, 2.4, 3.4, 4.8, 6.5, 8.5][i - 1];
  let d = '';
  for (let t = 0; t <= 90; t++) d += `${t ? 'L' : 'M'}${(12 + amp * Math.sin((2 * Math.PI * ondas * t) / 90)).toFixed(1)} ${(4 + ((h - 8) * t) / 90).toFixed(1)}`;
  return `<svg width="24" height="${h}" viewBox="0 0 24 ${h}" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

/** Nota do corte em dentes de pente. */
export const dentes = (k, pequeno) => `<span class="dentes-nota${pequeno ? ' peq' : ''}" role="img" aria-label="Combina ${k} de 5"><i>${[1, 2, 3, 4, 5].map((i) => `<b class="${i <= k ? 'on' : ''}"></b>`).join('')}</i><u></u></span>`;

const chao = `<path d="M10 152H150" stroke="${K}" stroke-width="6" stroke-linecap="round"/>`;
const rostinho = (x, y, e = 1) => `<g transform="translate(${x} ${y}) scale(${e})"><circle cx="-9" cy="0" r="3.500" fill="${K}"/><circle cx="9" cy="0" r="3.500" fill="${K}"/><path d="M-7 8q7 7 14 0" fill="none" stroke="${K}" stroke-width="3.500" stroke-linecap="round"/></g>`;
const DESENHOS = {
  cartola: `${chao}<path d="M50 112V40q30-12 60 0v72z" fill="${K}"/><path d="M50 88q30 10 60 0v16q-30 10-60 0z" fill="${T}"/><path d="M26 112q54 24 108 0q6 18-54 20q-60-2-54-20z" fill="${K}"/><path d="M142 118V34M134 44l8-11l8 11" fill="none" stroke="${T}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
  sofa: `${chao}<rect x="30" y="84" width="100" height="44" rx="14" fill="#8E6BE8"/><rect x="16" y="100" width="26" height="42" rx="12" fill="${K}"/><rect x="118" y="100" width="26" height="42" rx="12" fill="${K}"/><rect x="36" y="116" width="88" height="26" rx="8" fill="#B79BFF"/>${rostinho(80, 100)}`,
  arvore: `${chao}<path d="M24 152V40" stroke="${K}" stroke-width="9" stroke-linecap="round"/><path d="M98 152V92" stroke="#8A4B2A" stroke-width="13" stroke-linecap="round"/><path d="M98 32C124 28 134 48 130 60C152 66 152 98 128 102C114 114 82 114 68 102C44 98 44 66 66 60C62 48 72 28 98 32Z" fill="#2F9D74"/>${rostinho(98, 72)}`,
  lapis: `${chao}<path d="M62 60h36v92H62z" fill="#FFC24B"/><path d="M74 60h12v92H74z" fill="${T}"/><path d="M62 60L80 22L98 60Z" fill="#FFE2C2"/><path d="M73 37L80 22L87 37Z" fill="${K}"/><path d="M62 134h36v18H62z" fill="#FF9DB0"/><path d="M22 96h22M36 87l9 9l-9 9M138 96h-22M124 87l-9 9l9 9" fill="none" stroke="${K}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
  sino: `<path d="M80 20v14" stroke="${K}" stroke-width="8" stroke-linecap="round"/><path d="M80 30C50 30 52 70 46 94C42 110 28 116 24 130H136C132 116 118 110 114 94C108 70 110 30 80 30Z" fill="#FFC24B"/><path d="M24 130H136" stroke="${K}" stroke-width="8" stroke-linecap="round"/><circle cx="80" cy="144" r="10" fill="${K}"/>${rostinho(80, 82)}`,
  sorvete: `<path d="M46 78L80 156L114 78Z" fill="#E9A35B"/><path d="M58 104l30-26M66 122l40-38M100 110L72 78M92 130L52 92" stroke="#B9732F" stroke-width="4" stroke-linecap="round"/><circle cx="56" cy="66" r="25" fill="#FF9DB0"/><circle cx="104" cy="66" r="25" fill="#B79BFF"/><circle cx="80" cy="44" r="27" fill="${W}"/>${rostinho(80, 44)}`,
  cortina: `<rect x="32" y="26" width="96" height="124" rx="4" fill="#BFE3F2"/><path d="M80 26V150M32 92H128" stroke="${W}" stroke-width="6"/><rect x="32" y="26" width="96" height="124" rx="4" fill="none" stroke="${K}" stroke-width="7"/><path d="M22 26H138V34C134 62 112 78 84 82L80 54L76 82C48 78 26 62 22 34Z" fill="${T}"/><path d="M14 25H146" stroke="${K}" stroke-width="8" stroke-linecap="round"/>`,
  janela: `<rect x="40" y="20" width="80" height="130" rx="4" fill="#BFE3F2"/><circle cx="98" cy="48" r="13" fill="#FFC24B"/><path d="M40 118q20-18 40 0t40-6v38H40z" fill="#2F9D74"/><rect x="40" y="20" width="80" height="130" rx="4" fill="none" stroke="${K}" stroke-width="7"/><path d="M40 20L14 34V164L40 150M120 20l26 14v130l-26-14" fill="${T}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>`,
  nuvem: `<path d="M42 118C14 118 12 82 38 78C36 46 78 36 92 60C116 46 140 68 130 88C152 94 146 118 124 118Z" fill="${W}"/>${rostinho(84, 88, 1.2)}<path d="M50 136v10M80 136v16M110 136v10" stroke="#8E6BE8" stroke-width="6" stroke-linecap="round"/>`,
  mola: `${chao}<path d="M80 148C40 144 40 130 80 130S120 114 80 112S42 98 80 94S116 82 80 78" fill="none" stroke="#8A4B2A" stroke-width="9" stroke-linecap="round"/><circle cx="80" cy="50" r="27" fill="#FFC24B"/>${rostinho(80, 48)}`,
  relogio: `<circle cx="80" cy="90" r="56" fill="${W}" stroke="${K}" stroke-width="8"/><path d="M80 90V52M80 90l24 14" stroke="${T}" stroke-width="8" stroke-linecap="round"/><path d="M40 34l-14 12M120 34l14 12" stroke="${K}" stroke-width="10" stroke-linecap="round"/>${rostinho(80, 116, 0.8)}`,
};
export const desenho = (nome) => `<svg viewBox="0 0 160 168" aria-hidden="true">${DESENHOS[nome]}</svg>`;
