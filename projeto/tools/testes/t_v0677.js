/* Cwork v0.6.77 · "Pontos no mapa" na programação de coleta (pedido do Elias, 04/12): abre o Monitoramento (v0.7.14) no talhão com
   n = pontos por hectare × hectares. Solo e também folha e fruta; composto não; só talhão desenhado; só quem usa o Monitoramento.
   Dados inventados. Na v0.6.76 tem de falhar. Uso: CW_DIST=<dist> MON_DIR=<dist do Monitoramento> NODE_PATH=$(npm root -g) node t_v0677.js */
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
const GEO = '~}bmH~ahkgA?_cB_cB??~bB'; /* um quadrado inventado de uns 3 ha */
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://localhost:' + srv.address().port;
  const b = await chromium.launch();
  const ctx = await b.newContext(Object.assign({ timezoneId: 'America/Fortaleza', serviceWorkers: 'block', permissions: ['geolocation'], geolocation: { latitude: -4.95, longitude: -37.95, accuracy: 5 } }, PC ? { viewport: { width: 1280, height: 800 } } : { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }));
  const p = await ctx.newPage(); p._er = []; PG = p;
  p.on('pageerror', e => p._er.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|audit/.test(m.text())) p._er.push(m.text()); });
  await p.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
  await p.goto(base + '/efcwork/?demo=1'); await esp(p, 500);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
  const v = await p.evaluate(() => VERSAO); conf(/^0\.6\.(7[7-9]|[89]\d|\d{3})$/.test(v), 'versão 0.6.77 ou mais nova (' + v + ')');
  await p.evaluate(async GEO => {
    const D = (c, id, o) => Data.col(c).set(id, o);
    await D('sv2_cfg', 'coletas', { labs: ['LAB TESTE'], fazendas: [{ prefixo: 'TX', nome: 'Fazenda Teste', unidade: 'matriz', numero: '07' }], tipos: [{ nome: 'SOLO', gera: ['SOLO'], pontosPorHa: 4 }, { nome: 'FOLHA', gera: ['FOLHA'], pontosPorHa: 2 }, { nome: 'COMPOSTO', gera: ['COMPOSTO'], pontosPorHa: 3 }] });
    await D('sv2_talhoes', 'T1', { codigo: 'TX01TAI24', ativo: true, hectares: 3, cultura: 'MAMÃO', geo: GEO, geoFonte: 'cantos', geoHa: 3.1 });
    await D('sv2_talhoes', 'T2', { codigo: 'TX02TAI24', ativo: true, hectares: 2, cultura: 'ACEROLA' });
    const pg = (id, o) => D('sv2_prog', id, Object.assign({ data: '2026-12-10', situacao: 'ativa', criadoEm: '2026-12-01T10:00:00Z' }, o));
    await pg('p1', { tipo: 'SOLO', talhao: 'TX01TAI24', pontos: 12 }); await pg('p2', { tipo: 'FOLHA', talhao: 'TX01TAI24' }); await pg('p3', { tipo: 'COMPOSTO', talhao: 'TX01TAI24' });
    await pg('p4', { tipo: 'SOLO', talhao: 'TX02TAI24', pontos: 8 }); await pg('p5', { tipo: 'SOLO', talhao: 'TX01TAI24', pontos: 12, coletadaEm: '2026-12-02' });
  }, GEO);
  await esp(p, 500); await p.evaluate(() => { ir('coletas', 'programacao'); }); await esp(p, 600);
  const abre = async id => { await p.evaluate(() => { while (S.gv) { gvFecharSo(); break; } }); await p.evaluate(id => pgAbre('p|' + id + '|'), id); await esp(p, 500); };
  const tem = () => p.evaluate(() => !!document.querySelector('#gv [data-act="pg-pontos"]'));
  await abre('p1'); conf(await tem(), 'programação de solo que falta coletar: botão "Pontos no mapa"');
  const al = await p.evaluate(() => ['[data-act="pg-pontos"]', '[data-act="pg-cd"]'].map(s => { const r = document.querySelector('#gv ' + s).getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height)]; }));
  conf(al[0][0] === al[1][0] && al[0][1] === al[1][1], 'ao lado do Coletado, na mesma linha e altura (' + JSON.stringify(al) + ')');
  await foto('/1-programacao');
  await abre('p2'); conf(await tem(), 'folha também tem o botão');
  await abre('p3'); conf(!(await tem()), 'composto não tem pontos');
  await abre('p4'); conf(!(await tem()), 'talhão sem desenho no mapa: sem o botão');
  await abre('p5'); conf(!(await tem()), 'programação já coletada: sem o botão');
  await abre('p2'); const n2 = await p.evaluate(() => pgPtsN(pgTodas().find(x => x.id === 'p2')));
  conf(n2 === 6, 'sem número na programação, usa pontos por hectare × hectares (2 × 3 = 6) (' + n2 + ')');
  /* abre o Monitoramento nos pontos */
  await abre('p1'); await p.click('#gv [data-act="pg-pontos"]'); await esp(p, 2500);
  const fr = () => p.frames().find(f => /\/monitoramento\//.test(f.url()));
  let ok12 = false; for (let i = 0; i < 20 && !ok12; i++) { const f = fr(); if (f) ok12 = await f.evaluate(() => !!document.querySelector('.tela[data-s=pontos]') && document.querySelectorAll('.pt-mk').length === 12).catch(() => false); if (!ok12) await esp(p, 500); }
  conf(ok12, 'abre o Monitoramento nos 12 pontos do TX01TAI24');
  if (ok12) { const sub = await fr().evaluate(() => (document.querySelector('.tela[data-s=pontos] .mh-i[data-sub]') || {}).dataset ? document.querySelector('.tela[data-s=pontos] .mh-i[data-sub]').dataset.sub : (document.querySelector('.tela[data-s=pontos] .top h1 small') || {}).textContent /* Monitoramento v0.7.25: no ícone de informação */); conf(/TX01TAI24 · Solo/.test(sub), 'com o talhão e o material (' + sub + ')'); await foto('/2-pontos'); }
  conf(!p._er.length, 'nenhum erro no console (' + p._er.slice(0, 3).join(' | ') + ')');
  await b.close(); srv.close(); console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})();
