import { PONTOS, medir, problemas, classificarRosto, medidasDoFormato, pontosNoOval, FORMATOS, limitar } from './medidas.js';
import { FIOS, PERGUNTAS, MOTIVOS, CUIDADOS, ESTUDOS, PELES, CABELOS, corte } from './dados.js';
import { recomendar } from './recomenda.js';
import { avatar, fotoAlinhada, formaDeHoje, contornoRosto, corProxima } from './avatar.js';
import { garfo, icone, fio, dentes, desenho } from './ilustra.js';
import { analisar, enviarTexto, noApp } from './nativo.js';

const raiz = document.getElementById('app'), aviso = document.getElementById('aviso');
const CHAVE = 'garfo-perfil-v1';
const vazio = () => ({ resp: {}, foto: null, med: null, formato: null, pele: null, cabelo: null, salvos: [] });
let E = vazio();
try { E = { ...vazio(), ...JSON.parse(localStorage.getItem(CHAVE) || '{}') }; } catch { /* começa do zero */ }
let semEspaco = false;
function guardar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(E)); semEspaco = false; } catch {
    try { localStorage.setItem(CHAVE, JSON.stringify({ ...E, foto: null })); } catch { /* sem armazenamento */ }
    semEspaco = true;
  }
}
function avisar(t) { aviso.textContent = t; aviso.classList.add('on'); clearTimeout(avisar.t); avisar.t = setTimeout(() => aviso.classList.remove('on'), 2600); }

// ---------- navegação ----------
let pilha = [], T = {}, aoSair = null, rascunho = null;
const pronto = () => !!(E.med && E.resp.fio && E.resp.tempo);
function ir(tela, dados = {}, modo = 'abrir') {
  if (modo === 'raiz') pilha = []; else if (modo === 'trocar') pilha.pop();
  pilha.push({ tela, dados }); aviso.classList.remove('on'); mostrar();
}
function voltar() { if (pilha.length < 2) return false; pilha.pop(); mostrar(); return true; }
globalThis.__garfoVoltar = voltar; // botão voltar do Android
function mostrar() {
  if (aoSair) { aoSair(); aoSair = null; }
  const { tela, dados } = pilha[pilha.length - 1];
  raiz.innerHTML = `<div class="tela">${TELAS[tela](dados)}</div>`;
  T = dados; DEPOIS[tela]?.(dados);
  raiz.querySelector('.corpo')?.scrollTo(0, 0);
}
/** Redesenha a tela atual sem perder a rolagem nem o foco. */
function atualizar() {
  const y = raiz.querySelector('.corpo')?.scrollTop || 0, x = raiz.querySelector('.fila')?.scrollLeft || 0, f = document.activeElement?.dataset;
  const alvo = f?.a ? `[data-a="${f.a}"]${f.v !== undefined ? `[data-v="${f.v}"]` : ''}${f.k ? `[data-k="${f.k}"]` : ''}` : null;
  mostrar();
  const c = raiz.querySelector('.corpo'); if (c) c.scrollTop = y;
  const l = raiz.querySelector('.fila'); if (l) l.scrollLeft = x;
  if (alvo) raiz.querySelector(alvo)?.focus({ preventScroll: true });
}

// ---------- pedaços ----------
const botao = (a, t, x = '') => `<button class="btn" data-a="${a}" ${x}>${t}</button>`;
const btVoltar = `<button class="redondo" data-a="voltar" aria-label="Voltar">${icone('volta', 28)}</button>`;
const abas = (on) => `<nav class="abas" aria-label="Principal">${[['cortes', 'Cortes', 'tesoura'], ['aprender', 'Aprender', 'livro'], ['salvos', 'Salvos', 'salvar'], ['perfil', 'Perfil', 'pessoa']].map(([id, t, i]) => `<button data-a="aba" data-v="${id}" ${id === on ? 'aria-current="page"' : ''}><span>${icone(i)}</span>${t}</button>`).join('')}</nav>`;
const fala = (t, o = {}) => `<div class="fala ${o.peq ? 'peq' : ''}">${garfo(o)}<${o.h || 'p'} class="balao">${t}</${o.h || 'p'}></div>`;
const pessoa = (forma, o = {}) => avatar({ med: E.med, forma, fio: E.resp.fio, quantidade: E.resp.quantidade, pele: E.pele, cabelo: E.cabelo, foto: o.comFoto ? E.foto : null, ...o });
const escolhas = () => recomendar(E.med, E.resp);
const nomeFormato = () => FORMATOS[E.formato || classificarRosto(E.med).principal].nome;
const salvo = (id) => E.salvos.includes(id);
const rotina = { 5: '5 minutos', 15: '15 minutos', 99: 'Sem pressa' };
const VB = '22 18 256 300', VBmini = '40 22 220 246';

