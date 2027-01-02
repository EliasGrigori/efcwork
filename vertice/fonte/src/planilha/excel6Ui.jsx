/* Vértice Docs v0.6.339 — Planilha: as janelas da Equação e do SmartArt (carregada só quando abre). */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Janela } from '../ui/comum.jsx';
import * as EQ from './equacaoPl.js';
import * as SA from './smartArtPl.js';
import { CORES as CORES_SA, LAYOUTS } from '../documento/smartArtLayouts.js';
import { linear } from '../documento/equacaoLinear.js';
import { mmlDaEquacao } from '../documento/equacaoMml.js';
import { garantirFonteMat } from '../documento/fontesDoc.js';
import { ESTRUTURAS_EQ, NOMES_ESTRUTURAS, PRONTAS, SIMBOLOS_EQ } from '../documento/equacaoGalerias.js';
import './excel3.css'; import './hipoteses.css'; import './excel4.css'; import '../documento/equacao.css';

const desenhoDe = (itens) => mmlDaEquacao({ para: false, paraAbre: '', paraPr: '', maths: [{ abre: '<m:oMath>', row: itens }] }).replace('<math ', '<math displaystyle="true" ');
const LISTAS = [['prontas', 'Prontas'], ...Object.entries(NOMES_ESTRUTURAS), ['simbolos', 'Símbolos']];

