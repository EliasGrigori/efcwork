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
