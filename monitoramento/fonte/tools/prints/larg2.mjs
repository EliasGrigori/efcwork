import { servir, navegador, contexto, abrir } from '../../testes/_app.mjs';
import { clica } from '../../testes/app/_visita.mjs';
const s = await servir(process.argv[2]), b = await navegador(), c = await contexto(b, { viewport: { width: 390, height: 800 } }), p = await abrir(c, s.url);
const w = () => p.evaluate(() => [...document.querySelectorAll('.sheet.open, .sheet.cheia.open, #pf, .mh-pn.on')].filter(e => e.offsetParent).map(e => (e.id || String(e.className).split(' ')[0]) + ':' + Math.round(e.getBoundingClientRect().width) + '/' + innerWidth).join(' '));
await p.evaluate(() => { layers.length = 0; go('area', { id: 'TD03' }); }); await p.waitForTimeout(1200); await clica(p, 'resumoA'); await p.waitForTimeout(900);
const r = []; r.push('celular ' + await w()); await p.setViewportSize({ width: 800, height: 390 }); await p.waitForTimeout(700); r.push('deitado ' + await w()); await p.setViewportSize({ width: 390, height: 800 }); await p.waitForTimeout(700); r.push('em pé de novo ' + await w());
await p.keyboard.press('Escape'); await p.evaluate(() => { layers.length = 0; root('semana'); }); await p.waitForTimeout(800); await clica(p, 'cabInfo'); await p.waitForTimeout(500);
r.push('info celular ' + await w()); await p.setViewportSize({ width: 1280, height: 800 }); await p.waitForTimeout(700); r.push('info PC ' + await w()); await p.setViewportSize({ width: 390, height: 800 }); await p.waitForTimeout(700); r.push('info celular de novo ' + await w());
console.log(r.join('\n')); console.log(p.erros); await b.close(); s.fechar();
