import { servir, navegador, contexto, abrir, noCentro } from '../../testes/_app.mjs'; import { clica } from '../../testes/app/_visita.mjs';
const s = await servir('dist'), b = await navegador();
const c = await contexto(b, { recordVideo: { dir: '/tmp/video42', size: { width: 390, height: 800 } }, permissions: ['geolocation'], geolocation: { latitude: -5.2731, longitude: -38.1547, accuracy: 5 } });
const p = await abrir(c, s.url); await p.evaluate(() => { layers.length = 0; go('monitorar', { id: 'TD03' }); }); await noCentro(c, p, 'TD03'); await clica(p, 'marcar'); await p.waitForTimeout(800);
await p.evaluate(() => { document.querySelector('#pf-b').scrollIntoView({ block: 'start' }); document.querySelector('#pf').scrollTop -= 60; }); await p.waitForTimeout(800);
await p.click('#pf-b'); await p.keyboard.type('acaro', { delay: 160 }); await p.waitForTimeout(900);
await p.fill('#pf-b', ''); await p.waitForTimeout(700);
await p.evaluate(() => { const g = [...document.querySelectorAll('#pf .pr-g')].pop(); g.querySelector('[data-act=favPr]').click(); }); await p.waitForTimeout(1400);
await c.close(); await b.close(); s.fechar(); console.log('ok');
