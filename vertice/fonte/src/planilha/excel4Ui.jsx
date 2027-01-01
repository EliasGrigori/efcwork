/* Vértice Docs v0.6.331 — Planilha: as janelas da "Excel, parte 4": Filtro Avançado e Análise de Dados (carregadas só quando abrem). */
import { useMemo, useState } from 'react';
import { Icone, Janela } from '../ui/comum.jsx';
import * as FA from './filtroAvancado.js';
import * as AD from './analiseDados.js';
import { lerCelula } from './hipoteses.js';
import { letraCol, textoFaixa } from './ref.js';
import { lerNumeroPt } from './valores.js';
import './excel3.css'; import './hipoteses.css'; import './excel4.css';

const Rod = ({ aoFechar, ok, rotulo, pode = true, dado, esq }) => <>{esq}<span className="sp" /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" {...{ [dado]: true }} disabled={!pode} onClick={ok}>{rotulo}</button></>;
const plural = (n, um, varios) => `${n.toLocaleString('pt-BR')} ${n === 1 ? um : varios}`;
const Campo = ({ nome, v, por, dado, ...r }) => <label className="campo-t">{nome}<input value={v} spellCheck={false} autoComplete="off" {...{ [dado]: true }} onChange={(e) => por(e.target.value)} {...r} /></label>;
const Seg = ({ nome, v, por, ops, dado }) => <span className="rg-seg x4-seg" role="group" aria-label={nome}>{ops.map(([k, t]) => <button key={k} type="button" aria-pressed={v === k} {...{ [dado]: k }} onClick={() => por(k)}>{t}</button>)}</span>;

/* ---------- Filtro Avançado ---------- */
export function JanelaFiltroAvancado({ x, lista: l0, crit: c0, aoFechar }) {
  const { c, abaId, mudar, cx, trocarAba } = x, [modo, setModo] = useState('aqui'), [lista, setLista] = useState(l0), [crit, setCrit] = useState(c0), [dest, setDest] = useState(''), [unicos, setUnicos] = useState(false);
  const r = useMemo(() => { const a = FA.lerArea(c, abaId, lista); if (a.erro) return a; let b = null; if (crit.trim()) { b = FA.lerArea(c, abaId, crit); if (b.erro) return b; } const q = FA.filtrarAvancado(x, { lista: a, crit: b, unicos }); return q.erro ? q : { a, ...q }; }, [c, abaId, lista, crit, unicos]); // eslint-disable-line react-hooks/exhaustive-deps
  const [erro, setErro] = useState(''), limpa = (f) => (v) => { setErro(''); f(v); };
  const aplicar = () => {
    if (r.erro) return;
    if (modo === 'aqui') { if (mudar(FA.mudancasNoLugar(c, r.a, r.linhas), 'Filtro Avançado')) cx.avisar(`${r.linhas.length.toLocaleString('pt-BR')} de ${plural(r.total, 'linha', 'linhas')}. Dados, Limpar mostra tudo de novo.`, { ic: 'n:filtroAvancado' }); aoFechar(); return; }
    const d = FA.lerArea(c, abaId, dest); if (!dest.trim() || d.erro) { setErro(dest.trim() ? d.erro : 'Diga a célula onde o resultado começa, por exemplo H1.'); return; }
    const q = FA.copiarAvancado(x, r.a, r.linhas, d); if (q.erro) { setErro(q.erro); return; }
    const ir = () => { if (mudar(q.lote.mudancas(), 'Filtro Avançado')) { if (q.abaId !== abaId) setTimeout(() => trocarAba(q.abaId), 0); cx.avisar(`${plural(r.linhas.length, 'linha copiada', 'linhas copiadas')} para ${textoFaixa(q.area)}.`, { ic: 'n:filtroAvancado' }); } };
    aoFechar(); if (q.cheias) setTimeout(() => cx.perguntar({ titulo: 'Substituir o que está ali?', texto: `O resultado vai para ${textoFaixa(q.area)}, onde já há ${plural(q.cheias, 'célula preenchida', 'células preenchidas')}.`, confirmar: 'Substituir', aoConfirmar: ir }), 0); else ir();
  };
  return (
    <Janela titulo="Filtro Avançado" icone="n:filtroAvancado" aoFechar={aoFechar} classe="rg-jan hp-jan" rodape={<Rod aoFechar={aoFechar} ok={aplicar} pode={!r.erro} dado="data-fa-ok" rotulo={modo === 'aqui' ? 'Filtrar' : 'Copiar'} />}>
      <div className="janela-c rg-corpo">
        <Seg nome="O que fazer" v={modo} por={limpa(setModo)} dado="data-fa-modo" ops={[['aqui', 'Filtrar no local'], ['copia', 'Copiar para outro local']]} />
        <Campo nome="Intervalo da lista (com os títulos)" v={lista} por={limpa(setLista)} dado="data-fa-lista" placeholder="A6:F40" />
        <Campo nome="Intervalo de critérios (com os títulos)" v={crit} por={limpa(setCrit)} dado="data-fa-crit" data-foco="" autoFocus placeholder="A1:F3" />
        {modo === 'copia' && <Campo nome="Copiar para" v={dest} por={limpa(setDest)} dado="data-fa-dest" placeholder="H1 ou Resultado!A1" />}
        <label className="dd-cab"><input type="checkbox" data-fa-unicos checked={unicos} onChange={(e) => setUnicos(e.target.checked)} /><span>Somente registros exclusivos (sem repetir)</span></label>
        {!r.erro && <p className="dd-previa" role="status" data-fa-previa>{r.linhas.length === r.total && !crit.trim() && !unicos ? 'Diga os critérios, ou marque os registros exclusivos.' : `${r.linhas.length.toLocaleString('pt-BR')} de ${plural(r.total, 'linha atende', 'linhas atendem')}.`}</p>}
        {(r.erro || erro) && <p className="rg-erro" role="alert">{r.erro || erro}</p>}
        <details className="hp-mais"><summary>Como escrever os critérios</summary><ul className="x4-lis"><li>Copie os títulos da lista e, embaixo, escreva o que procurar: <b>{'>=10'}</b>, <b>Mamão</b>, <b>*doce*</b>.</li><li>Na mesma linha, as condições valem juntas. Em linhas diferentes, basta uma delas.</li><li>Texto vale como "começa com". Para o texto exato, escreva <b>{'="=Mamão"'}</b>.</li></ul></details>
      </div>
    </Janela>
  );
}

