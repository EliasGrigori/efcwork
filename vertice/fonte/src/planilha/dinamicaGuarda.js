/* Vértice Docs v0.6.226 (0.8.23) — Tabela dinâmica: o pouco que a Planilha precisa sempre à mão.
   O resto (contas e painel) só é carregado quando a aba tem uma tabela dinâmica (dinamica.js e dinamicaUi.jsx).
   Onde fica: aba.din = { src, lin, col, val, fil, op, area, larg, tit } (uma por aba; ver dinamica.js). */
import { chave, lerChave, dentro } from './ref.js';
import { mesmoValor } from './dinamicaIgual.js';

export const AVISO_DIN = 'Estas células são o resumo da tabela dinâmica e não dá para digitar nelas. Mude a lista de origem ou os campos do painel.';
export const naDinamica = (aba, l, c) => !!(aba && aba.din && aba.din.area && dentro(aba.din.area, l, c));

/** As mudanças mexem no conteúdo do resumo? Devolve null (pode) ou o aviso. Cor e formato podem; valor e fórmula não. */
export function bloqueioDaDinamica(c, mud) {
  for (const caminho of Object.keys(mud)) {
    const m = /^conteudo\.abas\.([^.]+)\.cel(?:\.(.+))?$/.exec(caminho);
    if (!m) continue;
    const aba = c.abas[m[1]], f = aba && aba.din && aba.din.area;
    if (!f) continue;
    if (m[2]) {
      const p = lerChave(m[2]);
      if (p && dentro(f, p.l, p.c) && !mesmoValor(aba.cel[m[2]], mud[caminho])) return AVISO_DIN;
      continue;
    }
    const novo = mud[caminho] || {};
    for (let l = f.l1; l <= f.l2; l++) for (let cc = f.c1; cc <= f.c2; cc++) { const k = chave(l, cc); if (aba.cel[k] !== novo[k] && !mesmoValor(aba.cel[k], novo[k])) return AVISO_DIN; }
  }
  return null;
}
/** Quantas tabelas dinâmicas feitas aqui a planilha tem (o aviso ao salvar como Excel). */
export const quantasDinamicas = (c) => c.ordem.filter((id) => c.abas[id].din && c.abas[id].din.area).length;