// ---------- telas ----------
const TELAS = {
  inicio: () => `<div class="inicio">${garfo({ rotulo: 'Garfo, o pente mascote' })}<div class="col"><h1>Qual corte combina com você?</h1><p>Responde umas perguntas, mostra o rosto, e eu explico tudo.</p></div></div><div class="pe">${botao('comecar', 'Descobrir meu corte')}</div>`,

  perguntas: ({ p, editar }) => {
    const P = PERGUNTAS[p], falta = P.itens.some((i) => !E.resp[i.id]);
    const campo = (i) => i.tipo === 'fios'
      ? `<div class="fios">${FIOS.map((f) => `<button class="fio" data-a="resp" data-k="fio" data-v="${f.id}" aria-pressed="${Number(E.resp.fio) === f.id}">${fio(f.id, 54)}<span>${f.nome}</span></button>`).join('')}</div>`
      : `<div class="chips">${i.op.map(([v, t]) => `<button class="chip" data-a="resp" data-k="${i.id}" data-v="${v}" aria-pressed="${E.resp[i.id] === v}">${t}</button>`).join('')}</div>`;
    return `<div class="corpo">${editar ? '' : `<div class="passos" role="img" aria-label="Parte ${p + 1} de 3">${[0, 1, 2].map((i) => `<i class="${i <= p ? 'on' : ''}"></i>`).join('')}</div>`}${fala(P.titulo, { h: 'h1', cara: p ? 'oh' : 'feliz' })}${P.itens.map((i) => `<section class="perg"><h2>${i.texto}</h2>${i.dica ? `<p>${i.dica}</p>` : ''}${campo(i)}</section>`).join('')}</div>
    <div class="pe">${p || pilha.length > 1 ? btVoltar : ''}${botao('seguir', falta ? 'Responda para continuar' : editar ? 'Pronto' : p ? `${icone('camera', 26)}Ir para a foto` : 'Continuar', falta ? 'disabled' : '')}</div>`;
  },

  foto: () => `<div class="corpo" style="flex:none;padding-bottom:14px"><div class="passos" role="img" aria-label="Parte 3 de 3"><i class="on"></i><i class="on"></i><i class="on"></i></div><h1 id="tituloFoto">Agora, a sua foto</h1></div>
    <div class="visor" id="visor"><div class="meio">${garfo({ cara: 'oh' })}<ul class="dicas"><li>${icone('lampada')}Luz vindo da frente</li><li>${icone('pessoa')}Rosto reto, com a testa à mostra</li><li>${icone('camera')}Celular na altura dos olhos, com o braço esticado</li></ul></div></div>
    <div class="pe" id="peFoto"><button class="redondo" data-a="voltar" aria-label="Voltar">${icone('volta', 28)}</button><button class="btn" data-a="galeria">${icone('imagem', 26)}Escolher foto</button></div>
    <button class="texto" data-a="semFoto" style="margin:-8px 0 10px">Prefiro não usar foto</button><input type="file" id="arquivo" accept="image/*" hidden>`,

  formatos: () => `<div class="corpo">${fala('Sem problema! Qual desenho parece mais com o seu rosto?', { h: 'h1', peq: 1 })}<div class="lista">${Object.entries(FORMATOS).map(([id, f]) => `<button class="item" data-a="formato" data-v="${id}"><div class="retrato">${avatar({ med: medidasDoFormato(id, 1.7), forma: 'raspado', fio: 1, pele: '#C48E68', vb: '60 70 180 195' })}</div><div><b>Rosto ${f.nome}</b><p>${f.frase}</p></div>${icone('mais')}</button>`).join('')}</div></div><div class="pe">${btVoltar}</div>`,

  pontos: () => `<div class="corpo" style="flex:none;padding-bottom:12px"><h1>${rascunho.auto ? 'Confere se eu acertei' : 'Arrasta as bolinhas até o lugar'}</h1></div>
    <div class="palco" id="palco"><img id="base" alt="Sua foto" src="${rascunho.foto.src}"><svg class="linhas" id="linhas" aria-hidden="true"></svg>${PONTOS.map((p) => `<button class="ponto" data-p="${p.id}" aria-label="${p.nome}${/[ED]$/.test(p.id) ? (p.id.endsWith('E') ? ', lado esquerdo da foto' : ', lado direito da foto') : ''}. Use as setas para mover"></button>`).join('')}<div class="lupa" id="lupa"><img alt="" src="${rascunho.foto.src}"></div></div>
    <div class="legenda" id="legenda" aria-live="polite"></div><div class="pe">${btVoltar}${botao('medir', 'Medir meu rosto', 'id="btMedir"')}</div>`,

  resultado: () => {
    const c = classificarRosto(E.med), id = E.formato || c.principal, meio = !E.formato && c.duvida;
    const f = FIOS[E.resp.fio - 1];
    const linha = (g) => `<path d="${contornoRosto(g)}" fill="none" stroke="#fff" stroke-width="10"/><path d="${contornoRosto(g)}" fill="none" stroke="#FF8A3D" stroke-width="5.500" stroke-dasharray="13 10" stroke-linecap="round"/>`;
    return `<div class="corpo"><div class="cartao col" style="gap:14px"><div class="retrato" style="height:min(34vh,280px)">${pessoa(formaDeHoje(E.resp), { comFoto: true, extra: linha, vb: '30 26 240 260', rotulo: 'Seu rosto com o contorno marcado' })}</div>
      <h1 style="text-align:center">${meio ? `Rosto entre ${FORMATOS[c.principal].nome} e ${FORMATOS[c.segundo].nome}` : `Rosto ${FORMATOS[id].nome}`}</h1><p style="text-align:center">${FORMATOS[id].frase}</p>
      ${E.formato ? '' : `<ul class="barras" aria-label="Formatos mais parecidos">${c.lista.slice(0, 3).map((l) => `<li><span>${FORMATOS[l.id].nome[0].toUpperCase()}${FORMATOS[l.id].nome.slice(1)}</span><div role="img" aria-label="${Math.round(l.peso * 100)} por cento"><i style="width:${Math.max(4, l.peso * 100)}%"></i></div></li>`).join('')}</ul>`}
      <div class="ladrilhos"><button class="ladrilho" data-a="editar" data-v="1"><span>${icone('fio', 20)}Fio</span><b>${f.nome}</b></button><button class="ladrilho" data-a="editar" data-v="1"><span>${icone('volume', 20)}Quantidade</span><b>${{ pouco: 'Pouco', medio: 'Médio', muito: 'Muito' }[E.resp.quantidade]}</b></button><button class="ladrilho" data-a="editar" data-v="0"><span>${icone('relogio', 20)}Rotina</span><b>${rotina[E.resp.tempo]}</b></button><button class="ladrilho" data-a="corrigirRosto"><span>${icone('pessoa', 20)}Medidas</span><b>Corrigir rosto</b></button></div><button class="texto" data-a="cores">Ajustar as cores do desenho</button></div></div>
    <div class="pe"><div style="width:62px;flex:none">${garfo()}</div>${botao('verCortes', 'Ver meus cortes')}</div>`;
  },

  cores: () => `<div class="corpo"><div class="topo"><button class="icone" data-a="voltar" aria-label="Voltar">${icone('volta', 28)}</button><h1 style="font-size:25px">Cores do desenho</h1></div><div class="retrato" style="height:min(38vh,320px);flex:none">${pessoa(formaDeHoje(E.resp), { vb: VB, rotulo: 'Seu desenho' })}</div><section class="perg"><h2>Pele</h2><div class="cores">${PELES.map((c, i) => `<button data-a="cor" data-k="pele" data-v="${c}" aria-label="Tom ${i + 1} de ${PELES.length}" aria-pressed="${E.pele === c}" style="background:${c}"></button>`).join('')}</div></section><section class="perg"><h2>Cabelo</h2><div class="cores">${CABELOS.map(([c, n]) => `<button data-a="cor" data-k="cabelo" data-v="${c}" aria-label="${n}" aria-pressed="${E.cabelo === c}" style="background:${c}"></button>`).join('')}</div></section></div><div class="pe">${botao('voltar', 'Pronto')}</div>`,

  cortes: () => {
    const L = escolhas(), [a, ...resto] = L;
    const selo = (x) => x.foraDoPedido ? 'Foge um pouco do que você pediu' : x.crescer ? 'Precisa deixar crescer' : x.rotina < 1 ? `Pede uns ${x.minutos} minutos por dia` : `Cabe na sua rotina: ${x.minutos} min`;
    return `<div class="corpo"><h1>Você com outros cortes</h1><div class="cartao grande"><button class="retrato" data-a="simular" data-v="${a.id}" aria-label="Simular ${a.corte.nome}">${pessoa(a.id, { vb: VB })}</button><div class="linha" style="padding:0 6px"><div><h2 style="font-size:24px">${a.corte.nome}</h2><p class="selo">${selo(a)}</p></div>${dentes(a.dentes)}</div><div style="display:flex">${botao('porque', 'Garfo, me explica!', `data-v="${a.id}"`)}</div></div>
    <div class="grade">${resto.slice(0, 5).map((x) => `<button class="mini" data-a="simular" data-v="${x.id}"><div class="retrato">${pessoa(x.id, { vb: VBmini })}</div><div class="linha"><b>${x.corte.nome}</b>${dentes(x.dentes, true)}</div><p class="selo" style="padding:0 5px">${selo(x)}</p></button>`).join('')}</div></div>${abas('cortes')}`;
  },

  simular: ({ id, modo }) => {
    const L = escolhas(), temFoto = !!E.foto, m = temFoto ? modo || 'foto' : 'desenho', atual = L.find((x) => x.id === id) || { id, corte: corte(id) };
    const antes = m === 'foto' ? fotoAlinhada(E.foto, E.med, { vb: VB }) : pessoa(formaDeHoje(E.resp), { vb: VB, boca: 'reta', rotulo: 'Como está hoje' });
    return `<div class="comparar" style="--p:50%" id="comparar"><div class="lado">${pessoa(id, { vb: VB, comFoto: m === 'foto', rotulo: `Simulação: ${atual.corte.nome}` })}</div><div class="lado antes">${antes}</div><input type="range" min="0" max="100" value="50" aria-label="Comparar hoje e depois"><div class="risco"><span>${icone('setas', 26)}</span></div><div class="etq" style="left:66px">Hoje</div><div class="etq" style="right:14px">Simulação</div><button class="icone" data-a="voltar" aria-label="Voltar" style="position:absolute;left:12px;top:8px;background:#fff">${icone('volta', 26)}</button></div>
    <div class="folha"><div class="linha"><h1 style="font-size:24px">${atual.corte.nome}</h1><button class="icone" data-a="salvar" data-v="${id}" aria-label="${salvo(id) ? 'Tirar dos salvos' : 'Salvar corte'}" aria-pressed="${salvo(id)}">${icone(salvo(id) ? 'salvo' : 'salvar', 28)}</button></div>
    ${temFoto ? `<div class="modo" role="group" aria-label="Tipo de simulação"><button data-a="modo" data-v="foto" aria-pressed="${m === 'foto'}">Com meu rosto</button><button data-a="modo" data-v="desenho" aria-pressed="${m === 'desenho'}">Desenho</button></div>` : ''}
    <div class="fila">${L.slice(0, 8).map((x) => `<button data-a="trocar" data-v="${x.id}" aria-pressed="${x.id === id}"><span>${pessoa(x.id, { vb: '50 22 200 246', par: 'xMidYMid slice' })}</span>${x.corte.curto}</button>`).join('')}</div>
    <div style="display:flex">${botao('porque', 'Por que combina?', `data-v="${id}"`)}</div></div>`;
  },

  porque: ({ id }) => {
    const a = escolhas().find((x) => x.id === id) || recomendar(E.med, { ...E.resp, onde: 'todos', corta: 'curto' }).find((x) => x.id === id);
    const f = Number(E.resp.fio), c = corte(id), seta = (d) => `<g fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></g><g fill="none" stroke="#2B1255" stroke-width="6.500" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></g>`;
    const marca = { 'topo+': (g) => seta(`M262 ${g.yM}V${g.topo - 34}M251 ${g.topo - 22}l11 -12l11 12`), 'topo-': (g) => seta(`M262 ${g.topo - 50}V${g.topo}M251 ${g.topo - 12}l11 12l11 -12`), 'lat+': (g) => seta(`M42 ${g.yT + 20}H20M30 ${g.yT + 10}l-10 10l10 10M258 ${g.yT + 20}h22M270 ${g.yT + 10}l10 10l-10 10`), 'lat-': (g) => seta(`M30 ${g.yT + 10}h24M44 ${g.yT}l10 10l-10 10M270 ${g.yT + 10}h-24M256 ${g.yT}l-10 10l10 10`), 'queixo+': (g) => seta(`M44 ${g.yX}H22M32 ${g.yX - 10}l-10 10l10 10M256 ${g.yX}h22M268 ${g.yX - 10}l10 10l-10 10`), 'queixo-': (g) => seta(`M34 ${g.yX}h26M50 ${g.yX - 10}l10 10l-10 10M266 ${g.yX}h-26M250 ${g.yX - 10}l-10 10l10 10`), 'franja+': (g) => seta(`M262 ${g.topo}V${g.topo + g.H * 0.3}M252 ${g.topo}h20M252 ${g.topo + g.H * 0.3}h20`), 'franja-': (g) => seta(`M262 ${g.topo}V${g.topo + g.H * 0.3}M252 ${g.topo}h20M252 ${g.topo + g.H * 0.3}h20`) };
    const faixa = (des, t, x, extra) => `<section class="faixa"><div class="par">${desenho(des)}${pessoa(id, { vb: '6 20 288 280', extra })}</div><h2>${t}</h2><p>${x}</p></section>`;
    const vis = a.motivos.slice(0, a.motivos.length > 2 ? 2 : 3).map((k) => faixa(MOTIVOS[k].desenho, MOTIVOS[k].titulo, MOTIVOS[k].texto, marca[k]));
    const fioBom = c.fio[f - 1] >= 0.85;
    const praticos = [];
    if (fioBom) praticos.push(faixa(f >= 4 ? 'mola' : 'nuvem', 'Seu fio ajuda', f >= 4 ? `O fio ${FIOS[f - 1].nome.toLowerCase()} já tem volume próprio, e esse corte aproveita isso.` : `O fio ${FIOS[f - 1].nome.toLowerCase()} assenta bem nesse corte.`));
    if (a.rotina === 1 && vis.length < 2) praticos.push(faixa('relogio', 'Cabe na sua manhã', `Ele pede uns ${a.minutos} minutos por dia.`));
    const olho = [];
    if (a.cuidado) olho.push(CUIDADOS[a.cuidado]);
    if (!fioBom) olho.push('Ele dá mais trabalho no seu tipo de fio.');
    if (a.rotina < 1) olho.push(`Ele pede uns ${a.minutos} minutos por dia, mais do que você queria.`);
    if (a.crescer) olho.push('Seu cabelo ainda precisa crescer para chegar nele.');
    if (E.resp.quimica === 'quimica') olho.push('Conte ao profissional qual química você fez e quando.');
    return `<div class="corpo" style="gap:16px"><div class="topo"><button class="icone" data-a="voltar" aria-label="Voltar">${icone('volta', 28)}</button><h1 style="font-size:25px">Por que ${c.nome[0].toLowerCase()}${c.nome.slice(1)}?</h1></div>${vis.length ? '' : `<p>No seu rosto, esse corte é neutro: não muda muito as proporções. O que pesa a favor dele é o lado prático.</p>`}
    <div class="faixas">${[...vis, ...praticos].join('')}</div>
    ${olho.length ? fala(`<b>Fica de olho:</b> ${olho.slice(0, 2).join(' ')}`, { peq: 1, cara: 'serio', braco: 'baixo' }) : ''}
    <section class="cartao col"><h2>De onde eu tirei isso</h2>${ESTUDOS.map((e) => `<div class="fonte"><b class="${e.tag === 'Técnica' ? 'tec' : ''}">${e.tag}</b><span>${e.texto}</span></div>`).join('')}</section></div><div class="pe">${botao('ficha', `${icone('tesoura', 26)}Ficha para o profissional`, `data-v="${id}"`)}</div>`;
  },

  ficha: ({ id }) => {
    const c = corte(id);
    return `<div class="corpo"><div class="topo"><button class="icone" data-a="voltar" aria-label="Voltar">${icone('volta', 28)}</button><h1 style="font-size:25px">Mostra essa tela na cadeira</h1></div><div class="cartao ficha col" style="gap:14px"><div class="retrato" style="height:min(34vh,270px)">${pessoa(id, { vb: VB, rotulo: c.nome })}</div><h2 style="font-size:25px">${c.nome}</h2><ol>${c.ficha.map((t) => `<li><span>${t}</span></li>`).join('')}</ol><div class="ladrilhos"><div class="ladrilho"><span>Fio</span><b>${FIOS[E.resp.fio - 1].nome}</b></div><div class="ladrilho"><span>Retoque</span><b>${c.volta[0].toUpperCase()}${c.volta.slice(1)}</b></div></div></div></div><div class="pe"><button class="redondo" data-a="salvar" data-v="${id}" aria-label="${salvo(id) ? 'Tirar dos salvos' : 'Salvar corte'}" aria-pressed="${salvo(id)}">${icone(salvo(id) ? 'salvo' : 'salvar', 28)}</button>${botao('enviar', noApp() ? `${icone('enviar', 26)}Enviar` : 'Copiar o texto', `data-v="${id}"`)}</div>`;
  },

  salvos: () => `<div class="corpo"><h1>Cortes salvos</h1>${E.salvos.length ? `<div class="lista">${E.salvos.map((id) => `<button class="item" data-a="ficha" data-v="${id}"><div class="retrato">${pessoa(id, { vb: VBmini })}</div><div><b>${corte(id).nome}</b><p>Abrir a ficha</p></div>${icone('mais')}</button>`).join('')}</div>` : fala('Nada por aqui ainda. Toca no marcador de um corte para guardar.', { cara: 'oh', braco: 'baixo' })}</div>${abas('salvos')}`,

  aprender: () => `<div class="corpo"><h1>Aprender</h1><section class="col"><h2>Formatos de rosto</h2><div class="lista">${Object.entries(FORMATOS).map(([, f], i) => `<div class="item"><div class="retrato">${avatar({ med: medidasDoFormato(Object.keys(FORMATOS)[i], 1.7), forma: 'raspado', fio: 1, pele: '#C48E68', vb: '60 70 180 195' })}</div><div><b>${f.nome[0].toUpperCase()}${f.nome.slice(1)}</b><p>${f.frase}</p></div></div>`).join('')}</div></section>
    <section class="col"><h2>Os 8 tipos de fio</h2><p>Do liso ao mais crespo. Os números vêm do estudo; os apelidos são nossos.</p><div class="lista">${FIOS.map((f) => `<div class="item fiozinho"><span>${fio(f.id, 50)}</span><div><b>${f.id}. ${f.nome}</b></div></div>`).join('')}</div></section>
    <section class="cartao col"><h2>De onde vem tudo isso</h2>${ESTUDOS.map((e) => `<div class="fonte"><b class="${e.tag === 'Técnica' ? 'tec' : ''}">${e.tag}</b><span>${e.texto} ${e.url && !noApp() ? `<a href="${e.url}" target="_blank" rel="noopener">${e.fonte}</a>` : e.fonte}.</span></div>`).join('')}</section></div>${abas('aprender')}`,

  perfil: ({ apagar }) => `<div class="corpo"><h1>Seu perfil</h1><div class="cartao col"><div class="linha" style="justify-content:flex-start;gap:14px"><div class="retrato" style="width:110px;height:120px;flex:none">${pessoa(formaDeHoje(E.resp), { vb: VBmini })}</div><div><h2>Rosto ${nomeFormato()}</h2><p>${FIOS[E.resp.fio - 1].nome}</p><p>${rotina[E.resp.tempo]} de manhã</p></div></div></div>
    <div class="lista"><button class="item" style="padding-left:18px" data-a="editar" data-v="0">${icone('relogio')}<div><b>Mudar minha rotina</b></div>${icone('mais')}</button><button class="item" style="padding-left:18px" data-a="editar" data-v="1">${icone('fio')}<div><b>Mudar meu cabelo</b></div>${icone('mais')}</button><button class="item" style="padding-left:18px" data-a="cores">${icone('gota')}<div><b>Cores do desenho</b></div>${icone('mais')}</button><button class="item" style="padding-left:18px" data-a="novaFoto">${icone('camera')}<div><b>${E.foto ? 'Trocar a foto' : 'Tirar uma foto'}</b></div>${icone('mais')}</button></div>
    <section class="cartao col"><h2>Sua foto é sua</h2><p>${noApp() ? 'O app não usa internet. A foto fica só neste celular.' : 'A foto fica só neste aparelho e não é enviada para ninguém.'}</p>${apagar ? `<p><b>Apagar foto, respostas e cortes salvos?</b></p><div style="display:flex;gap:10px"><button class="btn" style="background:#EDE6FF" data-a="naoApagar">Manter</button><button class="btn" data-a="apagarTudo">Apagar tudo</button></div>` : `<div class="chips">${E.foto ? '<button class="chip" data-a="apagarFoto">Apagar só a foto</button>' : ''}<button class="chip" data-a="pedirApagar">Apagar tudo</button></div>`}</section></div>${abas('perfil')}`,
};

