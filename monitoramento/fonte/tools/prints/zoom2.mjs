import { servir, navegador, contexto, abrir } from '../../testes/_app.mjs';
const s = await servir(process.argv[2]), b = await navegador(); let tot = 0; const erros = {};
const c = await contexto(b, { viewport: { width: 1280, height: 800 }, hasTouch: false }), p = await abrir(c, s.url);
for (let i = 0; i < 30; i++) {
  const tela = ['area', 'pivo', 'tals'][i % 3];
  await p.evaluate(t => { layers.length = 0; if (t === 'area') go('area', { id: 'TD03' }); else if (t === 'pivo') go('pivo', { id: D.pivos[0].id }); else go('tals'); }, tela); await p.waitForTimeout(1000);
  const box = await p.evaluate(() => { const m = [...document.querySelectorAll('.leaflet-container')].filter(e => e.offsetParent).pop(); const r = m.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  await p.mouse.move(box[0], box[1]); await p.mouse.wheel(0, i % 2 ? -400 : 400); await p.waitForTimeout([0, 30, 80, 150, 220][i % 5]);
  if (i % 2) await p.keyboard.press('Escape'); else await p.evaluate(() => { const e = [...document.querySelectorAll('[data-act=back]')].filter(e => e.offsetParent).pop(); if (e) e.click(); });
  await p.waitForTimeout(600); tot++; const n = p.erros.length; if (n > (p._n || 0)) { console.log('erro em', tela, 'espera', [0, 30, 80, 150, 220][i % 5], i % 2 ? 'Esc' : 'Voltar', i % 2 ? 'aproxima' : 'afasta'); p._n = n; }
}
p.erros.forEach(e => { erros[e.slice(0, 120)] = (erros[e.slice(0, 120)] || 0) + 1; });
console.log('tentativas', tot, 'erros', JSON.stringify(erros)); await b.close(); s.fechar();
