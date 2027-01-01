/* Vértice Docs · Planilha (v0.6.334): Exibir › Dividir, como no Excel: uma segunda vista da mesma aba, em cima ou ao lado, com a rolagem dela.
   Em cima, as colunas andam junto com a vista principal; ao lado, as linhas. A segunda vista serve para ver e escolher células (e apontar numa
   conta); a edição aparece na vista principal. A divisão vale enquanto o arquivo está aberto: não muda o arquivo. */
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { geometria, ondeCaiu, pintarGrade } from './grade.js';
import { contornoDe } from './contorno.js';
import { fonteImpressao } from './imprimirLivro.js';
import './excel4.css';

const ALT = 120;
/** Os gráficos e as figuras da aba, como imagem (só para ver). Espera um pouco: a mudança seguida de outra não refaz tudo. */
function usarFiguras(c, motor, abaId) {
  const aba = c.abas[abaId], [l, setL] = useState([]);
  useEffect(() => { if (!aba.objs || !aba.objs.length) { setL([]); return undefined; } const t = setTimeout(() => { try { setL(fonteImpressao(c, motor, abaId, '').objetos.filter((o) => o.svg).map((o) => ({ o, src: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(o.svg) }))); } catch { setL([]); } }, ALT); return () => clearTimeout(t); }, [aba.objs, motor.rev, abaId, c.estilos]); // eslint-disable-line react-hooks/exhaustive-deps
  return l;
}
function Vista({ acoes, modo, tam, principal, junto, c, motor, abaId, linhas, colunas, z, cong, cores, familia, mesclas, sel, foco, refsFormula, extL, extC, rev }) {
  const mudarTam = (n) => acoes.current.mudarTam(n), tirar = () => acoes.current.tirar(), aoCelula = (...a) => acoes.current.celula(...a), aoEstender = (...a) => acoes.current.estender(...a), aoEditar = (...a) => acoes.current.editar(...a), aoRolarJunto = (...a) => acoes.current.rolar(...a); /* sempre as de agora: a vista só se redesenha quando muda o que ela mostra */
  const aba = c.abas[abaId], rolRef = useRef(null), cvRef = useRef(null), cgRef = useRef(null), quadro = useRef(0), [v, setV] = useState({ x: 0, y: 0 }), [box, setBox] = useState({ W: 0, H: 0 }), cima = modo === 'cima', figuras = usarFiguras(c, motor, abaId);
  useLayoutEffect(() => { const el = rolRef.current; if (!el) return undefined; const med = () => setBox({ W: el.clientWidth, H: el.clientHeight }); med(); const ro = new ResizeObserver(med); ro.observe(el); return () => ro.disconnect(); }, []);
  const cl = cong ? cong.l : 0, cc = cong ? cong.c : 0, eh = (linhas.pos(extL) - linhas.pos(cl)) * z + box.H, ew = (colunas.pos(extC) - colunas.pos(cc)) * z + box.W, esp = { width: cima ? '100%' : Math.min(ew, 1.5e7), height: cima ? Math.min(eh, 1.5e7) : '100%' };
  /* começa onde a principal está: em cima, as linhas da hora da divisão */
  useLayoutEffect(() => { const el = rolRef.current; if (!el) return; if (cima) el.scrollTop = 0; else el.scrollLeft = 0; setV({ x: 0, y: 0 }); }, [abaId, cima]);
  const sx = cima ? junto.x : v.x, sy = cima ? v.y : junto.y, G = useMemo(() => geometria({ linhas, colunas, z, sx, sy, cong, W: box.W, H: box.H, contorno: contornoDe(aba), semCab: !!aba.semCab }), [linhas, colunas, z, sx, sy, cong, box, aba.semCab, aba.grpL, aba.grpC, aba.grpFL, aba.grpFC]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const cv = cvRef.current; if (!cv || !box.W || !box.H) return; const dpr = window.devicePixelRatio || 1, w = Math.round(box.W * dpr), h = Math.round(box.H * dpr); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.style.width = box.W + 'px'; cv.style.height = box.H + 'px'; }
    const pinta = () => pintarGrade(cv, cgRef.current, { dpr, c, motor, abaId, G, cores, familia, grade: !aba.semGrade, mesclas, sel, refsFormula, celular: false, somenteLeitura: true, foco }, { W: box.W, H: box.H }); cancelAnimationFrame(quadro.current); pinta(); quadro.current = 0;
  }, [c, motor, abaId, G, cores, familia, mesclas, sel, refsFormula, foco, box, rev, aba.semGrade]);
  const ponto = (ev) => { const r = rolRef.current.getBoundingClientRect(); return ondeCaiu(G, ev.clientX - r.left, ev.clientY - r.top); }, puxa = useRef(null), toque = useRef(null);
  const baixa = (ev) => { if (ev.button) return; const o = ponto(ev); if (ev.pointerType === 'touch') { toque.current = { o, t: Date.now(), x: ev.clientX, y: ev.clientY }; return; } if (o.tipo !== 'cel') return; aoCelula(o.l, o.c, ev.shiftKey); puxa.current = { l: o.l, c: o.c }; try { cvRef.current.setPointerCapture(ev.pointerId); } catch { /* sem captura */ } };
  const move = (ev) => { if (!puxa.current || !(ev.buttons & 1)) return; const o = ponto(ev); if (o.tipo === 'cel' && (o.l !== puxa.current.l || o.c !== puxa.current.c)) { puxa.current = { l: o.l, c: o.c }; aoEstender(o.l, o.c); } };
  const solta = (ev) => { puxa.current = null; const t = toque.current; toque.current = null; if (t && Date.now() - t.t < 500 && Math.hypot(ev.clientX - t.x, ev.clientY - t.y) < 10 && t.o.tipo === 'cel') aoCelula(t.o.l, t.o.c, false); };
  const roda = (ev) => { const d = cima ? ev.deltaX : ev.deltaY; if (d && (cima ? Math.abs(ev.deltaX) > Math.abs(ev.deltaY) : Math.abs(ev.deltaY) > Math.abs(ev.deltaX))) { ev.preventDefault(); aoRolarJunto(cima ? d : 0, cima ? 0 : d); } else if (!cima && ev.shiftKey) { /* o navegador rola para o lado */ } };
  useEffect(() => { const el = rolRef.current; if (!el) return undefined; el.addEventListener('wheel', roda, { passive: false }); return () => el.removeEventListener('wheel', roda); });
  const arr = useRef(null), divisor = {
    onPointerDown: (ev) => { ev.preventDefault(); arr.current = { p: cima ? ev.clientY : ev.clientX, t: tam }; try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch { /* sem captura */ } },
    onPointerMove: (ev) => { if (arr.current) mudarTam(arr.current.t + (cima ? ev.clientY : ev.clientX) - arr.current.p); }, onPointerUp: () => { if (arr.current && tam < 44) tirar(); arr.current = null; }, onPointerCancel: () => { arr.current = null; }, onDoubleClick: tirar,
    onKeyDown: (ev) => { const d = { ArrowUp: -20, ArrowLeft: -20, ArrowDown: 20, ArrowRight: 20 }[ev.key]; if (d) { ev.preventDefault(); mudarTam(tam + d); } else if (ev.key === 'Delete' || ev.key === 'Escape') { ev.preventDefault(); tirar(); } } };
  const caixa = cima ? { height: tam } : { width: tam, height: principal.H };
  return (
    <div className={'pl-div ' + (cima ? 'cima' : 'lado')} data-pl-div={modo}>
      <div className="pl-div-v" style={caixa} role="group" aria-label={cima ? 'Segunda vista da aba, em cima' : 'Segunda vista da aba, ao lado'}>
        <div className="pl-div-rol" ref={rolRef} onScroll={(ev) => { const el = ev.currentTarget; setV({ x: el.scrollLeft / z, y: el.scrollTop / z }); }} style={cima ? { overflowX: 'hidden', overflowY: 'auto' } : { overflowX: 'auto', overflowY: 'hidden' }}>
          <div style={esp}><canvas ref={cvRef} className="pl-div-cv" aria-hidden="true" onMouseDown={(ev) => ev.preventDefault()} onPointerDown={baixa} onPointerMove={move} onPointerUp={solta} onPointerCancel={() => { puxa.current = null; toque.current = null; }} onDoubleClick={(ev) => { const o = ponto(ev); if (o.tipo === 'cel') aoEditar(o.l, o.c); }} /></div>
        </div>
        <canvas ref={cgRef} className="pl-cv-cong" aria-hidden="true" />
        {figuras.length > 0 && <div className="pl-div-figs" style={{ left: G.hw + G.fx, top: G.hh + G.fy }}>{figuras.map(({ o, src }) => { const [fe, ft, fd, fb] = o.folga || [0, 0, 0, 0], x = G.xDe(o.c) + ((o.dx || 0) - fe) * z, y = G.yDe(o.l) + ((o.dy || 0) - ft) * z, w = (o.w + fe + fd) * z, h = (o.h + ft + fb) * z; return o.l < cl || o.c < cc || x > box.W || y > box.H || x + w < 0 || y + h < 0 ? null : <img key={o.id} src={src} alt="" draggable={false} style={{ left: x - G.hw - G.fx, top: y - G.hh - G.fy, width: w, height: h }} />; })}</div>}
      </div>
      <div className="pl-div-b" role="separator" tabIndex={0} aria-orientation={cima ? 'horizontal' : 'vertical'} aria-label="Divisão da janela: arraste para mudar o tamanho, dois cliques para tirar" aria-valuenow={Math.round(tam)} data-pl-divisor style={cima ? undefined : { left: tam, height: principal.H }} {...divisor}><i /></div>
    </div>
  );
}
export const VistaDividida = memo(Vista, (a, b) => Object.keys(b).every((k) => (k === 'principal' ? a.principal.H === b.principal.H : k === 'junto' ? (b.modo === 'cima' ? a.junto.x === b.junto.x : a.junto.y === b.junto.y) : a[k] === b[k])));
export const limites = (modo, area) => { const t = modo === 'cima' ? area.H : area.W; return [40, Math.max(60, t - (modo === 'cima' ? 110 : 140))]; };
