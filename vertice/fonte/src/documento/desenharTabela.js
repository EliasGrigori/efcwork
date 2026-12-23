/* Vértice Docs · Documento (v0.6.125, 0.7.1i): Layout da Tabela › Desenhar Tabela e Borracha, como no Word, na forma simples:
   o Lápis divide a célula com um traço (deitado: duas linhas; em pé: duas colunas) e a Borracha junta a célula com a vizinha do lado clicado.
   Só contas, sem o ProseMirror nem a tela (testável sem navegador). */

/** o lado da célula mais perto do ponto, em proporção da célula (numa célula baixa e larga o toque perto do canto ainda acha o lado) */
export function ladoMaisPerto(r, x, y) {
  const d = { superior: (y - r.top) / r.height, inferior: (r.bottom - y) / r.height, esquerda: (x - r.left) / r.width, direita: (r.right - x) / r.width };
  return Object.keys(d).sort((a, b) => d[a] - d[b])[0];
}

/** o ponto logo do outro lado da borda (para achar a célula vizinha) */
export function alemDaBorda(r, lado, x, y, folga = 4) {
  if (lado === 'superior') return { x, y: r.top - folga };
  if (lado === 'inferior') return { x, y: r.bottom + folga };
  if (lado === 'esquerda') return { x: r.left - folga, y };
  return { x: r.right + folga, y };
}

/** o traço do Lápis dentro da célula (r: o retângulo dela; de e ate: os pontos) vira divisão "colunasxlinhas":
    deitado e com pelo menos metade da largura: 1x2 (duas linhas); em pé e com pelo menos metade da altura (ou 16 px): 2x1 (duas colunas).
    Traço curto ou torto demais (entre 30 e 60 graus): null, nada muda. A linha nova fica no meio da célula (como Dividir Células). */
export function divisaoDoTraco(r, de, ate) {
  const dx = Math.abs(ate.x - de.x), dy = Math.abs(ate.y - de.y);
  if (Math.hypot(dx, dy) < 4) return null; /* clique (no celular a folha fica pequena: uma célula pode ter 9 px de altura) */
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  if (ang <= 30 && dx >= r.width * 0.5) return '1x2';
  if (ang >= 60 && dy >= Math.min(r.height * 0.5, 16)) return '2x1';
  return null;
}

/* ---------- v0.6.207 (0.8.13a): Desenhar Tabela de verdade, como no Word ---------- */
/** o traço reto: em pé (eixo 'x', divide colunas no x do traço) ou deitado (eixo 'y', divide linhas no y); torto ou curto demais: null */
export function tracoReto(de, ate, minimo = 12) {
  const dx = Math.abs(ate.x - de.x), dy = Math.abs(ate.y - de.y);
  if (Math.hypot(dx, dy) < minimo) return null;
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  if (ang <= 30) return { eixo: 'y', y: (de.y + ate.y) / 2, de: Math.min(de.x, ate.x), ate: Math.max(de.x, ate.x) };
  if (ang >= 60) return { eixo: 'x', x: (de.x + ate.x) / 2, de: Math.min(de.y, ate.y), ate: Math.max(de.y, ate.y) };
  return null;
}
/** as células da tabela que o traço cruza por pelo menos metade (deitado: da largura; em pé: da altura, ou 16 px), na ordem do traço.
    acharEm(x, y): a célula da tela naquele ponto (document.elementFromPoint), para testar sem navegador */
export function celulasCruzadas(t, tabela, acharEm, passo = 4) {
  const cob = new Map();
  for (let p = t.de; p <= t.ate; p += passo) {
    const el = t.eixo === 'x' ? acharEm(t.x, p) : acharEm(p, t.y), td = el && el.closest && el.closest('td');
    if (!td || td.closest('table') !== tabela) continue;
    cob.set(td, (cob.get(td) || 0) + passo);
  }
  return [...cob].filter(([td, n]) => { const r = td.getBoundingClientRect(); return t.eixo === 'y' ? n >= r.width * 0.5 : n >= Math.min(r.height * 0.5, 16); }).map(([td]) => td);
}
/** v0.6.236: dentro de uma célula, o arrasto que não é um traço que divide (torto, ou que não chega à metade da célula) desenha uma tabela
    dentro dela, como no Word: o retângulo { left, top, width, height } dentro do texto da célula, ou null se é pequeno ou sai dela */