export function JanelaEquacao({ eq, aoInserir, aoExcluir, aoFechar }) {
  const [formato, setFormato] = useState('unicode'), [t, setT] = useState(eq ? EQ.textoDaEq(eq) : ''), [tam, setTam] = useState(eq ? EQ.tamDaEq(eq) : 18), [cor, setCor] = useState(eq ? EQ.corDaEq(eq) : '#1f2d36'), [lista, setLista] = useState('prontas'), [erro, setErro] = useState(''), [indo, setIndo] = useState(false), campo = useRef(null), [, letra] = useState(0);
  useEffect(() => { garantirFonteMat().then(() => letra(1)); }, []);
  const feita = useMemo(() => { if (!t.trim()) return null; try { return EQ.eqDoTexto(t, { formato, tam: Math.max(6, Math.min(96, +tam || 18)), cor }); } catch { return null; } }, [t, formato, tam, cor]), previa = useMemo(() => (feita ? mmlDaEquacao(feita) : ''), [feita]);
  const por = (s, tudo) => { const el = campo.current; if (tudo || !el) { setT(s); setTimeout(() => el && el.focus(), 0); return; } const a = el.selectionStart ?? t.length, b = el.selectionEnd ?? a, novo = t.slice(0, a) + s + t.slice(b); setT(novo); const vazio = s.search(/\(\)|\{\}/), p = a + (vazio >= 0 ? vazio + 1 : s.length); setTimeout(() => { el.focus(); el.setSelectionRange(p, p); }, 0); };
  const trocar = (f) => { if (f === formato) return; try { if (feita) setT(EQ.textoDaEq(feita, f)); } catch { /* fica o texto */ } setFormato(f); };
  const ok = async () => { if (!feita) { setErro('Escreva a equação.'); return; } setIndo(true); const d = await EQ.desenharEq(feita); setIndo(false); if (!d) { setErro('Este navegador não deixou desenhar a equação. Use o Chrome ou o Edge.'); return; } aoFechar(); aoInserir({ ...d, eq: feita, nome: EQ.falada(feita).slice(0, 200) }); };
  return (
    <Janela titulo={eq ? 'Mudar a equação' : 'Equação'} icone="n:equacao" aoFechar={aoFechar} classe="rg-jan hp-jan eq-jan" rodape={<>{aoExcluir && <button type="button" className="btn sm" data-eq-excluir onClick={() => { aoFechar(); aoExcluir(); }}>Excluir</button>}<span className="sp" /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-eq-ok disabled={!feita || indo} onClick={ok}>{eq ? 'Aplicar' : 'Inserir'}</button></>}>
      <div className="janela-c rg-corpo">
        <div className="eq-previa" data-eq-previa aria-label="Como fica">{previa ? <span dangerouslySetInnerHTML={{ __html: previa }} /> : <span className="rg-dica">A equação aparece aqui.</span>}</div>
        <label className="campo-t">{formato === 'latex' ? 'Equação em LaTeX' : 'Equação'}<textarea ref={campo} rows={2} value={t} data-foco="" autoFocus data-eq-texto spellCheck={false} placeholder={formato === 'latex' ? 'x=\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}' : 'x=(−b±√(b^2−4ac))/2a'} onChange={(e) => { setT(e.target.value); setErro(''); }} /></label>
        <div className="eq-opcoes"><label className="campo-t">Escrever em<select value={formato} data-eq-formato onChange={(e) => trocar(e.target.value)}><option value="unicode">Texto, como no Excel</option><option value="latex">LaTeX</option></select></label><label className="campo-t">Tamanho<input type="number" min="6" max="96" value={tam} data-eq-tam onChange={(e) => setTam(e.target.value)} /></label><label className="campo-t">Cor<input type="color" value={cor} data-eq-cor onChange={(e) => setCor(e.target.value)} /></label><label className="campo-t">Pôr<select value={lista} data-eq-lista onChange={(e) => setLista(e.target.value)}>{LISTAS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label></div>
        {erro && <p className="rg-erro" role="alert">{erro}</p>}
        {lista === 'prontas' ? <div className="dc-geq eq-lista">{PRONTAS.map((p) => <button key={p.id} type="button" className="dc-geq-pronta" data-eq-pronta={p.id} onClick={() => por(linear(p.itens(), formato), true)}><span className="dc-geq-nome">{p.nome}</span><span className="dc-geq-mml" dangerouslySetInnerHTML={{ __html: desenhoDe(p.itens()) }} /></button>)}</div>
          : <div className="dc-geq eq-lista"><div className={lista === 'simbolos' ? 'dc-geq-simbolos' : 'dc-geq-grade'}>{lista === 'simbolos' ? SIMBOLOS_EQ.slice(0, 2).flatMap((g) => g.l).filter((s, i, l) => l.indexOf(s) === i).map((s) => <button key={s} type="button" title={s} aria-label={'Símbolo ' + s} data-eq-simbolo={s} onClick={() => por(s)}>{s}</button>) : (ESTRUTURAS_EQ[lista] || []).flatMap((g) => g.itens).map((x) => <button key={x.id} type="button" title={x.nome} aria-label={x.nome} data-eq-modelo={x.id} onClick={() => por(linear(x.itens(), formato))}><span className="dc-geq-mml" dangerouslySetInnerHTML={{ __html: desenhoDe(x.itens()) }} /></button>)}</div></div>}
      </div>
    </Janela>
  );
}

/* ---------- SmartArt (v0.6.339) ---------- */
const GRUPOS_SA = ['Lista', 'Processo', 'Ciclo', 'Hierarquia', 'Relação', 'Matriz', 'Pirâmide'];
export function JanelaSmartArtPl({ c, estado, w = 480, h = 280, aoOk, aoExcluir, aoFechar }) {
  const [e, setE] = useState(() => estado || SA.estadoNovo('process1')), [api, setApi] = useState(null), [foco, setFoco] = useState(null), [erro, setErro] = useState(''), previa = useRef(null), corpo = useRef(null), linhas = SA.planoDe(e.nos);
  useEffect(() => { let v = true; Promise.all([import('../documento/smartArtVista.js'), import('../documento/smartArtDoc.js')]).then(async ([V, D]) => { await V.carregarDesenho(); if (v) setApi({ V, D }); }); return () => { v = false; }; }, []);
  useEffect(() => { const el = previa.current; if (!el || !api) return; const k = Math.min(1, (el.clientWidth - 12) / w, 214 / h), d = api.V.elementoDesenho(document, api.D.lerDesenho(SA.desenhoSa(c, e, w, h, true)), w * 0.75 * k, h * 0.75 * k); el.textContent = ''; el.appendChild(d); }, [api, e, c, w, h]);
  useEffect(() => { if (foco == null || !corpo.current) return; const i = corpo.current.querySelectorAll('[data-sp-linha]')[foco]; if (i) i.focus(); setFoco(null); }, [foco]);
  const gravar = (ls) => setE({ ...e, nos: SA.arvoreDe(ls) });
  const tecla = (ev, i) => {
    if (ev.key === 'Enter') { ev.preventDefault(); const n = [...linhas]; n.splice(i + 1, 0, { texto: '', nivel: linhas[i].nivel }); gravar(n); setFoco(i + 1); }
    else if (ev.key === 'Tab' && !ev.shiftKey && i > 0 && linhas[i - 1].nivel >= linhas[i].nivel) { ev.preventDefault(); gravar(linhas.map((l, k) => (k === i ? { ...l, nivel: l.nivel + 1 } : l))); setFoco(i); }
    else if (ev.key === 'Tab' && ev.shiftKey && linhas[i].nivel > 0) { ev.preventDefault(); gravar(linhas.map((l, k) => (k === i ? { ...l, nivel: l.nivel - 1 } : l))); setFoco(i); }
    else if (ev.key === 'Backspace' && !linhas[i].texto && linhas.length > 1) { ev.preventDefault(); gravar(linhas.filter((_, k) => k !== i)); setFoco(Math.max(0, i - 1)); }
    else if (ev.key === 'ArrowUp' && i > 0) { ev.preventDefault(); setFoco(i - 1); } else if (ev.key === 'ArrowDown' && i < linhas.length - 1) { ev.preventDefault(); setFoco(i + 1); }
  };
  const trocar = (k) => { if (k === 'pdca') setE(SA.estadoNovo('pdca')); else { const vazio = linhas.every((l) => !l.texto || SA.PDCA.includes(l.texto)); setE(vazio ? { ...SA.estadoNovo(k), cores: e.cores } : SA.comLayout(e, k)); } };
  return (
    <Janela titulo={estado ? 'Mudar o SmartArt' : 'SmartArt'} icone="n:smartArt" aoFechar={aoFechar} classe="rg-jan hp-jan sp-jan" rodape={<>{aoExcluir && <button type="button" className="btn sm" data-sp-excluir onClick={() => { aoFechar(); aoExcluir(); }}>Excluir</button>}<span className="sp" /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-sp-ok onClick={async () => { const r = await aoOk(e); if (r === false) setErro('Não deu para desenhar este SmartArt.'); else aoFechar(); }}>{estado ? 'Aplicar' : 'Inserir'}</button></>}>
      <div className="janela-c rg-corpo" ref={corpo}>
        <div className="mn-dois"><label className="campo-t">Modelo<select value={e.layout} data-sp-layout onChange={(ev) => trocar(ev.target.value)}><optgroup label="Qualidade"><option value="pdca">Ciclo PDCA</option></optgroup>{GRUPOS_SA.map((g) => <optgroup key={g} label={g}>{LAYOUTS.filter((l) => l.grupo === g).map((l) => <option key={l.id} value={l.id}>{l.nome}</option>)}</optgroup>)}</select></label><label className="campo-t">Cores<select value={e.cores} data-sp-cores onChange={(ev) => setE({ ...e, cores: ev.target.value })}>{CORES_SA.map((q) => <option key={q.id} value={q.id}>{q.nome}</option>)}</select></label></div>
        <div className="sp-dois">
          <div className="sp-linhas" role="group" aria-label="Textos">{linhas.map((l, i) => <div key={i} className="sp-linha" style={{ paddingLeft: l.nivel * 16 }}><span aria-hidden="true" className="dc-sa-bola" /><input value={l.texto} placeholder="[Texto]" data-sp-linha aria-label={`Texto ${i + 1}, nível ${l.nivel + 1}`} onChange={(ev) => gravar(linhas.map((x, k) => (k === i ? { ...x, texto: ev.target.value } : x)))} onKeyDown={(ev) => tecla(ev, i)} /></div>)}
            <div className="sp-botoes"><button type="button" className="btn sm" data-sp-mais onClick={() => { const u = linhas[linhas.length - 1]; gravar([...linhas, { texto: '', nivel: u ? u.nivel : 0 }]); setFoco(linhas.length); }}>Mais um texto</button></div></div>
          <div className="sp-previa" data-sp-previa ref={previa} aria-label="Como fica" />
        </div>
        {erro && <p className="rg-erro" role="alert">{erro}</p>}
        <p className="rg-dica">Enter cria outra forma. Tab põe embaixo da anterior e Shift+Tab traz de volta.</p>
      </div>
    </Janela>
  );
}
