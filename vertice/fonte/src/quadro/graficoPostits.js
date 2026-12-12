/* Vértice Docs v0.6.188 (0.8.6c) · gráfico contado dos próprios post-its do quadro (ex.: tarefas por coluna do Kanban).
   A conta é feita na hora (o gráfico muda sozinho quando um post-it muda de coluna, de cor, de etiqueta ou é marcado como feito).
   Parte sem tela (testada no node). */
import { listaItens, porColuna, CORES } from './modelo.js';
import { etiquetasDe } from './etiquetas.js';
import { concluida, vencida, hojeISO } from './tarefa.js';

export const CONTAS_Q = [['coluna', 'Coluna do Kanban'], ['cor', 'Cor do post-it'], ['etiqueta', 'Etiqueta'], ['situacao', 'Situação (feito, vencido, a fazer)']];

/** a tabelinha [['', 'Post-its'], [categoria, n], ...] contada agora */
export function gradeDosPostits(c, por = 'coluna', hoje = hojeISO()) {
  const postits = listaItens(c).filter((i) => i.tipo === 'postit');
  const linhas = [];
  if (por === 'coluna') {
    const g = porColuna(c);
    for (const k of c.colunas) linhas.push([k.nome, (g[k.id] || []).length]);
  } else if (por === 'cor') {
    for (const [id, , nome] of CORES) { const n = postits.filter((p) => (p.cor || 'amarelo') === id).length; if (n) linhas.push([nome, n]); }
  } else if (por === 'etiqueta') {
    for (const e of etiquetasDe(c)) linhas.push([e.nome, postits.filter((p) => p.fr === e.id).length]);
    const sem = postits.filter((p) => !p.fr || !etiquetasDe(c).some((e) => e.id === p.fr)).length;
    if (sem) linhas.push(['Sem etiqueta', sem]);
  } else {
    const feito = postits.filter((p) => concluida(c, p)).length, venc = postits.filter((p) => !concluida(c, p) && vencida(c, p, hoje)).length;
    linhas.push(['Feito', feito], ['Vencido', venc], ['A fazer', postits.length - feito - venc]);
  }
  return [['', por === 'coluna' && c.fluxoKanban ? 'Itens' : 'Post-its'], ...(linhas.length ? linhas : [['Nenhum', 0]])];
}

/** a tabelinha de agora de um gráfico do quadro (a dos post-its é contada na hora; as outras estão no item) */
export const gradeAgora = (c, it) => (it.origem === 'postits' ? gradeDosPostits(c, (it.conta && it.conta.por) || 'coluna') : it.grade);
