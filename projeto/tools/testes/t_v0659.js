/* EFCwork · v0.6.59 · Almoxarifado: contagem concluída pela metade NÃO lança em dobro.
   Antes (até a v0.6.58): cgConcluir gravava material por material; se o 1º gravava e o 2º falhava, a contagem ficava aberta e, ao concluir
   de novo, o 1º gravava outra vez (as linhas vêm do que foi contado, não do saldo de agora).
   Agora cada material grava junto com a marca `lancados.<material>` da contagem (mesmo lote do banco): o que já entrou é pulado.
   Uso: python3 tools/montar.py && NODE_PATH=$(npm root -g) node tools/testes/t_v0659.js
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
    /* A (Luva): 2 lotes de 5 · B (Fita) e C (Gelo): 1 lote de 5 · a ordem da conferência é Fita, Gelo, Luva (mesmo lugar, por nome) */
    for (const [id, n] of [['iA', 'Luva (exemplo)'], ['iB', 'Fita (exemplo)'], ['iC', 'Gelo (exemplo)']]) await C('sv2_alm_itens').set(id, { nome: n, codigo: id, un: 'Un', min: 1, local: 'Porta 1', ativo: true, preco: 2 });
    const ent = (id, item, lote, v) => C('sv2_alm_mov').set(id, { tipo: 'entrada', itemId: item, itemNome: item, lote: lote, validade: v, qtd: 5, preco: 2, data: hojeISO(), criadoEm: nowISO(), por: S.user.id, porNome: S.user.nome });
    await ent('e1', 'iA', 'L1', fut); await ent('e2', 'iA', 'L2', '2032-12-31'); await ent('e3', 'iB', 'L1', fut); await ent('e4', 'iC', 'L1', fut);
  });
  await esp(p, 600);
  /* instrumento: "cai" derruba qualquer gravação em lote que mexa no material iA (a Luva), como uma conexão que cai no meio da conclusão */
  await p.evaluate(() => {
    window._I = { cai: false, lotes: 0 };
    const L0 = Data.lote.bind(Data);
    Data.lote = function (ops) { _I.lotes++; if (_I.cai && ops.some(o => o.col === 'sv2_alm_mov' && o.dados && o.dados.itemId === 'iA')) return Promise.reject(new Error('conexão caiu')); return L0(ops); };
  });
  return p;
}
const movs = (p, item) => p.evaluate(async i => (await Data.col('sv2_alm_mov').all()).filter(m => m.itemId === i && !/^e\d$/.test(m.id)).map(m => m.tipo + ':' + m.qtd + ':' + (m.lotRef || '')), item);
const saldo = (p, item) => p.evaluate(i => alSaldo(i), item);

