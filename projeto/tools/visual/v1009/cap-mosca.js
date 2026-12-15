/* Fotos HOJE x PROPOSTA · Mosca na Cwork (ITENS 1009 a 1016). HOJE = Cwork v0.6.98 e Monitoramento v0.7.42 no ar; PROPOSTA = a cópia local
   (Cwork e Monitoramento montados, NÃO publicados). Dados só de teste (semente-mosca.js). Uso: node cap-mosca.js <dist> <mon> <saida> <prefixo> */
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'), http = require('http');
const [DIST, MON, OUT, PRE] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true }); const novo = PRE === 'n';
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0].split('#')[0]); let f = u.startsWith('/efcwork/monitoramento') ? path.join(MON, u.slice(22)) : u.startsWith('/efcwork') ? path.join(DIST, u.slice(8)) : '';
  if (f && (f.endsWith(path.sep) || (fs.existsSync(f) && fs.statSync(f).isDirectory()))) f = path.join(f, 'index.html'); if (!f || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
(async () => { await new Promise(r => srv.listen(0, r)); const base = 'http://localhost:' + srv.address().port; const b = await chromium.launch(); const er = [];
 for (const [vp, w, h] of [['pc', 1280, 820], ['cel', 390, 844]]) { const cel = vp === 'cel';
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: cel, isMobile: cel, deviceScaleFactor: 2, timezoneId: 'America/Fortaleza', serviceWorkers: 'block', bypassCSP: true });
  const p = await ctx.newPage(); p.on('pageerror', e => er.push(vp + ' ' + e.message)); await p.route(/gstatic|fonts\.g|tile|arcgis|openstreetmap/, r => r.abort());
  await p.goto(base + '/efcwork/?demo=1'); await p.waitForTimeout(600);
  await p.fill('#en-nome', 'Pessoa Teste'); await p.fill('#en-login', 'pessoa.teste'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await p.waitForTimeout(900);
  await p.addScriptTag({ path: path.join(__dirname, 'semente-mosca.js') }); await p.evaluate(() => mmSemear());
  /* um dia de visita de teste, para o resumo do dia não ficar vazio */
  await p.evaluate(async () => { await Data.col('mon_pragas').set('pA', { id: 'pA', nome: 'Praga teste A', categoria: 'Inseto', indicadores: [{ id: 'iA', nome: 'Folhas', tipo: 'media', mapa: true, limites: { padrao: { c: 1, d: 3 } } }] });
    await Data.col('mon_visitas').set('v1', { areaId: 'T3', data: addDias(hojeISO(), -1), executor: 'Pessoa Teste', minutos: 40, inicio: addDias(hojeISO(), -1) + 'T07:00:00', pontos: [{ v: { iA: 0 } }, { v: { iA: 0 } }] }); });
  const foto = async (n, clipGv) => { let clip; if (clipGv && !cel) clip = { x: 1280 - 420 - 260, y: 0, width: 680, height: 820 }; await p.screenshot({ path: path.join(OUT, PRE + '-' + n + '-' + vp + '.png'), clip }); };
  const fecha = async () => { for (let k = 0; k < 3; k++) { await p.keyboard.press('Escape'); await p.waitForTimeout(150); } };
  await p.evaluate(() => { location.hash = '#/relatorios/monitoramento'; }); await p.waitForTimeout(1000);
  if (novo) await p.evaluate(() => tbPdEscolhe('mr-pt', 'dia')); await p.waitForTimeout(600); await foto('dia');
  if (novo) {
   await p.click('[data-act="tb-parte"]'); await p.waitForTimeout(400); await foto('pd');
   await p.click('.tb-pdd li[data-v="mosca"]'); await p.waitForTimeout(900); await foto('mosca');
   await p.evaluate(() => mmAbre('fa2')); await p.waitForTimeout(800); await foto('gv', true); await fecha();
   await p.click('[data-act="mm-lim"]'); await p.waitForTimeout(800); await foto('lim', true);
   await p.fill('[data-fm="c1"]', '3'); await p.fill('[data-fm="d1"]', '1'); await p.click('[data-act="mm-lim-ok"]'); await p.waitForTimeout(600); await foto('limerr', true); await p.keyboard.press('Escape'); await p.waitForTimeout(400); const ds = await p.$('text=Descartar'); if (ds) { await ds.click(); await p.waitForTimeout(400); } await fecha();
   fs.writeFileSync(path.join(OUT, 'texto.txt'), await p.evaluate(() => mmTexto()));
  }
  /* o Monitoramento dentro do Cwork */
  await p.evaluate(() => jnAbrir('monitoramento')); let fr = null; for (let i = 0; i < 40 && !fr; i++) { await p.waitForTimeout(300); fr = p.frames().find(x => /\/efcwork\/monitoramento\//.test(x.url())); }
  for (let i = 0; i < 40; i++) { await p.waitForTimeout(300); if (await fr.evaluate(() => D.areas && D.areas.length >= 4 && D.moscas.length >= 11 && D.cfg && D.cfg.madLimites).catch(() => false)) break; }
  await fr.evaluate(() => { try { S.mapa.enquadrar ? S.mapa.enquadrar(D.areas) : null; } catch (e) {} }); await p.waitForTimeout(400);
  if (!cel) await fr.evaluate(() => { const m = S.mapa; try { const L = m.leaflet || m.map || m._map; if (L && L.setZoom) L.setZoom(L.getZoom() - 1); } catch (e) {} }); await p.waitForTimeout(900);
  await foto('mapa');
  await fr.evaluate(() => abrirResumo(D.areas.find(a => a.nome === 'TST-01'))); await p.waitForTimeout(900); await foto('res1');
  await fr.evaluate(() => abrirResumo(D.areas.find(a => a.nome === 'TST-02'))); await p.waitForTimeout(900); await foto('res2');
  if (novo) { await fr.evaluate(() => { voltar && voltar(); }).catch(() => {}); await p.waitForTimeout(500);
   await fr.evaluate(() => { S.indG = 'mosca'; refGeral(); }); await p.waitForTimeout(900); await foto('mapamosca'); }
  await ctx.close(); }
 console.log('erros', er.length, er.slice(0, 5)); await b.close(); srv.close(); })();
