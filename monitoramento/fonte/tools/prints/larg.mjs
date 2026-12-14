import { servir, navegador, contexto, abrir } from '../../testes/_app.mjs';
const s = await servir(process.argv[2]), b = await navegador(), c = await contexto(b, { viewport: { width: 1280, height: 800 }, hasTouch: false }), p = await abrir(c, s.url);
const larguras = () => p.evaluate(() => [...document.querySelectorAll('.tals-split > *, .sem-pc > *, .sheet.open, .lat.open, .janela.open, .mh-pn.on, [class*=split] > *')].filter(e => e.offsetParent).map(e => String(e.className).split(' ')[0] + ':' + Math.round(e.getBoundingClientRect().width)).join(' '));
const out = [];
for (const [nome, f] of [['tals', () => go('tals')], ['semana', () => root('semana')], ['area', () => go('area', { id: 'TD03' })], ['ativ', () => go('ativ')]]) {
  await p.setViewportSize({ width: 1280, height: 800 }); await p.evaluate(`layers.length=0;(${f.toString()})()`); await p.waitForTimeout(1000); const a = await larguras();
  await p.setViewportSize({ width: 900, height: 800 }); await p.waitForTimeout(700); const m = await larguras();
  await p.setViewportSize({ width: 1280, height: 800 }); await p.waitForTimeout(700); const d = await larguras();
  await p.evaluate(`layers.length=0;root('mapa')`); await p.waitForTimeout(400); await p.evaluate(`layers.length=0;(${f.toString()})()`); await p.waitForTimeout(1000); const n = await larguras();
  out.push(nome + ' | 1280: ' + a + ' | 900: ' + m + ' | de volta a 1280: ' + d + ' | aberta de novo: ' + n + (d === a ? '' : '  <<< DIFERENTE'));
}
console.log(out.join('\n')); console.log(p.erros); await b.close(); s.fechar();
