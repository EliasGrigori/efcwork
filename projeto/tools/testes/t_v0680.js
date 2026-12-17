/* Cwork v0.6.80 + Monitoramento v0.7.17 · os pontos de coleta vão junto com a amostra (pedido do Elias, 04/12). Ponta a ponta no
   modo demonstração: marca no mapa, lança "Coletado" e confere o campo pontosCol; sem todos os pontos, só com justificativa.
   Dados inventados. Na v0.6.79 tem de falhar. Uso: CW_DIST=<dist> MON_DIR=<dist do Monitoramento> NODE_PATH=$(npm root -g) node t_v0680.js */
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
const foto = async n => { if (!FOTOS) return; await PG.evaluate(() => { const h = document.querySelector('#avisos'); if (h) h.innerHTML = ''; }); for (const t of ['claro', 'escuro']) { await PG.evaluate(t => document.documentElement.setAttribute('data-tema', t), t); await PG.waitForTimeout(500); await PG.screenshot({ path: FOTOS + n + '-' + t + '.png' }); } await PG.evaluate(() => document.documentElement.setAttribute('data-tema', 'claro')); };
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
  const v = await p.evaluate(() => VERSAO); conf(/^0\.6\.([89]\d|\d{3})$/.test(v), 'versão 0.6.80 ou mais nova (' + v + ')');
  await p.evaluate(async GEO => {
    const D = (c, id, o) => Data.col(c).set(id, o);
    await D('sv2_cfg', 'coletas', { labs: ['LAB TESTE'], fazendas: [{ prefixo: 'TX', nome: 'Fazenda Teste', unidade: 'matriz', numero: '07' }], tipos: [{ nome: 'SOLO', gera: ['SOLO'], pontosPorHa: 4 }, { nome: 'SOLO+RAIZ', gera: ['SOLO', 'NEMATOIDE'], pontosPorHa: 4, profundidades: ['0-20'] }, { nome: 'COMPOSTO', gera: ['COMPOSTO'] }] });
    await D('sv2_analises', 'a1', { nome: 'Solo completo', tipo: 'SOLO', lab: 'LAB TESTE', sigla: 'SC', valor: 10, ativo: true, criadoEm: '2026-01-01' });
    await D('sv2_analises', 'a2', { nome: 'Nematoide', tipo: 'NEMATOIDE', lab: 'LAB TESTE', sigla: 'NE', valor: 10, ativo: true, criadoEm: '2026-01-01' });
    await D('sv2_talhoes', 'T1', { codigo: 'TX01TAI24', ativo: true, hectares: 3, cultura: 'MAMÃO', geo: GEO, geoFonte: 'cantos', geoHa: 3.1 });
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

  /* p1: todos os 6 pontos marcados */
  let f = await abrePontos('p1'); conf(!!f, 'abre os pontos da programação p1');
  let e = await entrada('p1'); conf(!!(e && e.alvo && e.alvo.length === 6), 'o Monitoramento guarda os 6 pontos previstos já ao abrir (' + (e && e.alvo ? e.alvo.length : '—') + ')');
  for (let k = 1; k <= 6; k++) await marca(f, k);
  e = await entrada('p1'); conf(e && Object.keys(e.feitos).length === 6 && e.alvo.length === 6, '6 marcas guardadas junto dos previstos');
  await volta();
  const lanca = async id => { await p.evaluate(() => { if (S.fm) lcFim(); if (S.gv) gvFecharSo(); }); await p.evaluate(id => { ir('coletas', 'programacao'); pgAbre('p|' + id + '|'); }, id); await esp(p, 500); await p.click('#gv [data-act="pg-cd"]'); await esp(p, 500); };
  await lanca('p1');
  let txt = await p.evaluate(() => (document.querySelector('#gv .ptc-l') || {}).textContent || '');
  conf(/TX01TAI24/.test(txt) && /6 de 6 pontos/.test(txt), 'o formulário mostra "6 de 6 pontos" (' + txt.replace(/\s+/g, ' ') + ')');
  conf(!(await p.$('#gv [data-fm="ptcJust"]')), 'com todos os pontos, não pede justificativa');
  await foto('/1-completo');
  await p.click('#gv [data-act="pg-cd-ok"]'); await esp(p, 1200);
  let am = await p.evaluate(() => S.coletas.filter(c => c.progId === 'p1').map(c => ({ t: c.tipo, pc: c.pontosCol, pts: c.pontos })));
  conf(am.length === 2, 'grava as 2 amostras (solo e nematoide) (' + am.length + ')');
  conf(am.length === 2 && am.every(a => a.pc && a.pc.n === 6 && a.pc.ok === 6 && a.pc.itens.length === 6 && a.pc.talId === 'T1' && a.pc.just === ''), 'as duas amostras levam os 6 pontos');
  const it = am[0] && am[0].pc && am[0].pc.itens[0];
  conf(!!(it && typeof it.em === 'string' && Math.abs(it.gla - it.la) < 1e-4 && Math.abs(it.glo - it.lo) < 1e-4 && it.prec === 4 && it.dist === 0), 'cada ponto leva hora, lugar, precisão e distância (' + JSON.stringify(it) + ')');
  conf(am.length && !JSON.stringify(am[0].pc).includes('[['), 'sem lista dentro de lista (o Firestore recusa)');

  /* p2: 1 de 4 pontos -> justificativa obrigatória */
  f = await abrePontos('p2'); await marca(f, 1); await volta();
  await lanca('p2');
  txt = await p.evaluate(() => (document.querySelector('#gv .ptc-l') || {}).textContent || '');
  conf(/1 de 4 pontos/.test(txt), 'mostra "1 de 4 pontos"');
  conf(!!(await p.$('#gv textarea[data-fm="ptcJust"]')), 'pede a justificativa');
  await foto('/2-faltando');
  await p.click('#gv [data-act="pg-cd-ok"]'); await esp(p, 900);
  let n2 = await p.evaluate(() => S.coletas.filter(c => c.progId === 'p2').length);
  const msg = await p.evaluate(() => (document.querySelector('#gv .fm-msg') || {}).textContent || '');
  conf(n2 === 0 && /Faltam pontos em TX01TAI24 \(1 de 4\)/.test(msg), 'sem justificativa não grava e diz o que falta (' + msg + ')');
  await p.fill('#gv [data-fm="ptcJust"]', '  ab '); await p.click('#gv [data-act="pg-cd-ok"]'); await esp(p, 1400);
  conf((await p.evaluate(() => S.coletas.filter(c => c.progId === 'p2').length)) === 0, 'justificativa curta demais não vale');
  await p.fill('#gv [data-fm="ptcJust"]', 'a bateria do celular acabou'); await esp(p, 1300); await p.click('#gv [data-act="pg-cd-ok"]'); await esp(p, 1200);
  am = await p.evaluate(() => S.coletas.filter(c => c.progId === 'p2').map(c => c.pontosCol));
  conf(am.length === 1 && am[0] && am[0].ok === 1 && am[0].n === 4 && am[0].just === 'a bateria do celular acabou' && am[0].itens.filter(i => i.em).length === 1 && am[0].itens.every(i => typeof i.la === 'number'), 'com justificativa grava: 1 de 4, os previstos e o texto');

  /* p3: talhão sem desenho no mapa: nada muda */
  await lanca('p3'); conf(!(await p.$('#gv .ptc-l')) && !(await p.$('#gv [data-fm="ptcJust"]')), 'talhão sem desenho: sem o bloco de pontos');
  await p.click('#gv [data-act="pg-cd-ok"]'); await esp(p, 1200);
  am = await p.evaluate(() => S.coletas.filter(c => c.progId === 'p3').map(c => c.pontosCol || null));
  conf(am.length === 1 && am[0] === null, 'e grava sem o campo');

  /* p4: nunca abriu o mapa -> 0 de 5, só com justificativa; outra pessoa não herda as marcas */
  await lanca('p4');
  txt = await p.evaluate(() => (document.querySelector('#gv .ptc-l') || {}).textContent || ''); conf(/0 de 5 pontos/.test(txt), 'sem abrir o mapa: "0 de 5 pontos"');
  await p.fill('#gv [data-fm="ptcJust"]', 'celular sem sinal de GPS'); await p.click('#gv [data-act="pg-cd-ok"]'); await esp(p, 1200);
  am = await p.evaluate(() => S.coletas.filter(c => c.progId === 'p4').map(c => c.pontosCol));
  conf(am.length === 1 && am[0] && am[0].ok === 0 && am[0].n === 5 && am[0].itens.every(i => i.la === null && !i.em), 'grava 0 de 5 com a justificativa');
  const lg = await p.evaluate(() => (typeof Audit !== 'undefined' ? JSON.stringify((JSON.parse(localStorage.getItem('sv2demo:sv2_audit') || 'null') || [])).slice(-3000) : ''));
  const ch = await p.evaluate(() => Object.keys(localStorage).filter(k => /audit/i.test(k)).map(k => localStorage.getItem(k)).join(''));
  conf(/sem a marcação: celular sem sinal de GPS/.test(ch || lg), 'a Auditoria registra a justificativa');
  /* chave por pessoa: as marcas de outra pessoa do mesmo celular não entram */
  const outro = await p.evaluate(() => { localStorage.setItem('monitoramento-pontos:cwork-outro', JSON.stringify({ x9: { feitos: { 1: { em: '2026-12-04T10:00:00Z' } } } })); return ptcDe({ id: 'x9', talhao: 'TX01TAI24', tipo: 'SOLO', pontos: 3 }).ok; });
  conf(outro === 0, 'marcas de outra pessoa não entram');
  /* marca estragada não quebra o lançamento */
  const ruim = await p.evaluate(uid => { const k = 'monitoramento-pontos:cwork-' + uid.replace(/[^\w-]/g, ''); const g = JSON.parse(localStorage.getItem(k)); g.z = { alvo: [null, { k: 'a' }], feitos: { 1: null, 2: { em: 5 }, 99: { em: '2026-12-04T10:00:00Z' } } }; g.w = 'texto'; localStorage.setItem(k, JSON.stringify(g)); const a = ptcDe({ id: 'z', talhao: 'TX01TAI24', tipo: 'SOLO', pontos: 3 }), b = ptcDe({ id: 'w', talhao: 'TX01TAI24', tipo: 'SOLO', pontos: 3 }); localStorage.setItem(k + 'x', '{'); return [a.n, a.ok, b.n, b.ok]; }, uid);
  conf(JSON.stringify(ruim) === '[3,0,3,0]', 'dado estragado no aparelho conta como sem marca (' + JSON.stringify(ruim) + ')');
  /* recoleta liberada no plano: a marca antiga (mesmo id) não vale */
  const rz = await p.evaluate(uid => { const k = 'monitoramento-pontos:cwork-' + uid.replace(/[^\w-]/g, ''); const g = JSON.parse(localStorage.getItem(k)); g['rz~r~per~TX01TAI24'] = { feitos: { 1: { em: '2026-11-01T10:00:00.000Z' }, 2: { em: '2026-12-03T10:00:00.000Z' } } }; localStorage.setItem(k, JSON.stringify(g));
    const per = { k: 'per' }, r = { id: 'r', liberadas: { per: { TX01TAI24: { ts: '2026-11-15T10:00:00.000Z', porSup: true } } } };
    return ptcDe({ id: 'rz~r~per~TX01TAI24', _rz: { r: r, p: per, a: 'TX01TAI24' }, talhao: 'TX01TAI24', tipo: 'SOLO', pontos: 3 }).ok; }, uid);
  conf(rz === 1, 'depois de uma recoleta liberada, só valem as marcas novas (' + rz + ')');
  } catch (e) { conf(false, 'o teste parou: ' + String(e.message || e).split('\n')[0]); }
  conf(!p._er.length, 'nenhum erro no console (' + p._er.slice(0, 3).join(' | ') + ')');
  await b.close(); srv.close(); console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})();
