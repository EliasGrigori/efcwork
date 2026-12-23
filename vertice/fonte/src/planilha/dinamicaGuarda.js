/* Vértice Docs v0.6.226 (0.8.23) — Tabela dinâmica: o pouco que a Planilha precisa sempre à mão.
   O resto (contas e painel) só é carregado quando a aba tem uma tabela dinâmica (dinamica.js e dinamicaUi.jsx).
   Onde fica: aba.din = { src, lin, col, val, fil, op, area, larg, tit } (ver dinamica.js; as outras da mesma aba em aba.dins). */
import { chave, lerChave, dentro } from './ref.js';
import { mesmoValor } from './dinamicaIgual.js';
import { dinsDaAba, refDaCelula } from './dinamicasVarias.js'; /* v0.6.233: mais de uma na mesma aba (aba.dins) */

export const AVISO_DIN = 'Estas células são o resumo da tabela dinâmica e não dá para digitar nelas. Mude a lista de origem ou os campos do painel.';
export const naDinamica = (aba, l, c) => !!refDaCelula(aba, 'x', l, c);

/** As mudanças mexem no conteúdo do resumo? Devolve null (pode) ou o aviso. Cor e formato podem; valor e fórmula não. */
export function bloqueioDaDinamica(c, mud) {
  for (const caminho of Object.keys(mud)) {
    const m = /^conteudo\.abas\.([^.]+)\.cel(?:\.(.+))?$/.exec(caminho);
    if (!m) continue;
    const aba = c.abas[m[1]], dins = dinsDaAba(aba).filter((d) => d.area);
    if (!dins.length) continue;
    if (m[2]) {
      const p = lerChave(m[2]);
      if (p && dins.some((d) => dentro(d.area, p.l, p.c)) && !mesmoValor(aba.cel[m[2]], mud[caminho])) return AVISO_DIN;
      continue;
    }
    for (const d of dins) { const f = d.area;
    /* linhas ou colunas inseridas ou tiradas antes do resumo: ele anda inteiro (operacoes.js muda a área junto) */
    const nd = d.k ? (mud[`conteudo.abas.${m[1]}.dins`] || []).find((x) => x.k === d.k) : mud[`conteudo.abas.${m[1]}.din`], a = (nd && nd.area) || f, dl = a.l1 - f.l1, dc = a.c1 - f.c1;
    const novo = mud[caminho] || {};
    for (let l = f.l1; l <= f.l2; l++) for (let cc = f.c1; cc <= f.c2; cc++) { const k = chave(l, cc), k2 = dl || dc ? chave(l + dl, cc + dc) : k; if (aba.cel[k] !== novo[k2] && !mesmoValor(aba.cel[k], novo[k2])) return AVISO_DIN; }
    }
  }
  return null;
}
/** Quantas tabelas dinâmicas feitas aqui a planilha tem (o aviso ao salvar como Excel). */
export const quantasDinamicas = (c) => c.ordem.reduce((n, id) => n + dinsDaAba(c.abas[id]).filter((d) => d.area).length, 0);
