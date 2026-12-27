/* Vértice Docs v0.6.231 — Planilha: os comandos da "Excel, parte 3": Minigráficos, Preenchimento Relâmpago, Consolidar e Janela de
   Inspeção. Fica fora de Planilha.jsx (arquivo grande não cresce): aqui a decisão; as janelas estão em excel3Ui.jsx (carregadas só
   quando abrem). x = { c, abaId, aba, motor, ativa, faixa, faixas, mudar, cx, ed, regiao(l, c), textoDe(l, c), alternarInspecao() } */
import { createElement, lazy, Suspense } from 'react';
import * as M from './minigraficos.js';
import { relampago } from './relampago.js';
import { Lote } from './operacoes.js';
import { lerEntrada } from './entrada.js';
import { chave, letraCol, normalFaixa, textoFaixa } from './ref.js';

const preguica = (nome) => { const L = lazy(() => import('./excel3Ui.jsx').then((m) => ({ default: m[nome] }))); return (p) => createElement(Suspense, { fallback: null }, createElement(L, p)); };
const JanelaMini = preguica('JanelaMini'), JanelaConsolidar = preguica('JanelaConsolidar'), JanelaIterativo = preguica('JanelaIterativo');
export const PainelInspecao = preguica('PainelInspecao');
export const CompararPlanilhas = (() => { const L = lazy(() => import('./compararUi.jsx').then((m) => ({ default: m.CompararPlanilhas }))); return (p) => createElement(Suspense, { fallback: null }, createElement(L, p)); })(); /* v0.6.283 */

const temValor = (aba, l, c) => { const x = aba.cel[chave(l, c)]; return !!x && (x.f != null || (x.v != null && x.v !== '')); };

/** Os dados que a janela sugere: a seleção com números, ou a lista em volta da célula (sem os títulos). */
function dadosSugeridos({ aba, motor, abaId, faixa, ativa, regiao }) {
  const f = normalFaixa(faixa), varias = f.l1 !== f.l2 || f.c1 !== f.c2, ehNum = (l, c) => typeof motor.valor(abaId, l, c) === 'number';
  if (varias) { const l2 = Math.min(f.l2, f.l1 + 5000); let ok = false; for (let l = f.l1; l <= l2 && !ok; l++) for (let c = f.c1; c <= f.c2 && !ok; c++) ok = ehNum(l, c); if (ok) return { dados: { ...f, l2 }, onde: null }; }
  /* célula vazia ao lado de uma linha de números (ou embaixo de uma coluna) */
  if (!temValor(aba, ativa.l, ativa.c)) {
    let c1 = ativa.c; while (c1 > 0 && ehNum(ativa.l, c1 - 1)) c1--;
    if (c1 < ativa.c - 1) return { dados: { l1: f.l1, l2: f.l2, c1, c2: ativa.c - 1 }, onde: textoFaixa(f) };
    let l1 = ativa.l; while (l1 > 0 && ehNum(l1 - 1, ativa.c)) l1--;
    if (l1 < ativa.l - 1) return { dados: { l1, l2: ativa.l - 1, c1: f.c1, c2: f.c2 }, onde: textoFaixa(f) };
    return { dados: null, onde: textoFaixa(f) };
  }
  const r = regiao(ativa.l, ativa.c); let { l1, c1 } = r;
  while (l1 < r.l2 && ![...Array(r.c2 - c1 + 1)].some((_, i) => ehNum(l1, c1 + i))) l1++;
  while (c1 < r.c2 && !ehNum(Math.min(r.l2, l1), c1)) c1++;
  return ehNum(l1, c1) ? { dados: { l1, l2: r.l2, c1, c2: r.c2 }, onde: null } : { dados: null, onde: null };
}

function abrirMini(x, t) {
  const { c, abaId, aba, ativa, cx } = x, atual = M.miniEm(aba, ativa.l, ativa.c);
  if (atual) {
    if (t && atual.t !== t) { gravarGrupo(x, atual.g, { t }, 'Tipo do minigráfico'); return; }
    const ks = M.doGrupo(aba, atual.g);
    cx.perguntar({ Componente: JanelaMini, props: { x, grupo: atual.g, op: atual, lugares: ks, dados: ks.length === 1 ? M.textoDosDados(c, abaId, atual) : '', onde: ks[0] } });
    return;
  }
  const s = dadosSugeridos(x);
  cx.perguntar({ Componente: JanelaMini, props: { x, op: { ...M.MINI_NOVO, t: t || 'linha' }, dados: s.dados ? textoFaixa(s.dados) : '', onde: s.onde || (s.dados ? M.lugarSugerido(s.dados) : '') } });
}
/** Muda as opções de todos do grupo. */
export function gravarGrupo({ aba, abaId, mudar }, g, op, rotulo) {
  const mapa = { ...aba.mini };
  for (const k of M.doGrupo(aba, g)) { const { a, r } = mapa[k]; mapa[k] = { g, ...M.soOpcoes({ ...mapa[k], ...op }), r, ...(a ? { a } : {}) }; }
  return mudar({ [`conteudo.abas.${abaId}.mini`]: mapa }, rotulo);
}

