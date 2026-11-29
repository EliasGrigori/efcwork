/* EFCwork · v0.6.58 · Almoxarifado: ajuste, saída e entrada com vários lotes ou vários materiais gravam TUDO JUNTO (ou nada).
   Antes (até a v0.6.57): cada lote era gravado num pedido separado; se a conexão caísse no meio, ficava só uma parte (saldo errado).
   O teste derruba a 2ª gravação de uma saída de 2 lotes (e a gravação em lote inteira) e conta o que sobrou no banco do aparelho (?demo=1).
   Uso: python3 tools/montar.py && NODE_PATH=$(npm root -g) node tools/testes/t_v0658.js
   EFC_DIST=<pasta> testa outro app (ex.: o publicado, para provar o antes). Dados inventados ("(exemplo)"). */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.resolve(__dirname, '..', '..'), DIST = path.resolve(process.env.EFC_DIST || path.join(RAIZ, 'dist'));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0].split('#')[0]);
  let f = u.startsWith('/efcwork/') ? path.join(DIST, u.slice(9)) : '';
  if (f && (f.endsWith(path.sep) || (fs.existsSync(f) && fs.statSync(f).isDirectory()))) f = path.join(f, 'index.html');
  if (!f || !fs.existsSync(f)) { r.writeHead(404); return r.end('nada'); }
  r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
let ok = 0, falhas = 0; const conf = (c, m) => { if (c) { ok++; console.log('  ok  ' + m); } else { falhas++; console.log('  FALHA  ' + m); } };
const esp = (p, ms) => p.waitForTimeout(ms || 350);

async function abre(b, base) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 860 }, timezoneId: 'America/Fortaleza', serviceWorkers: 'block' }), p = await ctx.newPage(); p._er = [];
  p.on('pageerror', e => p._er.push(String(e))); await p.route(/gstatic|fonts\.g|googleapis/, r => r.abort());
  await p.goto(base + '/efcwork/?demo=1'); await esp(p, 500);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
  await p.evaluate(async () => {
    window._av = []; const a0 = window.aviso; window.aviso = function (t) { window._av.push(String(t)); return a0.apply(this, arguments); };
    const C = Data.col.bind(Data), fut = '2031-12-31';
    /* A: 2 lotes de 5 · B e C: 1 lote de 5 · D: 2 lotes de 5 (para a saída de lote vencido de produto crítico) */
    for (const [id, n] of [['iA', 'Luva (exemplo)'], ['iB', 'Fita (exemplo)'], ['iC', 'Gelo (exemplo)'], ['iD', 'Álcool (exemplo)']]) await C('sv2_alm_itens').set(id, { nome: n, codigo: id, un: 'Un', min: 1, local: 'Porta 1', ativo: true, preco: 2 });
    const ent = (id, item, lote, v) => C('sv2_alm_mov').set(id, { tipo: 'entrada', itemId: item, itemNome: item, lote: lote, validade: v, qtd: 5, preco: 2, data: hojeISO(), criadoEm: nowISO(), por: S.user.id, porNome: S.user.nome });
    await ent('e1', 'iA', 'L1', fut); await ent('e2', 'iA', 'L2', '2032-12-31'); await ent('e3', 'iB', 'L1', fut); await ent('e4', 'iC', 'L1', fut); await ent('e5', 'iD', 'L1', fut); await ent('e6', 'iD', 'L2', '2032-12-31');
  });
  await esp(p, 600);
  /* instrumento: conta as gravações; "cai" derruba a 2ª gravação avulsa em sv2_alm_mov e a gravação em lote inteira (como uma conexão que cai) */
  await p.evaluate(() => {
    window._I = { cai: false, caiNa: 0, sets: 0, lotes: 0, nops: 0 };
    const C0 = Data.col.bind(Data), L0 = Data.lote.bind(Data);
    Data.col = function (n) { const c = C0(n); if (n !== 'sv2_alm_mov') return c; return Object.assign({}, c, { set(id, o) { _I.sets++; if (_I.cai && _I.sets >= 2) return Promise.reject(new Error('conexão caiu')); return c.set(id, o); } }); };
    Data.lote = function (ops) { _I.lotes++; _I.nops += ops.length; if (_I.caiNa && _I.lotes === _I.caiNa) return Promise.reject(new Error('conexão caiu')); if (_I.cai && ops.some(o => o.col === 'sv2_alm_mov')) return Promise.reject(new Error('conexão caiu')); return L0(ops); };
  });
  return p;
}
const zera = p => p.evaluate(() => { _I.sets = 0; _I.lotes = 0; _I.nops = 0; _av.length = 0; });
const arma = (p, v) => p.evaluate(x => { _I.cai = x; _I.caiNa = 0; _I.sets = 0; _I.lotes = 0; _I.nops = 0; _av.length = 0; }, v);
const conta = (p, tipo, item) => p.evaluate(async ([t, i]) => (await Data.col('sv2_alm_mov').all()).filter(m => m.tipo === t && m.itemId === i && !/^e\d$/.test(m.id)).length, [tipo, item]);
const inst = p => p.evaluate(() => ({ sets: _I.sets, lotes: _I.lotes, nops: _I.nops, av: _av.slice() }));

