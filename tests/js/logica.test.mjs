// Testes da lógica de dist/assets/cantai.js em Node, com armazenamento simulado e dados fictícios.
// Rodar: node --test tests/js   (o pytest também roda, ver tests/test_js.py)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const CODIGO = readFileSync(new URL('../../src/angelorum/templates/static/cantai.js', import.meta.url), 'utf8');

function ambiente({ cota = Infinity, semIndexedDB = true } = {}) {
  const dados = new Map();
  const ls = {
    getItem: k => dados.has(k) ? dados.get(k) : null,
    setItem: (k, v) => {
      const tam = [...dados].reduce((t, [kk, vv]) => t + (kk === k ? 0 : vv.length), 0) + String(v).length;
      if (tam > cota) { const e = new Error('cheio'); e.name = 'QuotaExceededError'; throw e; }
      dados.set(k, String(v));
    },
    removeItem: k => dados.delete(k)
  };
  const elementos = new Map();
  const elem = () => ({ id: '', className: '', innerHTML: '', textContent: '', style: {}, dataset: {}, setAttribute() {}, remove() { elementos.delete(this.id); }, prepend(e) { elementos.set(e.id, e); }, appendChild() {}, classList: { add() {}, remove() {} } });
  const main = elem();
  const document = {
    readyState: 'complete', body: Object.assign(elem(), { dataset: { raiz: '' } }),
    querySelector: s => s === 'main' ? main : null, querySelectorAll: () => [],
    getElementById: id => elementos.get(id) || null, createElement: () => elem(), addEventListener() {}
  };
  const ctx = { window: {}, document, localStorage: ls, console, setTimeout, clearTimeout, URL, Blob, TextEncoder, Date, Math, JSON, Promise, Map, Set,
    addEventListener() {}, navigator: {}, indexedDB: semIndexedDB ? undefined : undefined };
  ctx.window = ctx; vm.createContext(ctx); vm.runInContext(CODIGO, ctx);
  return { A: ctx.Cantai, dados, elementos };
}
const comCantos = (A, data, titulo) => { const r = A.rascunhoNovo(); r.missa.data = data; r.missa.titulo = titulo; r.itens[0].titulo = 'Canto ' + titulo; return r; };

test('salvar com o armazenamento cheio avisa a falha e não finge sucesso', () => {
  const { A } = ambiente({ cota: 50 });
  const r = comCantos(A, '2026-12-20', 'Ensaio de revisão');
  assert.throws(() => A.salvarRepertorio(r), e => e.name === 'ErroArmazenamento' && /cheio/.test(e.message));
  assert.equal(r.salvo, undefined, 'o repertório não pode parecer salvo');
  assert.equal(A.meusRepertorios().length, 0);
  assert.equal(A.salvarRascunho(r), false, 'o rascunho também informa a falha');
  assert.ok(A.erroRascunho);
});

test('salvar com espaço grava e a leitura encontra o repertório', () => {
  const { A } = ambiente();
  const r = comCantos(A, '2026-12-20', 'Ensaio de revisão');
  A.salvarRepertorio(r);
  assert.ok(r.salvo);
  assert.equal(A.meusRepertorios()[0].missa.titulo, 'Ensaio de revisão');
});

test('abrir outra missa não apaga o rascunho anterior; dá para voltar às duas', () => {
  const { A } = ambiente();
  const r1 = comCantos(A, '2026-12-20', 'Ensaio de revisão');
  assert.ok(A.salvarRascunho(r1));
  const { r: r2, anterior } = A.novoRascunho({ data: '2026-12-27' });
  assert.equal(anterior.id, r1.id, 'informa que havia trabalho em andamento');
  r2.itens[0].titulo = 'Canto da segunda'; r2.missa.titulo = 'Segunda missa'; A.salvarRascunho(r2);
  const ids = A.rascunhos().map(x => x.id);
  assert.ok(ids.includes(r1.id) && ids.includes(r2.id));
  const volta = A.rascunhos().find(x => x.id === r1.id);
  assert.equal(volta.missa.titulo, 'Ensaio de revisão');
  assert.equal(volta.itens[0].titulo, 'Canto Ensaio de revisão');
  assert.equal(A.rascunho().id, r2.id);
});

