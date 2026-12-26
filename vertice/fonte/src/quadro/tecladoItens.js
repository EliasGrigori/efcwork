/* Vértice Docs · Quadro e Kanban (v0.6.281): andar pelos itens só com o teclado. Tab e as setas sozinhas já tinham dono no quadro
   (criar o próximo item e mover), então quem anda é o Alt com a seta; sem nada escolhido, qualquer seta escolhe o primeiro. */
import { ehFundo, listaItens } from './modelo.js';

const meio = (i) => [i.x + (i.w || 0) / 2, i.y + (i.h || 0) / 2];
/** o item mais perto na direção da seta (ou o primeiro, de cima para baixo, quando não há nenhum escolhido) */
export function itemNaDirecao(c, id, tecla) {
  const l = listaItens(c).filter((i) => !ehFundo(i)), a = id && c.itens[id];
  if (!l.length) return null;
  if (!a) return [...l].sort((p, q) => p.y - q.y || p.x - q.x)[0];
  const [ax, ay] = meio(a), v = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[tecla]; if (!v) return null;
  let melhor = null, dist = Infinity;
  for (const i of l) { if (i.id === a.id) continue; const [x, y] = meio(i), dx = x - ax, dy = y - ay, frente = dx * v[0] + dy * v[1], lado = Math.abs(dx * v[1] + dy * v[0]); if (frente <= 1 || lado > frente * 2.5) continue; const d = frente + lado * 2; if (d < dist) { dist = d; melhor = i; } }
  return melhor;
}
const TIPO = { postit: 'Post-it', processo: 'Atividade', texto: 'Texto', imagem: 'Imagem', grafico: 'Gráfico', foto: 'Foto', legenda: 'Legenda' };
/** o que o leitor de tela fala do item */
export function falaDoItem(it, c) {
  if (!it) return '';
  const col = c && c.colunas && c.colunas.find((k) => k.id === it.col), texto = String(it.texto || it.nome || '').replace(/\s+/g, ' ').trim().slice(0, 220);
  return [TIPO[it.tipo] || 'Item', it.cod || '', texto || 'sem texto', col ? 'coluna ' + col.nome : '', it.prazo ? 'prazo ' + String(it.prazo).split('-').reverse().join('/') : '', it.trava ? 'travado' : ''].filter(Boolean).join(', ');
}

/** teclas no cartão do Kanban: setas andam entre os cartões, Alt+setas mudam o cartão de coluna ou de lugar, Enter edita, espaço abre os detalhes (Delete é do quadro) */
export function teclaNoCartao(ev, it, { colunas, listas, focar, mover, editar, abrir, soLeitura }) {
  if (ev.target !== ev.currentTarget || ev.ctrlKey || ev.metaKey) return false;
  const k = ev.key, ic = colunas.findIndex((x) => (listas[x.id] || []).some((y) => y.id === it.id)), l = ic < 0 ? [] : listas[colunas[ic].id], il = l.findIndex((x) => x.id === it.id), seta = /^Arrow/.test(k);
  if (seta && ev.altKey) {
    if (soLeitura || it.trava) return true;
    if (k === 'ArrowLeft' || k === 'ArrowRight') { const n = colunas[ic + (k === 'ArrowRight' ? 1 : -1)]; if (n) mover(it.id, n.id, Math.min(Math.max(il, 0), (listas[n.id] || []).length)); } else { const j = il + (k === 'ArrowDown' ? 1 : -1); if (j >= 0 && j < l.length) mover(it.id, colunas[ic].id, j); }
    return true;
  }
  if (seta) {
    let alvo = null;
    if (k === 'ArrowUp' || k === 'ArrowDown') alvo = l[il + (k === 'ArrowDown' ? 1 : -1)];
    else for (let j = ic + (k === 'ArrowRight' ? 1 : -1); colunas[j] && !alvo; j += k === 'ArrowRight' ? 1 : -1) { const o = listas[colunas[j].id] || []; alvo = o[Math.min(Math.max(il, 0), o.length - 1)]; }
    if (alvo) focar(alvo.id);
    return true;
  }
  if (k === 'Enter' || k === 'F2') { if (!soLeitura) editar(it); return true; }
  if (k === ' ') { abrir(it.id); return true; }
  return false;
}
