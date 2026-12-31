/* Vértice Docs: o menu do botão direito no jeito do Office (itens, linha de ícones das Opções de Colagem, submenus ao lado e a
   minibarra em cima). Era da Planilha (partes.jsx, v0.6.194); na v0.6.201 veio para cá para o Documento usar o mesmo. */
import { useEffect, useRef, useState } from 'react';
import { Icone, usarEsc } from './comum.jsx';

export function MenuFlutuante({ x, y, itens, aoFechar, topo, sub = false, foca, aoVoltar }) {
  const ref = useRef(null), desceu = useRef(false); /* v0.6.275: o dedo que segurou para abrir o menu, ao soltar, não escolhe o item que apareceu embaixo dele */
  usarEsc(aoFechar, !sub, ref);
  const piso = topo ? 90 : 6; /* v0.6.275: com a minibarra em cima, o menu alto não passa por baixo dela (escondia o Recortar) */
  const [pos, setPos] = useState({ x, y, alt: null });
  const [aberto, setAberto] = useState(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const medir = () => { const mb = topo && el.previousElementSibling, r = el.getBoundingClientRect(), alt = Math.min(el.scrollHeight + 2, innerHeight - 6 - piso); setPos({ mini: mb ? Math.max(6, Math.min(x, innerWidth - mb.offsetWidth - 6)) : null, x: Math.max(6, Math.min(x, innerWidth - r.width - 6)), y: Math.max(piso, Math.min(y, innerHeight - alt - 6)), alt: el.scrollHeight + 2 > innerHeight - 12 ? alt : null }); };
    medir(); requestAnimationFrame(medir); /* de novo no quadro seguinte: os ícones e a minibarra podem mudar a altura */
    if (sub) { if (foca) requestAnimationFrame(() => { const b1 = el.querySelector('.pl-menu-l button:not([disabled])'); if (b1) b1.focus(); }); return; } /* v0.6.285 (Grok 194.6): aberto pelo teclado, o foco entra no submenu */
    const fora = (ev) => { if (!el.contains(ev.target) && !(ev.target.closest && ev.target.closest('.pl-menu-sub, .pl-minibarra'))) aoFechar(); };
    const depois = setTimeout(() => addEventListener('pointerdown', fora), 0);
    const b = el.querySelector('.pl-menu-l button:not([disabled])');
    if (b) b.focus();
    return () => { clearTimeout(depois); removeEventListener('pointerdown', fora); }; /* v0.6.303: o menu fechado antes disso deixava a escuta para trás, e o menu seguinte fechava ao tocar num item, sem fazer nada */
  }, [x, y]); // eslint-disable-line react-hooks/exhaustive-deps
  const abrirSub = (ev, it, i) => { const r = ev.currentTarget.getBoundingClientRect(); setAberto({ i, x: r.right - 4, y: r.top - 6, itens: it.sub, foca: ev.type === 'click' && ev.detail === 0, de: ev.currentTarget }); };
  return (
    <>
      {topo && <div className="pl-minibarra card" style={{ left: pos.mini ?? pos.x, top: Math.max(6, pos.y - 84) }} onPointerDown={(ev) => ev.stopPropagation()}>{topo}</div>}
      <div className={'pl-menu card' + (sub ? ' pl-menu-sub' : '')} ref={ref} role="menu" onPointerDownCapture={() => { desceu.current = true; }} onClickCapture={(ev) => { if (ev.detail > 0 && !desceu.current) { ev.preventDefault(); ev.stopPropagation(); } }} style={{ left: pos.x, top: pos.y, maxHeight: `calc(100vh - ${piso + 6}px)`, overflowY: 'auto' }}
        onKeyDown={(ev) => {
          const bs = [...ref.current.querySelectorAll('.pl-menu-l button:not([disabled])')];
          const i = bs.indexOf(document.activeElement);
          if (ev.key === 'ArrowDown') { ev.preventDefault(); (bs[i + 1] || bs[0]).focus(); }
          if (ev.key === 'ArrowUp') { ev.preventDefault(); (bs[i - 1] || bs[bs.length - 1]).focus(); }
          if (ev.key === 'ArrowRight' && document.activeElement && document.activeElement.dataset.sub) { ev.preventDefault(); document.activeElement.click(); }
          if (ev.key === 'ArrowLeft' && sub) { ev.preventDefault(); (aoVoltar || aoFechar)(); }
        }}>
        <div className="pl-menu-l">
          {itens.filter(Boolean).map((it, i) => (it === '-'
            ? <hr key={i} />
            : it.icones ? (
              <div key={i} className="pl-menu-icones" role="group" aria-label={it.nome}>
                <span className="pl-menu-rot">{it.nome}</span>
                <span className="pl-menu-ics">{it.icones.filter(Boolean).map((b, k) => <button key={k} type="button" role="menuitem" aria-label={b.nome} title={b.nome} disabled={!!b.desligado} data-colar={b.id} onClick={() => { aoFechar(); b.fazer(); }}><Icone n={b.ic} /></button>)}</span>
              </div>
            ) : (
              <button key={i} type="button" role="menuitem" disabled={!!it.desligado} title={it.desligado || it.dica || undefined} className={(it.perigo ? 'perigo' : '') + (aberto && aberto.i === i ? ' aberto' : '')}
                data-sub={it.sub ? '1' : undefined} aria-haspopup={it.sub ? 'menu' : undefined} aria-expanded={it.sub ? !!(aberto && aberto.i === i) : undefined}
                onMouseEnter={(ev) => { if (it.sub) abrirSub(ev, it, i); else if (aberto) setAberto(null); }}
                onClick={(ev) => { if (it.sub) { abrirSub(ev, it, i); return; } aoFechar(); it.fazer(); }}>
                {it.ic ? <Icone n={it.ic} /> : <i />}<span>{it.nome}</span>{it.atalho && <kbd>{it.atalho}</kbd>}{it.sub && <Icone n="chevron" />}
              </button>
            )))}
        </div>
      </div>
      {aberto && <MenuFlutuante key={aberto.i} sub x={aberto.x} y={aberto.y} itens={aberto.itens} foca={aberto.foca} aoVoltar={() => { const b = aberto.de; setAberto(null); if (b) b.focus(); }} aoFechar={() => { setAberto(null); if (!sub) aoFechar(); }} />}
    </>
  );
}