test('rascunhos vazios ou já salvos saem da lista; com alterações ficam', () => {
  const { A } = ambiente();
  const vazio = A.rascunhoNovo(); A.salvarRascunho(vazio);
  const salvo = comCantos(A, '2026-12-20', 'Salvo'); A.salvarRepertorio(salvo); A.salvarRascunho(salvo);
  A.novoRascunho({ data: '2026-12-27' });
  const ids = A.rascunhos().map(x => x.id);
  assert.ok(!ids.includes(vazio.id) && !ids.includes(salvo.id));
  const editado = A.meusRepertorios()[0]; editado.itens[1].titulo = 'mudou'; A.salvarRascunho(editado);
  A.novoRascunho({ data: '2027-01-03' });
  assert.ok(A.rascunhos().some(x => x.id === editado.id), 'alteração não salva continua guardada');
});

test('o rascunho único da versão 2.0 é migrado', () => {
  const { A, dados } = ambiente();
  dados.set('cantai-rascunho', JSON.stringify({ id: '', missa: { titulo: 'Antigo', data: '2026-11-22' }, itens: [{ momento: 'Entrada', titulo: 'X' }] }));
  const r = A.rascunho();
  assert.equal(r.missa.titulo, 'Antigo');
  assert.ok(r.id);
});

test('datas: só AAAA-MM-DD existentes', () => {
  const { A } = ambiente();
  for (const ok of ['2026-12-13', '2028-02-29']) assert.ok(A.dataValida(ok), ok);
  for (const ruim of ['2026-02-30', '2027-02-29', '13/12/2026', '2026-13-01', '"><img>', '', null, '2026-1-1']) assert.ok(!A.dataValida(ruim), String(ruim));
  const r = A.normalizarRepertorio({ missa: { data: '2026-02-31"><x' }, itens: [] });
  assert.equal(r.missa.data, '');
});

test('links: só https abre; o resto vira texto', () => {
  const { A } = ambiente();
  assert.equal(A.urlSegura('https://youtu.be/abc'), 'https://youtu.be/abc');
  assert.equal(A.urlSegura('youtube.com/watch?v=1'), 'https://youtube.com/watch?v=1');
  for (const ruim of ['javascript:alert(1)', 'JaVaScRiPt:alert(1)', ' data:text/html,<b>', 'http://x.com', 'file:///etc', 'vbscript:x', 'https://a:b@x.com', '//x.com'])
    assert.equal(A.urlSegura(ruim), '', ruim);
  const html = A.links([['Ouvir', 'javascript:alert(1)'], ['Bom', 'https://x.com/"a']]);
  assert.ok(!/href="javascript/i.test(html));
  assert.ok(html.includes('link inválido'));
  assert.ok(html.includes('href="https://x.com/%22a"'));
});

test('repertórios estranhos no navegador não quebram a leitura', () => {
  const { A, dados } = ambiente();
  dados.set('cantai-repertorios', JSON.stringify([null, 5, { missa: 1 }, { missa: { titulo: 'Ok', data: '2026-12-20' }, itens: [{ titulo: 'A', links: 'x' }] }]));
  const l = A.meusRepertorios();
  assert.equal(l.length, 1);
  assert.equal(l[0].itens[0].links.length, 0);
  dados.set('cantai-repertorios', '{quebrado');
  assert.equal(A.meusRepertorios().length, 0);
});

test('sem IndexedDB o acervo avisa que é temporário e continua funcionando', async () => {
  const { A, elementos } = ambiente();
  const rec = await A.acervo.salvar({ id: 'u:1', titulo: 'Teste', anexos: [] });
  assert.equal(rec.titulo, 'Teste');
  assert.equal(A.acervo.persistente, false);
  assert.ok(elementos.has('aviso-acervo'), 'aviso fixo na tela');
  assert.equal((await A.acervo.listar()).length, 1);
  await A.acervo.salvar({ id: 'u:2', titulo: 'Com anexo', anexos: [{ id: 'f:abcd1' }] }, { novos: [{ id: 'f:abcd1', blob: new Blob(['x']) }] });
  assert.ok(await A.acervo.arquivo('f:abcd1'));
  await A.acervo.remover('u:2');
  assert.equal(await A.acervo.arquivo('f:abcd1'), undefined, 'remover a música leva a partitura junto');
});

test('depois de salvar, o rascunho não aparece como pendente', () => {
  const { A } = ambiente();
  const r = comCantos(A, '2026-12-20', 'X'); delete r.itens[0].livre;
  A.salvarRepertorio(r); A.salvarRascunho(r);
  assert.equal(A.rascunhoPendente(r), false);
  r.itens[2].titulo = 'novo';
  assert.equal(A.rascunhoPendente(r), true);
});
