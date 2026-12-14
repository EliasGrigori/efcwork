import { servir, navegador, contexto, abrir, noCentro } from '../../testes/_app.mjs'; import { clica } from '../../testes/app/_visita.mjs';
const [dist, lado] = process.argv.slice(2), O = '/home/claude/mon/entregas/v0.7.42/fotos/', s = await servir(dist), b = await navegador();
const c = await contexto(b, { deviceScaleFactor: 2, permissions: ['geolocation'], geolocation: { latitude: -5.2731, longitude: -38.1547, accuracy: 5 } }), p = await abrir(c, s.url);
await p.evaluate(() => { layers.length = 0; go('monitorar', { id: 'TD03' }); }); await noCentro(c, p, 'TD03'); await clica(p, 'marcar'); await p.waitForTimeout(800);
const rola = () => p.evaluate(() => { const e = document.querySelector('#pf-b') || [...document.querySelectorAll('#pf .pr-g')][0]; if (e) e.scrollIntoView({ block: 'start' }); document.querySelector('#pf').scrollTop -= 60; });
await rola(); await p.waitForTimeout(300); await p.screenshot({ path: O + 'ponto-' + lado + '.png' });
if (lado === 'depois') {
  await p.fill('#pf-b', 'acaro'); await p.waitForTimeout(500); await rola(); await p.waitForTimeout(200); await p.screenshot({ path: O + 'busca-depois.png' });
  await p.fill('#pf-b', ''); await p.waitForTimeout(400);
  await p.evaluate(() => { const g = [...document.querySelectorAll('#pf .pr-g')].pop(); g.querySelector('[data-act=favPr]').click(); }); await p.waitForTimeout(500); await rola(); await p.waitForTimeout(200); await p.screenshot({ path: O + 'favorita-depois.png' });
}
console.log(lado, p.erros); await b.close(); s.fechar();
