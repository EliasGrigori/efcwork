/* Vértice Docs · Documento (v0.6.159, 0.7.8a): Exibir › Régua, como a do Word. Em cima: as margens (cinza), os centímetros contados
   da margem esquerda, os marcadores de recuo do parágrafo do cursor (primeira linha, deslocamento, recuo esquerdo e direito) e as
   tabulações; arrastar muda o parágrafo, clicar na régua põe uma tabulação do tipo escolhido no canto, arrastar a tabulação para fora
   tira. Do lado: as margens de cima e de baixo da folha do cursor. Arrastar a borda do cinza muda a margem da seção. */
import { useEffect, useRef, useState } from 'react';

const PT = 4 / 3, CM = 72 / 2.54, TW_CM = 1440 / 2.54;
const TIPOS = [['left', 'Tabulação Esquerda', 'L'], ['center', 'Tabulação Centralizada', '⊥'], ['right', 'Tabulação Direita', '⅃'], ['decimal', 'Tabulação Decimal', '⊥.']];
const fmt = (n) => (Math.round(n * 100) / 100).toString().replace('.', ',');

/** a folha da página k na tela (relativa à área): { x, y, w, h, esc } */
function caixaDaFolha(area, k) {
  const f = area && area.querySelector(`.dc-folha[data-folha="${k + 1}"]`);
  if (!f) return null;
  const a = area.getBoundingClientRect(), r = f.getBoundingClientRect(), esc = r.width / (f.offsetWidth || r.width || 1);
  return { x: r.left - a.left, y: r.top - a.top, w: r.width, h: r.height, esc };
}

