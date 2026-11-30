/* EFCwork · v0.6.65 · controle de qualidade: entrar na demonstração (modo de teste) por um botão, sem digitar ?demo=1.
   H1 botão na tela de entrar · H2 abre a demonstração sem chamar o Firebase · H3 sair da demonstração · H4 em demonstração a tela de entrar mostra o de sair · H5 os dados de exemplo ficam · H6 a demonstração pede a senha padrão (conferida no aparelho, sem Firebase)
   Uso: NODE_PATH=$(npm root -g) node tools/testes/t_v0665.js */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.resolve(__dirname, '..', '..'), DIST = path.resolve(process.env.EFC_DIST || path.join(RAIZ, 'dist'));
const TELAS = process.env.TELAS || ''; if (TELAS) fs.mkdirSync(TELAS, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0].split('#')[0]); let f = u.startsWith('/efcwork/') ? path.join(DIST, u.slice(9)) : '';
  if (f && (f.endsWith(path.sep) || (fs.existsSync(f) && fs.statSync(f).isDirectory()))) f = path.join(f, 'index.html');
  if (!f || !fs.existsSync(f)) { r.writeHead(404); return r.end('nada'); }
  r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
let ok = 0, falhas = 0; const conf = (c, m) => { if (c) { ok++; console.log('  ok  ' + m); } else { falhas++; console.log('  FALHA  ' + m); } };
const esp = (p, ms) => p.waitForTimeout(ms || 350);
const foto = async (p, n, sel) => { if (!TELAS) return; await esp(p, 300); const e = sel && await p.$(sel); if (e) await e.screenshot({ path: path.join(TELAS, n + '.png') }); else await p.screenshot({ path: path.join(TELAS, n + '.png') }); };
const vai = async (p, h, ms) => { await p.evaluate(x => { location.hash = x; }, h); await esp(p, ms || 800); };
const cont = (p, n) => p.evaluate(n => Data.col(n).all().then(l => l.length), n);


const rect = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) }; }, sel);
const novaPag = async (b, base, w, h, escuro) => {
  const cel = w < 900, ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: cel, isMobile: cel, timezoneId: 'America/Fortaleza', serviceWorkers: 'block' }), p = await ctx.newPage(); p._er = []; p._rede = [];
  p.on('pageerror', e => p._er.push(String(e))); p.on('request', q => { const u = q.url(); if (/firestore\.googleapis|identitytoolkit|securetoken|firebaseinstallations/.test(u)) p._rede.push(u.slice(0, 80)); });
  await p.route(/gstatic|fonts\.g|googleapis/, r => r.abort());
  if (escuro) await ctx.addInitScript(() => { try { localStorage.setItem('cw-tema', 'escuro'); } catch (e) {} });
  await p.goto(base + '/efcwork/'); await esp(p, 1200); return p;
};

