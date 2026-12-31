/* Vértice Docs · v0.6.307: a cor em palavras (comparar planilhas, proposta de revisão). "#c00000" → "vermelho". */
export function nomeDaCor(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return 'cor';
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (d < 0.06) return l > 0.97 ? 'branco' : l > 0.72 ? 'cinza claro' : l > 0.35 ? 'cinza' : l > 0.08 ? 'cinza escuro' : 'preto';
  let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360;
  if (h >= 12 && h < 45 && l < 0.36) return 'marrom';
  const n = h < 12 || h >= 345 ? 'vermelho' : h < 42 ? 'laranja' : h < 68 ? 'amarelo' : h < 165 ? 'verde' : h < 195 ? 'turquesa' : h < 255 ? 'azul' : h < 292 ? 'roxo' : 'rosa';
  return n + (l > 0.76 ? ' claro' : l < 0.28 ? ' escuro' : '');
}
const FEM = { branco: 'branca', preto: 'preta', vermelho: 'vermelha', amarelo: 'amarela', roxo: 'roxa', escuro: 'escura', claro: 'clara' };
/** no feminino: "letra preta" */
export const nomeDaCorF = (hex) => nomeDaCor(hex).split(' ').map((x) => FEM[x] || x).join(' ');