// ---------- câmera e foto ----------
function oval(w, h) { const ry = Math.min(h * 0.4, (w * 0.4) * 1.36), rx = ry / 1.36; return { cx: w / 2, cy: h * 0.49, rx, ry }; }
async function ligarCamera() {
  if (!navigator.mediaDevices?.getUserMedia) return;
  let fluxo, saiu = false;
  aoSair = () => { saiu = true; fluxo?.getTracks().forEach((t) => t.stop()); };
  try { fluxo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false }); } catch { return; }
  if (saiu) { fluxo.getTracks().forEach((t) => t.stop()); return; }
  const v = document.getElementById('visor'), o = oval(v.clientWidth, v.clientHeight), W = v.clientWidth, H = v.clientHeight;
  v.innerHTML = `<video autoplay playsinline muted></video><svg class="guia" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path fill-rule="evenodd" fill="#2B1255" opacity=".55" d="M0 0H${W}V${H}H0ZM${o.cx - o.rx} ${o.cy}a${o.rx} ${o.ry} 0 1 0 ${2 * o.rx} 0a${o.rx} ${o.ry} 0 1 0 ${-2 * o.rx} 0"/><ellipse cx="${o.cx}" cy="${o.cy}" rx="${o.rx}" ry="${o.ry}" fill="none" stroke="#FF8A3D" stroke-width="6"/></svg>`;
  v.querySelector('video').srcObject = fluxo;
  document.getElementById('tituloFoto').textContent = 'Encaixa o rosto no oval';
  document.getElementById('peFoto').classList.add('tres');
  document.getElementById('peFoto').innerHTML = `<button class="redondo" data-a="voltar" aria-label="Voltar">${icone('volta', 28)}</button><button class="obturador" data-a="disparar" aria-label="Tirar foto"></button><button class="redondo" data-a="galeria" aria-label="Escolher da galeria">${icone('imagem', 28)}</button>`;
}
function disparar() {
  const v = document.getElementById('visor'), vid = v.querySelector('video');
  if (!vid?.videoWidth) return;
  const W = v.clientWidth, H = v.clientHeight, e = Math.max(W / vid.videoWidth, H / vid.videoHeight), o = oval(W, H);
  // recorta só o que aparece na tela
  const sw = W / e, sh = H / e;
  receber(vid, (vid.videoWidth - sw) / 2, (vid.videoHeight - sh) / 2, sw, sh, { cx: o.cx / W, cy: o.cy / H, rx: o.rx / W, ry: o.ry / H });
}
async function receber(fonte, sx, sy, sw, sh, ov) {
  const k = Math.min(1, 1000 / Math.max(sw, sh)), w = Math.round(sw * k), h = Math.round(sh * k);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(fonte, sx, sy, sw, sh, 0, 0, w, h);
  const src = c.toDataURL('image/jpeg', 0.86);
  const g = ov ? { cx: ov.cx * w, cy: ov.cy * h, rx: ov.rx * w, ry: ov.ry * h } : oval(w, h);
  avisar('Olhando a foto...');
  const r = await analisar(src);
  aviso.classList.remove('on');
  const auto = !!(r && r.ok && r.pontos);
  rascunho = { foto: { src, w, h, pontos: auto ? r.pontos : pontosNoOval(g.cx, g.cy, g.rx, g.ry) }, auto, pele: r?.pele, cabelo: r?.cabelo, tela: c };
  ir('pontos', {}, 'trocar');
  if (r && !auto) avisar(r.erro === 'sem-rosto' ? 'Não achei um rosto. Arrasta as bolinhas ou tenta outra foto.' : 'Não consegui detectar sozinho. Arrasta as bolinhas.');
  else if (auto && r.testaCoberta) avisar('O cabelo está cobrindo a testa. Confere a bolinha de cima.');
  else if (auto && r.virado) avisar('Seu rosto está um pouco virado. De frente fica mais certo.');
}
function abrirArquivo(f) {
  if (!f) return;
  const u = URL.createObjectURL(f), im = new Image();
  im.onload = () => { receber(im, 0, 0, im.naturalWidth, im.naturalHeight); URL.revokeObjectURL(u); };
  im.onerror = () => { URL.revokeObjectURL(u); avisar('Esse arquivo não abriu. Tenta uma foto JPG ou PNG.'); };
  im.src = u;
}
/** Cor típica de um pedacinho da foto (mediana, para ignorar brilho e sombra). */
function corEm(tela, x, y, r) {
  const x0 = limitar(Math.round(x - r), 0, tela.width - 1), y0 = limitar(Math.round(y - r), 0, tela.height - 1);
  const w = Math.max(1, Math.min(Math.round(2 * r), tela.width - x0)), h = Math.max(1, Math.min(Math.round(2 * r), tela.height - y0));
  const d = tela.getContext('2d').getImageData(x0, y0, w, h).data, c = [[], [], []];
  for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) c[k].push(d[i + k]);
  return '#' + c.map((a) => a.sort((p, q) => p - q)[a.length >> 1].toString(16).padStart(2, '0')).join('');
}

