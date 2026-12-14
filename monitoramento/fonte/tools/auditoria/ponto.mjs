/* Medida visual do Ponto (a auditoria do kit não abre o Ponto, que precisa de GPS): tamanhos de letra, botões abaixo do mínimo
   de toque (44 px) e contraste dos textos, no primeiro ponto (4 estádios) e no segundo (linha com Trocar). Uso: node tools/auditoria/ponto.mjs <dist> */
import { servir, navegador, contexto, abrir, noCentro } from '../../testes/_app.mjs'; import { clica } from '../../testes/app/_visita.mjs';
const dist = process.argv[2], s = await servir(dist), b = await navegador(), out = {};
for (const tema of ['claro', 'escuro']) {
  const c = await contexto(b, { permissions: ['geolocation'], geolocation: { latitude: -5.2731, longitude: -38.1547, accuracy: 5 } }), p = await abrir(c, s.url);
  await p.evaluate(t => { document.documentElement.dataset.t = t; layers.length = 0; go('monitorar', { id: 'TD03' }); }, tema); await noCentro(c, p, 'TD03');
  const mede = () => p.evaluate(() => { const lum = (r, g, b) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
    const rgb = s => s.match(/[\d.]+/g).map(Number); const fundo = e => { while (e) { const k = rgb(getComputedStyle(e).backgroundColor); if (k.length < 4 || k[3] > .9) return k; e = e.parentElement; } return [255, 255, 255]; };
    const pf = document.querySelector('#pf'); const els = [...pf.querySelectorAll('*')].filter(e => e.offsetParent && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()));
    const tam = [...new Set(els.map(e => getComputedStyle(e).fontSize))].sort();
    const fracos = els.map(e => { const a = rgb(getComputedStyle(e).color), k = fundo(e); const L1 = lum(...a), L2 = lum(...k); return [e.textContent.trim().slice(0, 30), ((Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05))]; }).filter(x => x[1] < 4.5).map(x => x[0] + ' ' + x[1].toFixed(1));
    const peq = [...pf.querySelectorAll('button')].filter(e => e.offsetParent).map(e => [e.textContent.trim().slice(0, 20) || e.dataset.act, Math.round(e.getBoundingClientRect().height)]).filter(x => x[1] < 44);
    return { letras: tam.length, tamanhos: tam.join(' '), botoesAbaixo44: peq, contrasteFraco: fracos }; });
  await clica(p, 'marcar'); await p.waitForTimeout(700); out[tema + ' · ponto 1'] = await mede();
  await p.evaluate(() => { [...document.querySelectorAll('#pf [data-act=est][data-v="2"]')].pop().click(); }); await clica(p, 'nadaEnc'); await p.waitForTimeout(250); await clica(p, 'salvarPt'); await p.waitForTimeout(600);
  await noCentro(c, p, 'TD03', 0.0002); await clica(p, 'marcar'); await p.waitForTimeout(700); out[tema + ' · ponto 2'] = await mede();
  if (p.erros.length) out[tema + ' · erros'] = p.erros; await c.close();
}
console.log(JSON.stringify(out, null, 1)); await b.close(); s.fechar();
