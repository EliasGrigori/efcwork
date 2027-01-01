/* v0.6.322 (tolerância: 4 px para o lado e 10 px para baixo, porque a borda da tabela é arredondada em cada zoom): compara a tela do Documento com as folhas de imprimir: cada palavra na mesma folha e no mesmo lugar.
   → 'ok N' ou 'DIF x faltam, y longe de N (o pior)' ou 'FOLHAS a x b' */
export async function compararTelaPapel(p, comando) {
  await p.evaluate(() => {
    window.__r = null; window.print = () => { try { window.__r = window.__cmp(); } catch (e) { window.__r = 'ERRO ' + e.stack.slice(0, 300); } }; window.__cmp = () => { const raiz = document.querySelector('.dc-imprimir'), css = raiz.style.cssText; raiz.style.setProperty('display', 'block', 'important'); raiz.style.position = 'absolute'; raiz.style.left = '0'; raiz.style.top = '0'; 
      const pega = (cont, folhas, fora) => { const w = document.createTreeWalker(cont, 4), out = [], rg = document.createRange(); let n; while ((n = w.nextNode())) { if (!n.data.trim() || n.parentElement.closest(fora)) continue; const re = /[^\s\u200b]{3,}/g; let m; while ((m = re.exec(n.data))) { rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length); const q = rg.getClientRects()[0]; if (!q || !q.width) continue; const k = folhas.findIndex((g) => q.top + q.height / 2 >= g.top && q.top + q.height / 2 < g.bottom); let v = n.parentElement, some = false; for (; v && v !== cont; v = v.parentElement) { const cs = getComputedStyle(v); if (cs.overflow !== 'visible') { const g = v.getBoundingClientRect(); if (q.top + q.height / 2 < g.top || q.top + q.height / 2 > g.bottom || q.left + q.width / 2 < g.left || q.left + q.width / 2 > g.right) some = true; } } if (k >= 0) out.push({ t: m[0], k, x: q.left - folhas[k].left, y: q.top - folhas[k].top, some }); } } return out; };
  
      const fs = [...document.querySelectorAll('.dc-folha')].map((e) => e.getBoundingClientRect()), z = fs[0].width; const tela = pega(document.querySelector('.dc-texto'), fs, '.dc-vao, .dc-cortes, [data-marcador], [data-cadeia]'); const pg = [...raiz.querySelectorAll('.dc-pg')].map((e) => e.getBoundingClientRect()); const e2 = pg[0].width / z;
  
      const papel = pega(raiz, pg, '[data-marcador]').filter((x) => !x.some); raiz.style.cssText = css; if (fs.length > pg.length) return `FOLHAS ${fs.length} x ${pg.length}`;
  
      const mapa = new Map(); for (const x of papel) { const c = x.k + '|' + x.t; (mapa.get(c) || mapa.set(c, []).get(c)).push(x); } let falta = 0, longe = 0, pior = 0, ex = '', tot = 0; for (const x of tela) { tot++; const l = mapa.get(x.k + '|' + x.t); if (!l) { falta++; if (!ex) ex = 'falta ' + x.t + ' f' + (x.k + 1); continue; } const d = Math.min(...l.map((q) => Math.max(Math.abs(q.x - x.x * e2), Math.abs(q.y - x.y * e2) / 2.5))); if (d > 4) { longe++; if (window.__det) window.__det.push([x.t, x.k + 1, Math.round(x.x * e2), Math.round(x.y * e2), Math.round(l[0].x), Math.round(l[0].y)].join(' ')); if (d > pior) { pior = d; ex = `longe ${x.t} f${x.k + 1} ${Math.round(d)}px`; } } } return falta + longe ? `DIF ${falta} faltam, ${longe} longe de ${tot} (${ex})` : 'ok ' + tot; };
  });
  await comando('Imprimir'); 
  await p.waitForFunction(() => window.__r != null || document.querySelector('.janela .btn.primary'), null, { timeout: 8000 }).catch(() => {}); 
  if (await p.evaluate(() => window.__r == null)) await p.locator('.janela .btn.primary').last().click({ timeout: 4000 }); await p.waitForFunction(() => window.__r != null, null, { timeout: 15000 }); 
  return p.evaluate(() => window.__r);
}
