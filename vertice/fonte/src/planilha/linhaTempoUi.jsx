/* Vértice Docs v0.6.233 — Tabela dinâmica: a caixa da linha do tempo (por cima da grade) e a janela para inserir. As contas estão em
   linhaTempo.js; mover, mudar o tamanho e excluir são os mesmos da segmentação (segmentacaoUi.jsx).
   Mouse: clicar escolhe um período, arrastar ou Shift+clique escolhe vários. Dedo: tocar escolhe, deslizar rola, as pontas esticam. */
import { useEffect, useRef, useState } from 'react';
import { Icone, Janela } from '../ui/comum.jsx';
import { PASSOS, TEMPO, camposDeData, dinComPeriodo, fimDe, grupoDoPeriodo, inicioDe, nomeDoPeriodo, novasLinhasDoTempo, numDoPeriodo, textoDoPeriodo } from './linhaTempo.js';
import { caminhoSeg, nomeLivre, nomesDeSeg } from './segmentacao.js';
import { aplicarDin, aplicarDins } from './dinamicaAcoes.js';
import { abaDaRef, expandir } from './dinamicasVarias.js';
import './linhaTempo.css';

export function CaixaTempo({ s, e, aplicar, trocarPasso, somenteLeitura, minimo, aoBaixarTitulo }) {
  const faixa = useRef(null), dentro = useRef(null), [x, setX] = useState(0), [temp, setTemp] = useState(null);
  const p = s.tempo, i1 = numDoPeriodo(e.min, p), i2 = numDoPeriodo(e.max, p), n = i2 - i1 + 1, larg = Math.max(40, (s.w || TEMPO.W) - 14), L = Math.max(minimo, p === 'dia' ? 30 : 42, Math.min(96, Math.floor(larg / n)));
  const a = temp ? Math.min(temp[0], temp[1]) : e.de != null ? Math.max(i1, numDoPeriodo(e.de, p)) : null, b = temp ? Math.max(temp[0], temp[1]) : e.de != null ? Math.min(i2, numDoPeriodo(e.ate, p)) : null;
  const tem = a != null && a <= b, de = temp ? inicioDe(a, p) : e.de, ate = temp ? fimDe(b, p) : e.ate;
  /* ao abrir e ao trocar o passo, mostra o começo do período escolhido */
  useEffect(() => { const f = faixa.current; if (f) { f.scrollLeft = tem ? Math.max(0, (a - i1) * L - L) : 0; setX(f.scrollLeft); } }, [p]); // eslint-disable-line react-hooks/exhaustive-deps
  const iEm = (cx) => { const q = dentro.current.getBoundingClientRect(); return Math.max(i1, Math.min(i2, i1 + Math.floor((cx - q.left) / (q.width || 1) * n))); };
  const gravar = (u, v) => aplicar(inicioDe(Math.min(u, v), p), fimDe(Math.max(u, v), p));
  const arrastar = (ev, fixo, i0) => {
    if (somenteLeitura || ev.button) return; ev.preventDefault(); ev.stopPropagation();
    const id = ev.pointerId; let v = i0; setTemp([fixo, i0]);
    const anda = (m) => { if (m.pointerId !== id) return; const f = faixa.current, r = f.getBoundingClientRect(); if (m.clientX > r.right - 12) f.scrollLeft += 12; else if (m.clientX < r.left + 12) f.scrollLeft -= 12; const i = iEm(m.clientX); if (i !== v) { v = i; setTemp([fixo, i]); } };
    const fim = (m, vale) => { removeEventListener('pointermove', anda); removeEventListener('pointerup', sobe); removeEventListener('pointercancel', cancela); setTemp(null); if (vale) gravar(fixo, v); };
    const sobe = (m) => { if (m.pointerId === id) fim(m, true); }, cancela = (m) => { if (m.pointerId === id) fim(m, false); };
    addEventListener('pointermove', anda); addEventListener('pointerup', sobe); addEventListener('pointercancel', cancela);
  };
  const baixar = (ev, i) => { if (ev.pointerType === 'touch') return; /* o dedo rola; tocar chega no clique */ if (ev.shiftKey && tem) arrastar(ev, i < a ? b : a, i); else arrastar(ev, i, i); };
  const ponta = (lado) => (
    <button type="button" className={'lt-ponta ' + lado} data-lt-ponta={lado} aria-label={lado === 'ini' ? 'Mudar o começo do período' : 'Mudar o fim do período'} style={{ left: (lado === 'ini' ? a - i1 : b - i1 + 1) * L }}
      onPointerDown={(ev) => arrastar(ev, lado === 'ini' ? b : a, lado === 'ini' ? a : b)} onKeyDown={(ev) => { const d = ev.key === 'ArrowLeft' ? -1 : ev.key === 'ArrowRight' ? 1 : 0; if (!d) return; ev.preventDefault(); ev.stopPropagation(); const u = lado === 'ini' ? Math.max(i1, Math.min(b, a + d)) : a, v = lado === 'fim' ? Math.max(a, Math.min(i2, b + d)) : b; gravar(u, v); }} />
  );
  const itens = [], pri = Math.max(i1, i1 + Math.floor(x / L) - 6), ult = Math.min(i2, pri + Math.ceil(larg / L) + 13);
  for (let i = pri; i <= ult; i++) {
    const g = grupoDoPeriodo(i, p), novo = g && (i === i1 || grupoDoPeriodo(i - 1, p) !== g || (i === pri && i > i1)), on = !tem || (i >= a && i <= b);
    itens.push(<span key={i} className="lt-p" style={{ left: (i - i1) * L, width: L }}>{novo && <em>{g}</em>}<span>{nomeDoPeriodo(i, p)}</span>
      <button type="button" className={'lt-b' + (on ? ' on' : '')} data-lt-p={i - i1} aria-pressed={on} aria-label={textoDoPeriodo(inicioDe(i, p), fimDe(i, p))} title={textoDoPeriodo(inicioDe(i, p), fimDe(i, p))} disabled={somenteLeitura}
        onPointerDown={(ev) => baixar(ev, i)} onClick={(ev) => { if (ev.detail === 0 || (ev.nativeEvent && ev.nativeEvent.pointerType === 'touch')) gravar(i, i); }} /></span>);
  }
  return (
    <>
      {!s.semTitulo && <div className="seg-cab" data-seg-titulo onPointerDown={aoBaixarTitulo}><b title={s.titulo}>{s.titulo}</b>
        <button type="button" className="seg-ic" data-seg-limpar disabled={!e.filtrada || somenteLeitura} aria-label={'Limpar filtro de ' + s.titulo} title="Limpar filtro" onClick={() => aplicar(null)}><Icone n="n:limparFiltro" /></button></div>}
      <div className="lt-linha"><output data-lt-texto>{textoDoPeriodo(de, ate)}</output>
        <select aria-label="Passo da linha do tempo" data-lt-passo value={p} disabled={somenteLeitura} onPointerDown={(ev) => ev.stopPropagation()} onKeyDown={(ev) => ev.stopPropagation()} onChange={(ev) => trocarPasso(ev.target.value)}>{PASSOS.map(([id, nome]) => <option key={id} value={id}>{nome}</option>)}</select></div>
      <div className="lt-faixa" ref={faixa} data-lt-faixa onScroll={(ev) => setX(ev.currentTarget.scrollLeft)} onPointerDown={(ev) => ev.stopPropagation()} onWheel={(ev) => { ev.stopPropagation(); if (!ev.deltaX) ev.currentTarget.scrollLeft += ev.deltaY; }}>
        <div className="lt-dentro" ref={dentro} style={{ width: n * L }}>{itens}{tem && !somenteLeitura && <>{ponta('ini')}{ponta('fim')}</>}</div>
      </div>
    </>
  );
}