(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://127.0.0.1:' + srv.address().port;
  const b = await chromium.launch(); const p = await abre(b, base);

  console.log('— 1 · contagem com 3 materiais: Fita perde 3, Gelo é saída esquecida de 2, Luva perde 2 em cada lote');
  await p.evaluate(async () => {
    const lA = alLotes('iA').map(l => l.id), lB = alLotes('iB').map(l => l.id), lC = alLotes('iC').map(l => l.id);
    const ct = (it, ls, cont, lt) => ({ porId: S.user.id, porNome: S.user.nome, ts: nowISO(), obs: '', esp: { total: ls.length * 5, lotes: Object.fromEntries(ls.map(x => [x, 5])) }, lotes: lt, cont: cont });
    const rs = o => Object.assign({ porId: S.user.id, porNome: S.user.nome, ts: nowISO(), obs: '', nCont: 0 }, o);
    await Data.col('sv2_alm_inv').set('inv1', { numero: 'CNT-2026-01', tipo: 'contagem', local: 'Almoxarifado', partes: { mat: true }, tipo2: 'contagem', situacao: 'aberto', recontar: {}, abertoEm: nowISO(), porId: S.user.id, porNome: S.user.nome, contadorId: S.user.id, contadorNome: S.user.nome,
      contagens: { m_iA: ct('iA', lA, 6, { [lA[0]]: 3, [lA[1]]: 3 }), m_iB: ct('iB', lB, 2, { [lB[0]]: 2 }), m_iC: ct('iC', lC, 3, { [lC[0]]: 3 }) },
      resolucoes: { m_iA: rs({ tipo: 'Perda' }), m_iB: rs({ tipo: 'Perda' }), m_iC: rs({ tipo: 'saida_retro', data: '2026-11-01', motivo: 'Uso no campo' }) } });
  });
  await esp(p, 500);
  conf(await p.evaluate(() => !!cgAberta() && cgProgresso(cgAberta()).difs.length === 3), 'a contagem aberta tem 3 materiais que não bateram');
  conf(await p.evaluate(() => alSup()), 'quem conclui é superior (Principal)');

  console.log('— 2 · a conexão cai na hora da Luva (o 3º material): Fita e Gelo já entraram, a contagem fica aberta');
  await p.evaluate(() => { _I.cai = true; _av.length = 0; });
  await p.evaluate(() => cgConcluir()); await esp(p, 500);
  let mA = await movs(p, 'iA'), mB = await movs(p, 'iB'), mC = await movs(p, 'iC');
  conf(mB.length === 1 && mB[0].startsWith('ajuste:-3'), 'Fita: 1 ajuste de -3 gravado (' + mB.join(',') + ')');
  conf(mC.length === 1 && mC[0].startsWith('saida:2'), 'Gelo: 1 saída esquecida de 2 gravada (' + mC.join(',') + ')');
  conf(mA.length === 0, 'Luva: nada gravado (o lote caiu inteiro, não ficou meio gravado)');
  conf(await p.evaluate(() => !!cgAberta() && cgAberta().situacao === 'aberto'), 'a contagem continua aberta');
  conf((await p.evaluate(() => _av.slice())).some(t => /conex/i.test(t)), 'o erro aparece para a pessoa');

  console.log('— 3 · a conexão volta e conclui de novo: ninguém lança em dobro');
  await p.evaluate(() => { _I.cai = false; _av.length = 0; });
  await p.evaluate(() => cgConcluir()); await esp(p, 600);
  mA = await movs(p, 'iA'); mB = await movs(p, 'iB'); mC = await movs(p, 'iC');
  conf(mB.length === 1, 'Fita continua com 1 lançamento só (' + mB.join(',') + ')');
  conf(mC.length === 1, 'Gelo continua com 1 lançamento só (' + mC.join(',') + ')');
  conf(mA.length === 2 && mA.every(x => x.startsWith('ajuste:-2')), 'Luva: 2 ajustes de -2 (um por lote) (' + mA.join(',') + ')');
  conf((await saldo(p, 'iB')) === 2 && (await saldo(p, 'iC')) === 3 && (await saldo(p, 'iA')) === 6, 'saldos certos: Fita 2, Gelo 3, Luva 6 (' + [await saldo(p, 'iB'), await saldo(p, 'iC'), await saldo(p, 'iA')].join('/') + ')');
  conf(await p.evaluate(() => { const i = cgDe('inv1'); return i && i.situacao === 'concluido'; }), 'a contagem ficou concluída');
  const res = await p.evaluate(() => (cgDe('inv1') || {}).resumo || {});
  conf((res.ajustes || []).length === 3, 'o resumo traz os 3 materiais, também o que entrou na 1ª tentativa (' + (res.ajustes || []).length + ')');
  conf(res.erros === 1, 'o resumo conta 1 erro de lançamento (a saída esquecida) (' + res.erros + ')');

  console.log('— 4 · concluir outra vez uma contagem já concluída não faz nada');
  await p.evaluate(() => cgConcluir()); await esp(p, 300);
  conf((await movs(p, 'iA')).length === 2 && (await movs(p, 'iB')).length === 1, 'nada novo gravado');

  console.log('— 5 · vidraria: tudo entra, mas a conexão cai na hora de fechar a contagem; concluir de novo não tira a quebra duas vezes');
  await p.evaluate(async () => {
    await Data.col('sv2_alm_equip').set('e4', { nome: 'Béquer 250 mL (exemplo)', tipo: 'qtd', situacao: 'ativo', precisaCal: false, qtdLocal: { 'Laboratório': 12 } });
    await Data.col('sv2_alm_inv').set('inv2', { numero: 'CNT-2026-02', tipo: 'contagem', local: 'Almoxarifado', partes: { mat: false, vid: true }, tipo2: 'inventario', situacao: 'aberto', recontar: {}, abertoEm: nowISO(), porId: S.user.id, porNome: S.user.nome, contadorId: S.user.id, contadorNome: S.user.nome,
      contagens: { v_e4: { porId: S.user.id, porNome: S.user.nome, ts: nowISO(), obs: '', esp: { total: 12 }, lotes: {}, cont: 9 } },
      resolucoes: { v_e4: { porId: S.user.id, porNome: S.user.nome, ts: nowISO(), obs: '', nCont: 0, tipo: 'Quebra' } } });
    const C0 = Data.col.bind(Data); Data.col = function (n) { const c = C0(n); if (n !== 'sv2_alm_inv') return c; return Object.assign({}, c, { update(id, o) { if (_I.caiFim && o && o.situacao === 'concluido') return Promise.reject(new Error('conexão caiu')); return c.update(id, o); } }); };
    _I.caiFim = true;
  });
  await esp(p, 500);
  conf(await p.evaluate(() => { const i = cgAberta(); return !!i && i.numero === 'CNT-2026-02' && cgProgresso(i).difs.length === 1; }), 'a 2ª contagem aberta tem 1 vidraria que não bateu (12 no sistema, 9 contadas)');
  await p.evaluate(() => cgConcluir()); await esp(p, 500);
  const q1 = await p.evaluate(() => S.almEq.find(x => x.id === 'e4').qtdLocal['Laboratório']);
  conf(q1 === 9 && await p.evaluate(() => cgAberta() && cgAberta().situacao === 'aberto'), 'a vidraria foi para 9 e a contagem ficou aberta (' + q1 + ')');
  await p.evaluate(() => { _I.caiFim = false; });
  await p.evaluate(() => cgConcluir()); await esp(p, 600);
  const q2 = await p.evaluate(() => S.almEq.find(x => x.id === 'e4').qtdLocal['Laboratório']);
  conf(q2 === 9, 'concluir de novo mantém 9 (e não 6) (' + q2 + ')');
  conf(await p.evaluate(() => cgDe('inv2').situacao === 'concluido' && (cgDe('inv2').resumo.ajustes || []).length === 1), 'concluída, com o resumo da vidraria uma vez só');
  conf(await p.evaluate(() => S.almEq.find(x => x.id === 'e4').hist.filter(h => h.tipo === 'quantidade').length === 1), 'o histórico do equipamento tem 1 registro de quantidade');

  console.log('— 6 · material com 10 lotes divergentes: recusa antes de gravar (a marca não cabe no mesmo lote do banco)');
  await p.evaluate(async () => {
    await Data.col('sv2_alm_itens').set('iX', { nome: 'Ponteira (exemplo)', codigo: 'iX', un: 'Un', min: 1, local: 'Porta 1', ativo: true, preco: 2 });
    for (let n = 1; n <= 10; n++) await Data.col('sv2_alm_mov').set('x' + n, { tipo: 'entrada', itemId: 'iX', itemNome: 'iX', lote: 'L' + n, validade: '2031-12-31', qtd: 5, preco: 2, data: hojeISO(), criadoEm: nowISO(), por: S.user.id, porNome: S.user.nome });
  });
  await esp(p, 400);
  await p.evaluate(async () => {
    const ls = alLotes('iX').map(l => l.id), nova = {}, esp0 = {}; ls.forEach(x => { nova[x] = 4; esp0[x] = 5; });
    await Data.col('sv2_alm_inv').set('inv3', { numero: 'CNT-2026-03', tipo: 'contagem', local: 'Almoxarifado', partes: { mat: true }, tipo2: 'contagem', situacao: 'aberto', recontar: {}, abertoEm: nowISO(), porId: S.user.id, porNome: S.user.nome, contadorId: S.user.id, contadorNome: S.user.nome,
      contagens: { m_iX: { porId: S.user.id, porNome: S.user.nome, ts: nowISO(), obs: '', esp: { total: 50, lotes: esp0 }, lotes: nova, cont: 40 } },
      resolucoes: { m_iX: { porId: S.user.id, porNome: S.user.nome, ts: nowISO(), obs: '', nCont: 0, tipo: 'Perda' } } });
  });
  await esp(p, 500);
  await p.evaluate(() => { _av.length = 0; }); await p.evaluate(() => cgConcluir()); await esp(p, 400);
  const mX = (await movs(p, 'iX')).filter(x => !x.startsWith('entrada')); conf(mX.length === 0, 'nada foi gravado (' + mX.length + ' lançamentos além das 10 entradas)');
  conf((await p.evaluate(() => _av.slice())).some(t => /10 ou mais lotes/.test(t)), 'o aviso diz qual material e o que fazer');
  conf(await p.evaluate(() => cgAberta() && cgAberta().numero === 'CNT-2026-03'), 'a contagem continua aberta');

  conf(p._er.length === 0, 'nenhum erro de script na página' + (p._er.length ? ' · ' + p._er[0] : ''));
  await b.close(); srv.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falhas'); process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