// ---------- ajuste dos pontos ----------
function ligarPontos() {
  const palco = document.getElementById('palco'), base = document.getElementById('base'), lin = document.getElementById('linhas'), lupa = document.getElementById('lupa'), li = lupa.querySelector('img'), leg = document.getElementById('legenda');
  const F = rascunho.foto, P = F.pontos; let e, ox, oy, sel = null;
  // o enquadramento sai dos pontos iniciais e não muda mais: a foto nunca anda embaixo do dedo
  const xs = Object.values(P).map((p) => p.x), ys = Object.values(P).map((p) => p.y);
  function caber() {
    // aproxima no rosto, com folga em volta, sem deixar a foto menor que o palco
    const W = palco.clientWidth, H = palco.clientHeight;
    const bw = Math.max(...xs) - Math.min(...xs), bh = Math.max(...ys) - Math.min(...ys);
    e = Math.max(Math.min(W / F.w, H / F.h), Math.min(W / (bw * 1.45), H / (bh * 1.4)));
    const c = (a, b, t, f) => (f * e <= t ? (t - f * e) / 2 : limitar(t / 2 - ((a + b) / 2) * e, t - f * e, 0));
    ox = c(Math.min(...xs), Math.max(...xs), W, F.w); oy = c(Math.min(...ys), Math.max(...ys), H, F.h);
    base.style.cssText = `left:${ox}px;top:${oy}px;width:${F.w * e}px;height:${F.h * e}px`;
    pintar();
  }
  const t = (p) => [ox + p.x * e, oy + p.y * e];
  function pintar() {
    for (const b of palco.querySelectorAll('.ponto')) { const [x, y] = t(P[b.dataset.p]); b.style.left = `${x}px`; b.style.top = `${y}px`; b.classList.toggle('on', b.dataset.p === sel); }
    const L = (a, b) => { const [p, q] = [t(P[a]), t(P[b])]; return `M${p[0]} ${p[1]}L${q[0]} ${q[1]}`; };
    lin.innerHTML = `<path d="${L('topo', 'queixo')}${L('testaE', 'testaD')}${L('macaE', 'macaD')}${L('maxE', 'maxD')}" fill="none" stroke="#fff" stroke-width="2.500" stroke-dasharray="3 8" stroke-linecap="round"/>`;
    const erros = problemas(medir(P)), info = PONTOS.find((p) => p.id === sel);
    leg.innerHTML = info ? `<b>${info.nome}</b>${info.dica}` : erros.length ? `<b class="alerta">Quase lá</b>${erros[0]}` : '<b>Tudo no lugar?</b>Toca numa bolinha para ver onde ela vai.';
  }
  function mostrarLupa(id) {
    const z = 2.2 * e, p = P[id], [x, y] = t(p);
    lupa.style.display = 'block'; lupa.style.left = x > palco.clientWidth / 2 ? '10px' : `${palco.clientWidth - 134}px`; lupa.style.top = y < 150 && Math.abs(x - palco.clientWidth / 2) < 60 ? `${palco.clientHeight - 134}px` : '10px';
    li.style.cssText = `width:${F.w * z}px;height:${F.h * z}px;left:${57 - p.x * z}px;top:${57 - p.y * z}px`;
  }
  const mover = (id, x, y) => { P[id] = { x: limitar(x, 0, F.w), y: limitar(y, 0, F.h) }; pintar(); };
  for (const b of palco.querySelectorAll('.ponto')) {
    const id = b.dataset.p; let ini = null;
    b.onpointerdown = (ev) => { b.setPointerCapture(ev.pointerId); sel = id; ini = { x: ev.clientX, y: ev.clientY, p: { ...P[id] } }; pintar(); mostrarLupa(id); };
    b.onpointermove = (ev) => { if (ini) { mover(id, ini.p.x + (ev.clientX - ini.x) / e, ini.p.y + (ev.clientY - ini.y) / e); mostrarLupa(id); } };
    b.onpointerup = b.onpointercancel = () => { ini = null; lupa.style.display = 'none'; const er = problemas(medir(P)); if (er.length) { leg.innerHTML = `<b class="alerta">Quase lá</b>${er[0]}`; } };
    b.onfocus = () => { if (sel !== id) { sel = id; pintar(); } };
    b.onkeydown = (ev) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key]; if (d) { ev.preventDefault(); const k = ev.shiftKey ? 10 : 2; mover(id, P[id].x + d[0] * k, P[id].y + d[1] * k); } };
  }
  const ob = new ResizeObserver(caber); ob.observe(palco); aoSair = () => ob.disconnect();
}
function concluirPontos() {
  const P = rascunho.foto.pontos, m = medir(P), er = problemas(m);
  if (!m || m.r < 0.95 || m.r > 1.95 || m.yMax < m.yMaca + 0.08) { avisar(er[0]); return; }
  const meio = (a, b, k) => ({ x: P[a].x + (P[b].x - P[a].x) * k, y: P[a].y + (P[b].y - P[a].y) * k });
  if (rascunho.tela) {
    const b1 = meio('macaE', 'queixo', 0.36), eixo = { x: (P.topo.x - P.queixo.x) / m.altura, y: (P.topo.y - P.queixo.y) / m.altura };
    E.pele = corProxima(rascunho.pele || corEm(rascunho.tela, b1.x, b1.y, m.maca * 0.06), PELES, 70) || PELES[4];
    E.cabelo = corProxima(rascunho.cabelo || corEm(rascunho.tela, P.topo.x + eixo.x * m.altura * 0.09, P.topo.y + eixo.y * m.altura * 0.09, m.maca * 0.05), CABELOS.map(([c]) => c), 60) || CABELOS[1][0];
  }
  E.foto = rascunho.foto; E.med = m; E.formato = null; guardar();
  ir('resultado', {}, 'raiz');
  if (semEspaco) avisar('Sem espaço para guardar a foto. Ela some quando você fechar.');
}

