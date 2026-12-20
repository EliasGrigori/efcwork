/* Cwork v0.6.83 + Monitoramento v0.7.20 · a folha impressa com várias áreas: o Cwork manda junto as outras áreas do mesmo tipo que
   faltam coletar. Ponta a ponta no modo demonstração, dados inventados. Na v0.6.82 tem de falhar.
   Uso: CW_DIST=<dist> MON_DIR=<dist do Monitoramento> NODE_PATH=$(npm root -g) node t_v0683.js */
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
let PG = null;
const foto = async n => { if (!FOTOS) return; for (const t of ['claro', 'escuro']) { await PG.evaluate(t => document.documentElement.setAttribute('data-tema', t), t); await PG.waitForTimeout(500); await PG.screenshot({ path: FOTOS + n + '-' + t + '.png' }); } await PG.evaluate(() => document.documentElement.setAttribute('data-tema', 'claro')); };
const GEO = '~}bmH~ahkgA?_cB_cB??~bB';
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://localhost:' + srv.address().port;
  const b = await chromium.launch();
  const ctx = await b.newContext(Object.assign({ timezoneId: 'America/Fortaleza', serviceWorkers: 'block', permissions: ['geolocation'], geolocation: { latitude: -4.9, longitude: -37.9, accuracy: 5 } }, PC ? { viewport: { width: 1280, height: 800 } } : { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }));
  const p = await ctx.newPage(); p._er = []; PG = p;
  p.on('pageerror', e => p._er.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|audit/.test(m.text())) p._er.push(m.text()); });
  await p.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
  try {
  await p.goto(base + '/efcwork/?demo=1'); await esp(p, 500);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
  const v = await p.evaluate(() => VERSAO); conf(/^0\.6\.(8[3-9]|9\d|\d{3})$/.test(v), 'versão 0.6.83 ou mais nova (' + v + ')');
  await p.evaluate(async GEO => {
    const D = (c, id, o) => Data.col(c).set(id, o);
    await D('sv2_cfg', 'coletas', { labs: ['LAB TESTE'], fazendas: [{ prefixo: 'TX', nome: 'Fazenda Teste', unidade: 'matriz', numero: '07' }], tipos: [{ nome: 'SOLO', gera: ['SOLO'], pontosPorHa: 4 }, { nome: 'FOLHA', gera: ['FOLHA'], pontosPorHa: 10 }] });
    for (const [id, cod, ha] of [['T1', 'TX01TAI24', 3], ['T2', 'TX02TAI24', 2], ['T3', 'TX03TAI24', 2], ['T4', 'TX04TAI24', 2], ['T5', 'TX05TAI24', 2]]) await D('sv2_talhoes', id, Object.assign({ codigo: cod, ativo: true, hectares: ha, cultura: 'MAMÃO' }, id === 'T2' ? {} : { geo: GEO, geoFonte: 'cantos', geoHa: 3.1 }));
    const pg = (id, o) => D('sv2_prog', id, Object.assign({ data: '2026-12-04', situacao: 'ativa', criadoEm: '2026-12-01T10:00:00Z', prof: '0-20' }, o));
    await pg('p1', { tipo: 'SOLO', talhao: 'TX01TAI24', pontos: 6 });
    await pg('p2', { tipo: 'SOLO', talhao: 'TX02TAI24', pontos: 4 }); /* sem desenho: não vai */
    await pg('p3', { tipo: 'SOLO', talhao: 'TX03TAI24', pontos: 7, data: '2026-12-09' }); await pg('p3b', { tipo: 'SOLO', talhao: 'TX03TAI24', pontos: 5, data: '2026-12-05' }); /* mesmo talhão: vai a de data mais próxima */
    await pg('p4', { tipo: 'FOLHA', talhao: 'TX04TAI24', pontos: 9 }); /* outro tipo: não vai */
    await pg('p5', { tipo: 'SOLO', talhao: 'TX05TAI24', pontos: 8, situacao: 'cancelada' });
  }, GEO);
  await esp(p, 600); await p.evaluate(() => ir('coletas', 'programacao')); await esp(p, 600);
  await p.evaluate(() => { pgAbre('p|p1|'); }); await esp(p, 600);
  await p.click('#gv [data-act="pg-pontos"]'); await esp(p, 2000);
  let f = null; for (let i = 0; i < 30 && !f; i++) { const c = p.frames().find(f => /\/monitoramento\//.test(f.url())); if (c && await c.evaluate(() => !!document.querySelector('.tela[data-s=pontos]') && typeof PT !== 'undefined' && !!PT.p && PT.p.prog === 'p1').catch(() => false)) f = c; else await esp(p, 300); }
  conf(!!f, 'a programação abre os pontos no Monitoramento');
  const outras = await f.evaluate(() => (PT.p.outras || []).map(o => o.id + ':' + o.n + ':' + o.prog));
  conf(outras.join() === 'T3:5:p3b', 'vai junto só a outra área do mesmo tipo, com desenho, que falta coletar (' + outras.join() + ')');
  await f.click('.tela[data-s=pontos] [data-act=ptImprime]'); await esp(p, 700);
  const l = await f.evaluate(() => [...document.querySelectorAll('#ptf-l > *')].map(e => e.matches('.pt-fg') ? '# ' + e.textContent : e.querySelector('b').textContent + '|' + e.querySelector('small').textContent));
  conf(l.indexOf('# Também programadas') >= 0 && l[l.indexOf('# Também programadas') + 1] === 'TX03TAI24|5 pontos', 'na escolha, ela aparece como programada, com a quantidade dela (' + l.join(' / ') + ')');
  await f.click('[data-act=ptfMarca][data-v=T3]'); await f.click('[data-act=ptfImprime]'); await esp(p, 700);
  const h = await f.evaluate(() => (document.getElementById('pt-folha') || {}).srcdoc || '');
  conf(/<h2>TX01TAI24<\/h2><p>6 pontos/.test(h) && /<h2>TX03TAI24<\/h2><p>5 pontos/.test(h), 'a folha sai com as duas áreas e a quantidade de cada uma');
  conf(!p._er.length, 'nenhum erro no console (' + p._er.slice(0, 3).join(' | ') + ')');
  } catch (e) { conf(false, 'o teste parou: ' + String(e.message || e).split('\n')[0]); }
  conf(!p._er.length, 'nenhum erro no console (' + p._er.slice(0, 3).join(' | ') + ')');
  await b.close(); srv.close(); console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})();
