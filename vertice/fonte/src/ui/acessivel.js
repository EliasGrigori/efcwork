/* Vértice Docs (v0.6.281): usar só com o teclado e com leitor de tela.
   - anunciar(texto): fala o que mudou para o leitor de tela (uma caixa só, invisível, no fim da página);
   - F6 e Shift+F6 andam entre as partes da tela, como no Word e no Excel: abas da faixa, conteúdo, abas da planilha, barra de status;
   - "Ir para o conteúdo": o primeiro Tab de qualquer página;
   - comando da faixa dado pelo teclado que tira o botão da tela: o teclado volta ao conteúdo, não fica solto. */
import { camadasAbertas } from './comum.jsx';

let caixa = null, espera = 0;
export function anunciar(texto, demora = 140) {
  if (typeof document === 'undefined') return;
  if (!caixa || !caixa.isConnected) { caixa = document.createElement('div'); caixa.className = 'so-leitor'; caixa.id = 'anuncio-leitor'; caixa.setAttribute('role', 'status'); caixa.setAttribute('aria-live', 'polite'); caixa.setAttribute('aria-atomic', 'true'); document.body.appendChild(caixa); }
  clearTimeout(espera);
  espera = setTimeout(() => { caixa.textContent = caixa.textContent === texto ? texto + '\u00a0' : texto; }, demora);
}

const aVista = (e) => !!e && e.getClientRects().length > 0 && !e.closest('[inert]');
const primeiro = (sel) => [...document.querySelectorAll(sel)].find(aVista) || null;
/** o lugar do teclado no conteúdo de cada tela: o texto, a célula, o quadro, o Kanban, ou o primeiro controle da página */
export const alvoDoConteudo = () => primeiro('.dc-texto[contenteditable="true"]') || document.querySelector('.pl-cap') || primeiro('.qd-area, .kb-card') || primeiro('.sup') || primeiro('#conteudo input:not([type=hidden]), #conteudo button, #conteudo a[href]') || primeiro('#conteudo');
export function irParaConteudo() { const e = alvoDoConteudo(); if (!e) return false; if (e.tabIndex < 0 && !e.matches('button,input,a')) e.setAttribute('tabindex', '-1'); e.focus({ preventScroll: true }); return document.activeElement === e; }

const PARTES = [
  () => primeiro('.tabs .tab.active') || primeiro('.tabs .tab') || primeiro('.topbar button, .topbar a[href]'),
  () => (irParaConteudo() ? document.activeElement : null),
  () => primeiro('.painel button, .painel input, aside[role=dialog] button'),
  () => primeiro('.pl-abas [aria-selected=true]'),
  () => primeiro('.foot button, .foot input, .barra-cel button, .barra-cel a'),
];
const ONDE = ['.tabs, .topbar, .ribbon', '#conteudo', '.painel, aside[role=dialog]', '.pl-abas', '.foot, .barra-cel'];
/** a parte da tela em que o teclado está (as abas da planilha ficam dentro do conteúdo: a parte mais de dentro vale) */
export function parteAtual(a) { if (!a || a === document.body) return -1; let melhor = -1, el = null; ONDE.forEach((s, i) => { const x = a.closest(s); if (x && (!el || el.contains(x))) { melhor = i; el = x; } }); return melhor; }
export function andarPartes(volta) {
  const n = PARTES.length, i = parteAtual(document.activeElement);
  for (let k = 1; k <= n; k++) { const j = ((i < 0 ? (volta ? 0 : -1) : i) + (volta ? -k : k) + n * 2) % n, e = PARTES[j](); if (e && parteAtual(e) === j) { e.focus({ preventScroll: true }); return true; } }
  return false;
}

export function ligarTeclado() {
  const tecla = (ev) => {
    if (ev.key === 'F6' && !ev.ctrlKey && !ev.altKey && !ev.metaKey && !camadasAbertas()) { if (andarPartes(ev.shiftKey)) { ev.preventDefault(); ev.stopPropagation(); } return; }
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.closest && ev.target.closest('.ribbon, .rb-lista')) setTimeout(() => { const a = document.activeElement; if ((!a || a === document.body) && !document.querySelector('.janela, .rb-lista, [data-prende-tab]')) irParaConteudo(); }, 260);
  };
  /* na faixa, as setas andam entre os botões; nas abas dela, a seta para baixo entra nos botões; Esc volta ao conteúdo */
  const setas = (ev) => {
    const a = ev.target; if (ev.defaultPrevented || ev.ctrlKey || ev.altKey || ev.metaKey || camadasAbertas() || !a.closest || a.matches('input,textarea,select,[contenteditable="true"]')) return;
    const nav = a.closest('.tabs'), fx = a.closest('.ribbon'); if (!nav && !fx) return;
    if (ev.key === 'Escape') { irParaConteudo(); return; }
    if (!/^Arrow/.test(ev.key)) return;
    let vai = null;
    if (nav) { const l = [...nav.querySelectorAll('.tab')].filter(aVista), i = l.indexOf(a); if (ev.key === 'ArrowDown') vai = primeiro('.ribbon button:not(:disabled)'); else if (i >= 0 && ev.key !== 'ArrowUp') vai = l[(i + (ev.key === 'ArrowRight' ? 1 : -1) + l.length) % l.length]; } else {
      const l = [...fx.querySelectorAll('button:not(:disabled),select,input')].filter(aVista), i = l.indexOf(a);
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') vai = l[(i + (ev.key === 'ArrowRight' ? 1 : -1) + l.length) % l.length];
      else { const r = a.getBoundingClientRect(), v = vizinho(l, a, ev.key), q = v && v.getBoundingClientRect(); vai = v && (ev.key === 'ArrowDown' ? q.top > r.top + 2 : q.top < r.top - 2) ? v : ev.key === 'ArrowUp' ? primeiro('.tabs .tab.active') : null; }
    }
    if (vai) { ev.preventDefault(); vai.focus({ preventScroll: false }); }
  };
  addEventListener('keydown', tecla, true); addEventListener('keydown', setas);
  return () => { removeEventListener('keydown', tecla, true); removeEventListener('keydown', setas); };
}

/** listas em grade (formas, cores, símbolos): a seta anda na direção dela; numa lista de uma coluna, sobe e desce. v = tecla */
export function vizinho(botoes, atual, tecla) {
  const i = botoes.indexOf(atual); if (i < 0) return botoes[0] || null;
  const R = botoes.map((b) => b.getBoundingClientRect()), r = R[i];
  if (tecla === 'ArrowLeft' || tecla === 'ArrowRight') { const j = i + (tecla === 'ArrowRight' ? 1 : -1); return R[j] && Math.abs(R[j].top - r.top) < r.height / 2 ? botoes[j] : null; }
  const desce = tecla === 'ArrowDown', cx = r.left + r.width / 2; let melhor = null, dist = Infinity;
  R.forEach((q, j) => { const dy = desce ? q.top - r.bottom : r.top - q.bottom; if (dy < -2) return; const d = dy * 1000 + Math.abs(q.left + q.width / 2 - cx); if (d < dist) { dist = d; melhor = botoes[j]; } });
  return melhor || botoes[desce ? 0 : botoes.length - 1];
}
