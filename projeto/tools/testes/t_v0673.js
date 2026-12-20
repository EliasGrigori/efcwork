/* Cwork v0.6.73 · o desenho dos talhões na nuvem (com o Monitoramento v0.7.7; questionário de 03/12 14:4x: no cadastro do talhão;
   só o Líder ★ ou o Administrador desenha). A porta versão 4 ganha `desenho(id, campos, uid)`: grava em sv2_talhoes só os campos
   do desenho (geo… e pivoGeo); o ícone com a forma em Coletas › Cadastros › Talhões passa a desenhar a forma de QUALQUER talhão
   desenhado (antes, só as partes de pivô). Ponta a ponta com o Monitoramento de verdade no quadro. Dados inventados (fazenda TX).
   Escrito ANTES de rodar: na v0.6.72 tem de falhar.
   Uso: python3 tools/montar.py && MON_DIR=<dist do Monitoramento v0.7.7> NODE_PATH=$(npm root -g) node tools/testes/t_v0673.js */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), http = require('http');
const RAIZ = path.resolve(__dirname, '..', '..'), DIST = path.resolve(process.env.CW_DIST || path.join(RAIZ, 'dist'));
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
/* um quadrado (polilinha do Google, 6 casas), como o Monitoramento grava em geo; e um "talhão juntado" com dois pedaços */
function cod1(anel) { let s = '', a0 = 0, b0 = 0; const num = v => { v = v < 0 ? -2 * v - 1 : 2 * v; let o = ''; while (v >= 0x20) { o += String.fromCharCode((0x20 | (v % 32)) + 63); v = Math.floor(v / 32); } return o + String.fromCharCode(v + 63); }; anel.forEach(p => { const a = Math.round(p[0] * 1e6), b = Math.round(p[1] * 1e6); s += num(a - a0) + num(b - b0); a0 = a; b0 = b; }); return s; }
const QUAD = cod1([[-5.27, -38.15], [-5.268, -38.15], [-5.268, -38.148], [-5.27, -38.148]]);
const DOIS = QUAD + ' ' + cod1([[-5.2678, -38.15], [-5.2662, -38.1495], [-5.2678, -38.1485]]); /* dois pedaços vizinhos */
const CINCO = cod1([[-5.27, -38.15], [-5.268, -38.1505], [-5.2668, -38.149], [-5.268, -38.1475], [-5.27, -38.148]]);
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://localhost:' + srv.address().port;
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, timezoneId: 'America/Fortaleza', serviceWorkers: 'block', permissions: ['geolocation'], geolocation: { latitude: -5.27, longitude: -38.15 } }), p = await ctx.newPage(); p._er = [];
  p.on('pageerror', e => p._er.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) p._er.push(m.text()); });
  await p.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
  await p.goto(base + '/efcwork/?demo=1'); await esp(p, 500);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
  const v = await p.evaluate(() => VERSAO); conf(/^0\.6\.(7[3-9]|[89]\d|\d{3})$/.test(v), 'versão 0.6.73 ou mais nova (' + v + ')');
  const pt = await p.evaluate(() => { const c = window.CworkPonteMonitoramento, u = c.usuario(); return { v: c.versao, r: c.recursos.join(','), d: typeof c.desenho, des: u && u.desenha }; });
  conf(pt.v >= 4 && /desenho/.test(pt.r) && pt.d === 'function', 'a porta versão 4 tem o recurso "desenho" (' + JSON.stringify(pt) + ')');
  conf(pt.des === true, 'o Administrador pode desenhar (usuario().desenha)');
  const PV = { nome: 'PIVO 77', centro: [-5.27, -38.15], raioM: 300, n: 4, cultura: 'ACEROLA', partes: [0, 1, 2, 3].map(k => ({ k, rumo0: k * 90, rumo1: (k + 1) * 90, tal: '' })) };
  await p.evaluate(async ([pv, q, dois]) => {
    await Data.col('sv2_cfg').set('coletas', { fazendas: [{ prefixo: 'TX', nome: 'Fazenda Teste', unidade: 'matriz', ativo: true }], tipos: [] });
    await Data.col('sv2_talhoes').set('T1', { codigo: 'TX0101', pivo: 'PIVO 77', hectares: 7, cultura: 'ACEROLA', variedade: '', ativo: true, monParte: { pivoId: 'PV1', k: 0 } });
    await Data.col('sv2_talhoes').set('T2', { codigo: 'TX0201', pivo: '', hectares: 3, cultura: 'GOIABA', variedade: '', ativo: true });
    await Data.col('sv2_talhoes').set('T3', { codigo: 'TX0301', pivo: '', hectares: 2, cultura: 'GOIABA', variedade: '', ativo: true, geo: dois, geoHa: 1.9, geoFonte: 'cantos' });
    await Data.col('mon_pivos').set('PV1', pv);
  }, [PV, QUAD, DOIS]);
  await esp(p, 600);
  await p.evaluate(() => { S.ccVista = 'talhoes'; ir('coletas', 'cadastros'); }); await esp(p, 900);
  const formas = () => p.evaluate(() => [...document.querySelectorAll('[data-act="ml-ir"]')].map(x => x.getAttribute('data-id') + ':' + x.getAttribute('data-forma')).join(','));
  let fm = await formas();
  conf(fm === 'T1:parte,T2:alfinete,T3:geo', 'o ícone: TX0101 com a fatia da parte, TX0201 com o alfinete e TX0301 com a forma desenhada (' + fm + ')');
  const pedacos = await p.evaluate(() => document.querySelectorAll('[data-act="ml-ir"][data-id="T3"] path').length);
  conf(pedacos === 2, 'o talhão juntado (dois pedaços) mostra os dois no ícone (' + pedacos + ')');
  if (process.env.FOTOS) await p.screenshot({ path: path.join(process.env.FOTOS, 'v0673-icones-antes.png'), clip: { x: 0, y: 0, width: 1280, height: 520 } });
  /* ---- desenho pela porta: só os campos do desenho, em nome de quem entrou */
  const uid = await p.evaluate(() => String(S.user.id));
  const r1 = await p.evaluate(([q, u]) => window.CworkPonteMonitoramento.desenho('T2', { geo: q, geoHa: 1.2, geoFonte: 'cantos', geoEm: '2026-12-03T15:00:00Z', geoPor: 'Joana Silva', pivoGeo: null, geoCantos: null, geoHist: null }, u).then(x => ({ ok: x }), e => ({ code: e.code, msg: e.message })), [QUAD, uid]);
  const t2 = await p.evaluate(() => Data.col('sv2_talhoes').get('T2'));
  conf(r1.ok === true && t2.geo === QUAD && t2.geoHa === 1.2 && t2.codigo === 'TX0201' && t2.hectares === 3 && t2.cultura === 'GOIABA', 'o desenho do TX0201 foi para o cadastro; código, hectares e cultura não mudaram (' + JSON.stringify(r1) + ')');
  const au = await p.evaluate(async () => (await Data.col('sv2_audit').all()).filter(a => a.acao === 'desenho_talhao' && a.entidadeId === 'T2').map(a => a.resumo));
  conf(au.length === 1 && /TX0201/.test(au[0]), 'a auditoria registra quem desenhou (' + au.join(' | ') + ')');
  await esp(p, 500); fm = await formas();
  conf(/T2:geo/.test(fm), 'o ícone do TX0201 passa a mostrar a forma desenhada (' + fm + ')');
  /* desenho à mão num talhão que veio de uma parte: o ícone mostra o desenho, não a fatia (anotado pelo revisor da v0.7.5) */
  await p.evaluate(([q, u]) => window.CworkPonteMonitoramento.desenho('T1', { geo: q, geoFonte: 'cantos' }, u), [CINCO, uid]); await esp(p, 500);
  conf(/T1:geo/.test(await formas()), 'TX0101 (monParte) desenhado à mão: o ícone mostra o desenho');
  if (process.env.FOTOS) await p.screenshot({ path: path.join(process.env.FOTOS, 'v0673-icones-depois.png'), clip: { x: 0, y: 0, width: 1280, height: 520 } });
  /* ---- o que a porta recusa */
  const tenta = (id, c, u) => p.evaluate(([id, c, u]) => window.CworkPonteMonitoramento.desenho(id, c, u).then(() => 'gravou', e => e.code || e.message), [id, c, u]);
  conf(await tenta('T2', { codigo: 'XX', geo: QUAD }, uid) === 'campo-fora' && (await p.evaluate(() => Data.col('sv2_talhoes').get('T2'))).codigo === 'TX0201', 'campo fora do desenho (código) é recusado e nada muda');
  conf(await tenta('T2', {}, uid) === 'campo-fora', 'desenho vazio é recusado');
  conf(await tenta('T2', { geo: QUAD }, 'outro-uid') === 'outra-pessoa', 'gravação de quem saiu do Cwork é recusada');
  conf(await tenta('NAO', { geo: QUAD }, uid) === 'not-found', 'talhão que não existe: "not-found"');
  conf(await tenta('T2', { geo: 'x'.repeat(810000) }, uid) === 'grande', 'desenho grande demais para um registro do Firestore é recusado');
  /* ---- quem não é Líder ★ nem Administrador, e o Líder com Coletas só para ver */
  const sem = await p.evaluate(async ([q, u]) => {
    const real = S.user, r = {};
    try {
      S.user = Object.assign({}, real, { perfil: 'secundario', estrela: false, atrib: { monitoramento: true, coletas: true } });
      r.colab = { des: window.CworkPonteMonitoramento.usuario().desenha, code: await window.CworkPonteMonitoramento.desenho('T2', { geo: q }, u).then(() => 'gravou', e => e.code) };
      S.user = Object.assign({}, real, { perfil: 'secundario', estrela: true, atrib: { monitoramento: true, coletas: true }, soVer: { coletas: true } });
      r.soVer = { des: window.CworkPonteMonitoramento.usuario().desenha, code: await window.CworkPonteMonitoramento.desenho('T2', { geo: q }, u).then(() => 'gravou', e => e.code) };
      S.user = Object.assign({}, real, { perfil: 'secundario', estrela: true, atrib: { monitoramento: true, coletas: true } });
      r.lider = window.CworkPonteMonitoramento.usuario().desenha;
    } finally { S.user = real; }
    return r;
  }, [QUAD, uid]);
  conf(sem.colab.des === false && sem.colab.code === 'so-lider', 'Colaborador: não desenha (' + JSON.stringify(sem.colab) + ')');
  conf(sem.soVer.des === false && sem.soVer.code === 'so-lider', 'Líder ★ com Coletas só para ver: não desenha, como nas regras (' + JSON.stringify(sem.soVer) + ')');
  conf(sem.lider === true, 'Líder ★ com Coletas liberado: desenha');
  /* ---- ponta a ponta: o Monitoramento de verdade desenha e o cadastro do Cwork recebe */
  await p.evaluate(() => jnAbrir('monitoramento'));
  let fr = null; for (let i = 0; i < 40 && !fr; i++) { await esp(p, 300); fr = p.frames().find(x => /\/efcwork\/monitoramento\//.test(x.url())); }
  let pronto = false; for (let i = 0; i < 40 && fr && !pronto; i++) { await esp(p, 300); pronto = await fr.evaluate(() => typeof D !== 'undefined' && D.talhoes.length >= 3 && !!Mon.desenho).catch(() => false); }
  conf(pronto && await fr.evaluate(() => Mon.desenha === true), 'o Monitoramento dentro do Cwork sabe que o desenho vai para a nuvem e que esta pessoa pode desenhar');
  const novo = await fr.evaluate(() => { const P = [[-5.275, -38.155], [-5.273, -38.155], [-5.273, -38.153]]; return Promise.resolve(DB.col('talhoes').update('T3', { geo: Geo.codifica(P), geoHa: +Geo.areaHa(P).toFixed(2), geoFonte: 'cantos', geoEm: new Date().toISOString(), geoPor: 'Joana Silva', pivoGeo: null }, 'Lugar')).then(() => Geo.codifica(P)); });
  let t3 = null; for (let i = 0; i < 20; i++) { await esp(p, 300); t3 = await p.evaluate(() => Data.col('sv2_talhoes').get('T3')); if (t3.geo === novo) break; }
  conf(t3.geo === novo && t3.codigo === 'TX0301' && Array.isArray(t3.geoHist) && t3.geoHist.some(h => h.geo === DOIS), 'o desenho feito no Monitoramento chegou ao cadastro do TX0301, com o anterior no histórico');
  conf(!p._er.length, 'sem erro no console (' + p._er.slice(0, 3).join(' | ') + ')');
  await b.close(); srv.close();
  console.log(falhas ? falhas + ' FALHA(S)' : 'TUDO OK (' + ok + ')'); process.exit(falhas ? 1 : 0);
})();