(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://127.0.0.1:' + srv.address().port;
  const b = await chromium.launch(); const p = await abre(b, base);
  const motivo = { motivo: '__outro', motivoTxt: 'Teste', guardar: '0' };

  console.log('— 1 · ajuste de saldo com 2 lotes');
  await arma(p, true);
  await p.evaluate(() => { lcAbrir({ k: 'ajuste', itemId: 'iA', aj: { 'iA|L1': '2', 'iA|L2': '9' }, motivoG: 'Contagem de teste' }); });
  const ids = await p.evaluate(() => alLotes('iA').map(l => l.id));
  await p.evaluate(ids => { S.fm.aj = {}; S.fm.aj[ids[0]] = '2'; S.fm.aj[ids[1]] = '9'; }, ids);
  await p.evaluate(() => lcAjusteOk()); await esp(p, 500);
  let n = await conta(p, 'ajuste', 'iA'), s = await inst(p);
  conf(n === 0, 'a gravação caiu no meio: NENHUM ajuste ficou gravado (ficaram ' + n + ')');
  conf(s.av.some(t => /Não deu para aplicar|conexão/.test(t)), 'o aviso de erro apareceu (' + JSON.stringify(s.av) + ')');
  await arma(p, false);
  await p.evaluate(ids => { lcAbrir({ k: 'ajuste', itemId: 'iA', aj: {}, motivoG: 'Contagem de teste' }); S.fm.aj[ids[0]] = '2'; S.fm.aj[ids[1]] = '9'; }, ids);
  await p.evaluate(() => lcAjusteOk()); await esp(p, 500);
  n = await conta(p, 'ajuste', 'iA'); s = await inst(p);
  conf(n === 2, 'sem queda: os 2 ajustes foram gravados (' + n + ')');
  conf(s.lotes === 1 && s.nops === 2, 'e vão num lote só do banco (lotes ' + s.lotes + ', gravações ' + s.nops + ')');
  const sal = await p.evaluate(() => alLotes('iA').map(l => l.saldo).join(','));
  conf(sal === '2,9', 'o saldo ficou 2 e 9 (' + sal + ')');

  console.log('— 2 · saída de 7 que sai de 2 lotes (sai 5 do primeiro e 2 do segundo)');
  await arma(p, true);
  /* iD tem 2 lotes de 5: pedir 7 sai 5 de um e 2 do outro */
  await p.evaluate(m => { S.fm = null; lcAbrir(Object.assign({ k: 'saida', itemId: 'iD', qtd: '7', lotId: '', obs: '', data: hojeISO(), vencMot: '', critVenc: '' }, m)); }, motivo);
  await p.evaluate(() => lcSaidaOk()); await esp(p, 500);
  n = await conta(p, 'saida', 'iD'); s = await inst(p);
  conf(n === 0, 'a gravação caiu no meio: NENHUMA saída ficou gravada (ficaram ' + n + ')');
  conf(s.av.some(t => /conexão|erro|Não foi/i.test(t)) || s.av.length > 0, 'avisou da falha (' + JSON.stringify(s.av) + ')');
  await arma(p, false);
  await p.evaluate(m => lcAbrir(Object.assign({ k: 'saida', itemId: 'iD', qtd: '7', lotId: '', obs: '', data: hojeISO(), vencMot: '', critVenc: '' }, m)), motivo);
  await p.evaluate(() => lcSaidaOk()); await esp(p, 500);
  n = await conta(p, 'saida', 'iD'); s = await inst(p);
  conf(n === 2, 'sem queda: as 2 partes da saída foram gravadas (' + n + ')');
  conf(s.lotes === 1 && s.nops === 2, 'num lote só do banco (lotes ' + s.lotes + ', gravações ' + s.nops + ')');
  const g = await p.evaluate(async () => { const a = (await Data.col('sv2_alm_mov').all()).filter(m => m.tipo === 'saida' && m.itemId === 'iD'); return { g: new Set(a.map(m => m.grupo)).size, ok: a.every(m => m.grupo), q: a.map(m => m.qtd).sort().join(',') }; });
  conf(g.g === 1 && g.ok && g.q === '2,5', 'as duas partes têm o mesmo grupo e as quantidades 5 e 2 (' + JSON.stringify(g) + ')');

  console.log('— 3 · saída de vários materiais (favorito ou montada na hora)');
  await arma(p, true);
  const multi = () => p.evaluate(m => { S.fm = null; lcAbrir(Object.assign({ k: 'multi', favId: '', favNome: '', favMeu: false, lab: '', pk: false, salvarFav: '', nomeFav: '', obs: '', data: hojeISO(), linhas: [{ itemId: 'iB', qtd: '1' }, { itemId: 'iC', qtd: '2' }] }, m)); }, motivo);
  await multi(); await p.evaluate(() => lcMultiOk()); await esp(p, 500);
  n = (await conta(p, 'saida', 'iB')) + (await conta(p, 'saida', 'iC')); s = await inst(p);
  conf(n === 0, 'a gravação caiu no meio: NENHUMA das 2 saídas ficou gravada (ficaram ' + n + ')');
  await arma(p, false); await multi(); await p.evaluate(() => lcMultiOk()); await esp(p, 500);
  n = (await conta(p, 'saida', 'iB')) + (await conta(p, 'saida', 'iC')); s = await inst(p);
  conf(n === 2, 'sem queda: as 2 saídas foram gravadas (' + n + ')');
  conf(s.lotes === 1 && s.nops === 2, 'num lote só do banco (lotes ' + s.lotes + ', gravações ' + s.nops + ')');

  console.log('— 4 · entrada com 2 materiais e preço novo');
  const entra = () => p.evaluate(() => { S.fm = null; lcAbrir({ k: 'entrada', linhas: [{ itemId: 'iB', qtd: '3', lote: 'N1', validade: '2033-01-31', preco: '5', emb: '' }, { itemId: 'iC', qtd: '4', lote: 'N2', validade: '2033-01-31', preco: '', emb: '' }], doc: 'NF-1', data: hojeISO(), solId: '', pk: false }); });
  await arma(p, true); await entra(); await p.evaluate(() => lcEntradaOk()); await esp(p, 500);
  n = await p.evaluate(async () => (await Data.col('sv2_alm_mov').all()).filter(m => m.tipo === 'entrada' && /^NF-1$/.test(m.doc || '')).length);
  let preco = await p.evaluate(() => alItem('iB').preco);
  conf(n === 0, 'a gravação caiu no meio: NENHUMA entrada ficou gravada (ficaram ' + n + ')');
  conf(preco === 2, 'e o preço do material não mudou (' + preco + ')');
  await arma(p, false); await entra(); await p.evaluate(() => lcEntradaOk()); await esp(p, 500);
  n = await p.evaluate(async () => (await Data.col('sv2_alm_mov').all()).filter(m => m.tipo === 'entrada' && /^NF-1$/.test(m.doc || '')).length);
  preco = await p.evaluate(() => alItem('iB').preco); s = await inst(p);
  conf(n === 2, 'sem queda: as 2 entradas foram gravadas (' + n + ')');
  conf(preco === 5, 'o preço novo do material foi gravado junto (' + preco + ')');
  conf(s.lotes === 1 && s.nops === 3, 'num lote só do banco (lotes ' + s.lotes + ', gravações ' + s.nops + ')');

  console.log('— 5 · saída de lote vencido liberada pelo Líder (pedido aprovado), que sai de 2 lotes');
  const crit = () => p.evaluate(() => lcAplicar({ acao: 'saida_crit_venc', itemId: 'iA', qtd: 4, lotId: '', motivo: 'Teste', obs: '', data: hojeISO(), vencMot: 'Teste de lote vencido', tipo: 'saida', refId: 'iA' }, null).then(() => '', e => String(e)));
  await arma(p, true); const er5 = await crit(); await esp(p, 300);
  n = await conta(p, 'saida', 'iA');
  conf(n === 0 && /conexão/.test(er5), 'a gravação caiu no meio: NENHUMA saída ficou gravada e o erro subiu (ficaram ' + n + '; ' + er5 + ')');
  await arma(p, false); const ok5 = await crit(); await esp(p, 300);
  n = await conta(p, 'saida', 'iA'); s = await inst(p);
  conf(n === 2 && ok5 === '', 'sem queda: as 2 partes foram gravadas (' + n + ')');
  conf(s.lotes === 1 && s.nops === 2, 'num lote só do banco (lotes ' + s.lotes + ', gravações ' + s.nops + ')');

  console.log('— 6 · mais de 10 gravações de uma vez (as regras do Firebase só aceitam 20 consultas por lote; os lotes vão todos juntos)');
  const mk = n => p.evaluate(n => { window._ops = Array.from({ length: n }, (_, k) => lcMovOp('z' + n + '_' + k, { tipo: 'ajuste', itemId: 'iC', itemNome: 'x', lote: 'Z', validade: '', qtd: 0, preco: 0, motivo: 'grupo', data: hojeISO(), criadoEm: nowISO(), por: S.user.id, porNome: 'x' })); }, n);
  const zs = () => p.evaluate(async () => (await Data.col('sv2_alm_mov').all()).filter(m => m.motivo === 'grupo').length);
  await arma(p, false); await mk(10); await p.evaluate(() => lcLote(_ops)); s = await inst(p);
  conf(s.lotes === 1 && s.nops === 10 && await zs() === 10, '10 gravações: 1 lote só (lotes ' + s.lotes + ')');
  await arma(p, false); await mk(25); await p.evaluate(() => lcLote(_ops)); s = await inst(p);
  conf(s.lotes === 3 && s.nops === 25 && await zs() === 35, '25 gravações: 3 grupos (10, 10 e 5), todas gravadas (lotes ' + s.lotes + ')');
  await arma(p, false); await p.evaluate(() => { _I.caiNa = 2; }); await mk(30); const er6 = await p.evaluate(() => lcLote(_ops).then(() => '', e => String(e))); s = await inst(p);
  conf(/conexão/.test(er6) && s.lotes === 3 && await zs() === 55, 'se o 2º lote falha, o erro sobe e os outros dois já foram disparados juntos (lotes ' + s.lotes + ', gravadas ' + await zs() + ')');

  console.log('— 7 · entrada grande: 6 materiais com preço novo + solicitação (13 gravações)');
  const grande = () => p.evaluate(async () => {
    const C = Data.col.bind(Data); const ids = ['g1', 'g2', 'g3', 'g4', 'g5', 'g6'];
    for (const id of ids) if (!alItem(id)) await C('sv2_alm_itens').set(id, { nome: 'Mat ' + id + ' (exemplo)', codigo: id, un: 'Un', min: 1, local: 'Porta 1', ativo: true, preco: 1 });
    await C('sv2_alm_sol').set('s1', { numero: 'SOL-1', situacao: 'pendente', itens: [] });
    await new Promise(r => setTimeout(r, 300));
    S.fm = null; lcAbrir({ k: 'entrada', linhas: ids.map((id, n) => ({ itemId: id, qtd: '2', lote: 'G' + n, validade: '2033-01-31', preco: '7', emb: '' })), doc: 'NF-GRANDE', data: hojeISO(), solId: 's1', pk: false });
  });
  await arma(p, false); await grande(); await p.evaluate(() => { _I.sets = 0; _I.lotes = 0; _I.nops = 0; _I.ordem = []; const L = Data.lote; Data.lote = function (ops) { _I.ordem.push(ops.map(o => o.col === 'sv2_alm_mov' ? 'm' : 'u').join('')); return L(ops); }; });
  await p.evaluate(() => lcEntradaOk()); await esp(p, 600);
  const ord = await p.evaluate(() => _I.ordem);
  conf(ord.length === 2 && ord[0].slice(0, 6) === 'mmmmmm' && ord[0].length === 10 && ord[1].length === 3, 'as 6 entradas vão todas no 1º lote (nenhuma separada); preço e solicitação depois (' + JSON.stringify(ord) + ')');
  n = await p.evaluate(async () => (await Data.col('sv2_alm_mov').all()).filter(m => m.doc === 'NF-GRANDE').length);
  const sit = await p.evaluate(() => (S.almSol.find(x => x.id === 's1') || {}).situacao);
  conf(n === 6 && sit === 'atendida', 'as 6 entradas gravadas e a solicitação atendida (' + n + ', ' + sit + ')');

  conf(p._er.length === 0, 'nenhum erro de script na página' + (p._er.length ? ': ' + p._er[0] : ''));
  await b.close(); srv.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falhas'); process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
