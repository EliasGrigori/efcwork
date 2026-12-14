/* v0.7.41 · defeito aberto desde a v0.6.9: sair da tela (Voltar ou Esc) logo depois de girar a rodinha do mouse no mapa dava o erro do
   Leaflet "Cannot read properties of undefined (reading '_leaflet_pos')". Reproduzido na v0.7.40: 12 erros em 30 tentativas (0 e 30 ms).
   Escrito ANTES do conserto: na v0.7.40 tem de falhar. */
import { servir, navegador, contexto, abrir, teste, confere } from '../_app.mjs';
export default [
  teste('girar a rodinha no mapa e sair logo em seguida não dá erro (área, pivô e Talhões)', async () => {
    const s = await servir(), b = await navegador(); try { const c = await contexto(b, { viewport: { width: 1280, height: 800 }, hasTouch: false }), p = await abrir(c, s.url);
      for (let i = 0; i < 12; i++) { const tela = ['area', 'pivo', 'tals'][i % 3];
        await p.evaluate(t => { layers.length = 0; if (t === 'area') go('area', { id: 'TD03' }); else if (t === 'pivo') go('pivo', { id: D.pivos[0].id }); else go('tals'); }, tela); await p.waitForTimeout(900);
        const box = await p.evaluate(() => { const m = [...document.querySelectorAll('.leaflet-container')].filter(e => e.offsetParent).pop(); const r = m.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
        await p.mouse.move(box[0], box[1]); await p.mouse.wheel(0, i % 2 ? -400 : 400); await p.waitForTimeout(i % 4 < 2 ? 0 : 30);
        if (i % 2) await p.keyboard.press('Escape'); else await p.evaluate(() => { const e = [...document.querySelectorAll('[data-act=back]')].filter(e => e.offsetParent).pop(); if (e) e.click(); });
        await p.waitForTimeout(500); }
      confere(!p.erros.length, p.erros.length + ' erro(s): ' + p.erros[0]);
    } finally { await b.close(); s.fechar(); }
  }),
];