export function retanguloNaCelula(r, de, ate) {
  const x = { left: Math.min(de.x, ate.x), top: Math.min(de.y, ate.y), width: Math.abs(ate.x - de.x), height: Math.abs(ate.y - de.y) };
  return x.width >= 24 && x.height >= 10 && x.left >= r.left - 2 && x.left + x.width <= r.right + 2 && x.top >= r.top - 2 && de.y <= r.bottom && de.y >= r.top ? x : null;
}
/** o retângulo na tela enquanto o Lápis arrasta dentro da célula; null tira */
export function mostrarRetangulo(q) {
  let el = document.querySelector('.dc-ret-lapis'); if (!q) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); document.body.appendChild(el); }
  el.className = 'dc-ret-lapis vale'; el.style.cssText = `left:${q.left}px;top:${q.top}px;width:${q.width}px;height:${q.height}px`;
}
/** o traço na tela enquanto o Lápis arrasta: reto e azul quando já vale */
export function mostrarTraco(de, ate) {
  if (typeof document === 'undefined') return;
  let el = document.querySelector('.dc-traco-lapis');
  if (!ate) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); document.body.appendChild(el); }
  const t = tracoReto(de, ate), dx = ate.x - de.x, dy = ate.y - de.y;
  el.className = 'dc-traco-lapis' + (t ? ' vale' : '');
  el.style.cssText = t && t.eixo === 'y' ? `left:${t.de}px;top:${t.y}px;width:${t.ate - t.de}px`
    : t ? `left:${t.x}px;top:${t.de}px;width:${t.ate - t.de}px;transform:rotate(90deg)`
      : `left:${de.x}px;top:${de.y}px;width:${Math.hypot(dx, dy)}px;transform:rotate(${Math.atan2(dy, dx)}rad)`;
}
/** fora de uma tabela, o Lápis desenha o retângulo da tabela nova (como no Word); aoSoltar(ret) com { left, top, width, height } da tela */
export function desenharRetangulo(ev, aoSoltar) {
  const de = { x: ev.clientX, y: ev.clientY };
  const el = document.createElement('div'); el.className = 'dc-ret-lapis'; document.body.appendChild(el);
  const ret = (e) => ({ left: Math.min(de.x, e.clientX), top: Math.min(de.y, e.clientY), width: Math.abs(e.clientX - de.x), height: Math.abs(e.clientY - de.y) });
  const mover = (e) => { const r = ret(e); el.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; el.classList.toggle('vale', r.width >= 24 && r.height >= 10); };
  const soltar = (e) => {
    removeEventListener('pointermove', mover); removeEventListener('pointerup', soltar); removeEventListener('pointercancel', soltar); el.remove();
    const r = ret(e);
    if (e.type !== 'pointercancel' && r.width >= 24 && r.height >= 10) aoSoltar(r);
  };
  addEventListener('pointermove', mover); addEventListener('pointerup', soltar); addEventListener('pointercancel', soltar);
}
/** a tabela de uma célula do tamanho desenhado: largura e recuo em twips, altura da linha em twips (pelo menos) */
export function tabelaDesenhadaXml(larguraTw, alturaTw, recuoTw, estilo) {
  const w = Math.max(300, Math.round(larguraTw)), h = Math.max(200, Math.round(alturaTw)), ind = Math.max(0, Math.round(recuoTw));
  return `<w:tbl><w:tblPr>${estilo ? `<w:tblStyle w:val="${estilo}"/>` : ''}<w:tblW w:w="${w}" w:type="dxa"/>${ind ? `<w:tblInd w:w="${ind}" w:type="dxa"/>` : ''}<w:tblLayout w:type="fixed"/>`
    + '<w:tblLook w:val="04A0" w:firstRow="1" w:lastRow="0" w:firstColumn="1" w:lastColumn="0" w:noHBand="0" w:noVBand="1"/></w:tblPr>'
    + `<w:tblGrid><w:gridCol w:w="${w}"/></w:tblGrid><w:tr><w:trPr><w:trHeight w:val="${h}"/></w:trPr><w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/></w:tcPr><w:p/></w:tc></w:tr></w:tbl>`;
}
