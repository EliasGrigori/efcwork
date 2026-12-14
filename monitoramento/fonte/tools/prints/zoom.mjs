/* tenta reproduzir o erro do Leaflet ao voltar no meio de um zoom animado (defeito aberto desde a v0.6.9) */
import { servir, navegador, contexto, abrir } from '../../testes/_app.mjs';
const s = await servir(process.argv[2]), b = await navegador(); let tot = 0; const erros = {};
for (const vp of [{ width: 390, height: 800 }, { width: 1280, height: 800 }]) {
  const c = await contexto(b, { viewport: vp }), p = await abrir(c, s.url);
  for (let i = 0; i < 12; i++) {
    for (const [nome, ida, volta] of [['mapa>area', () => go('area', { id: 'TD03' }), () => { history.back ? 0 : 0; }],
                                       ['area>back', () => 0, () => 0]]) {
      await p.evaluate(() => { layers.length = 0; root('mapa'); }); await p.waitForTimeout(350);
      const atraso = [0, 20, 60, 120, 200, 260][i % 6];
      await p.evaluate(async ([atraso, nome]) => { const m = S.mapa && S.mapa.map; if (!m) return;
        if (nome === 'mapa>area') { m.setZoom(m.getZoom() + (Math.random() < .5 ? 1 : -1), { animate: true }); await new Promise(r => setTimeout(r, atraso)); go('area', { id: 'TD03' }); }
        else { go('area', { id: 'TD03' }); await new Promise(r => setTimeout(r, 900)); const m2 = S.mapa && S.mapa.map; if (m2) m2.flyTo(m2.getCenter(), m2.getZoom() + 1, { duration: .4 }); await new Promise(r => setTimeout(r, atraso)); document.querySelector('[data-act=back]:not([hidden])') ? [...document.querySelectorAll('[data-act=back]')].filter(e => e.offsetParent).pop().click() : 0; } }, [atraso, nome]);
      await p.waitForTimeout(700); tot++;
    }
  }
  p.erros.forEach(e => { erros[e.slice(0, 120)] = (erros[e.slice(0, 120)] || 0) + 1; }); await c.close();
}
console.log('tentativas', tot, 'erros', JSON.stringify(erros)); await b.close(); s.fechar();
