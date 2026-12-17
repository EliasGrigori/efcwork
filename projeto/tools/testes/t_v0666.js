/* Cwork v0.6.66 · Monitoramento na pasta efcwork/monitoramento (Etapa 0 do plano de 30/11).
   (1) o Monitoramento é item do menu principal, logo abaixo do Vértice (Administrador/Líder), e abre na janela com abas;
   (2) o quadro declara GPS e câmera (garantia explícita; no Chromium o quadro do mesmo endereço já recebia o GPS);
   (3) o sw do Cwork não responde pelo endereço do Monitoramento (sem internet, não vem a tela do Cwork);
   (4) a pasta do Monitoramento tem manifesto, ícones e sw próprios, com escopo próprio.
   Uso: python3 tools/montar.py && MON_DIR=<pasta monitoramento/ publicada> NODE_PATH=$(npm root -g) node tools/testes/t_v0666.js */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), http = require('http');
const RAIZ = path.resolve(__dirname, '..', '..'), DIST = path.join(RAIZ, 'dist');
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
/* Monitoramento v0.7.3: o mapa liga o GPS sozinho (watchPosition); no Chromium de teste, um segundo pedido sem aceitar a posição
   recente espera para sempre (só no emulador). Aceitar a posição de até 1 min prova do mesmo jeito que o quadro tem o GPS. */
