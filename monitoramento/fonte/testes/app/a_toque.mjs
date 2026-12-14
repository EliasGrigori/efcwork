/* v0.7.39 · ITEM 972: no celular, nada no mapa abaixo de 44 px de toque. A barra do mapa já tinha 44 px; os "4 abaixo do mínimo" da
   auditoria eram as etiquetas das áreas (TD01...), que não respondem ao toque (interactive: false) mas ficavam marcadas como botão
   (role=button e tabindex=0): o teclado e o leitor de tela paravam nelas à toa. Escrito ANTES: na v0.7.38 tem de falhar. */
import { servir, navegador, contexto, abrir, teste, confere } from '../_app.mjs';
const SEL = 'button, [role=button], [role=tab], [role=menuitem], select, input:not([type=hidden]):not([type=file]):not([type=checkbox]):not([type=radio]), textarea';
/* o mesmo critério da auditoria visual do kit: só o que aparece na tela (sem opacidade quase zero, dentro da janela) */
const pequenos = p => p.evaluate(S => [...document.querySelectorAll(S)].filter(e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width >= 1 && r.height >= 1 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity >= 0.05; }).map(e => [(e.getAttribute('aria-label') || e.textContent.trim()).slice(0, 20), Math.round(e.getBoundingClientRect().height)]).filter(x => x[1] < 44), SEL);
export default [
  teste('as etiquetas das áreas não são botão nem param o teclado; a barra do mapa tem 44 px', async () => {
    const s = await servir(), b = await navegador(); try { const c = await contexto(b), p = await abrir(c, s.url);
      const r = await p.evaluate(() => ({ rot: document.querySelectorAll('.mon-rot').length, botao: document.querySelectorAll('.mon-rot[role=button], .mon-rot[tabindex]').length }));
      confere(r.rot > 0, 'sem etiquetas no mapa'); confere(r.botao === 0, r.botao + ' etiqueta(s) marcadas como botão');
      const pq = await pequenos(p); confere(!pq.length, 'abaixo de 44 px no Mapa: ' + JSON.stringify(pq));
      await p.evaluate(() => { layers.length = 0; go('tals'); }); await p.waitForTimeout(1200);
      const pt = await pequenos(p); confere(!pt.length, 'abaixo de 44 px em Talhões: ' + JSON.stringify(pt));
      confere(!p.erros.length, p.erros.join(' | '));
    } finally { await b.close(); s.fechar(); }
  }),
];
