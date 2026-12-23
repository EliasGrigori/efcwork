/* EFCwork v0.6.103 · três ajustes na faixa das abas para o Vértice (ITENS 1039 a 1042; V229-S1 da página do Vértice v0.6.229, aprovada pelo Elias em 23/12/2026):
   1039 a faixa escurece com uma janela aberta no Vértice, e tocar nela fecha só a janela; 1040 Esc na faixa volta para o EFCwork sem fechar o arquivo;
   1041 a pergunta ao fechar a aba do Vértice diz que o que foi escrito fica guardado; 1042 o Voltar do celular fecha a janela do Vértice em vez de sair dele.
   Cwork em /efcwork/ e o Vértice DE VERDADE em /efcwork/vertice/, ?demo=1, dados inventados. PC, celular e tema escuro.
   Uso: python3 tools/montar.py && NODE_PATH=$(npm root -g) node tools/testes/t_v06103.js   (EFC_DIST=<pasta>, VERTICE_DIR=<pasta>, FOTOS=<pasta>) */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.resolve(__dirname, '..', '..'), DIST = process.env.EFC_DIST ? path.resolve(process.env.EFC_DIST) : path.join(RAIZ, 'dist'), VD = process.env.VERTICE_DIR || path.resolve(RAIZ, '..', 'vertice'), FOTOS = process.env.FOTOS || '';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0].split('#')[0]); let f = u.startsWith('/efcwork/vertice/') ? path.join(VD, u.slice(17)) : u.startsWith('/efcwork/') ? path.join(DIST, u.slice(9)) : '';
  if (f && (f.endsWith(path.sep) || (fs.existsSync(f) && fs.statSync(f).isDirectory()))) f = path.join(f, 'index.html');
  if (!f || !fs.existsSync(f)) { r.writeHead(404); return r.end('nada'); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
let ok = 0, falhas = 0; const conf = (c, m) => { if (c) { ok++; console.log('  ok  ' + m); } else { falhas++; console.log('  FALHA  ' + m); } };
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://localhost:' + srv.address().port, b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  for (const [q, w, h, cel, tema] of [['PC', 1280, 800, false, ''], ['PC escuro', 1280, 800, false, 'escuro'], ['celular', 390, 844, true, '']]) {
    console.log(q + ':');
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: cel, isMobile: cel, timezoneId: 'America/Fortaleza', serviceWorkers: 'block' }), p = await ctx.newPage(), er = []; p.setDefaultTimeout(6000);
    const esp = ms => p.waitForTimeout(ms || 400), foto = async n => { if (FOTOS) { await esp(300); await p.screenshot({ path: path.join(FOTOS, n + (cel ? '-cel' : tema ? '-esc' : '') + '.png') }); } };
    p.on('pageerror', e => er.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/gstatic|fonts|net::ERR|Failed to load resource|favicon/.test(m.text())) er.push(m.text()); });
    await p.route(/gstatic|fonts\.g/, r => r.abort()); await p.goto(base + '/efcwork/?demo=1'); await esp(500);
    for (const [k, v] of [['nome', 'Pessoa de Teste'], ['login', 'pessoa.teste'], ['senha', 'senha1234'], ['senha2', 'senha1234']]) await p.fill('#en-' + k, v);
    await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(900); if (tema) await p.evaluate(t => csTrocaTema(t), tema);
    try {
      await p.evaluate(() => jnAbrir('docs')); await esp(1500); const fr = () => p.frames().find(f => /\/efcwork\/vertice\//.test(f.url())); let f = fr(); await f.waitForSelector('main, .wk-main');
      await f.evaluate(() => { location.hash = '#/planilha'; }); await esp(500); await f.locator('[data-novo="planilha"]').first().click(); await esp(1500); const arq = f.url();
      const est = () => p.evaluate(() => { const j = document.querySelector('#jn'), s = getComputedStyle(j, '::after'); return { esc: j.classList.contains('escura'), op: +s.opacity, ativa: S.jnAtiva }; }), nJan = () => f.locator('.janela').count(); let lin = 0;
      const abre = async () => { const c = await f.locator('.pl-cv').boundingBox(); await noAlto(c.x + 100, c.y + 60 + 28 * lin++); await esp(200); if (cel) await f.evaluate(() => { document.querySelector('.pl-cap').focus(); }); await p.keyboard.press('Control+1'); await esp(600); if (!await nJan()) throw new Error('a janela do Vértice não abriu'); }, noAlto = async (x, y) => (cel ? p.touchscreen.tap(x, y) : p.mouse.click(x, y));
      conf(!(await est()).esc, 'sem janela, a faixa fica normal');
      await abre(); let e = await est(); conf(await nJan() === 1 && e.esc && e.op === 1, 'ITEM 1039: janela aberta no Vértice escurece a faixa ' + JSON.stringify(e)); await foto('faixa');
      await noAlto(30, 14); await esp(600); e = await est(); conf(await nJan() === 0 && e.ativa === 'docs' && !e.esc, 'ITEM 1039: tocar na faixa escura fecha só a janela, sem trocar de aba ' + JSON.stringify(e));
      await noAlto(30, 14); await esp(900); conf((await est()).ativa === 'efcwork', 'depois, a faixa volta a trocar de aba com um toque');
      await p.evaluate(() => jnAbrir('docs')); await esp(700); conf(f.url() === arq, 'o arquivo continua aberto');
      await abre(); await p.evaluate(() => { document.querySelector('#jn .jn-aw.on .jn-ab').focus(); }); await p.keyboard.press('Escape'); await esp(600); e = await est(); conf(await nJan() === 0 && e.ativa === 'docs' && f.url() === arq, 'ITEM 1040: Esc na faixa com janela aberta fecha a janela e fica no arquivo');
      await p.evaluate(() => { document.querySelector('#jn .jn-aw.on .jn-ab').focus(); }); await p.keyboard.press('Escape'); await esp(700); e = await est(); conf(e.ativa === 'efcwork' && f.url() === arq, 'ITEM 1040: Esc na faixa sem janela volta para o EFCwork e o arquivo continua aberto ' + e.ativa + ' ' + f.url().split('#')[1]);
      await p.evaluate(() => jnAbrir('docs')); await esp(700); await abre(); await p.evaluate(() => history.back()); await esp(700); e = await est(); conf(await nJan() === 0 && !e.esc && f.url() === arq, 'ITEM 1042: Voltar do celular fecha a janela e fica no arquivo (também depois de ir ao EFCwork e voltar)');
      await abre(); await f.evaluate(() => location.reload()).catch(() => {}); await esp(2500); f = fr(); conf(!(await est()).esc, 'Vértice recarregado com janela aberta: a faixa volta ao normal');
      await p.evaluate(() => { S.jnJan[S.jnAtiva] = true; jnDesenha(); }); await noAlto(30, 14); await esp(300); e = await est(); conf(!e.esc && e.ativa === 'docs', 'aviso perdido (faixa escura sem janela): um toque e a faixa volta ao normal');
      await p.evaluate(() => jnFechar('docs')); await esp(300); const t = await p.evaluate(() => document.querySelector('#cf').textContent); conf(/fica guardado/.test(t) && !/pode se perder/.test(t), 'ITEM 1041: a pergunta diz que fica guardado'); await foto('fechar');
      const cx = await p.evaluate(() => { const c = document.querySelector('#cf .cf-caixa').getBoundingClientRect(); return c.left >= 0 && c.right <= innerWidth; }); conf(cx, 'a pergunta cabe na tela');
      await p.click('#cf [data-act="cf-nao"]'); await esp(300); await p.evaluate(() => { jnAbrir('monitoramento'); }); await esp(900); await p.evaluate(() => jnFechar('monitoramento')); await esp(200); conf(/pode se perder/.test(await p.evaluate(() => document.querySelector('#cf').textContent)), 'os outros apps continuam com a pergunta de antes'); await p.click('#cf [data-act="cf-sim"]'); await esp(400);
      await p.evaluate(() => jnTira('docs')); await esp(300); conf(await p.evaluate(() => !document.querySelector('#jn') && !Object.keys(S.jnJan).length), 'fechou tudo: a faixa some, sem sobra');
    } catch (x) { conf(false, 'erro no meio do teste: ' + String(x.message).split('\n')[0]); }
    conf(!er.length, 'sem erro no console ' + er.slice(0, 2).join(' | ')); await ctx.close();
  }
  await b.close(); srv.close(); console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})();
