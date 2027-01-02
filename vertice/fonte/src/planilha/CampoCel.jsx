/* Vértice Docs · Planilha (v0.6.343): o campo de endereço das janelas, com o botão de recolher do Excel, e a barra que aparece com a janela recolhida. */
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { Icone } from '../ui/comum.jsx';
import * as AP from './apontar.js';
import './campoCel.css';

/** Igual a um <input>, mais: op = { abs, igual, inteira, uma, varias, conta, outra } (ver apontar.js) e linhas (caixa que cresce). */
export function CampoCel({ op = {}, linhas, nomeDoCampo, onKeyDown, ...r }) {
  const ref = useRef(null), T = linhas ? 'textarea' : 'input', vivo = useRef(op); vivo.current = op;
  const nome = () => nomeDoCampo || (ref.current && (ref.current.getAttribute('aria-label') || (ref.current.labels && ref.current.labels[0] && ref.current.labels[0].innerText.split('\n')[0]))) || 'Células';
  const meu = () => AP.estado() && AP.estado().el === ref.current;
  useEffect(() => { const el = ref.current; if (document.activeElement === el) AP.entrar(el, vivo.current, nome()); return () => { if (AP.estado() && AP.estado().el === el) AP.sair(); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const el = ref.current; if (linhas && el) { el.style.height = 'auto'; el.style.height = Math.min(160, el.scrollHeight + 2) + 'px'; } }, [r.value, linhas]);
  const saiu = (ev) => { const el = ref.current, j = el.closest('.janela'), para = ev.relatedTarget; if (!meu()) return; if (para && j && j.contains(para)) { if (!para.closest('.cc-botao')) AP.sair(); return; } setTimeout(() => { const a = document.activeElement; if (!meu() || a === el) return; if (j && j.contains(a) && a !== j) AP.sair(); }, 0); };
  const tecla = (ev) => { if (meu() && AP.estado().rec && (ev.key === 'Enter' || ev.key === 'Escape')) { ev.preventDefault(); ev.stopPropagation(); AP.recolher(false); return; } if (linhas && ev.key === 'Enter' && !ev.shiftKey && String(r.value || '').trim().startsWith('=')) { ev.preventDefault(); return; } if (onKeyDown) onKeyDown(ev); };
  return <span className="cc-campo"><T ref={ref} {...(linhas ? { rows: 1 } : {})} {...r} onFocus={() => AP.entrar(ref.current, vivo.current, nome())} onBlur={saiu} onKeyDown={tecla} /><button type="button" className="cc-botao" data-apontar tabIndex={-1} aria-label={'Escolher na planilha: ' + nome0(r, nomeDoCampo)} title="Recolher a janela e escolher na planilha" onPointerDown={(ev) => ev.preventDefault()} onClick={(ev) => { ev.preventDefault(); AP.entrar(ref.current, vivo.current, nome()); AP.recolher(true); }}><Icone n="n:recolherCampo" /></button></span>;
}
const nome0 = (r, n) => n || r['aria-label'] || 'células';

const nada = () => null;
/** A barra com a janela recolhida (ou enquanto arrasta): mostra o que está no campo e volta. */
export function BarraApontar() {
  const ap = useSyncExternalStore(AP.ouvir, AP.estado, nada); if (!ap || !(ap.rec || ap.arrasta)) return null;
  return <div className="cc-barra" role="group" aria-label={'Escolhendo na planilha: ' + ap.titulo} data-apontando><span className="cc-nome">{ap.titulo}</span><output className="cc-valor" aria-live="polite">{ap.el.value || <i>Clique ou arraste nas células</i>}</output><button type="button" className="btn sm primary" data-apontar-pronto onPointerDown={(ev) => ev.preventDefault()} onClick={() => AP.recolher(false)}><Icone n="check" />Pronto</button><small className="cc-dica">{ap.op.uma ? 'Toque na célula.' : 'Toque na primeira célula e depois na última. Para a coluna toda, toque na letra dela.'}</small></div>;
}
