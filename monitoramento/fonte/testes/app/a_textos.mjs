/* v0.7.38 · ITENS 966 a 970 (aprovados em 13/12): os textos da linha paralela. Escrito ANTES da mudança: na v0.7.37 tem de falhar. */
import { servir, navegador, contexto, abrir, noCentro, teste, confere } from '../_app.mjs'; import { clica } from './_visita.mjs';
const GEO = { permissions: ['geolocation'], geolocation: { latitude: -5.2731, longitude: -38.1547, accuracy: 5 } };
const corpo = p => p.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
export default [
  teste('966: o Resumo diz "Plantas olhadas" e "Pontos: um ponto a cada X ha"', async () => {
    const s = await servir(), b = await navegador(); try { const c = await contexto(b), p = await abrir(c, s.url);
      await p.evaluate(() => { layers.length = 0; go('area', { id: 'TD03' }); }); await p.waitForTimeout(1500); await clica(p, 'resumoA'); await p.waitForTimeout(1000);
      const t = await corpo(p); confere(/Plantas olhadas \d+/.test(t), 'sem "Plantas olhadas"'); confere(/Pontos um ponto a cada [\d,]+ ha/.test(t), 'sem "Pontos: um ponto a cada"');
      confere(!/Pontos por área/.test(t), 'ainda diz "Pontos por área"'); confere(!p.erros.length, p.erros.join(' | '));
    } finally { await b.close(); s.fechar(); }
  }),
  teste('967: o ícone de informação da Semana diz o prazo de verdade de cada área', async () => {
    const s = await servir(), b = await navegador(); try { const c = await contexto(b), p = await abrir(c, s.url);
      await p.evaluate(() => { layers.length = 0; root('semana'); }); await p.waitForTimeout(800); await clica(p, 'cabInfo'); await p.waitForTimeout(500);
      const t = await corpo(p), esperado = await p.evaluate(() => { const ps = [...new Set(D.areas.map(a => +a.prazoDias || Sev.PRAZO_PADRAO_DIAS))]; return ps.length === 1 ? 'Cada área é visitada a cada ' + ps[0] + ' dias' : 'Cada área no seu prazo'; });
      confere(t.includes(esperado), 'o ícone de informação não diz "' + esperado + '"'); confere(!p.erros.length, p.erros.join(' | '));
    } finally { await b.close(); s.fechar(); }
  }),
  teste('968: a 5 m fora do desenho a faixa diz "Na borda do"; no meio da área, "Dentro do"', async () => {
    const s = await servir(), b = await navegador(); try { const c = await contexto(b, GEO), p = await abrir(c, s.url);
      const pts = await p.evaluate(() => { const P = area('TD03').poly, ce = Geo.centro(P), v = P[0], dx = v[0] - ce[0], dy = v[1] - ce[1], d = Math.hypot(dx, dy), m = 1 / 111000; return { borda: [v[0] + dx / d * 5 * m, v[1] + dy / d * 5 * m], longe: [v[0] + dx / d * 60 * m, v[1] + dy / d * 60 * m], ce }; });
      const faixa = async (q) => { for (let i = 0; i < 4; i++) { await c.setGeolocation({ latitude: q[0] + i * 1e-7, longitude: q[1], accuracy: 4 }); await p.waitForTimeout(350); } return p.evaluate(() => $('#gst').textContent); };
      await c.setGeolocation({ latitude: pts.borda[0], longitude: pts.borda[1], accuracy: 4 }); await p.evaluate(() => { layers.length = 0; go('monitorar', { id: 'TD03' }); }); await p.waitForTimeout(1200);
      const tb = await faixa(pts.borda); confere(tb === 'Na borda do TD03', '5 m fora: "' + tb + '"');
      const tc = await faixa(pts.ce); confere(tc === 'Dentro do TD03', 'no centro: "' + tc + '"');
      confere(!p.erros.length, p.erros.join(' | '));
    } finally { await b.close(); s.fechar(); }
  }),
  teste('969: a ficha da praga chama a régua de "Onde a cor muda"', async () => {
    const s = await servir(), b = await navegador(); try { const c = await contexto(b), p = await abrir(c, s.url);
      await p.evaluate(() => { layers.length = 0; go('prg'); }); await p.waitForTimeout(900);
      await p.evaluate(() => { const t = [...document.querySelectorAll('[data-s=prg]')].pop(); const r = [...t.querySelectorAll('[data-act]')].find(e => /Ácaro/.test(e.innerText)); r.click(); }); await p.waitForTimeout(1200);
      const t = await corpo(p); confere(/Onde a cor muda/.test(t) && !/Limites de Controle e Dano/.test(t), 'a régua não se chama "Onde a cor muda"'); confere(!p.erros.length, p.erros.join(' | '));
    } finally { await b.close(); s.fechar(); }
  }),
  teste('970: no Ponto, o texto de apoio tem 14 px e contraste acima de 7, nos dois temas', async () => {
    const s = await servir(), b = await navegador(); try {
      for (const tema of ['claro', 'escuro']) { const c = await contexto(b, GEO), p = await abrir(c, s.url);
        await p.evaluate(t => { document.documentElement.dataset.t = t; layers.length = 0; go('monitorar', { id: 'TD03' }); }, tema); await noCentro(c, p, 'TD03'); await clica(p, 'marcar'); await p.waitForTimeout(700);
        const r = await p.evaluate(() => { const lum = (r, g, b) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
          const rgb = s => s.match(/[\d.]+/g).map(Number); const fundo = e => { while (e) { const k = rgb(getComputedStyle(e).backgroundColor); if (k.length < 4 || k[3] > .9) return k; e = e.parentElement; } return [255, 255, 255]; };
          const e = [...document.querySelectorAll('#pf *')].find(x => x.childNodes.length === 1 && x.textContent.trim() === 'folhas nesta planta'); const cs = getComputedStyle(e), a = rgb(cs.color), k = fundo(e), L1 = lum(...a), L2 = lum(...k);
          return { px: cs.fontSize, c: (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05) }; });
        confere(r.px === '14px' && r.c > 7, tema + ': ' + r.px + ', contraste ' + r.c.toFixed(1)); confere(!p.erros.length, p.erros.join(' | ')); await c.close(); }
    } finally { await b.close(); s.fechar(); }
  }),
];
