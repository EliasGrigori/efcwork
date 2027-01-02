/* Vértice Docs · Planilha (v0.6.342): as teclas do Excel que faltavam na grade e nos objetos, e o Repetir (F4).
   Sem React: a Planilha.jsx passa t = o que está à vista agora. Devolvem true quando a tecla era daqui. */
import { acompanhar, caixa, levar, visiveis } from './organizar.js';

const SETAS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
let ultimo = { ids: '', em: 0 }; /* as setas seguidas viram um só Desfazer */

/** Objeto escolhido: setas movem (Ctrl = 1 ponto por vez), Tab passa para o próximo.
   t = { objs, escolhidos, atual, ex, zoom, somenteLeitura, gravarObjs(lista, rotulo, opcoes), escolherObjs, mostrar(o) } */
export function teclaDoObjeto(ev, t) {
  const s = SETAS[ev.key], ctrl = ev.ctrlKey || ev.metaKey; if (ev.altKey) return false;
  if (s && !ev.shiftKey && !t.somenteLeitura) {
    const o = t.objs.find((q) => q.id === t.atual); if (!o) return false; const p = ctrl ? 1 : 8, c = [...t.escolhidos].map((id) => caixa(t.objs.find((q) => q.id === id), t.ex)), dx = Math.max(-Math.min(...c.map((q) => q.x)), s[0] * p), dy = Math.max(-Math.min(...c.map((q) => q.y)), s[1] * p);
    if (!dx && !dy) return true; const b = caixa(o, t.ex), l0 = t.objs.map((q) => (q.id === o.id ? { ...q, ...levar(q, b.x + dx, b.y + dy, t.ex) } : q)), ids = [...t.escolhidos].join(), agora = Date.now(), junto = ultimo.ids === ids && agora - ultimo.em < 1200;
    if (t.gravarObjs(acompanhar(l0, t.escolhidos, o.id, dx, dy, t.ex), t.escolhidos.size > 1 ? `Mover ${t.escolhidos.size} objetos` : 'Mover objeto', junto ? { juntarSempre: true } : undefined) !== false) ultimo = { ids, em: agora }; return true;
  }
  if (ev.key === 'Tab' && !ctrl) { const l = visiveis(t.objs); if (l.length < 2) return true; const i = l.findIndex((q) => q.id === t.atual), q = l[(i + (ev.shiftKey ? -1 : 1) + l.length) % l.length]; t.escolherObjs([q.id]); t.mostrar(q); return true; }
  return false;
}

/** os quatro cantos da faixa, no sentido do relógio */
export const cantoSeguinte = (f, a) => { const l = [[f.l1, f.c1], [f.l1, f.c2], [f.l2, f.c2], [f.l2, f.c1]], i = l.findIndex(([x, y]) => x === a.l && y === a.c); for (let k = 1; k <= 4; k++) { const [x, y] = l[(i + k) % 4]; if (x !== a.l || y !== a.c) return { l: x, c: y }; } return a; };
/** várias células que uma conta usa (ou que usam a célula): a aba da primeira, com as faixas dela */
export const faixasDaConta = (l, abaId) => { const aqui = l.filter((d) => d.abaId === abaId || !d.abaId), de = aqui.length ? abaId : l[0] && l[0].abaId; return de ? { abaId: de, faixas: l.filter((d) => (d.abaId || abaId) === de).slice(0, 200).map((d) => (d.l != null ? { l1: d.l, c1: d.c, l2: d.l, c2: d.c } : { l1: d.l1, c1: d.c1, l2: d.l2, c2: d.c2 })) } : null; };

/** As teclas da grade. t = { sel, faixa, cl, cc0, usado, paginaCol, selecionar, setSel, mostrarCelula, motor, abaId, irParaFaixas, trata, avisar, estende: { current } , aoEstender } */
export function teclaDaGrade(ev, t) {
  const k = ev.key, ctrl = ev.ctrlKey || ev.metaKey, sh = ev.shiftKey, alt = ev.altKey, { l, c } = t.sel.ativa, abre = k === '[' || ev.code === 'BracketLeft' && k === '{', fecha = k === ']' || ev.code === 'BracketRight' && k === '}';
  if (k === 'Home' && (sh || t.estende.current)) { t.selecionar(ctrl ? t.cl : t.ponta().l, t.cc0, { estender: true }); return true; }
  if (k === 'End' && ctrl && (sh || t.estende.current)) { t.selecionar(Math.max(0, t.usado.lMax), Math.max(0, t.usado.cMax), { estender: true }); return true; }
  if ((k === 'PageDown' || k === 'PageUp') && alt && !ctrl) { const d = k === 'PageDown' ? 1 : -1; t.andar(0, d * t.paginaCol(), { estender: sh || t.estende.current }); return true; }
  if (k === 'F8' && !ctrl && !alt) { t.aoEstender(!t.estende.current); return true; }
  if (k === 'F4' && !ctrl && !alt && !sh) { t.trata('editar.repetir'); return true; }
  if (k === 'F1' && alt && !ctrl && !sh) { t.trata('inserir.grafico|colunas'); return true; }
  if (!ctrl) return false;
  if (alt) { if (k.toLowerCase() === 'l') { t.trata('dados.reaplicar'); return true; } return false; }
  if (k === 'Backspace') { t.mostrarCelula(l, c); return true; }
  if (!sh && k === '.') { const q = cantoSeguinte(t.faixa, t.sel.ativa); t.setSel({ ...t.sel, ativa: q }); t.mostrarCelula(q.l, q.c); return true; }
  if (sh && (k === '(' || ev.code === 'Digit9')) { t.trata('planilha.reexibir'); return true; }
  if (sh && (k === ')' || ev.code === 'Digit0')) { t.trata('planilha.reexibirColuna'); return true; }
  if (abre || fecha) { const r = faixasDaConta(abre ? t.motor.precedentes(t.abaId, l, c) : t.motor.dependentes(t.abaId, l, c, sh), t.abaId); if (!r) t.avisar(abre ? 'Esta célula não tem fórmula que use outras células.' : 'Nenhuma fórmula usa esta célula.', { ic: 'info' }); else t.irParaFaixas(r); return true; }
  return false;
}

/** o que dá para repetir com F4, além da formatação */
export const REPETE = /^planilha\.(?:inserir|excluir|ocultar)(?:Linha|Coluna)$|^planilha\.reexibir(?:Coluna)?$|^formatar\.(?:limpar|mesclar\w*|desmesclar|sobrescrito|subscrito|aumentarFonte|diminuirFonte|maisDecimais|menosDecimais)$|^planilha\.novaAba$/;
