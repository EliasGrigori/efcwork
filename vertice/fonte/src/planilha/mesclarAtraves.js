/* Vértice Docs · Planilha (v0.6.176, 0.8.3b): Mesclar Através, como no Excel (fecha o que faltava do F121).
   Cada linha da seleção vira uma mescla própria (A1:D3 fica A1:D1, A2:D2 e A3:D3), sem mudar o alinhamento; só o valor da primeira
   célula de cada linha fica. Mesclas antigas que encostam na seleção saem, como no Mesclar e Centralizar. */
import { Lote } from './operacoes.js';
import { mescladas } from './modelo.js';
import { chave, textoFaixa } from './ref.js';

const cruza = (m, f) => !(m.l2 < f.l1 || m.l1 > f.l2 || m.c2 < f.c1 || m.c1 > f.c2);
/** as faixas de cada linha (só quando há duas colunas ou mais) */
export const linhasDaFaixa = (f) => (f.c2 > f.c1 ? Array.from({ length: f.l2 - f.l1 + 1 }, (_, i) => ({ l1: f.l1 + i, c1: f.c1, l2: f.l1 + i, c2: f.c2 })) : []);

/** alguma linha perde valor (célula preenchida fora da primeira coluna)? */
export function perdeAoMesclarAtraves(c, abaId, f) {
  const aba = c.abas[abaId];
  for (let l = f.l1; l <= f.l2; l++) for (let k = f.c1 + 1; k <= f.c2; k++) { const x = aba.cel[chave(l, k)]; if (x && (x.v !== undefined || x.f != null) && x.v !== '') return true; }
  return false;
}

export function mesclarAtraves(c, abaId, f) {
  const aba = c.abas[abaId], linhas = linhasDaFaixa(f);
  const lote = new Lote(c);
  if (!linhas.length) return lote;
  const lista = mescladas(aba).filter((m) => !cruza(m, f));
  for (const r of linhas) for (let k = r.c1 + 1; k <= r.c2; k++) {
    const ch = chave(r.l1, k), cel = aba.cel[ch];
    if (cel && (cel.v !== undefined || cel.f != null)) { const { v, f: ff, ...resto } = cel; lote.por(abaId, ch, resto); }
  }
  lote.outras[`conteudo.abas.${abaId}.mesc`] = [...lista.map((m) => m.t), ...linhas.map(textoFaixa)];
  return lote;
}
