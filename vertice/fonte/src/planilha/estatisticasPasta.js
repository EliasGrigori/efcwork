/* Vértice Docs v0.6.197 (etapa 0.8.9, R51): Revisão › Estatísticas da Pasta de Trabalho, como no Excel 365:
   da planilha atual (Fim da planilha, células com dados, tabelas, fórmulas, gráficos, imagens, formas, comentários)
   e da pasta inteira (planilhas, as mesmas contas somadas e os nomes definidos). Sem tela: dá para testar. */
import { lerChave, letraCol } from './ref.js';

function daAba(c, id) {
  const aba = c.abas[id] || { cel: {} };
  let dados = 0, formulas = 0, lMax = -1, cMax = -1;
  for (const [k, cel] of Object.entries(aba.cel || {})) {
    if (!cel || (cel.v === undefined && cel.f == null)) continue;
    dados++; if (cel.f != null) formulas++;
    const p = lerChave(k); if (p) { lMax = Math.max(lMax, p.l); cMax = Math.max(cMax, p.c); }
  }
  const objs = aba.objs || [];
  const conta = (t) => objs.filter((o) => o && o.tipo === t).length;
  return {
    fim: lMax < 0 ? 'A1' : letraCol(cMax) + (lMax + 1),
    dados, formulas,
    tabelas: Object.values(c.tabelas || {}).filter((t) => t && t.aba === id).length,
    graficos: conta('grafico'), imagens: conta('imagem'), formas: conta('forma'),
    comentarios: Object.keys(aba.com || {}).length,
  };
}
export function estatisticasPasta(c, abaId) {
  const atual = daAba(c, abaId);
  const todas = (c.ordem || Object.keys(c.abas)).map((id) => daAba(c, id));
  const soma = (k) => todas.reduce((n, x) => n + x[k], 0);
  return {
    atual,
    pasta: { planilhas: todas.length, dados: soma('dados'), formulas: soma('formulas'), tabelas: soma('tabelas'), graficos: soma('graficos'), imagens: soma('imagens'), formas: soma('formas'), comentarios: soma('comentarios'), nomes: Object.keys(c.nomes || {}).length },
  };
}
export const LINHAS_ATUAL = [['fim', 'Fim da planilha'], ['dados', 'Células com dados'], ['tabelas', 'Tabelas'], ['formulas', 'Fórmulas'], ['graficos', 'Gráficos'], ['imagens', 'Imagens'], ['formas', 'Formas'], ['comentarios', 'Comentários']];
export const LINHAS_PASTA = [['planilhas', 'Planilhas'], ['dados', 'Células com dados'], ['tabelas', 'Tabelas'], ['formulas', 'Fórmulas'], ['graficos', 'Gráficos'], ['imagens', 'Imagens'], ['formas', 'Formas'], ['comentarios', 'Comentários'], ['nomes', 'Nomes definidos']];
