/* Vértice Docs · Documento (v0.6.165, 0.8.0a): o menu da equação (botão direito dentro dela, o botão da caixa ou Comandos de
   Estrutura na aba Equação): Em Linha ou Exibição, Justificação e o que dá para fazer na estrutura do cursor, como no Word.
   Padrão Camadas: menu flutuante de 10 px, sombra em camadas, Esc fecha só ele. */
import { useEffect, useRef } from 'react';
import { usarEsc } from '../ui/comum.jsx';

const MARCA = <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>;

export function MenuEquacao({ x, y, itens, aoFechar, executar }) {
  const ref = useRef(null);
  usarEsc(aoFechar, true, ref);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const r = el.getBoundingClientRect();
    if (r.right > innerWidth - 8) el.style.left = Math.max(8, innerWidth - r.width - 8) + 'px';
    if (r.bottom > innerHeight - 8) el.style.top = Math.max(8, innerHeight - r.height - 8) + 'px';
    const b = el.querySelector('button'); if (b) b.focus({ preventScroll: true });
    const fora = (ev) => { if (!el.contains(ev.target)) aoFechar(); };
    const t = setTimeout(() => document.addEventListener('mousedown', fora, true), 0);
    return () => { clearTimeout(t); document.removeEventListener('mousedown', fora, true); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const tecla = (ev) => {
    if (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp') return;
    ev.preventDefault();
    const bs = [...ref.current.querySelectorAll('button')], i = bs.indexOf(document.activeElement);
    const n = bs[(i + (ev.key === 'ArrowDown' ? 1 : -1) + bs.length) % bs.length]; if (n) n.focus();
  };
  return (
    <div ref={ref} className="dc-menu-eq" role="menu" aria-label="Opções da equação" style={{ left: x, top: y }} onKeyDown={tecla} data-menu-eq>
      {itens.map((it, i) => (it.sep
        ? <div key={'s' + i} className="dc-menu-eq-cab" role="presentation">{it.nome}</div>
        : <button key={it.id} type="button" role={it.marcado !== undefined ? 'menuitemradio' : 'menuitem'} aria-checked={it.marcado !== undefined ? !!it.marcado : undefined} data-cmd={it.id} onClick={() => { aoFechar(); executar(it.id); }}>
          <span className="dc-menu-eq-marca">{it.marcado ? MARCA : null}</span>{it.nome}
        </button>))}
    </div>
  );
}
