import test from 'node:test';
import assert from 'node:assert/strict';
import { medir, classificarRosto, medidasDoFormato, problemas, FORMATOS, REGUA, pontosNoOval } from '../app/src/main/assets/www/js/medidas.js';
import { recomendar, avaliar, necessidades } from '../app/src/main/assets/www/js/recomenda.js';
import { CORTES, MOTIVOS, CUIDADOS, PERGUNTAS, FIOS } from '../app/src/main/assets/www/js/dados.js';

const base = { tempo: '15', corta: 'curto', onde: 'todos', fio: 5, hoje: '2', quantidade: 'medio', quimica: 'natural' };
const rosto = () => ({ topo: { x: 500, y: 200 }, queixo: { x: 500, y: 740 }, testaE: { x: 340, y: 310 }, testaD: { x: 660, y: 310 },
  macaE: { x: 300, y: 450 }, macaD: { x: 700, y: 450 }, maxE: { x: 345, y: 630 }, maxD: { x: 655, y: 630 } });
const girar = (p, g) => { const a = g * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  return Object.fromEntries(Object.entries(p).map(([k, q]) => [k, { x: c * q.x - s * q.y, y: s * q.x + c * q.y }])); };

test('mede as proporções certas', () => {
  const m = medir(rosto());
  assert.ok(Math.abs(m.r - 540 / 400) < 1e-9); assert.ok(Math.abs(m.t - 0.8) < 1e-9); assert.ok(Math.abs(m.x - 0.775) < 1e-9);
  assert.deepEqual(problemas(m), []);
});
test('inclinar a cabeça ou mudar o tamanho da foto não muda a medida', () => {
  const a = medir(rosto());
  for (const g of [-25, -8, 12, 30]) {
    const b = medir(girar(rosto(), g));
    for (const k of ['r', 't', 'x', 'ang', 'yMax']) assert.ok(Math.abs(a[k] - b[k]) < 1e-9, k);
    assert.ok(Math.abs(b.inclinacao - g) < 1e-6);
  }
  const meio = Object.fromEntries(Object.entries(rosto()).map(([k, q]) => [k, { x: q.x / 2, y: q.y / 2 }]));
  assert.ok(Math.abs(medir(meio).r - a.r) < 1e-9);
});
test('avisa quando os pontos não fazem sentido', () => {
  const p = rosto(); p.maxE.y = 440; p.maxD.y = 440; assert.ok(problemas(medir(p)).length);
  const q = rosto(); q.macaD.x = 560; q.maxD.x = 540; assert.ok(problemas(medir(q)).length);
  const r = rosto(); r.queixo = { ...r.topo }; assert.ok(problemas(medir(r)).length);
  const o = pontosNoOval(500, 500, 250, 330); assert.deepEqual(problemas(medir(o)), []);
});
test('cada formato típico é reconhecido como ele mesmo', () => {
  for (const id of Object.keys(FORMATOS)) {
    const c = classificarRosto(medidasDoFormato(id));
    assert.equal(c.principal, id); assert.ok(Math.abs(c.lista.reduce((s, l) => s + l.peso, 0) - 1) < 1e-9);
  }
});
test('um rosto no meio do caminho é marcado como dúvida', () => {
  const a = medidasDoFormato('redondo'), b = medidasDoFormato('quadrado');
  const m = Object.fromEntries(Object.keys(a).map((k) => [k, (a[k] + b[k]) / 2]));
  const c = classificarRosto(m); assert.ok(c.duvida); assert.ok(['redondo', 'quadrado'].includes(c.principal));
});
test('mudança pequena na medida muda pouco a nota', () => {
  const m = { ...medidasDoFormato('oval') }, n = { ...m, r: m.r + 0.005 };
  for (const c of CORTES) assert.ok(Math.abs(avaliar(c, m, base).nota - avaliar(c, n, base).nota) < 0.04);
});
test('regras do visagismo na direção certa', () => {
  const n = (f) => necessidades(medidasDoFormato(f));
  assert.ok(n('redondo').topo > 0 && n('redondo').lat < 0);
  assert.ok(n('alongado').topo < 0 && n('alongado').franja > 0 && n('alongado').lat > 0);
  assert.ok(n('coracao').queixo > 0 && n('triangulo').queixo < 0 && n('triangulo').lat > 0);
  assert.ok(n('quadrado').suave > 0);
});
test('casos das telas aprovadas', () => {
  const top = (f, r) => recomendar(medidasDoFormato(f), { ...base, ...r }).slice(0, 3).map((a) => a.id);
  assert.ok(top('redondo', { fio: 5, onde: 'barbearia', hoje: '2' }).includes('degrade-alto'));
  assert.ok(top('alongado', { fio: 2, onde: 'salao', hoje: '4', corta: 'queixo' }).includes('longbob'));
  assert.ok(top('coracao', { fio: 7, onde: 'todos', hoje: '2', corta: 'queixo' }).includes('black'));
});
test('todas as combinações de resposta devolvem pelo menos 3 cortes possíveis', () => {
  let n = 0, semMotivo = 0; const primeiros = {};
  for (const f of Object.keys(FORMATOS)) for (const fio of FIOS) for (const tempo of ['5', '15', '99']) for (const corta of ['pontas', 'queixo', 'curto'])
    for (const onde of ['barbearia', 'salao', 'todos']) for (const hoje of ['0', '1', '2', '4']) for (const quantidade of ['pouco', 'medio', 'muito']) {
      const l = recomendar(medidasDoFormato(f), { tempo, corta, onde, hoje, quantidade, fio: fio.id, quimica: 'natural' }); n++;
      assert.ok(l.length >= 3); assert.equal(new Set(l.map((a) => a.id)).size, l.length);
      for (const a of l) { assert.ok(a.corte.fio[fio.id - 1] >= 0.4); assert.ok(a.nota >= 0 && a.nota <= 1); assert.ok(a.dentes >= 1 && a.dentes <= 5);
        for (const k of a.motivos) assert.ok(MOTIVOS[k], k); if (a.cuidado) assert.ok(CUIDADOS[a.cuidado]); }
      if (!l[0].motivos.length) semMotivo++; primeiros[l[0].id] = (primeiros[l[0].id] || 0) + 1;
    }
  console.log(n, 'combinações; primeiro lugar:', primeiros, 'sem motivo visual:', semMotivo);
});
test('catálogo completo', () => {
  for (const c of CORTES) { assert.equal(c.fio.length, 8); assert.equal(c.min.length, 3); assert.equal(c.ficha.length, 3); assert.ok(c.volta); }
  assert.equal(PERGUNTAS.flatMap((p) => p.itens).length, 7); assert.ok(REGUA.versao.includes('provisoria'));
});
