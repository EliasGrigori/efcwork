/* Vértice Docs v0.6.193 (etapa 0.8.8, R51): Visualização da Quebra de Página, como no Excel: a área que sai na
   impressão, onde cada página começa (traços azuis) e o número de cada página. Usa a mesma conta da impressão. */
import { paginar, normalizarImp, lerIntervalo } from './impressao.js';
import { lerEndereco, normalFaixa } from './ref.js';
import { areaUsada } from './imprimirLivro.js';
import { eixo, largPadrao, altPadrao } from './modelo.js';
import { MAX_COL, MAX_LIN } from './ref.js';

/** { area, lins: [linhas onde uma página nova começa], cols: [...], paginas: [{ l1, l2, c1, c2, n }] } ou null (aba vazia). */
export function quebrasDaAba(c, motor, abaId) {
  const A = c.abas[abaId];
  if (!A) return null;
  const imp = normalizarImp(A.imp);
  let area = null;
  if (imp.area) { const f = lerEndereco(imp.area); if (f) area = normalFaixa(f); }
  if (!area) area = areaUsada(c, motor, abaId);
  if (!area) return null;
  if ((area.l2 - area.l1 + 1) * (area.c2 - area.c1 + 1) > 3000000) return null;
  const ec = eixo(A.larg, A.ocC, largPadrao(A), MAX_COL), el = eixo(A.alt, A.ocL, altPadrao(A), MAX_LIN);
  const pg = paginar(imp, area, (k) => ec.tam(k), (k) => el.tam(k), {});
  if (pg.paginas.length > 500) return null;
  const titL = lerIntervalo(imp.titLin, 'l'), titC = lerIntervalo(imp.titCol, 'c');
  const proprios = (lista, nRep) => lista.slice(nRep || 0);
  const paginas = pg.paginas.map((p, n) => {
    const ls = proprios(p.lins, p.nRepL), cs = proprios(p.cols, p.nRepC);
    return { l1: ls[0] ?? area.l1, l2: ls[ls.length - 1] ?? area.l2, c1: cs[0] ?? area.c1, c2: cs[cs.length - 1] ?? area.c2, n: n + 1 };
  });
  const lins = [...new Set(paginas.map((p) => p.l1).filter((l) => l > area.l1))].sort((a, b) => a - b);
  const cols = [...new Set(paginas.map((p) => p.c1).filter((x) => x > area.c1))].sort((a, b) => a - b);
  void titL; void titC;
  return { area, lins, cols, paginas };
}
