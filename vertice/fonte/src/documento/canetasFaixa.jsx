/* Vértice Docs · Documento (v0.6.168, 0.8.0d): as canetas da aba Desenhar, como no Word: cada caneta é um botão com a cor dela;
   clicar liga a caneta, clicar de novo na caneta ligada abre a espessura e a cor (e Excluir, quando há mais de uma). */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icone, usarEsc } from '../ui/comum.jsx';
import * as S from './tintaEstado.js';

export const CORES_TINTA = ['#000000', '#FFFFFF', '#7F7F7F', '#C00000', '#FF0000', '#FF6600', '#FFC000', '#FFFF00', '#92D050', '#00B050', '#00B0F0', '#0070C0', '#002060', '#7030A0', '#FF66CC', '#996633'];
const mm = (v) => String(v).replace('.', ',') + ' mm';

function Desenho({ c }) {
  const k = Math.max(1.2, Math.min(5, c.mm * (c.tipo === 'marca' ? 0.45 : 1.3)));
  if (c.tipo === 'marca') return (
    <svg viewBox="0 0 24 34" aria-hidden="true"><path d="M9 3h6v4l2 3v9H7v-9l2-3z" fill="var(--surface)" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" /><path d="M7 19h10v6l-2 3H9l-2-3z" fill={c.cor} stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" /><rect x="5" y={31 - k / 2} width="14" height={k} rx="0.5" fill={c.cor} opacity="0.7" /></svg>
  );
  if (c.tipo === 'lapis') return (
    <svg viewBox="0 0 24 34" aria-hidden="true"><path d="M9 2h6v19l-3 6-3-6z" fill="var(--surface)" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" /><path d="M9 21h6l-3 6z" fill={c.cor} /><path d="M9 6h6" stroke="currentColor" strokeWidth="1" /><rect x="6" y={31 - k / 2} width="12" height={k} rx={k / 2} fill={c.cor} opacity="0.85" /></svg>
  );
  return (
    <svg viewBox="0 0 24 34" aria-hidden="true"><path d="M9 2h6v16l-1.5 4h-3L9 18z" fill={c.cor} stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" /><path d="M10.5 22h3L12 27z" fill="currentColor" /><rect x="6" y={31 - k / 2} width="12" height={k} rx={k / 2} fill={c.cor} /></svg>
  );
}

function Menu({ i, ancora, fechar, cx }) {
  const ref = useRef(null);
  const [pos, setPos] = useState({ left: -9999, top: 0 });
  const c = S.canetas()[i];
  usarEsc(fechar, true, ref);
  useLayoutEffect(() => {
    const r = ancora.current.getBoundingClientRect(), m = ref.current.getBoundingClientRect();
    setPos({ left: Math.max(8, Math.min(window.innerWidth - m.width - 8, r.left)), top: r.bottom + 4 });
  }, [ancora]);
  useEffect(() => {
    const fora = (e) => { if (ref.current && !ref.current.contains(e.target) && !ancora.current.contains(e.target)) fechar(); };
    document.addEventListener('pointerdown', fora, true);
    return () => document.removeEventListener('pointerdown', fora, true);
  }, [fechar, ancora]);
  if (!c) return null;
  const ir = (id) => { cx.executar(id); fechar(); };
  return createPortal(
    <div ref={ref} className="dc-caneta-menu" role="menu" aria-label={`${S.TIPOS_CANETA[c.tipo]}: espessura e cor`} data-menu-caneta={i} style={pos}>
      <div className="dc-caneta-topo"><b>{S.TIPOS_CANETA[c.tipo]}</b>{S.canetas().length > 1 && <button type="button" role="menuitem" className="iconbtn dc-caneta-excluir" data-excluir-caneta title="Excluir esta caneta" aria-label="Excluir esta caneta" onClick={() => ir(`desenhar.excluirCaneta|${i}`)}><Icone n="lixeira" /></button>}</div>
      <span className="rg-cab">Espessura</span>
      <div className="dc-caneta-esp">
        {S.ESPESSURAS[c.tipo].map((v) => (
          <button key={v} type="button" role="menuitemradio" aria-checked={c.mm === v} className={c.mm === v ? 'on' : ''} data-espessura={v} title={mm(v)} onClick={() => ir(`desenhar.espessura|${i}:${v}`)}>
            <i style={{ height: Math.max(1, Math.min(14, v * (c.tipo === 'marca' ? 1.3 : 2.6))) + 'px', background: c.cor === '#FFFFFF' ? '#d9d9d9' : c.cor, opacity: c.tipo === 'marca' ? 0.7 : 1 }} /><span>{mm(v)}</span>
          </button>
        ))}
      </div>
      <span className="rg-cab">Cores</span>
      <div className="dc-caneta-cores">
        {CORES_TINTA.map((cor) => <button key={cor} type="button" role="menuitemradio" aria-checked={c.cor === cor} className={c.cor === cor ? 'on' : ''} data-cor-caneta={cor} title={cor} aria-label={cor} style={{ background: cor }} onClick={() => ir(`desenhar.corCaneta|${i}:${cor}`)} />)}
      </div>
    </div>, document.body);
}

function BotaoCaneta({ c, i, ligada, cx, bloq }) {
  const ref = useRef(null);
  const [aberto, setAberto] = useState(false);
  const nome = `${S.TIPOS_CANETA[c.tipo]}: ${mm(c.mm)}, ${c.cor}`;
  return (
    <>
      <button ref={ref} type="button" className={'dc-caneta' + (ligada ? ' on' : '')} data-caneta={i} data-tipo-caneta={c.tipo} aria-pressed={ligada} aria-haspopup="menu" aria-expanded={aberto} title={ligada ? nome + ' (clique de novo para a espessura e a cor)' : nome} aria-label={nome} disabled={bloq}
        onClick={() => { if (ligada) setAberto((x) => !x); else cx.executar('desenhar.caneta|' + i); }}>
        <Desenho c={c} />
      </button>
      {aberto && <Menu i={i} ancora={ref} cx={cx} fechar={() => setAberto(false)} />}
    </>
  );
}

export default function CanetasFaixa({ cx }) {
  const [, setTique] = useState(0);
  useEffect(() => S.ouvir(() => setTique((t) => t + 1)), []);
  useEffect(() => { import('./comandosTinta.js').catch(() => {}); }, []); /* já deixa a tinta pronta: o 1.º traço logo depois de escolher a caneta não se perde */
  const f = S.estado().ferramenta, bloq = cx.bloqueado('desenhar.caneta');
  return (
    <div className="dc-canetas" role="group" aria-label="Canetas" data-canetas>
      {S.canetas().map((c, i) => <BotaoCaneta key={i + c.tipo} c={c} i={i} cx={cx} bloq={!!bloq} ligada={!!f && f.caneta === i} />)}
    </div>
  );
}
