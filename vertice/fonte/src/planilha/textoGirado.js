/* Vértice Docs v0.6.328 (D-316): onde fica o texto girado (Orientação) dentro da célula, na tela e no papel.
   rot do Excel: 1 a 90 sobe, 91 a 180 desce (90 + graus), 255 = letras em pé, uma embaixo da outra.
   Antes a tela punha sempre no meio (sem olhar o alinhamento) e o papel nem girava. */

/** As medidas vêm na unidade de quem chama. lg(t) = largura do texto; quebrar(t, larg) = linhas (texto em pé com Quebrar Texto).
    Devolve { ang (graus, sentido do relógio), cx, cy, linhas: [{ t, x, y }] (a partir do centro, na linha de base), solto (pode passar para os lados) } */
export function lugarGirado({ texto, rot, al, av, x, y, w, h, tam, pad, lg, quebrar }) {
  const meioV = av === 'm' || av === 'c', topo = av === 't', alt = tam * 1.25;
  if (rot === 255) {
    const ls = [...texto], n = tam * 1.15, tot = ls.length * n, x0 = al === 'e' ? x + pad + tam * 0.35 : al === 'd' ? x + w - pad - tam * 0.35 : x + w / 2;
    const cy = topo ? y + pad + tot / 2 : meioV ? y + h / 2 : Math.max(y + pad + tot / 2, y + h - pad - tot / 2);
    return { ang: 0, cx: x0, cy, linhas: ls.map((t, i) => ({ t, x: 0, y: -tot / 2 + n * i + tam * 0.9, meio: true })) };
  }
  const g = rot <= 90 ? rot : 90 - rot, ang = -g, r = (ang * Math.PI) / 180, cos = Math.cos(r), sen = Math.sin(r), pe = Math.abs(g) === 90, lado = al || (pe === g > 0 ? 'd' : 'e');
  const ls = pe && quebrar ? quebrar(texto, h - 2 * pad) : [texto], L = ls.map(lg), lar = Math.max(0, ...L), T = ls.length * alt, bh = lar * Math.abs(sen) + T * Math.abs(cos);
  const vao = Math.max(0, h - 2 * pad - bh), sobe = vao * (topo ? 1 : meioV || (pe && vao <= tam * 0.6) ? 0.5 : 0); /* linha na altura do texto: a folga fica igual em cima e embaixo */
  const pos = (i) => { const sob = lar - L[i], k = !pe ? 0 : meioV ? 0.5 : topo === g > 0 ? 1 : 0; return { t: ls[i], x: -lar / 2 + sob * k, y: -T / 2 + alt * i + (alt - tam) / 2 + tam * 0.85 }; };
  if (pe) { const bw = T; return { ang, cx: lado === 'e' ? x + pad + bw / 2 : lado === 'd' ? x + w - pad - bw / 2 : x + w / 2, cy: y + h - pad - bh / 2 - sobe, linhas: ls.map((_, i) => pos(i)) }; }
  /* inclinado: a ponta de baixo do texto fica no pé da célula, no lado do alinhamento, e o resto avança para o lado, como no Excel */
  const px = lado === 'e' ? x + pad + T * 0.3 : lado === 'd' ? x + w - pad - T * 0.3 : x + w / 2, py = y + h - pad - T * 0.15 * Math.abs(cos) - sobe, m = g > 0 ? lar / 2 : -lar / 2, v = -tam * 0.35;
  return { ang, cx: px + m * cos - v * sen, cy: py + m * sen + v * cos, linhas: [pos(0)], solto: true };
}
