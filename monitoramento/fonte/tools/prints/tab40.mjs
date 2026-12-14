import { servir, navegador, contexto, abrir } from '../../testes/_app.mjs';
const [dist, lado] = process.argv.slice(2), O = '/home/claude/mon/entregas/v0.7.40/fotos/', s = await servir(dist), b = await navegador();
for (const [w, nome] of [[1280, 'pc'], [390, 'cel']]) {
  const c = await contexto(b, { viewport: { width: w, height: 760 }, hasTouch: w < 500, deviceScaleFactor: w < 500 ? 2 : 1.25 }), p = await abrir(c, s.url);
  await p.evaluate(() => { layers.length = 0; go('ativ'); }); await p.waitForTimeout(1200); await p.evaluate(() => { const t = [...document.querySelectorAll('[data-act=atAba][data-v=tab]')].filter(e => e.offsetParent).pop(); if (t) t.click(); }); await p.waitForTimeout(1000);
  const lg = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); await p.screenshot({ path: O + 'ativ-' + nome + '-' + lado + '.png' });
  let lg2 = ''; if (w > 500) { await p.evaluate(() => { layers.length = 0; root('semana'); }); await p.waitForTimeout(1300); lg2 = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); await p.screenshot({ path: O + 'semana-pc-' + lado + '.png' }); }
  console.log(lado, nome, 'atividades', lg, 'semana', lg2, p.erros); await c.close(); }
await b.close(); s.fechar();
