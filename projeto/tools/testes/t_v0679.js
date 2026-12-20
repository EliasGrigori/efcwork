/* Cwork v0.6.79 · o aviso de registro com código antigo também pergunta à nuvem (o aparelho só guarda as amostras mais novas;
   limite anotado na v0.6.75). Dados inventados. Na v0.6.78 tem de falhar. Uso: CW_DIST=<dist> NODE_PATH=$(npm root -g) node t_v0679.js */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), http = require('http');
const RAIZ = path.resolve(__dirname, '..', '..'), DIST = path.resolve(process.env.CW_DIST || path.join(RAIZ, 'dist'));
const FOTOS = process.env.FOTOS || '', PC = !!process.env.PC;
const MON = path.resolve(process.env.MON_DIR || path.join(RAIZ, '..', 'monitoramento'));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0].split('#')[0]);
  let f = u.startsWith('/efcwork/monitoramento') ? path.join(MON, u.slice(22)) : u.startsWith('/efcwork') ? path.join(DIST, u.slice(8)) : '';
  if (f && (f.endsWith(path.sep) || (fs.existsSync(f) && fs.statSync(f).isDirectory()))) f = path.join(f, 'index.html');
  if (!f || !fs.existsSync(f)) { r.writeHead(404); return r.end('nada'); }
  r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
let ok = 0, falhas = 0; const conf = (c, m) => { if (c) { ok++; console.log('  ok  ' + m); } else { falhas++; console.log('  FALHA  ' + m); } };
const esp = (p, ms) => p.waitForTimeout(ms || 350);
let PG = null; /* FOTOS=<pasta>: guarda claro e escuro */
const foto = async n => { if (!FOTOS) return; for (const t of ['claro', 'escuro']) { await PG.evaluate(t => document.documentElement.setAttribute('data-tema', t), t); await PG.waitForTimeout(500); await PG.screenshot({ path: FOTOS + n + '-' + t + '.png' }); } await PG.evaluate(() => document.documentElement.setAttribute('data-tema', 'claro')); };
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://localhost:' + srv.address().port;
  const b = await chromium.launch();
  const ctx = await b.newContext(Object.assign({ timezoneId: 'America/Fortaleza', serviceWorkers: 'block' }, PC ? { viewport: { width: 1280, height: 800 } } : { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }));
  const p = await ctx.newPage(); p._er = []; PG = p;
  p.on('pageerror', e => p._er.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|audit/.test(m.text())) p._er.push(m.text()); });
  await p.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
  await p.goto(base + '/efcwork/?demo=1'); await esp(p, 500);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
  const v = await p.evaluate(() => VERSAO); conf(/^0\.6\.(79|[89]\d|\d{3})$/.test(v), 'versão 0.6.79 ou mais nova (' + v + ')');
  await p.evaluate(async () => {
    const D = (c, id, o) => Data.col(c).set(id, o);
    await D('sv2_cfg', 'coletas', { fazendas: [{ prefixo: 'TX', nome: 'Fazenda Teste', numero: '07' }], tipos: [{ nome: 'SOLO', gera: ['SOLO'] }] });
    await D('sv2_talhoes', 'T1', { codigo: 'TX05TAI24', ativo: true, hectares: 3, cultura: 'MAMÃO', codigosAntes: [{ cod: 'TX01TAI24', ate: '2026-11-01T10:00:00Z' }] });
    await D('sv2_talhoes', 'T2', { codigo: 'TX06TAI24', ativo: true, hectares: 2, cultura: 'ACEROLA', codigosAntes: [{ cod: 'TX02TAI24', ate: '2026-11-01T10:00:00Z', fica: true }] });
    const col = (id, o) => D('sv2_coletas', id, Object.assign({ tipo: 'SOLO', situacao: 'ativa', historico: [] }, o));
    await col('x1', { talhao: 'TX01TAI24', data: '2025-03-10', criadoEm: '2025-03-10T09:00:00Z' });
    await col('y1', { talhao: 'TX02TAI24', data: '2025-03-10', criadoEm: '2025-03-10T09:00:00Z' });
    ir('coletas', 'cadastros');
  }); await esp(p, 700);
  /* o aparelho "não carregou" essas amostras antigas (como acontece além das 3.000 mais novas) */
  const esconde = () => p.evaluate(() => { S.coletas = (S.coletas || []).filter(c => ['x1', 'y1', 'y2'].indexOf(c.id) < 0); });
  const abre = async id => { await p.evaluate(() => { while (S.gv) { gvFecharSo(); break; } S.fm = null; }); await esconde(); await p.evaluate(id => ccAbre('talhoes', id), id); await esp(p, 900); };
  const txt = () => p.evaluate(() => (document.querySelector('#gv') || {}).innerText || '');
  await abre('T1');
  conf(/Há registros com o código antigo TX01TAI24/.test(await txt()), 'amostra antiga que só está na nuvem: o talhão avisa');
  conf(!!(await p.$('#gv [data-act="tc-retoma"]')), 'e oferece "Levar para o código novo"');
  await foto('/1-aviso');
  await abre('T2'); conf(!/Há registros com o código antigo/.test(await txt()), 'código que ficou com o passado: a amostra de antes da troca não é avisada');
  await p.evaluate(() => Data.col('sv2_coletas').set('y2', { tipo: 'SOLO', situacao: 'ativa', talhao: 'TX02TAI24', data: '2026-12-01', criadoEm: '2026-12-01T09:00:00Z', historico: [] }));
  await p.evaluate(() => { delete TC_NUVEM.T2; }); await abre('T2');
  conf(/Há registros com o código antigo TX02TAI24/.test(await txt()), 'a que chegou depois da troca, só na nuvem: avisa');
  /* levar: o aviso some */
  await abre('T1'); await p.click('#gv [data-act="tc-retoma"]'); await esp(p, 800);
  await p.evaluate(() => { const bt = [...document.querySelectorAll('#cf button')].find(x => x.textContent.trim() === 'Levar'); if (bt) bt.click(); }); await esp(p, 1500);
  const x1 = await p.evaluate(() => Data.col('sv2_coletas').get('x1'));
  conf(x1.talhao === 'TX05TAI24', 'levar leva a amostra que estava só na nuvem');
  await abre('T1'); conf(!/Há registros com o código antigo/.test(await txt()), 'depois de levar, o aviso some');
  const t3 = await p.evaluate(async () => { await Data.col('sv2_talhoes').set('T3', { codigo: 'TX07TAI24', ativo: true, hectares: 1, cultura: 'ACEROLA' }); return 1; }); await esp(p, 400);
  await abre('T3'); conf(await p.evaluate(() => !TC_NUVEM.T3), 'talhão sem código antigo: não pergunta nada à nuvem');
  conf(!p._er.length, 'nenhum erro no console (' + p._er.slice(0, 3).join(' | ') + ')');
  await b.close(); srv.close(); console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})();