export function ReguaDoc({ ed, area, pagina, versao, vertical = true }) {
  const [cx, setCx] = useState(null), [par, setPar] = useState(null), [tipo, setTipo] = useState(0), [guia, setGuia] = useState(null);
  const arrasto = useRef(null);
  const k = Math.max(0, (pagina || 1) - 1);
  /* acompanha a rolagem, o zoom e a página do cursor */
  useEffect(() => {
    if (!area) return undefined;
    let pedido = 0;
    const medir = () => { pedido = 0; setCx(caixaDaFolha(area, k)); };
    const agendar = () => { if (!pedido) pedido = requestAnimationFrame(medir); };
    medir();
    area.addEventListener('scroll', agendar, { passive: true }); window.addEventListener('resize', agendar);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(agendar) : null; if (ro) ro.observe(area);
    return () => { area.removeEventListener('scroll', agendar); window.removeEventListener('resize', agendar); if (ro) ro.disconnect(); if (pedido) cancelAnimationFrame(pedido); };
  }, [area, k, versao]);
  useEffect(() => { setPar(ed.ligado('valor.paragrafoRegua') || null); }, [ed, versao, pagina]);
  if (!cx) return null;
  const fi = ed.folhaInfo(k), pag = fi.g.pag, larg = fi.g.largura, s = cx.esc * PT; /* px por pt na tela */
  const podeEditar = ed.view.editable;
  const xDe = (pt) => (pag.esq + pt) * s; /* pt da margem esquerda para px na régua */
  const ptDe = (ev, alvo) => { const r = alvo.getBoundingClientRect(); return (ev.clientX - r.left) / s - pag.esq; };
  const ptDeY = (ev, alvo) => { const r = alvo.getBoundingClientRect(); return (ev.clientY - r.top) / s; };
  const passo = (pt) => Math.round(pt / (CM / 4)) * (CM / 4); /* de 0,25 cm em 0,25 cm, como o Word sem Alt */
  const esq = par ? par.esq : 0, dir = par ? par.dir : 0, prim = par ? par.primeira : 0, tabs = (par && par.tabs) || [];

  const comecar = (ev, tipoArr, dados = {}) => {
    if (!podeEditar || ev.button > 0) return;
    ev.preventDefault(); ev.stopPropagation();
    const regua = ev.currentTarget.closest('[data-regua]');
    arrasto.current = { tipoArr, regua, ...dados };
    const mover = (e) => {
      const a = arrasto.current; if (!a) return;
      if (a.tipoArr === 'cima' || a.tipoArr === 'baixo') { const y = Math.max(0, Math.min(pag.altura, ptDeY(e, a.regua))); a.v = y; setGuia({ y: y * s }); return; }
      const x = passo(e.altKey ? ptDe(e, a.regua) : ptDe(e, a.regua)); a.v = Math.max(-pag.esq, Math.min(larg + pag.dir, e.altKey ? ptDe(e, a.regua) : x));
      a.fora = a.tipoArr === 'tab' && Math.abs(e.clientY - a.regua.getBoundingClientRect().bottom) > 24;
      setGuia({ x: xDe(a.v), fora: a.fora });
    };
    const soltar = () => {
      document.removeEventListener('pointermove', mover, true); document.removeEventListener('pointerup', soltar, true);
      const a = arrasto.current; arrasto.current = null; setGuia(null);
      if (!a || a.v == null) return;
      aplicar(a);
    };
    document.addEventListener('pointermove', mover, true); document.addEventListener('pointerup', soltar, true);
  };
  const cm = (pt) => Math.round((pt / CM) * 100) / 100;
  function aplicar(a) {
    const v = a.v;
    if (a.tipoArr === 'primeira') { const p = v - esq; ed.porParagrafo(p > 0.5 ? { especial: 'primeira', por: cm(p) } : p < -0.5 ? { especial: 'deslocamento', por: cm(-p) } : { especial: 'nenhum' }); }
    else if (a.tipoArr === 'deslocamento') { const fl = esq + prim, p = fl - v; ed.porParagrafo({ esq: cm(v), ...(p > 0.5 ? { especial: 'primeira', por: cm(p) } : p < -0.5 ? { especial: 'deslocamento', por: cm(-p) } : { especial: 'nenhum' }) }); }
    else if (a.tipoArr === 'esquerdo') ed.porParagrafo({ esq: cm(v) });
    else if (a.tipoArr === 'direito') ed.porParagrafo({ dir: cm(larg - v) });
    else if (a.tipoArr === 'tab') { const resto = tabs.filter((_, i) => i !== a.i); ed.comando('paragrafo.aplicarTabs|' + JSON.stringify({ tabs: a.fora ? resto : [...resto, { ...tabs[a.i], pos: Math.max(0, v) }] })); }
    else if (a.tipoArr === 'margemEsq' || a.tipoArr === 'margemDir') {
      const novo = a.tipoArr === 'margemEsq' ? pag.esq + v : pag.largura - (pag.esq + v);
      if (novo >= 0 && novo < pag.largura / 2) ed.porPagina({ margens: { [a.tipoArr === 'margemEsq' ? 'l' : 'r']: Math.round((novo / CM) * TW_CM) } });
    } else if (a.tipoArr === 'cima' || a.tipoArr === 'baixo') {
      const novo = a.tipoArr === 'cima' ? v : pag.altura - v;
      if (novo >= 0 && novo < pag.altura / 2) ed.porPagina({ margens: { [a.tipoArr === 'cima' ? 't' : 'b']: Math.round((novo / CM) * TW_CM) } });
    }
    ed.view.focus();
  }
  const clicarRegua = (ev) => {
    if (!podeEditar || ev.target.closest('[data-marca]')) return;
    const x = passo(ptDe(ev, ev.currentTarget));
    if (x <= 0 || x >= larg) return;
    ed.comando('paragrafo.aplicarTabs|' + JSON.stringify({ tabs: [...tabs, { pos: x, tipo: TIPOS[tipo][0], lider: 'none' }] }));
    ed.view.focus();
  };

  /* os traços: de 0,25 cm em 0,25 cm, os números a cada cm (contados da margem esquerda para os dois lados) */
  const tracos = [];
  for (let q = Math.floor(-pag.esq / (CM / 4)); q * (CM / 4) <= larg + pag.dir; q++) {
    const pt = q * (CM / 4), x = xDe(pt);
    if (q % 4 === 0 && q !== 0) tracos.push(<span key={q} className="dc-rg-num" style={{ left: x }}>{Math.abs(q / 4)}</span>);
    else if (q % 4 !== 0) tracos.push(<i key={q} className={'dc-rg-t' + (q % 2 === 0 ? ' meio' : '')} style={{ left: x }} />);
  }
  const tracosV = [];
  for (let q = 1; q * (CM / 4) < pag.altura; q++) {
    const pt = q * (CM / 4), y = pt * s, rel = pt - pag.cima;
    if (Math.abs(rel % CM) < 0.01 && Math.round(rel / CM) !== 0) tracosV.push(<span key={q} className="dc-rg-num v" style={{ top: y }}>{Math.abs(Math.round(rel / CM))}</span>);
    else if (Math.abs(rel % (CM / 2)) < 0.01) tracosV.push(<i key={q} className="dc-rg-t v meio" style={{ top: y }} />);
  }
  const alto = Math.min(cx.h, Math.max(0, (area.clientHeight || 0) - Math.max(0, cx.y)));
  return (
    <>
      <div className="dc-regua-h" data-regua="h" style={{ left: cx.x, width: cx.w }} onPointerDown={(e) => { if (!e.target.closest('[data-marca]')) clicarRegua(e); }}
        title="Régua: clique para pôr uma tabulação; arraste os marcadores para mudar os recuos">
        <b className="dc-rg-margem" style={{ left: 0, width: pag.esq * s }} data-marca="margemEsq" onPointerDown={(e) => { if (Math.abs(e.nativeEvent.offsetX - pag.esq * s) < 6) comecar(e, 'margemEsq', { v: null }); }} />
        <b className="dc-rg-margem" style={{ left: xDe(larg), width: pag.dir * s }} data-marca="margemDir" onPointerDown={(e) => { if (e.nativeEvent.offsetX < 6) comecar(e, 'margemDir', { v: null }); }} />
        {tracos}
        {par && <>
          <span className="dc-rg-mk prim" data-marca="primeira" title="Recuo da Primeira Linha" style={{ left: xDe(esq + prim) }} onPointerDown={(e) => comecar(e, 'primeira')} />
          <span className="dc-rg-mk desl" data-marca="deslocamento" title="Recuo Deslocado" style={{ left: xDe(esq) }} onPointerDown={(e) => comecar(e, 'deslocamento')} />
          <span className="dc-rg-mk esq" data-marca="esquerdo" title="Recuo à Esquerda" style={{ left: xDe(esq) }} onPointerDown={(e) => comecar(e, 'esquerdo')} />
          <span className="dc-rg-mk dir" data-marca="direito" title="Recuo à Direita" style={{ left: xDe(larg - dir) }} onPointerDown={(e) => comecar(e, 'direito')} />
          {tabs.map((t, i) => <span key={i} className={'dc-rg-tab ' + t.tipo} data-marca="tab" data-tab={fmt(cm(t.pos))} title={(TIPOS.find((x) => x[0] === t.tipo) || TIPOS[0])[1] + ' em ' + fmt(cm(t.pos)) + ' cm (arraste para fora para tirar)'} style={{ left: xDe(t.pos) }} onPointerDown={(e) => comecar(e, 'tab', { i })} />)}
        </>}
      </div>
      <button type="button" className="dc-rg-canto" data-regua-tipo={TIPOS[tipo][0]} title={TIPOS[tipo][1] + ' (clique para trocar)'} aria-label={TIPOS[tipo][1]} style={{ left: Math.max(2, cx.x - 24) }} onClick={() => setTipo((tipo + 1) % TIPOS.length)}>{TIPOS[tipo][2]}</button>
      {vertical && alto > 0 && <div className="dc-regua-v" data-regua="v" style={{ top: Math.max(cx.y, 24), height: alto - Math.max(0, 24 - cx.y), left: Math.max(2, cx.x - 22) }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: cx.y < 24 ? cx.y - 24 : 0, height: cx.h }}>
          <b className="dc-rg-margem v" style={{ top: 0, height: pag.cima * s }} data-marca="cima" onPointerDown={(e) => { if (Math.abs(e.nativeEvent.offsetY - pag.cima * s) < 6) comecar(e, 'cima'); }} />
          <b className="dc-rg-margem v" style={{ top: (pag.altura - pag.baixo) * s, height: pag.baixo * s }} data-marca="baixo" onPointerDown={(e) => { if (e.nativeEvent.offsetY < 6) comecar(e, 'baixo'); }} />
          {tracosV}
        </div>
      </div>}
      {guia && guia.x != null && <i className={'dc-rg-guia' + (guia.fora ? ' fora' : '')} style={{ left: cx.x + guia.x, top: 24, height: Math.min(cx.y + cx.h, area.clientHeight) - 24 }} />}
      {guia && guia.y != null && <i className="dc-rg-guia h" style={{ top: cx.y + guia.y, left: cx.x, width: cx.w }} />}
    </>
  );
}
