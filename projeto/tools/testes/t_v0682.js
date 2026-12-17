/* Cwork v0.6.82 + Monitoramento v0.7.18 · pontos de coleta sem programação, pelo detalhe do talhão (pedido do Elias, 04/12).
   Modo demonstração, dados inventados. Na v0.7.17 tem de falhar. Uso: como o t_v0680.js. */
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
  const v = await p.evaluate(() => VERSAO); conf(/^0\.6\.(8[2-9]|9\d|\d{3})$/.test(v), 'versão 0.6.82 ou mais nova (' + v + ')');
  await p.evaluate(async GEO => {
    const D = (c, id, o) => Data.col(c).set(id, o);
    await D('sv2_cfg', 'coletas', { labs: ['LAB TESTE'], fazendas: [{ prefixo: 'TX', nome: 'Fazenda Teste', unidade: 'matriz', numero: '07' }], tipos: [{ nome: 'SOLO', gera: ['SOLO'], pontosPorHa: 4 }, { nome: 'SOLO+RAIZ', gera: ['SOLO', 'NEMATOIDE'], pontosPorHa: 4, profundidades: ['0-20'] }, { nome: 'COMPOSTO', gera: ['COMPOSTO'] }, { nome: 'FOLHA', gera: ['FOLHA'], pontosPorHa: 2 }] });
    await D('sv2_analises', 'a1', { nome: 'Solo completo', tipo: 'SOLO', lab: 'LAB TESTE', sigla: 'SC', valor: 10, ativo: true, criadoEm: '2026-01-01' });
    await D('sv2_analises', 'a2', { nome: 'Nematoide', tipo: 'NEMATOIDE', lab: 'LAB TESTE', sigla: 'NE', valor: 10, ativo: true, criadoEm: '2026-01-01' });
    await D('sv2_talhoes', 'T1', { codigo: 'TX01TAI24', ativo: true, hectares: 3, ptsSolo: 3, cultura: 'MAMÃO', geo: GEO, geoFonte: 'cantos', geoHa: 3.1 });
    await D('sv2_talhoes', 'T2', { codigo: 'TX02TAI24', ativo: true, hectares: 2, cultura: 'ACEROLA' });
    const pg = (id, o) => D('sv2_prog', id, Object.assign({ data: '2026-12-04', situacao: 'ativa', criadoEm: '2026-12-01T10:00:00Z', prof: '0-20' }, o));
    await pg('p1', { tipo: 'SOLO+RAIZ', talhao: 'TX01TAI24', pontos: 6 }); await pg('p2', { tipo: 'SOLO', talhao: 'TX01TAI24', pontos: 4 });
    await pg('p3', { tipo: 'SOLO', talhao: 'TX02TAI24', pontos: 8 }); await pg('p4', { tipo: 'SOLO', talhao: 'TX01TAI24', pontos: 5 });
  }, GEO);
  await esp(p, 600); await p.evaluate(() => ir('coletas', 'programacao')); await esp(p, 600);
  const uid = await p.evaluate(() => S.user.id);
  const abrePontos = async id => {
    await p.evaluate(id => { if (S.gv) gvFecharSo(); pgAbre('p|' + id + '|'); }, id); await esp(p, 500);
    await p.click('#gv [data-act="pg-pontos"]'); await esp(p, 2000);
    let f = null; for (let i = 0; i < 20 && !f; i++) { const c = p.frames().find(f => /\/monitoramento\//.test(f.url())); if (c && await c.evaluate(id => !!document.querySelector('.tela[data-s=pontos]') && typeof PT !== 'undefined' && PT.p && PT.p.prog === id, id).catch(() => false)) f = c; else await esp(p, 500); }
    return f;
  };
  const marca = async (f, k) => {
    const pos = await f.evaluate(k => PT.pts.find(q => q.k === k).pos, k);
    await ctx.setGeolocation({ latitude: pos[0], longitude: pos[1], accuracy: 4 });
    await f.waitForFunction(pos => PT.pos && Math.abs(PT.pos[0] - pos[0]) < 1e-6 && Math.abs(PT.pos[1] - pos[1]) < 1e-6, pos, { timeout: 5000 });
    await f.evaluate(k => ptToca(k), k); await esp(p, 150);
  };
  const volta = async () => { await p.evaluate(() => { jnIr('efcwork'); if (S.gv) gvFecharSo(); }); await esp(p, 400); };
  const entrada = id => p.evaluate(([id, uid]) => { const g = JSON.parse(localStorage.getItem('monitoramento-pontos:cwork-' + uid.replace(/[^\w-]/g, '')) || '{}'); return g[id] || null; }, [id, uid]);


  const mon = async () => { for (let i = 0; i < 30; i++) { const f = p.frames().find(f => /\/monitoramento\//.test(f.url())); if (f && await f.evaluate(() => typeof D !== 'undefined' && D.talhoes && D.talhoes.length > 0 && typeof go === 'function').catch(() => false)) return f; await esp(p, 500); } return null; };
  await p.evaluate(() => mnIrTalhao('T1')); await esp(p, 2500);
  const f = await mon(); conf(!!f, 'abre o Monitoramento');
  const det = async () => { for (let i = 0; i < 6 && await f.evaluate(() => S.stack.length > 1); i++) { await f.evaluate(() => voltar()); await esp(p, 900); } await f.evaluate(() => go('talDet', { id: 'T1' })); await esp(p, 1200); };
  await det(); PG = p;
  const dd = await f.evaluate(() => { const d = document.querySelector('.tela[data-s=talDet] [data-dd=talPts]'); if (!d) return null; const b = d.querySelector('.ddb').getBoundingClientRect(); return { rot: d.querySelector('.ddb').textContent.replace(/\s+/g, ' '), itens: [...d.querySelectorAll('.ddl>button')].filter(x => x.offsetParent !== null || getComputedStyle(x).display !== 'none').map(x => x.textContent), alt: b.height, larg: b.width }; });
  conf(!!dd && /Pontos de coleta/.test(dd.rot), 'o detalhe do talhão tem a janela "Pontos de coleta" (' + (dd && dd.rot) + ')');
  conf(!!dd && dd.itens.length === 3 && /^Solo · 9 pontos/.test(dd.itens[0]) && /^Folha · 6 pontos/.test(dd.itens[1]) && /^Fruta · sem pontos por hectare/.test(dd.itens[2]), 'Solo pelo talhão (3 × 3 ha), Folha pelo tipo (2 × 3 ha), Fruta sem número (' + JSON.stringify(dd && dd.itens) + ')');
  conf(!!dd && dd.alt >= 44 && dd.larg > 250, 'botão grande para o dedo');
  await f.click('[data-dd=talPts] .ddb'); await esp(p, 500); await foto('/6-talhao-janela');
  await f.click('[data-dd=talPts] [data-v=fruta]'); await esp(p, 600);
  let t = await f.evaluate(() => [S.stack[S.stack.length - 1].t, document.body.innerText]);
  conf(t[0] === 'talDet' && /Sem pontos por hectare para fruta/.test(t[1]), 'sem número: avisa e fica no talhão');
  await esp(p, 2500); await f.click('[data-dd=talPts] .ddb'); await esp(p, 500); await f.click('[data-dd=talPts] [data-v=solo]'); await esp(p, 2000);
  t = await f.evaluate(() => [S.stack[S.stack.length - 1].t, ((document.querySelector('.tela[data-s=pontos] .top') || {}).textContent || '') + ' ' + (((document.querySelector('.tela[data-s=pontos] .mh-i[data-sub]') || {}).dataset || {}).sub || '') /* Monitoramento v0.7.25 */, (document.querySelector('#pt-n') || {}).textContent || '', typeof PT !== 'undefined' && PT.pts.length]);
  conf(t[0] === 'pontos' && /TX01TAI24 · Solo/.test(t[1]) && t[3] === 9 && /^0 de 9/.test(t[2]), 'Solo abre o mapa com 9 pontos (' + JSON.stringify(t) + ')');
  await marca(f, 1); await marca(f, 2); await foto('/7-pontos-solo');
  await det(); await f.click('[data-dd=talPts] .ddb'); await esp(p, 500); await f.click('[data-dd=talPts] [data-v=folha]'); await esp(p, 2000);
  t = await f.evaluate(() => (document.querySelector('#pt-n') || {}).textContent || ''); conf(/^0 de 6/.test(t), 'Folha tem as marcas dela, separadas (' + t + ')');
  await det(); 
  await f.click('[data-dd=talPts] .ddb'); await esp(p, 500); await f.click('[data-dd=talPts] [data-v=solo]'); await esp(p, 2000);
  t = await f.evaluate(() => (document.querySelector('#pt-n') || {}).textContent || ''); conf(/^2 de 9/.test(t), 'voltando ao Solo no mesmo dia, as 2 marcas continuam (' + t + ')');
  await f.evaluate(() => voltar()); await esp(p, 800);
  t = await f.evaluate(() => [S.stack[S.stack.length - 1].t, (document.querySelector('[data-dd=talPts] .ddb b') || {}).textContent]);
  conf(t[0] === 'talDet' && t[1] === 'Solo, folha ou fruta', 'Voltar leva ao talhão, com a janela como no começo (' + JSON.stringify(t) + ')');
  conf(await p.evaluate(() => { const x = window.CworkPonteMonitoramento.pontosTipo(); return x.solo === 4 && x.folha === 2 && x.fruta === 0; }), 'o Cwork informa os pontos por hectare dos tipos');
  } catch (e) { conf(false, 'o teste parou: ' + String(e.message || e).split('\n')[0]); }
  conf(!p._er.length, 'nenhum erro no console (' + p._er.slice(0, 3).join(' | ') + ')');
  await b.close(); srv.close(); console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})();
