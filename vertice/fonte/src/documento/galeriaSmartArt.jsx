/* Vértice Docs · Documento (v0.6.167, 0.8.0c): as listas da faixa do SmartArt (Layouts e Alterar Cores) e do WordArt (os 15 estilos e
   Efeitos de Texto › Transformar), com o desenho de cada opção. O que é pesado carrega ao abrir a lista. */
import { useEffect, useRef, useState } from 'react';

let SA = null, WA = null;
function useSa() { const [d, setD] = useState(SA); useEffect(() => { if (!d) Promise.all([import('./smartArtJanelas.jsx'), import('./smartArtLayouts.js'), import('./smartArtVista.js')]).then(([j, l, v]) => v.carregarDesenho().then(() => { SA = { j, l }; setD(SA); })); }, [d]); return d; }
function useWa() { const [d, setD] = useState(WA); useEffect(() => { if (!d) Promise.all([import('./wordArt.js'), import('./wordArtWarp.js')]).then(([a, w]) => { WA = { a, w }; setD(WA); }); }, [d]); return d; }
const Carregando = () => <div className="dc-gsa" aria-busy="true"><span className="dc-gi-cab">Carregando…</span></div>;

/** Design do SmartArt › Layouts */
export function GaleriaLayoutsSa({ executar, fechar, bloq }) {
  const D = useSa();
  if (!D) return <Carregando />;
  return (
    <div className="dc-gsa" role="group" aria-label="Layouts de SmartArt" data-galeria-sa="layouts">
      {D.l.LAYOUTS.map((l) => <button key={l.id} type="button" disabled={!!bloq} title={l.nome} aria-label={l.nome} data-sa-layout={l.id} onClick={() => { fechar(); executar('smartArt.layout|' + l.id); }}><D.j.Previa item={{ k: l.id, layout: l.id }} w={52} h={30} /></button>)}
    </div>
  );
}
/** Design do SmartArt › Alterar Cores */
export function GaleriaCoresSa({ executar, fechar, bloq }) {
  const D = useSa();
  if (!D) return <Carregando />;
  return (
    <div className="dc-gcores" role="group" aria-label="Cores do SmartArt" data-galeria-sa="cores">
      {D.l.CORES.map((c) => { const P = D.l.paleta(c.id); return <button key={c.id} type="button" disabled={!!bloq} data-sa-cores={c.id} onClick={() => { fechar(); executar('smartArt.cores|' + c.id); }}><i aria-hidden="true">{[0, 1, 2, 3].map((i) => <b key={i} style={{ background: '#' + P.cor(i, 4), boxShadow: P.contorno ? 'inset 0 0 0 1.5px #' + P.linha : 'none' }} />)}</i>{c.nome}</button>; })}
    </div>
  );
}
/** Inserir › WordArt e Formato da Forma › Estilos Rápidos de WordArt (cmd: inserir.wordArt ou wordArt.estilo) */
export function GaleriaWordArt({ executar, fechar, bloq, cmd = 'inserir.wordArt' }) {
  const D = useWa();
  if (!D) return <Carregando />;
  return (
    <div className="dc-gwa" role="group" aria-label="Estilos de WordArt" data-galeria-wa={cmd}>
      {D.a.ESTILOS_WA.map((e) => { const c = D.a.corDoEstilo(e); return <button key={e.k} type="button" disabled={!!bloq} title={e.nome} aria-label={e.nome} data-wa={e.k} onClick={() => { fechar(); executar(cmd + '|' + e.k); }} style={{ color: c.fundo ? '#' + c.fundo : 'transparent', WebkitTextStroke: c.linha ? `1px #${c.linha}` : (c.fundo === 'FFFFFF' ? '1px #bbb' : '0'), textShadow: [c.sombra && '1.5px 1.5px 1.5px rgba(0,0,0,.45)', c.brilho && `0 0 4px #${c.brilho}`].filter(Boolean).join(',') || 'none' }}>A</button>; })}
    </div>
  );
}
export const GaleriaEstilosWordArt = (p) => <GaleriaWordArt {...p} cmd="wordArt.estilo" />;
function MiniWarp({ D, prst }) {
  const ref = useRef(null);
  useEffect(() => { const el = ref.current; if (!el) return; el.textContent = ''; const txbx = '<w:p><w:r><w:rPr><w:color w:val="2E6E3C"/><w:sz w:val="40"/></w:rPr><w:t>abcde</w:t></w:r></w:p>'; el.appendChild(D.w.svgWarp(document, txbx, prst, 44, 32)); }, [prst]);
  return <span ref={ref} style={{ position: 'relative', display: 'block', width: '44pt', height: '32pt' }} aria-hidden="true" />;
}
/** Formato da Forma › Efeitos de Texto › Transformar */
export function GaleriaTransformar({ executar, fechar, bloq }) {
  const D = useWa();
  if (!D) return <Carregando />;
  return (
    <div className="dc-gtr" role="group" aria-label="Transformar" data-galeria-wa="transformar">
      {D.a.TRANSFORMACOES.map((t) => <button key={t.k} type="button" disabled={!!bloq} title={t.nome} aria-label={t.nome} data-wa-tr={t.k} onClick={() => { fechar(); executar('wordArt.transformar|' + t.k); }}><MiniWarp D={D} prst={t.k} /></button>)}
    </div>
  );
}