/** Ctrl+E: aprende com o que já está escrito na coluna e preenche o resto. */
export function fazerRelampago({ c, abaId, aba, motor, ativa, faixa, mudar, cx, regiao, textoDe }) {
  const f = normalFaixa(faixa), col = f.c1 === f.c2 ? f.c1 : ativa.c;
  /* a lista: em volta da célula ou, se a coluna está solta, a da coluna ao lado */
  let r = regiao(ativa.l, col);
  if (r.c1 === r.c2 && r.c1 === col) { for (const v of [col - 1, col + 1]) if (v >= 0 && temValor(aba, ativa.l, v)) { r = regiao(ativa.l, v); break; } }
  if (f.l2 > f.l1 && f.c1 === f.c2) r = { ...r, l1: Math.min(r.l1, f.l1), l2: Math.max(r.l1, Math.min(r.l2, Math.max(f.l2, r.l1))) };
  const cols = []; for (let k = r.c1; k <= r.c2; k++) if (k !== col) cols.push(k);
  if (!cols.length || r.l2 === r.l1) { cx.avisar('Ponha o cursor na coluna ao lado da lista e escreva um exemplo do resultado.', { ic: 'n:relampago' }); return false; }
  const ls = []; let comFormula = false;
  for (let l = r.l1; l <= Math.min(r.l2, r.l1 + 20000); l++) {
    const alvo = aba.cel[chave(l, col)], sai = String(textoDe(l, col) ?? '').trim(); if (alvo && alvo.f != null) comFormula = true;
    ls.push({ l, linha: cols.map((k) => String(textoDe(l, k) ?? '')), sai: alvo && alvo.f != null && !sai ? ' ' : sai });
  }
  if (comFormula) { cx.avisar('Esta coluna já tem fórmula: use a alça de preenchimento para copiar a fórmula.', { ic: 'aviso' }); return false; }
  const q = relampago(ls);
  if (q.erro) { cx.avisar(q.erro, { ic: 'n:relampago' }); return false; }
  /* números continuam números quando todos os exemplos são números */
  const nums = q.exemplos.every((e) => typeof motor.valor(abaId, e.l, col) === 'number'), modelo = aba.cel[chave(q.exemplos[0].l, col)], lote = new Lote(c);
  for (const n of q.novos) { const e = nums ? lerEntrada(n.t) : null, x = aba.cel[chave(n.l, col)]; lote.por(abaId, chave(n.l, col), { ...(x && x.s ? { s: x.s } : modelo && modelo.s ? { s: modelo.s } : {}), v: e && typeof e.v === 'number' ? e.v : n.t }); }
  if (!mudar(lote.mudancas(), 'Preenchimento Relâmpago')) return false;
  const n = q.novos.length;
  cx.avisar(`${n} célula${n > 1 ? 's preenchidas' : ' preenchida'} na coluna ${letraCol(col)}${q.falhas ? `; ${q.falhas} ${q.falhas > 1 ? 'linhas não combinam' : 'linha não combina'} com o exemplo e ${q.falhas > 1 ? 'ficaram' : 'ficou'} em branco` : ''}. ${q.duvida ? `O exemplo servia para mais de um jeito: em ${letraCol(col)}${q.duvida.l + 1} entrou "${q.duvida.veio}", mas podia ser "${q.duvida.t}". Se não era isso, desfaça (Ctrl+Z), escreva mais um exemplo e aperte Ctrl+E.` : 'Confira: Ctrl+Z desfaz.'}`, { ic: 'n:relampago', longo: !!q.duvida });
  return true;
}

/** Trata o comando se for daqui (undefined = não é). */
export function tratarExcel3(id, x) {
  switch (id) {
    case 'revisao.compararPlanilha': x.alternarComparar(); return true;
    case 'mini.linha': return x.ed(() => abrirMini(x, 'linha'));
    case 'mini.coluna': return x.ed(() => abrirMini(x, 'coluna'));
    case 'mini.ganho': return x.ed(() => abrirMini(x, 'ganho'));
    case 'mini.editar': return x.ed(() => abrirMini(x));
    case 'mini.limpar': return x.ed(() => { const r = M.semMinisNaFaixa(x.aba, x.faixas.map(normalFaixa)); if (!r.n) { x.cx.avisar('Não há minigráfico nas células escolhidas.', { ic: 'info' }); return; } x.mudar({ [`conteudo.abas.${x.abaId}.mini`]: r.mapa }, 'Limpar minigráficos'); });
    case 'dados.relampago': return x.ed(() => fazerRelampago(x));
    case 'dados.consolidar': return x.ed(() => { const f = normalFaixa(x.faixa); x.cx.perguntar({ Componente: JanelaConsolidar, props: { x, destino: { l: f.l1, c: f.c1 } } }); });
    case 'formula.iterativo': return x.ed(() => { x.cx.perguntar({ Componente: JanelaIterativo, props: { x } }); }); /* v0.6.258 */
    case 'formula.inspecao': x.alternarInspecao(); return true;
    default: return undefined;
  }
}

/* ---------- Janela de Inspeção: aba.insp = ['B4', ...] ---------- */
export function inspecoes(c) { const l = []; for (const id of c.ordem) for (const k of c.abas[id].insp || []) l.push({ id, k }); return l; }
export function comInspecao(c, abaId, faixas) {
  const antes = c.abas[abaId].insp || [], nova = [...antes];
  for (const f0 of faixas) { const f = normalFaixa(f0); for (let l = f.l1; l <= f.l2; l++) for (let k = f.c1; k <= f.c2; k++) { if (nova.length >= 100) return nova; const ch = chave(l, k); if (!nova.includes(ch)) nova.push(ch); } }
  return nova;
}
export const semInspecao = (c, id, k) => { const l = (c.abas[id].insp || []).filter((x) => x !== k); return l.length ? l : undefined; };
