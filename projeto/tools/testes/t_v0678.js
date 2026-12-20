/* Cwork v0.6.78 · no PC, com a gaveta aberta, a aba "Cadastros" ficava cortada (visto na v0.6.74): a linha das abas agora confere de
   novo quando muda de largura (gaveta, menu recolhido). Dados inventados. Na v0.6.77 tem de falhar. Uso: CW_DIST=<dist> node t_v0678.js */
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
  for (const w of [1280, 1024, 1440, 1920]) {
    const ctx = await b.newContext({ timezoneId: 'America/Fortaleza', serviceWorkers: 'block', viewport: { width: w, height: 800 } });
    const p = await ctx.newPage(); p._er = []; PG = p;
    p.on('pageerror', e => p._er.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|audit/.test(m.text())) p._er.push(m.text()); });
    await p.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
    await p.goto(base + '/efcwork/?demo=1'); await esp(p, 500);
    await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
    await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
    if (w === 1280) { const v = await p.evaluate(() => VERSAO); conf(/^0\.6\.(7[8-9]|[89]\d|\d{3})$/.test(v), 'versão 0.6.78 ou mais nova (' + v + ')'); }
    await p.evaluate(async () => { await Data.col('sv2_talhoes').set('T1', { codigo: 'TX01TAI24', ativo: true, hectares: 3, cultura: 'MAMÃO' }); await Data.col('sv2_cfg').set('coletas', { fazendas: [{ prefixo: 'TX', nome: 'Fazenda Teste' }] }); ir('coletas', 'cadastros'); }); await esp(p, 800);
    const corta = () => p.evaluate(() => { const a = document.querySelector('.cs-ct .cs-abas'); if (!a) return 'sem abas'; const c = [...a.querySelectorAll('a')].filter(x => { const r = x.getBoundingClientRect(), q = a.getBoundingClientRect(); return r.right > q.right + 1 || r.left < q.left - 1; }).map(x => x.textContent.trim()); return c.join(',') || (a.scrollWidth > a.clientWidth + 1 ? 'rola' : ''); });
    conf((await corta()) === '', w + ' px, sem gaveta: todas as abas inteiras (' + await corta() + ')');
    await p.evaluate(() => ccAbre('talhoes', 'T1')); await esp(p, 900);
    conf((await corta()) === '', w + ' px, com a gaveta aberta: todas as abas inteiras (' + await corta() + ')');
    if (w === 1280) await foto('/1-gaveta');
    await p.evaluate(() => { gvFecharSo(); }); await esp(p, 900);
    conf((await corta()) === '', w + ' px, gaveta fechada de novo: abas inteiras (' + await corta() + ')');
    const visto = await p.evaluate(() => { const l = document.querySelector('.cs-abas-l'); return l ? !l.classList.contains('aperta') || innerWidth < 1100 : true; });
    if (w >= 1440) conf(visto, w + ' px, sem gaveta: a contagem volta a aparecer');
    conf(!p._er.length, w + ' px: nenhum erro no console (' + p._er.slice(0, 3).join(' | ') + ')');
    await ctx.close();
  }
  await b.close(); srv.close(); console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})();
