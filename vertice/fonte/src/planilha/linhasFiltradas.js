/* Vértice Docs v0.6.97 (varredura CQ de 01/12): duas contas do jeito do Excel quando há filtro.
   1) Listras da tabela seguem as linhas que aparecem: a 1ª visível listrada, a 2ª não, a 3ª sim... (antes: pela linha da planilha,
      então duas linhas listradas podiam ficar juntas depois de filtrar).
   2) Números das linhas filtradas em azul: as linhas de dados de um filtro com critério (o da aba e o de cada tabela). */
import { faixaDoFiltro } from './dados.js';

const temCriterio = (f) => !!(f && f.cr && Object.keys(f.cr).length);

/* paridade de cada linha de dados da tabela contando só as visíveis: 0 = listrada, 1 = sem listra, -1 = escondida.
   Guardada por objeto de linhas escondidas (aba.ocL muda de objeto a cada mudança) e por tabela. */
const cacheParidade = new WeakMap();
export function paridadeVisivel(t, ocL) {
  if (!ocL) return null;
  let porTabela = cacheParidade.get(ocL);
  if (!porTabela) { porTabela = new WeakMap(); cacheParidade.set(ocL, porTabela); }
  let p = porTabela.get(t);
  if (p) return p;
  const d0 = t.l1 + (t.cab ? 1 : 0), dN = t.l2 - (t.tot ? 1 : 0);
  p = new Int8Array(Math.max(0, dN - d0 + 1));
  let k = 0;
  for (let l = d0; l <= dN; l++) { if (ocL[l]) p[l - d0] = -1; else { p[l - d0] = k % 2; k++; } }
  porTabela.set(t, p);
  return p;
}

/** A linha de dados l da tabela leva a listra de linha? (com ocL: só as visíveis contam) */
export function listraDeLinha(t, l, ocL) {
  const d0 = t.l1 + (t.cab ? 1 : 0);
  const p = paridadeVisivel(t, ocL);
  return p ? p[l - d0] === 0 : (l - d0) % 2 === 0;
}

/** Faixas de linhas de dados com filtro ligado e com critério: [{ l1, l2 }]. */
export function faixasFiltradas(aba, tabelas) {
  const out = [];
  if (aba && temCriterio(aba.fil)) { const f = faixaDoFiltro(aba.fil); if (f) out.push({ l1: f.l1 + 1, l2: f.l2 }); }
  if (aba && aba.filA && aba.ocF) { const f = faixaDoFiltro({ fx: aba.filA }); if (f) out.push({ l1: f.l1 + 1, l2: f.l2 }); } /* v0.6.331: Filtro Avançado */
  for (const t of tabelas || []) if (temCriterio(t.fil)) out.push({ l1: t.l1 + (t.cab ? 1 : 0), l2: t.l2 - (t.tot ? 1 : 0) });
  return out;
}

/** Azul dos números das linhas filtradas: o do Excel na grade clara; mais claro na grade escura (Área de trabalho escura). */
export function corDoFiltro(fundo) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(fundo || '').trim());
  if (!m) return '#1a5bd6';
  const n = parseInt(m[1], 16), lum = (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
  return lum < 0.45 ? '#7fb0ff' : '#1a5bd6';
}