/** Guarda o período escolhido na tabela dinâmica (um Ctrl+Z desfaz). */
export const aplicarPeriodo = (ctx, s, e, de, ate) => aplicarDins({ ...ctx, lista: e.refs.map((ref) => ({ ref, novo: dinComPeriodo(ctx.c, ref, s.cn, de, ate) })), rotulo: de == null ? 'Limpar a linha do tempo' : 'Linha do tempo' });

/** Inserir › Linha do tempo: um campo de data entra direto; com mais de um, a janela pergunta quais. */
export function abrirInserirTempo({ c, abaId, ref, motor, mudar, cx, depois }) {
  const campos = camposDeData(c, motor, ref);
  if (!campos.length) { cx.avisar('A lista de origem não tem uma coluna de data. A linha do tempo precisa de uma.', { ic: 'info', longo: true }); return; }
  const por = (quais) => inserirTempo({ c, abaId, ref, motor, mudar, cx, campos: quais, depois });
  if (campos.length === 1) por(campos); else cx.perguntar({ Componente: JanelaInserirTempo, props: { campos, aoAplicar: por } });
}
export function inserirTempo({ c, abaId, ref, motor, mudar, cx, campos, depois }) {
  const toque = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches, embaixo = typeof innerWidth === 'number' && innerWidth < 700, aba = abaDaRef(abaId);
  const lista = novasLinhasDoTempo(c, aba, ref, campos, { usados: nomesDeSeg(c), nomeLivre, toque, embaixo, motor });
  aplicarDin({ c, abaId: ref, motor, mudar, avisar: cx.avisar, perguntar: cx.perguntar, novo: expandir(c).abas[ref].din, rotulo: 'Inserir linha do tempo', mais: { [caminhoSeg(aba)]: lista }, depois: () => { if (depois) depois(); cx.avisar(`Linha do tempo inserida ${embaixo ? 'embaixo' : 'ao lado'} do resumo. ${toque ? 'Toque num período para filtrar; puxe as pontas para esticar.' : 'Clique num período ou arraste para escolher vários.'}`, { ic: 'data' }); } });
}
export function JanelaInserirTempo({ campos, aoAplicar, aoFechar }) {
  const [marc, setMarc] = useState(() => new Set());
  const alternar = (t) => setMarc((m) => { const n = new Set(m); if (n.has(t)) n.delete(t); else n.add(t); return n; });
  return (
    <Janela titulo="Inserir linha do tempo" icone="data" aoFechar={aoFechar} classe="pl-jdados pl-jseg" rodape={(
      <><span className="sp" /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-lti-ok disabled={!marc.size} onClick={() => { aoAplicar(campos.filter((x) => marc.has(x))); aoFechar(); }}>OK</button></>
    )}>
      <section className="rg-cartao"><span className="rg-cab">Uma linha do tempo para cada data marcada</span>
        <div className="pl-jseg-lista">{campos.map((x, i) => <label key={x} className="dd-col"><input type="checkbox" data-lti-campo={x} {...(i === 0 ? { 'data-foco': '' } : {})} checked={marc.has(x)} onChange={() => alternar(x)} /><span>{x}</span></label>)}</div>
      </section>
    </Janela>
  );
}