(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://127.0.0.1:' + srv.address().port;
  const b = await chromium.launch();
  for (const [w, h, ap] of [[1920, 1080, 'PC'], [390, 844, 'celular']]) {
    const k = ap; console.log('— ' + k);
    const p = await novaPag(b, base, w, h);
    conf(await p.evaluate(() => !DEMO), k + ' · começa no modo real (sem demonstração)');
    const bt = await p.$('[data-act="en-demo"]');
    conf(!!bt && /Testar sem entrar/.test(await bt.textContent()), k + ' · H1 a tela de entrar tem o botão "Testar sem entrar (demonstração)"');
    const r1 = await rect(p, '.en-bt'), r2 = await rect(p, '[data-act="en-demo"]');
    conf(r1 && r2 && r1.w === r2.w && r2.h >= (w < 600 ? 44 : 36), k + ' · H1 mesma largura do Entrar e altura de toque (' + JSON.stringify(r1) + ' | ' + JSON.stringify(r2) + ')');
    p._rede.length = 0;
    await p.click('[data-act="en-demo"]'); await esp(p, 400);
    /* H6 o toque abre a pergunta da senha; ainda não entra */
    conf(await p.evaluate(() => !!document.querySelector('#cf #en-dsenha') && !DEMO && !Store.get('sv2-demo')), k + ' · H6 o botão abre a pergunta da senha da demonstração (ainda não entrou)');
    const dlg = await rect(p, '#cf .cf-caixa'); conf(dlg && dlg.w <= (w < 600 ? w - 32 : 400) && dlg.h < h - 40, k + ' · H6 a janela cabe na tela ' + JSON.stringify(dlg));
    await foto(p, 'v0665-' + k + '-senha', '#cf .cf-caixa');
    await p.fill('#en-dsenha', ''); await p.click('#cf [data-act="en-demo-ok"]'); await esp(p, 300);
    conf(await p.evaluate(() => /digite a senha/i.test(document.querySelector('#en-dmsg').textContent) && !DEMO && !Store.get('sv2-demo')), k + ' · H6 sem digitar nada: avisa e não entra');
    await p.fill('#en-dsenha', 'errada123'); await p.click('#cf [data-act="en-demo-ok"]'); await esp(p, 500);
    conf(await p.evaluate(() => /incorreta/i.test(document.querySelector('#en-dmsg').textContent) && !DEMO && !Store.get('sv2-demo') && !!document.querySelector('#cf')), k + ' · H6 senha errada: avisa, não entra e a janela fica aberta');
    await foto(p, 'v0665-' + k + '-senha-errada', '#cf .cf-caixa');
    const tp0 = await p.evaluate(() => document.querySelector('#en-dsenha').type); await p.click('#cf [data-act="en-dver"]');
    conf(tp0 === 'password' && await p.evaluate(() => document.querySelector('#en-dsenha').type) === 'text', k + ' · H6 o olho mostra a senha digitada');
    await p.keyboard.press('Escape'); await esp(p, 300);
    conf(await p.evaluate(() => !document.querySelector('#cf') && !DEMO && !Store.get('sv2-demo')), k + ' · H6 Esc fecha a pergunta e fica no real');
    await p.click('[data-act="en-demo"]'); await esp(p, 300); await p.click('#cf [data-act="cf-nao"]'); await esp(p, 300);
    conf(await p.evaluate(() => !document.querySelector('#cf') && !DEMO), k + ' · H6 Cancelar fecha a pergunta e fica no real');
    await p.click('[data-act="en-demo"]'); await esp(p, 300);
    await p.fill('#en-dsenha', 'demo2026'); await p.keyboard.press('Enter'); await esp(p, 2500);
    const st = await p.evaluate(() => ({ demo: DEMO, marca: Store.get('sv2-demo'), url: location.search + location.hash, txt: document.body.innerText.slice(0, 400) }));
    conf(st.demo === true && st.marca === '1', k + ' · H2 abriu em demonstração (marca guardada)');
    conf(!(await p.$('[data-act="en-demo"]')) && !!(await p.$('.en-demo[data-act="cs-sair-demo"]')), k + ' · H4 já em demonstração, a tela de entrar mostra "Sair da demonstração" e não o de entrar');
    /* a partir daqui, nada de Firebase: cria o Principal de teste e usa o app */
    await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
    await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 1200);
    await p.evaluate(async () => { await Data.col('sv2_cfg').set('empresa', { nome: 'Empresa Teste', unidades: [] }); await Data.col('sv2_talhoes').set('t1', { codigo: 'RU1', ativo: true }); });
    conf(p._rede.length === 0, k + ' · H2 nenhuma chamada ao Firebase depois do toque (' + p._rede.slice(0, 2).join(' | ') + ')');
    /* o botão de sair: no PC na faixa do topo; no celular em Administração › Sobre */
    if (w < 600) { await vai(p, '#/adm/sobre', 900); }
    const pil = await p.evaluate(() => { const e = [...document.querySelectorAll('[data-act="cs-sair-demo"]')].find(x => x.offsetParent); return e ? e.textContent.trim() : null; });
    conf(pil && (w < 600 ? /Sair da demonstração/.test(pil) : /Demonstração/.test(pil) && /sair/i.test(pil)), k + ' · H3 o botão de sair está à vista (' + pil + ')');
    await p.evaluate(() => { [...document.querySelectorAll('[data-act="cs-sair-demo"]')].find(x => x.offsetParent).click(); }); await esp(p, 500);
    conf(await p.evaluate(() => !!document.querySelector('#cf [data-act="cf-sim"]')), k + ' · H3 pede confirmação antes de sair');
    await p.click('#cf [data-act="cf-sim"]'); await esp(p, 2500);
    const fim = await p.evaluate(() => ({ demo: DEMO, marca: Store.get('sv2-demo'), url: location.search + location.hash, dados: Object.keys(localStorage).filter(x => /^sv2demo_/.test(x)).length }));
    conf(fim.demo === false && !fim.marca && !/demo/.test(fim.url), k + ' · H3 voltou ao real (sem demonstração, sem ?demo=1) ' + JSON.stringify({ marca: fim.marca, url: fim.url }));
    conf(fim.dados > 0, k + ' · H5 os dados de exemplo continuam guardados no aparelho (' + fim.dados + ' chaves)');
    conf(!!(await p.$('[data-act="en-demo"]')), k + ' · H1 voltando ao real, o botão de testar está lá de novo');
    /* entrar de novo: os dados aparecem */
    await p.click('[data-act="en-demo"]'); await esp(p, 300); await p.fill('#en-dsenha', 'demo2026'); await p.click('#cf [data-act="en-demo-ok"]'); await esp(p, 2500);
    const volta = await p.evaluate(async () => (await Data.col('sv2_talhoes').all()).length);
    conf(volta >= 1, k + ' · H5 ao entrar de novo, os dados de exemplo estão lá (' + volta + ' talhão)');
    conf(!p._er.length, k + ' · sem erro de JavaScript (' + p._er.slice(0, 2).join(' | ') + ')');
    await p.context().close();
  }
  await b.close(); srv.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
