import { servir, navegador, contexto, abrir } from '../../testes/_app.mjs';
const [dist, saida] = process.argv.slice(2), s = await servir(dist), b = await navegador(), c = await contexto(b, { viewport: { width: 1280, height: 760 }, hasTouch: false, deviceScaleFactor: 1.5 }), p = await abrir(c, s.url);
const lista = [];
const N = +(process.argv[4] || 40); for (let i = 0; i < N; i++) { await p.keyboard.press('Tab'); await p.waitForTimeout(60); const f = await p.evaluate(() => { const e = document.activeElement; return e ? (e.classList.contains('mon-rot') ? 'ETIQUETA ' : '') + (e.getAttribute('aria-label') || e.textContent.trim()).slice(0, 18) : ''; }); lista.push(f); if (f.startsWith('ETIQUETA') && lista.filter(x => x.startsWith('ETIQUETA')).length === 2) break; }
await p.screenshot({ path: saida }); console.log(lista.length + ' Tabs: ' + lista.join(' > ')); await b.close(); s.fechar();
