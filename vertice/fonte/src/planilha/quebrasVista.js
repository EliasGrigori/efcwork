/* Vértice Docs v0.6.193 (etapa 0.8.8, R51): Visualização da Quebra de Página, como no Excel: a área que sai na
   impressão, onde cada página começa (traços azuis) e o número de cada página. Usa a mesma conta da impressão. */
import { paginar, normalizarImp, lerAreas } from './impressao.js';
import { areaUsada } from './imprimirLivro.js';
import { eixo, largPadrao, altPadrao } from './modelo.js';
import { MAX_COL, MAX_LIN } from './ref.js';

/** { area, lins: [linhas onde uma página nova começa], cols: [...], paginas: [{ l1, l2, c1, c2, n }] } ou null (aba vazia). */
export function quebrasDaAba(c, motor, abaId) {
  const A = c.abas[abaId];
  if (!A) return null;
  const imp = normalizarImp(A.imp);
  let areas = imp.area ? lerAreas(imp.area) : null;
  if (!areas || !areas.length) { const u = areaUsada(c, motor, abaId); areas = u ? [u] : []; }
  if (!areas.length) return null;
  if (areas.reduce((s, a) => s + (a.l2 - a.l1 + 1) * (a.c2 - a.c1 + 1), 0) > 3000000) return null;
  const ec = eixo(A.larg, A.ocC, largPadrao(A), MAX_COL), el = eixo(A.alt, A.ocL, altPadrao(A), MAX_LIN);
  const paginas = [], partes = []; /* v0.6.292: cada parte da área com as páginas dela */
  for (const area of areas) {
    const pg = paginar(imp, area, (k) => ec.tam(k), (k) => el.tam(k), {}), n0 = paginas.length;
    if (n0 + pg.paginas.length > 500) return null;
    for (const p of pg.paginas) {
      const ls = p.lins.slice(p.nRepL || 0), cs = p.cols.slice(p.nRepC || 0);
      paginas.push({ l1: ls[0] ?? area.l1, l2: ls[ls.length - 1] ?? area.l2, c1: cs[0] ?? area.c1, c2: cs[cs.length - 1] ?? area.c2, n: paginas.length + 1 });
    }
    const desta = paginas.slice(n0), ord = (f, ini) => [...new Set(desta.map(f).filter((v) => v > ini))].sort((a, b) => a - b);
    partes.push({ area, lins: ord((p) => p.l1, area.l1), cols: ord((p) => p.c1, area.c1) });
  }
  return { ...partes[0], paginas, partes };
}
