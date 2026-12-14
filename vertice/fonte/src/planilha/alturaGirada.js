/* Vértice Docs v0.6.197 (etapa 0.8.9, R51): texto girado (Orientação) aumenta a altura da linha sozinho, como no Excel.
   A altura que o texto precisa em pé = a sombra dele no eixo de cima a baixo, mais a folga da célula.
   rot: 1 a 90 sobe, 91 a 180 desce (90 + graus), 255 = letras uma embaixo da outra. Medidas em px (zoom 1). */
export function alturaGirada(largTexto, tamPx, rot, nLetras = 0) {
  if (!rot) return 0;
  if (rot === 255) return Math.ceil(nLetras * tamPx * 1.15 + 8);
  const ang = ((rot <= 90 ? rot : rot - 90) * Math.PI) / 180;
  return Math.ceil(Math.abs(largTexto * Math.sin(ang)) + tamPx * Math.abs(Math.cos(ang)) + 8);
}
/** Mudanças de altura (só aumenta) para as linhas da seleção. medir(l, c) devolve { larg, tam, n } do texto da célula ou null. */
export function alturasParaGirar({ abaId, faixas, rot, altAtual, medir }) {
  const mud = {};
  if (!rot) return mud;
  for (const f of faixas) {
    for (let l = f.l1; l <= Math.min(f.l2, f.l1 + 1999); l++) {
      let precisa = 0;
      for (let c = f.c1; c <= Math.min(f.c2, f.c1 + 199); c++) { const m = medir(l, c); if (m) precisa = Math.max(precisa, alturaGirada(m.larg, m.tam, rot, m.n)); }
      if (precisa > altAtual(l)) mud[`conteudo.abas.${abaId}.alt.${l}`] = Math.min(400, precisa);
    }
  }
  return mud;
}