const GPS = 'return new Promise(r => navigator.geolocation.getCurrentPosition(() => r("ok"), e => r("erro" + e.code), { timeout: 4000, maximumAge: 60000 }))';
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://localhost:' + srv.address().port;
  const b = await chromium.launch();
  /* ---- (4) a pasta */
  const man = JSON.parse(fs.readFileSync(path.join(MON, 'manifest.webmanifest'), 'utf8')), sw = fs.readFileSync(path.join(MON, 'sw.js'), 'utf8');
  conf(man.scope === './' && man.start_url === './index.html' && man.icons.length >= 3, 'manifesto próprio com escopo ./ e ícones');
  conf(['index.html', 'sw.js', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'].every(x => fs.existsSync(path.join(MON, x))), 'index, sw e ícones na pasta');
  conf(/indexOf\('monitoramento-'\) === 0/.test(sw) && !/efcwork-/.test(sw.replace(/\/\*[\s\S]*?\*\//g, '')), 'o sw do Monitoramento só mexe em cache "monitoramento-"');
  const MON_CACHE = (sw.match(/const VERSAO = '([^']+)'/) || [])[1];
  const fonte = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'sw.js'), 'utf8');
  conf(/\/efcwork\/monitoramento\//.test(fonte), 'o sw do Cwork deixa passar /efcwork/monitoramento/');
  /* ---- (1) e (2): menu e janela */
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, timezoneId: 'America/Fortaleza', serviceWorkers: 'block', permissions: ['geolocation'], geolocation: { latitude: -5.27, longitude: -38.15 } }), p = await ctx.newPage(); p._er = [];
  p.on('pageerror', e => p._er.push(String(e)));
  await p.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
  await p.goto(base + '/efcwork/?demo=1'); await esp(p, 500);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
  conf(/^0\.6\.(6[6-9]|[7-9]\d|\d{3})$/.test(await p.evaluate(() => VERSAO)), 'versão 0.6.66 ou mais nova'); /* v0.6.67: a versão sobe; o resto do teste continua valendo */
  const it = await p.$('.cs-nav a.cs-it[href="#/monitoramento"]');
  conf(!!it, 'o Monitoramento é um item do menu principal (como o Vértice Docs)');
  conf(!(await p.$('a.cs-app-l[data-app="monitoramento"]')), 'e não está em Apps da família');
  const ordem = await p.evaluate(() => [...document.querySelectorAll('.cs-nav a.cs-it:not(.cs-app-l)')].map(a => a.getAttribute('href')));
  conf(ordem.indexOf('#/monitoramento') === ordem.indexOf('#/vertice') + 1, 'logo abaixo do Vértice Docs');
  conf(it && /Monitoramento/.test(await it.innerText()) && (await it.$('svg')) !== null, 'com nome e ícone de linha (SVG)');
  await it.click(); await esp(p, 1800);
  const fr = p.frames().find(f => f !== p.mainFrame() && /\/efcwork\/monitoramento\//.test(f.url()));
  conf(!!fr, 'abre numa janela com abas dentro do Cwork, no endereço da pasta');
  conf(await p.evaluate(() => S.jnAbertas.join(',')) === 'monitoramento', 'uma aba "monitoramento" (não "docs")');
  const allow = await p.evaluate(() => jnFr('monitoramento').getAttribute('allow'));
  conf(/geolocation/.test(allow) && /camera/.test(allow), 'o quadro libera GPS e câmera: ' + allow);
  conf(fr && /Monitoramento/.test(await fr.title()), 'o app do Monitoramento carregou dentro do quadro');
  conf(fr && await fr.evaluate(new Function(GPS)) === 'ok', 'o GPS responde dentro do quadro');
  /* NOTA (prova de 30/11): no Chromium, um quadro do MESMO endereço já recebe o GPS sem o atributo allow (a regra padrão é 'self'); o atributo vira garantia explícita. Não foi provado se o iPhone se comporta igual. */
  conf(!(await p.evaluate(() => jnFr('monitoramento').getAttribute('allow'))).includes('docs'), 'a permissão é só do Monitoramento');
  /* ITEM 484 (30/11 13:51): o Monitoramento segue o tema do Cwork e troca junto */
  const tMon = () => fr.evaluate(() => document.documentElement.dataset.t);
  await p.evaluate(() => csTrocaTema('escuro')); await esp(p, 500);
  conf(await tMon() === 'escuro', 'o Cwork vai para o Escuro: o Monitoramento troca junto');
  await p.evaluate(() => csTrocaTema('claro')); await esp(p, 500);
  conf(await tMon() === 'claro', 'o Cwork volta para o Claro: o Monitoramento volta junto');
  conf(await fr.evaluate(() => { const b = document.querySelector('[data-act=tema]'); return typeof VERSAO !== 'undefined' && /^0\.7\.(2[5-9]|[3-9]\d)$/.test(VERSAO) ? !b : !!b && b.disabled; }), 'dentro do Cwork, o tema do Monitoramento é o da Cwork (até a 0.7.24 o botão ficava apagado; da 0.7.25 em diante ele sai, ITEM 876)');
  /* um Colaborador não vê o item (tela sem permissão some) e o endereço #/monitoramento não abre a janela */
  await p.evaluate(() => { jnTira('monitoramento'); jnIr('efcwork'); });
  await p.evaluate(async () => { const a = await Data.auth.createAccount('ana.lima', 'senha1234'); await Data.col('sv2_users').set(a, { nome: 'Ana Lima', login: 'ana.lima', perfil: 'secundario', superiores: [S.user.id], atrib: { docs: true } }); });
  await p.click('[data-act="cs-sair"]'); await esp(p, 300); await p.fill('#en-login', 'ana.lima'); await p.fill('#en-senha', 'senha1234'); await p.click('[data-form="en-entrar"] button[type=submit]'); await esp(p, 900);
  conf(!(await p.$('.cs-nav a[href="#/monitoramento"]')), 'o Colaborador não vê o Monitoramento no menu');
  await p.evaluate(() => { location.hash = '#/monitoramento'; }); await esp(p, 800);
  conf(await p.evaluate(() => S.jnAbertas.indexOf('monitoramento') < 0), 'e pelo endereço #/monitoramento a janela não abre');
  conf(p._er.length === 0, 'sem erro no console do Cwork' + (p._er.length ? ': ' + p._er[0] : ''));
  await ctx.close();
  /* ---- (3) o sw */
  for (const modo of ['antes-de-visitar', 'depois-de-visitar']) {
    const c2 = await b.newContext(), q = await c2.newPage();
    await q.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
    await q.goto(base + '/efcwork/'); await esp(q, 400);
    await q.evaluate(async () => { await navigator.serviceWorker.register('/efcwork/sw.js'); await navigator.serviceWorker.ready; }); await esp(q, 800); await q.reload(); await esp(q, 400);
    if (modo === 'depois-de-visitar') {
      await q.goto(base + '/efcwork/monitoramento/'); await esp(q, 400);
      await q.evaluate(async () => { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; }); await esp(q, 1200); await q.reload(); await esp(q, 600);
    }
    await c2.setOffline(true);
    await q.goto(base + '/efcwork/monitoramento/', { waitUntil: 'domcontentloaded' }).catch(() => {}); await esp(q, 700);
    const t = await q.title();
    conf(t !== 'EFCwork', 'sem internet, ' + modo.replace(/-/g, ' ') + ': o endereço do Monitoramento NÃO mostra a tela do Cwork (título "' + t + '")');
    if (modo === 'depois-de-visitar') {
      conf(t === 'Monitoramento', 'sem internet, depois de visitar: abre o Monitoramento guardado');
      conf((await q.evaluate(() => caches.keys())).sort().join() === ['efcwork-' + (fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'base.js'), 'utf8').match(/const VERSAO = '([^']+)'/) || [])[1] /* v0.6.67: o cache acompanha a versão */, MON_CACHE, 'monitoramento-quadros-v1'].sort().join(), 'os dois guardadores convivem, cada um no seu cache');
    }
    await c2.setOffline(false); await q.goto(base + '/efcwork/', { waitUntil: 'domcontentloaded' }); await esp(q, 500);
    conf(await q.title() === 'EFCwork', 'o Cwork segue abrindo a tela dele em /efcwork/');
    await c2.close();
  }
  console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)'); await b.close(); srv.close(); process.exit(falhas ? 1 : 0);
})();
