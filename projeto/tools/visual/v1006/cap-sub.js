/* Fotos HOJE x PROPOSTA · Impressos com documento renovado (ITENS 1006 a 1008). Cwork v0.6.97 de verdade (?demo=1), PDFs do Vértice inventados só na memória. */
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const [DIST, OUT] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
(async () => { const b = await chromium.launch(); const er = [];
 for (const [vp, w, h] of [['cel', 390, 844], ['pc', 1280, 820]]) { const cel = vp === 'cel';
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: cel, isMobile: cel, deviceScaleFactor: 2, timezoneId: 'America/Fortaleza', serviceWorkers: 'block', bypassCSP: true });
  const p = await ctx.newPage(); p.on('pageerror', e => er.push(vp + ' ' + e.message)); await p.route(/gstatic|fonts\.g|tile/, r => r.abort());
  await p.goto('file://' + path.resolve(DIST, 'index.html') + '?demo=1'); await p.waitForTimeout(600);
  await p.fill('#en-nome', 'Pessoa Teste'); await p.fill('#en-login', 'pessoa.teste'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await p.waitForTimeout(900); await p.evaluate(() => csTrocaTema('escuro'));
  await p.addScriptTag({ path: path.join(__dirname, 'proposta-sub.js') });
  await p.evaluate(() => { location.hash = '#/documentos/impressos'; }); await p.waitForTimeout(900); await p.evaluate(() => pqSemear()); await p.waitForTimeout(600);
  const foto = async (n, gv) => { let clip; if (gv && !cel) clip = { x: 1280 - 420 - 260, y: 0, width: 680, height: 820 }; await p.screenshot({ path: path.join(OUT, n + '-' + vp + '.png'), clip }); };
  const fecha = async () => { for (let k = 0; k < 3; k++) { await p.keyboard.press('Escape'); await p.waitForTimeout(120); } };
  const parte = async k => { await p.evaluate(k => tbPdEscolhe('ip-docs', k), k); await p.waitForTimeout(500); };
  for (const [m, l] of [['h', []], ['n1', ['1006a', '1007']], ['n2', ['1006b', '1007']]]) {
   await fecha(); await p.evaluate(l => pqSub(l), l); await parte('Fichas e custódias'); await foto(m + '-lista');
   if (m === 'n1') { await parte('\u0001obs'); await foto('n1-obs'); await parte('Fichas e custódias'); }
   if (m !== 'n2') { await p.evaluate(() => ivAbre('vtA')); await p.waitForTimeout(900); await foto(m + '-gv-antigo', true); await fecha(); }
   await p.evaluate(() => ivAbre('vtB')); await p.waitForTimeout(900); await foto(m + '-gv-novo', true); await fecha(); }
  await ctx.close(); }
 console.log('erros', er.length, er.slice(0, 5)); await b.close(); })();
