/* Cwork v0.6.81 · os pontos de coleta na ficha da amostra (parte de um ponta a ponta) (pedido do Elias, 04/12). Ponta a ponta no
   modo demonstração: marca no mapa, lança "Coletado" e confere o campo pontosCol; sem todos os pontos, só com justificativa.
   Dados inventados. Na v0.6.80 tem de falhar. Uso: CW_DIST=<dist> MON_DIR=<dist do Monitoramento> NODE_PATH=$(npm root -g) node t_v0681.js */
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
  const v = await p.evaluate(() => VERSAO); conf(/^0\.6\.(8[1-9]|9\d|\d{3})$/.test(v), 'versão 0.6.81 ou mais nova (' + v + ')');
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

  /* a ficha da amostra completa */
  const fecha = () => p.evaluate(() => { if (S.fm) lcFim(); if (S.gv) gvFecharSo(); });
  const ficha = async prog => { await fecha(); await esp(p, 600); await p.evaluate(() => ir('coletas', 'amostras')); await esp(p, 600); await p.evaluate(prog => coAbre(S.coletas.find(c => c.progId === prog).id), prog); await esp(p, 700);
    return p.evaluate(() => { const f = document.querySelector('#gv .ptc-f'); if (!f) return null; const svg = f.querySelector('.ptc-mapa'), gv = document.querySelector('#gv').getBoundingClientRect(), r = svg && svg.getBoundingClientRect();
      return { tt: f.querySelector('.ptc-tt b').textContent, ok: f.querySelectorAll('.ptc-pt.ok').length, nao: f.querySelectorAll('.ptc-pt.nao').length, tal: f.querySelectorAll('.ptc-tal').length, just: (f.querySelector('.ptc-just') || {}).textContent || '', dets: f.querySelectorAll('.ptc-det li').length, cabe: !!r && r.left >= gv.left - 1 && r.right <= gv.right + 1 && r.width > 200, txt: f.textContent.replace(/\s+/g, ' ') }; }); };
  let g = await ficha('p1');
  conf(!!g && g.tt === '6 de 6 pontos' && g.ok === 6 && g.nao === 0 && g.tal === 1 && !g.just, 'ficha: 6 de 6, seis pontos verdes no desenho do talhão (' + JSON.stringify(g && [g.tt, g.ok, g.nao, g.tal]) + ')');
  conf(!!g && g.cabe, 'o desenho cabe na janela');
  conf(!!g && g.dets === 6 && /Ponto 1\d\d\/\d\d \d\d:\d\d · a 0 m · GPS ±4 m/.test(g.txt), 'hora, distância e precisão de cada marca (' + (g && g.txt.slice(-80)) + ')');
  await p.evaluate(() => { document.querySelector('#gv .ptc-f').scrollIntoView({ block: 'center' }); }); await esp(p, 300); await foto('/3-ficha-completa');
  await p.click('#gv .ptc-det summary'); await esp(p, 300); await p.evaluate(() => { document.querySelector('#gv .ptc-det').scrollIntoView({ block: 'center' }); }); await esp(p, 300); await foto('/4-ficha-marcas');
  g = await ficha('p2');
  conf(!!g && g.tt === '1 de 4 pontos' && g.ok === 1 && g.nao === 3 && /a bateria do celular acabou/.test(g.just), 'faltando: 1 verde, 3 cinzas e a justificativa (' + JSON.stringify(g && [g.tt, g.ok, g.nao]) + ')');
  await p.evaluate(() => { document.querySelector('#gv .ptc-f').scrollIntoView({ block: 'center' }); }); await esp(p, 300); await foto('/5-ficha-faltando');
  await fecha(); await esp(p, 600);
  await p.evaluate(() => ir('coletas', 'programacao')); await esp(p, 400);
  await p.evaluate(() => { if (S.gv) gvFecharSo(); pgAbre('p|p4|'); }); await esp(p, 400); await p.click('#gv [data-act="pg-cd"]'); await esp(p, 500);
  await p.fill('#gv [data-fm="ptcJust"]', 'celular sem sinal de GPS'); await esp(p, 1300); await p.click('#gv [data-act="pg-cd-ok"]'); await esp(p, 1200);
  g = await ficha('p4');
  conf(!!g && g.tt === '0 de 5 pontos' && g.ok === 0 && g.nao === 0 && g.tal === 1 && /5 pontos não aparecem/.test(g.txt), 'sem o mapa aberto: contorno, justificativa e o aviso de que os pontos não aparecem');
  /* amostra antiga (sem o campo) e dado estranho da nuvem */
  const velha = await p.evaluate(() => [ptcFichaHTML({ talhao: 'TX01TAI24' }), ptcFichaHTML({ pontosCol: 'x' }), ptcFichaHTML({ pontosCol: { n: 0, itens: [] } })].join(''));
  conf(velha === '', 'amostra sem pontos: a ficha não muda');
  const mau = await p.evaluate(() => { const h = ptcFichaHTML({ talhao: 'NAOEXISTE', pontosCol: { n: 2, just: '<img src=x onerror=alert(1)>', itens: [null, { k: '1', la: '<', lo: 2 }, { k: 2, em: '"><script>', la: 999, lo: 1 }] } }); const d = document.createElement('div'); d.innerHTML = h; return [d.querySelectorAll('img,script').length, /0 de 2 pontos/.test(d.textContent)]; });
  conf(mau[0] === 0 && mau[1], 'texto e número estranhos não viram código nem quebram');
  } catch (e) { conf(false, 'o teste parou: ' + String(e.message || e).split('\n')[0]); }
  conf(!p._er.length, 'nenhum erro no console (' + p._er.slice(0, 3).join(' | ') + ')');
  await b.close(); srv.close(); console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})();