/* ---------- Análise de Dados ---------- */
const lerN = (t) => { const s = String(t).trim(); return s === '' ? null : lerNumeroPt(s.replace(/%$/, '')); };
export function JanelaAnalise({ x, area, f, aoFechar }) {
  const { c, abaId, motor, mudar, cx, trocarAba, trata } = x, [id, setId] = useState('anova1'), F = AD.ferramenta(id), [val, setVal] = useState({}), [onde, setOnde] = useState('nova'), [dest, setDest] = useState(''), [erro, setErro] = useState('');
  const col = (k) => textoFaixa({ ...f, c1: k, c2: k }), sug = (k) => { if (!area) return ''; if (['ent'].includes(k)) return ['suave', 'movel', 'fourier'].includes(id) ? col(x.ativa.c >= f.c1 && x.ativa.c <= f.c2 ? x.ativa.c : f.c2) : area; if (k === 'v1' || k === 'y') return col(k === 'y' ? f.c2 : Math.max(f.c1, f.c2 - 1)); if (k === 'v2') return col(f.c2); if (k === 'x' && f.c2 > f.c1) return textoFaixa({ ...f, c2: f.c2 - 1 }); return ''; };
  const v = (q) => (val[id + q[0]] !== undefined ? val[id + q[0]] : q[1] === 'a' ? sug(q[0]) : (q[0] === 'p1' || q[0] === 'p2') ? ((AD.PARAMETROS[dist] || [])[q[0] === 'p1' ? 0 : 1] || [])[1] || '' : q[3] ?? ''), por = (q) => (n) => { setErro(''); setVal((a) => ({ ...a, [id + q[0]]: n, ...(q[0] === 'dist' ? { [id + 'p1']: undefined, [id + 'p2']: undefined } : {}) })); };
  const dist = val.aleatoriodist || 'normal', visto = (q) => (q[0] !== 'p1' && q[0] !== 'p2') || !!(AD.PARAMETROS[dist] || [])[q[0] === 'p1' ? 0 : 1], rot = (q) => ((q[0] === 'p1' || q[0] === 'p2') ? AD.PARAMETROS[dist][q[0] === 'p1' ? 0 : 1][0] : q[2]);
  const criar = () => {
    if (F.cmd) { aoFechar(); setTimeout(() => trata(F.cmd), 0); return; } const q = {};
    for (const k of F.campos) { if (!visto(k)) continue; const t = v(k); if (k[1] === 'a') { if (!String(t).trim() && k[0] === 'bloco') continue; const a = FA.lerArea(c, abaId, t); if (a.erro) { setErro(`${k[2]}: ${a.erro}`); return; } q[k[0]] = a; } else if (k[1] === 'n') { const n = lerN(t); if (n == null && k[0] !== 'semente') { setErro(`${rot(k)}: escreva um número.`); return; } q[k[0]] = n; } else q[k[0]] = t; }
    let d = null; if (onde === 'aqui') { d = lerCelula(c, abaId, dest); if (d.erro) { setErro('Diga a célula onde o resultado começa, por exemplo H1.'); return; } }
    const r = AD.analisar({ c, motor }, id, q); if (r.erro) { setErro(r.erro); return; } const g = AD.gravarAnalise(c, abaId, r, d); if (g.erro) { setErro(g.erro); return; }
    const ir = () => { if (mudar(g.mud, F.nome)) { if (g.id !== abaId) setTimeout(() => trocarAba(g.id), 0); cx.avisar(d ? `Resultado em ${textoFaixa(g.area)}.` : `Resultado na aba "${g.nome}".`, { ic: 'n:analiseDados' }); } }; aoFechar();
    if (g.cheias) setTimeout(() => cx.perguntar({ titulo: 'Substituir o que está ali?', texto: `O resultado vai para ${textoFaixa(g.area)}, onde já há ${plural(g.cheias, 'célula preenchida', 'células preenchidas')}.`, confirmar: 'Substituir', aoConfirmar: ir }), 0); else ir();
  };
  const ligado = F.campos && !['fourier', 'ordem', 'aleatorio'].includes(id);
  return (
    <Janela titulo="Análise de Dados" icone="n:analiseDados" aoFechar={aoFechar} classe="rg-jan x4-analise" rodape={<Rod aoFechar={aoFechar} ok={criar} dado="data-an-ok" rotulo={F.cmd ? 'Abrir' : 'Calcular'} />}>
      <div className="janela-c x4-duas">
        <div className="x4-lista" role="listbox" aria-label="Ferramentas de análise" tabIndex={0} data-foco onKeyDown={(e) => { const i = AD.FERRAMENTAS.findIndex((t) => t.id === id), n = e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowUp' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? AD.FERRAMENTAS.length - 1 : -9; if (n === -9) return; e.preventDefault(); const t = AD.FERRAMENTAS[Math.max(0, Math.min(AD.FERRAMENTAS.length - 1, n))]; setErro(''); setId(t.id); const b = e.currentTarget.querySelector(`[data-an-tipo="${t.id}"]`); if (b) b.scrollIntoView({ block: 'nearest' }); }}>
          {AD.FERRAMENTAS.map((t) => <div key={t.id} role="option" aria-selected={t.id === id} className={'x4-op' + (t.id === id ? ' on' : '')} data-an-tipo={t.id} onClick={() => { setErro(''); setId(t.id); }}>{t.nome}</div>)}
        </div>
        <label className="campo-t x4-so-cel">Ferramenta<select value={id} onChange={(e) => { setErro(''); setId(e.target.value); }} data-an-escolha>{AD.FERRAMENTAS.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}</select></label>
        <div className="x4-form">
          <p className="x4-oque">{F.oque}</p>
          {F.campos && <div className="x4-campos">{F.campos.filter(visto).map((q) => (q[1] === 's' ? <label key={q[0]} className="dd-cab x4-larga"><input type="checkbox" data-an-campo={q[0]} checked={!!v(q)} onChange={(e) => por(q)(e.target.checked)} /><span>{q[2]}</span></label> : q[1] === 'e' ? <label key={q[0]} className="campo-t">{q[2]}<select value={v(q)} data-an-campo={q[0]} onChange={(e) => por(q)(e.target.value)}>{q[4].map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label> : <label key={q[0]} className={'campo-t' + (q[1] === 'a' ? ' x4-larga' : '')}>{rot(q)}<input value={v(q)} data-an-campo={q[0]} spellCheck={false} autoComplete="off" inputMode={q[1] === 'n' ? 'decimal' : undefined} placeholder={q[1] === 'a' ? 'A1:B20' : ''} onChange={(e) => por(q)(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); criar(); } }} /></label>))}</div>}
          {F.campos && <div className="x4-saida"><Seg nome="Onde pôr o resultado" v={onde} por={(k) => { setErro(''); setOnde(k); }} dado="data-an-onde" ops={[['nova', 'Numa aba nova'], ['aqui', 'Nesta aba']]} />{onde === 'aqui' && <Campo nome="A partir de" v={dest} por={(t) => { setErro(''); setDest(t); }} dado="data-an-dest" placeholder={letraCol((f ? f.c2 : 5) + 2) + '1'} />}</div>}
          {ligado && <p className="dd-dica">As contas ficam ligadas aos dados: mudou um número, o resultado acompanha.</p>}
          {erro && <p className="rg-erro" role="alert">{erro}</p>}
        </div>
      </div>
    </Janela>
  );
}
void Icone;
