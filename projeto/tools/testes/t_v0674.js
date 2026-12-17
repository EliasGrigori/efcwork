/* Cwork v0.6.74 · limpeza dos dados de teste (com o Monitoramento v0.7.10; questionários de 03/12 20:3x e 21:0x). A porta versão 5
   ganha `nuvem.apagaTeste(nome, ids, uid)`: só o Administrador; lê cada registro de novo e só apaga o que tem testeConta; em lotes
   de 10; uma linha na Auditoria. `irPara('cadastros', { lista: true })` abre só a lista dos talhões. Dados inventados.
   Escrito ANTES de rodar: na v0.6.73 tem de falhar.
   Uso: python3 tools/montar.py && MON_DIR=<dist do Monitoramento v0.7.10> NODE_PATH=$(npm root -g) node tools/testes/t_v0674.js */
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
  const v = await p.evaluate(() => VERSAO); conf(/^0\.6\.(7[4-9]|[89]\d|\d{3})$/.test(v), 'versão 0.6.74 ou mais nova (' + v + ')');
  const pt = await p.evaluate(() => { const c = window.CworkPonteMonitoramento, u = c.usuario(); return { v: c.versao, r: c.recursos.join(','), f: typeof c.nuvem.apagaTeste, adm: u && u.adm }; });
  conf(pt.v >= 5 && /limpeza/.test(pt.r) && pt.f === 'function' && pt.adm === true, 'a porta versão 5 tem "limpeza" e diz que é o Administrador (' + JSON.stringify(pt) + ')');
  const uid = await p.evaluate(() => String(S.user.id));
  const semeia = () => p.evaluate(async () => {
    for (let i = 0; i < 13; i++) await Data.col('mon_visitas').set('VT' + i, { areaId: 'TX0101', data: '2026-12-01', porUid: 'ut', testeConta: true, pontos: [] });
    await Data.col('mon_visitas').set('VN', { areaId: 'TX0101', data: '2026-12-01', porUid: 'u9', pontos: [] });
    await Data.col('mon_fotos').set('VT0-p0-f0', { img: 'data:image/png;base64,AA', porUid: 'ut', testeConta: true });
  });
  await semeia(); await esp(p, 300);
  const ids = Array.from({ length: 13 }, (_, i) => 'VT' + i).concat(['VN', 'NAO-EXISTE']);
  const r = await p.evaluate(([ids, u]) => window.CworkPonteMonitoramento.nuvem.apagaTeste('visitas', ids, u), [ids, uid]);
  const sobra = await p.evaluate(async () => (await Data.col('mon_visitas').all()).map(x => x.id).sort());
  conf(r.apagados.length === 13 && JSON.stringify(r.semMarca) === '["VN"]' && !r.falhou.length, 'apaga as 13 com a marca (lotes de 10 e 3); a sem marca fica; a que não existe é ignorada (' + JSON.stringify({ a: r.apagados.length, s: r.semMarca, f: r.falhou }) + ')');
  conf(JSON.stringify(sobra) === '["VN"]', 'na nuvem ficou só a visita sem a marca (' + sobra + ')');
  const rf = await p.evaluate(u => window.CworkPonteMonitoramento.nuvem.apagaTeste('fotos', ['VT0-p0-f0'], u), uid);
  conf(rf.apagados.length === 1 && !(await p.evaluate(() => Data.col('mon_fotos').get('VT0-p0-f0'))), 'as fotos também se apagam (a porta não as lista, mas apaga pelo número)');
  const au = await p.evaluate(async () => (await Data.col('sv2_audit').all()).filter(a => a.acao === 'monitoramento_limpeza').map(a => a.resumo));
  conf(au.length === 2 && /Apagou 13 registros de teste do Monitoramento \(mon_visitas\)/.test(au.join('|')), 'uma linha na Auditoria por chamada (' + au.join(' | ') + ')');
  const e1 = await p.evaluate(u => window.CworkPonteMonitoramento.nuvem.apagaTeste('sv2_talhoes', ['T1'], u).then(() => 'foi', e => e.code), uid);
  conf(e1 === 'fora-da-lista', 'coleção de fora do Monitoramento: recusa (' + e1 + ')');
  const e2 = await p.evaluate(() => window.CworkPonteMonitoramento.nuvem.apagaTeste('visitas', ['VN'], 'outra').then(() => 'foi', e => e.code));
  conf(e2 === 'outra-pessoa', 'pedido em nome de outra pessoa: recusa (' + e2 + ')');
  await semeia();
  const e3 = await p.evaluate(u => { const pf = S.user.perfil; S.user.perfil = 'secundario'; S.user.estrela = true; return window.CworkPonteMonitoramento.nuvem.apagaTeste('visitas', ['VT1'], u).then(() => 'foi', e => e.code).finally(() => { S.user.perfil = pf; }); }, uid);
  conf(e3 === 'so-adm' && !!(await p.evaluate(() => Data.col('mon_visitas').get('VT1'))), 'o Líder ★ que não é Administrador: recusa e nada some (' + e3 + ')');
  const ua = await p.evaluate(() => { const pf = S.user.perfil; S.user.perfil = 'secundario'; const u = window.CworkPonteMonitoramento.usuario(); S.user.perfil = pf; return u && u.adm; });
  conf(ua === false, 'usuario().adm é falso para quem não é Administrador');
  /* irPara com lista: abre só a lista dos talhões, sem o formulário do Novo talhão */
  await p.evaluate(() => { ir('inicio'); }); await esp(p, 400);
  const ip = await p.evaluate(() => window.CworkPonteMonitoramento.irPara('cadastros', { lista: true })); await esp(p, 900);
  const st = await p.evaluate(() => ({ r: S.rota && S.rota.area + '/' + S.rota.aba, v: S.ccVista, fm: !!S.fm }));
  conf(ip === true && st.r === 'coletas/cadastros' && st.v === 'talhoes' && !st.fm, 'irPara com lista abre Coletas › Cadastros › Talhões sem abrir o Novo talhão (' + JSON.stringify(st) + ')');
  conf(!p._er.length, 'nenhum erro no console (' + p._er.slice(0, 3).join(' | ') + ')');
  await b.close(); srv.close();
  console.log(falhas ? '\n' + falhas + ' FALHA(S)' : '\nTUDO OK (' + ok + ')'); process.exit(falhas ? 1 : 0);
})();
