/* Vértice Docs · Quadro (v0.6.181, 0.8.4c): Agrupar, como no PowerPoint (F514).
   Ctrl+G junta os escolhidos num grupo (campo grp, o mesmo em todos); Ctrl+Shift+G desfaz. Um clique num item do grupo escolhe o
   grupo inteiro (e arrastar leva todos); com o grupo já escolhido, um clique num item escolhe só ele. Raias e páginas não entram.
   Recolher e abrir ramos e Organizar em árvore ou grade ficam em organizarMapa.js. Sem tela (testado no node). */
import { listaItens, ehFundo, idCurto } from './modelo.js';

export const GRUPO_OK = /^[\w-]{1,24}$/;
/** Os ids do grupo (na ordem do arquivo). */
export const membrosDo = (c, grp) => (grp ? listaItens(c).filter((i) => i.grp === grp).map((i) => i.id) : []);
/** Os escolhidos com os grupos deles inteiros (um item de um grupo traz o grupo todo). */
export function comGrupos(c, ids) {
  const out = new Set(ids);
  for (const id of ids) { const it = c.itens[id]; if (it && it.grp) for (const m of membrosDo(c, it.grp)) out.add(m); }
  return [...out];
}
/** Os grupos que estão escolhidos inteiros: [{ grp, ids }] (para a moldura tracejada). */
export function gruposEscolhidos(c, sel) {
  const vistos = new Map();
  for (const id of sel) { const it = c.itens[id]; if (it && it.grp && !vistos.has(it.grp)) vistos.set(it.grp, membrosDo(c, it.grp)); }
  return [...vistos.entries()].filter(([, ids]) => ids.length > 1 && ids.every((i) => sel.includes(i))).map(([grp, ids]) => ({ grp, ids }));
}

/** Ctrl+G: { mud, n } ou { erro }. Itens que já estavam em grupos (escolhidos) passam para o grupo novo, com os grupos deles. */
export function mudancasAgrupar(c, ids, novoId = idCurto('g')) {
  const its = comGrupos(c, ids).map((id) => c.itens[id]).filter((it) => it && !ehFundo(it));
  if (its.length < 2) return { erro: 'Escolha dois ou mais itens (post-its, formas, textos, imagens) para agrupar. Raias e páginas não entram em grupo.' };
  const mud = {};
  for (const it of its) mud['itens.' + it.id] = { ...it, grp: novoId };
  return { mud, n: its.length, grp: novoId };
}
/** Ctrl+Shift+G: tira o grupo dos escolhidos (o grupo inteiro de cada um). */
export function mudancasDesagrupar(c, ids) {
  const its = comGrupos(c, ids).map((id) => c.itens[id]).filter((it) => it && it.grp);
  if (!its.length) return { erro: 'Os itens escolhidos não estão em grupo.' };
  const mud = {};
  for (const it of its) { const novo = { ...it }; delete novo.grp; mud['itens.' + it.id] = novo; }
  return { mud, n: its.length };
}
/** Na colagem (e no Duplicar): a cópia de um grupo vira um grupo novo. mapa: grp antigo -> novo. */
export function grupoDaCopia(it, mapa) {
  if (!it.grp) return it;
  if (!mapa.has(it.grp)) mapa.set(it.grp, idCurto('g'));
  return { ...it, grp: mapa.get(it.grp) };
}
