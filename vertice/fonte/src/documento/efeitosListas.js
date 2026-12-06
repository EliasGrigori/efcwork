/* Vértice Docs · Documento (v0.6.158, 0.7.7e): as listas do Gradiente e dos Efeitos de Forma (as galerias da faixa e o XML usam). */
export const DIRECOES = [
  ['diagBaixoDir', 'Linear Diagonal: Superior Esquerdo para Inferior Direito', 45], ['baixo', 'Linear para Baixo', 90], ['diagBaixoEsq', 'Linear Diagonal: Superior Direito para Inferior Esquerdo', 135],
  ['direita', 'Linear à Direita', 0], ['centro', 'Do Centro', null], ['esquerda', 'Linear à Esquerda', 180],
  ['diagCimaDir', 'Linear Diagonal: Inferior Esquerdo para Superior Direito', 315], ['cima', 'Linear para Cima', 270], ['diagCimaEsq', 'Linear Diagonal: Inferior Direito para Superior Esquerdo', 225],
];
/* [k, nome, tipo, distância (pt), direção (graus, como o Word: 0 = direita, 90 = para baixo), desfoque (pt)] */
export const SOMBRAS = [
  ['extBaixoDir', 'Deslocamento: Inferior Direito', 'ext', 3, 45, 4], ['extBaixo', 'Deslocamento: Inferior', 'ext', 3, 90, 4], ['extBaixoEsq', 'Deslocamento: Inferior Esquerdo', 'ext', 3, 135, 4],
  ['extDir', 'Deslocamento: Direita', 'ext', 3, 0, 4], ['extCentro', 'Deslocamento: Centro', 'ext', 0, 0, 5], ['extEsq', 'Deslocamento: Esquerda', 'ext', 3, 180, 4],
  ['extCimaDir', 'Deslocamento: Superior Direito', 'ext', 3, 315, 4], ['extCima', 'Deslocamento: Superior', 'ext', 3, 270, 4], ['extCimaEsq', 'Deslocamento: Superior Esquerdo', 'ext', 3, 225, 4],
  ['intCimaEsq', 'Interna: Superior Esquerdo', 'int', 4, 45, 5], ['intCima', 'Interna: Superior', 'int', 4, 90, 5], ['intCimaDir', 'Interna: Superior Direito', 'int', 4, 135, 5],
  ['intEsq', 'Interna: Esquerda', 'int', 4, 0, 5], ['intCentro', 'Interna: Centro', 'int', 0, 0, 9], ['intDir', 'Interna: Direita', 'int', 4, 180, 5],
  ['intBaixoEsq', 'Interna: Inferior Esquerdo', 'int', 4, 315, 5], ['intBaixo', 'Interna: Inferior', 'int', 4, 270, 5], ['intBaixoDir', 'Interna: Inferior Direito', 'int', 4, 225, 5],
];
export const CORES_BRILHO = [['4472C4', 'Azul'], ['ED7D31', 'Laranja'], ['A5A5A5', 'Cinza'], ['FFC000', 'Ouro'], ['5B9BD5', 'Azul-claro'], ['70AD47', 'Verde']];
export const TAMANHOS_BRILHO = [5, 8, 11, 18];
/* [k, nome, largura (pt), altura (pt)]: os 12 biséis do Word */
export const BISEIS = [
  ['circle', 'Círculo', 6, 6], ['relaxedInset', 'Embutido Suave', 6, 6], ['cross', 'Cruzado', 6, 6], ['coolSlant', 'Inclinação Fria', 6, 6],
  ['angle', 'Ângulo', 6, 6], ['softRound', 'Arredondado Suave', 6, 6], ['convex', 'Convexo', 6, 6], ['slope', 'Declive', 6, 6],
  ['divot', 'Cavidade', 6, 6], ['riblet', 'Ondulado', 6, 6], ['hardEdge', 'Borda Rígida', 6, 6], ['artDeco', 'Art Déco', 6, 6],
];