const DEPOIS = {
  foto: () => { document.getElementById('arquivo').onchange = (ev) => abrirArquivo(ev.target.files[0]); ligarCamera(); },
  pontos: ligarPontos,
  simular: (d) => { const c = document.getElementById('comparar'), r = c.querySelector('input'), p = () => { d.pos = r.value; c.style.setProperty('--p', `${r.value}%`); }; if (d.pos !== undefined) r.value = d.pos; r.oninput = p; p(); },
};

// ---------- ações ----------
const ACOES = {
  comecar: () => ir('perguntas', { p: 0 }),
  voltar,
  resp: (v, k) => { E.resp[k] = k === 'fio' ? Number(v) : v; guardar(); atualizar(); },
  seguir: () => { if (T.editar) { voltar(); return; } if (T.p === 0) ir('perguntas', { p: 1 }); else ir('foto'); },
  galeria: () => document.getElementById('arquivo').click(),
  disparar,
  semFoto: () => ir('formatos'),
  formato: (v) => { E.formato = v; E.med = medidasDoFormato(v); E.foto = null; E.pele ||= PELES[4]; E.cabelo ||= CABELOS[1][0]; guardar(); ir('resultado', {}, 'raiz'); },
  medir: concluirPontos,
  editar: (v) => ir('perguntas', { p: Number(v), editar: true }),
  corrigirRosto: () => { if (!E.foto) { ir('formatos'); return; } rascunho = { foto: JSON.parse(JSON.stringify(E.foto)), auto: true, pele: E.pele, cabelo: E.cabelo }; ir('pontos'); },
  verCortes: () => ir('cortes', {}, 'raiz'),
  aba: (v) => ir(v, {}, 'raiz'),
  simular: (v) => ir('simular', { id: v }),
  trocar: (v) => { T.id = v; atualizar(); },
  modo: (v) => { T.modo = v; atualizar(); },
  porque: (v) => ir('porque', { id: v }),
  ficha: (v) => ir('ficha', { id: v }),
  salvar: (v) => { const tem = salvo(v); E.salvos = tem ? E.salvos.filter((x) => x !== v) : [...E.salvos, v]; guardar(); atualizar(); avisar(tem ? 'Tirado dos salvos' : 'Corte salvo'); },
  enviar: async (v) => { const c = corte(v), r = await enviarTexto(c.nome, `${c.nome}\n${c.ficha.map((t, i) => `${i + 1}. ${t}`).join('\n')}\nFio: ${FIOS[E.resp.fio - 1].nome}\nRosto: ${nomeFormato()}\nRetoque: ${c.volta}`); if (r !== 'enviado') avisar(r === 'copiado' ? 'Texto copiado' : 'Não consegui copiar'); },
  novaFoto: () => ir('foto'),
  cores: () => ir('cores'),
  cor: (v, k) => { E[k] = v; guardar(); atualizar(); },
  apagarFoto: () => { E.foto = null; guardar(); atualizar(); avisar('Foto apagada'); },
  pedirApagar: () => { T.apagar = true; atualizar(); },
  naoApagar: () => { T.apagar = false; atualizar(); },
  apagarTudo: () => { E = vazio(); rascunho = null; try { localStorage.removeItem(CHAVE); } catch { /* nada guardado */ } ir('inicio', {}, 'raiz'); avisar('Tudo apagado'); },
};
raiz.addEventListener('click', (ev) => { const b = ev.target.closest('[data-a]'); if (b && !b.disabled) ACOES[b.dataset.a]?.(b.dataset.v, b.dataset.k); });

ir(pronto() ? 'cortes' : 'inicio');
