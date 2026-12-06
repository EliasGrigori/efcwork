/* Vértice Docs · Documento (v0.6.157, 0.7.7d): Layout › Números de Linha, como o Word: na margem esquerda, contínuos, reiniciando a cada
   página ou seção, contando de N em N; parágrafos de tabela e os com "Suprimir números de linha" não contam. */

/** os números da folha k: [{ y, h, n, pt }] (y do alto do corpo da folha, em pt) */
export function numerosDaFolha(res, k, cfg) {
  if (!cfg || !res || !res.folhas || !res.medidas) return [];
  const chave = JSON.stringify(cfg);
  if (!res._numLinha || res._numLinha.chave !== chave) res._numLinha = { chave, folhas: calcular(res, cfg) };
  return res._numLinha.folhas[k] || [];
}
function calcular(res, cfg) {
  const porBloco = new Map(res.medidas.map((m) => [m.i, m]));
  let n = cfg.inicio - 1;
  return res.folhas.map((fl) => {
    if (cfg.modo === 'pagina') n = cfg.inicio - 1;
    const out = [];
    for (const ped of fl) {
      const m = porBloco.get(ped.bloco);
      if (!m || m.tipo !== 'p' || (m.f && m.f.semNumLinha) || m.capitular) continue;
      const base = m.linhas[ped.de] ? m.linhas[ped.de].topo : 0;
      for (let i = ped.de; i < ped.ate && i < m.linhas.length; i++) {
        n++;
        if (cfg.contar > 1 && n % cfg.contar !== 0) continue;
        out.push({ y: (ped.y || 0) + m.linhas[i].topo - base, h: m.linhas[i].altura, n, pt: (m.r && m.r.pt) || 11 });
      }
    }
    return out;
  });
}
/** os números desenhados na folha (divs posicionados), para a tela e a impressão */
export function desenharNumeros(doc, lista, pag, topo, cfg) {
  const frag = doc.createDocumentFragment();
  for (const x of lista) {
    const d = doc.createElement('div'); d.className = 'dc-num-linha'; d.textContent = String(x.n);
    d.style.cssText = `position:absolute;right:${pag.largura - pag.esq + (cfg && cfg.distancia ? cfg.distancia : 18)}pt;top:${topo + x.y}pt;height:${x.h}pt;line-height:${x.h}pt;font:${x.pt}pt Calibri,Carlito,"EFC Carlito",sans-serif;color:#000;text-align:right;white-space:nowrap;pointer-events:none`;
    frag.appendChild(d);
  }
  return frag;
}
