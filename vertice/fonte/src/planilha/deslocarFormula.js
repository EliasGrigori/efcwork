/* Vértice Docs · Planilha (v0.6.175, 0.8.3a): inserir linhas sem montar a árvore de cada fórmula.
   Numa planilha de 30 mil linhas com 3 fórmulas por linha, reescrever todas pela árvore levava quase 1 s a cada linha inserida.
   Para a fórmula simples da própria aba (sem texto entre aspas, outra aba, tabela, linhas inteiras como 5:5, área derramada ou
   matriz), o número de linha de cada referência que fica na linha inserida ou abaixo anda n, direto no texto; o resto continua
   pela árvore (ajustarEstrutura). O resultado é o mesmo (o teste compara as duas). Excluir e colunas continuam pela árvore. */
import { MAX_LIN } from './ref.js';

const NAO = /["'![\]#{}]|(^|[^A-Za-z0-9$_.])\$?\d+:\$?\d/;
/* referência: letras da coluna (com $) e número da linha (com $), sem letra, número, ponto ou _ antes, e sem ( ou letra depois */
const REF = /(^|[^A-Za-z0-9_.$])(\$?[A-Za-z]{1,3}\$?)(\d+)(?![A-Za-z0-9_(.])/g;

/** a fórmula (texto guardado, em inglês) com as linhas a partir de i (0 = linha 1) andando n; null = usar a árvore */
export function inserirLinhasNoTexto(f, i, n) {
  if (n <= 0 || NAO.test(f)) return null;
  let fora = false;
  const out = f.replace(REF, (m, antes, col, lin) => {
    const y = Number(lin) - 1;
    if (y < i) return m;
    if (y + n >= MAX_LIN) { fora = true; return m; }
    return antes + col + (y + n + 1);
  });
  return fora ? null : out;
}
