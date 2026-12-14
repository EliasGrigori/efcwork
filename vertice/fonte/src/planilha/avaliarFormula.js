/* Vértice Docs v0.6.196 (etapa 0.8.9, R51): Avaliar Fórmula, como no Excel: a mesma fórmula com o valor de cada célula
   no lugar do endereço. formula: texto pt-BR sem "="; valorDe(ref) devolve o texto do valor (ou null para deixar como está).
   Faixas (A1:B3) ficam como estão; texto entre aspas não é mexido; endereço com aba ('Aba 1'!B2) e com $ também vira valor. */
const REF = /((?:'[^']+'|[A-Za-zÀ-ú_][\wÀ-ú.]*)!)?\$?[A-Z]{1,3}\$?\d+(?::\$?[A-Z]{1,3}\$?\d+)?(?![\w(])/g;
export function trocarRefsPorValores(formula, valorDe) {
  return String(formula).split(/("(?:[^"]|"")*")/).map((parte, i) => (i % 2 ? parte : parte.replace(REF, (m) => {
    if (m.includes(':')) return m;
    const v = valorDe(m);
    return v == null ? m : v;
  }))).join('');
}
