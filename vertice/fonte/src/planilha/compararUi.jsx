/* Vértice Docs · Planilha (v0.6.283; v0.6.306: formato, comentários, gráficos e imagens, com um filtro só): Revisão › Comparar. A janela escolhe a outra planilha; o painel lista o que mudou, fica por cima da
   grade e leva até a célula; o relatório vira uma planilha nova. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Icone, Janela, dataHora } from '../ui/comum.jsx';
import { ativos } from '../nucleo/modelo.js';
import { pastaVisivel } from '../nucleo/loginCwork.js';
import { loginDoCwork } from '../nucleo/quem.js';
import { ASSUNTOS, assuntoDe, compararPlanilhas, linhasDoRelatorio, lugarDoItem, oQueMudou } from './compararPlanilhas.js';
import { chave, lerChave } from './ref.js';
import { normalizarPlanilha, planilhaVazia } from './modelo.js';
import './comparar.css';

const ACEITA = '.xlsx,.xlsm,.xltx,.xltm,.xls,.ods,.csv,.tsv';
const MOSTRA = 200;

function planilhaDoRelatorio(r, antes, depois) {
  const c = planilhaVazia(), id = c.ordem[0], L = [['Antes: ' + antes], ['Depois: ' + depois], [], ['Aba', 'Lugar', 'O que mudou', 'Antes', 'Depois'], ...linhasDoRelatorio(r)], cel = {};
  const estilos = [...(c.estilos && c.estilos.length ? c.estilos : [{}])], titulo = estilos.push({ b: 1 }) - 1, quebra = estilos.push({ qb: 1, av: 't' }) - 1;
  L.forEach((l, i) => l.forEach((v, j) => { if (v === '' || v == null) return; cel[chave(i, j)] = { v: String(v), ...(i === 3 ? { s: titulo } : i > 3 ? { s: quebra } : {}) }; }));
  const alt = {}; L.forEach((l, i) => { const n = i > 3 ? Math.max(...[l[3], l[4]].map((t) => Math.ceil(String(t || '').length / 36)), Math.ceil(String(l[2] || '').length / 27), Math.ceil(String(l[1] || '').length / 14)) : 1; if (n > 1) alt[i] = Math.min(8, n) * 18 + 4; });
  return { ...c, estilos, abas: { ...c.abas, [id]: { ...c.abas[id], nome: 'Comparação', cel, larg: { 0: 130, 1: 110, 2: 200, 3: 260, 4: 260 }, alt, cong: { l: 4, c: 0 } } } };
}

function Escolher({ cx, ficha, aoComparar, aoFechar }) {
  const [lista, setLista] = useState(null), [tipo, setTipo] = useState('aqui'), [id, setId] = useState(''), [arq, setArq] = useState(null), [esta, setEsta] = useState('depois'), [ocupado, setOcupado] = useState(''), [erro, setErro] = useState('');
  useEffect(() => { let v = true; cx.banco.fichas().then((l) => { if (!v) return; const lg = loginDoCwork(), o = ativos(l).filter((f) => f.tipo === 'planilha' && f.id !== ficha.id && (!f.pastaNome || pastaVisivel(lg, f.pastaNome))).sort((a, b) => (b.alteradoEm || '').localeCompare(a.alteradoEm || '')); setLista(o); if (!o.length) setTipo('arquivo'); }); return () => { v = false; }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const ok = async () => {
    setErro('');
    try {
      let outra, nome;
      if (tipo === 'aqui') { if (!id) { setErro('Escolha a outra planilha.'); return; } setOcupado('Abrindo…'); const r = await cx.banco.abrir(id); if (!r) throw new Error('a planilha não está mais neste aparelho.'); outra = normalizarPlanilha(r.conteudo); nome = r.ficha.nome; } else {
        if (!arq) { setErro('Escolha o arquivo.'); return; }
        const S = await import('../ui/senhaArquivo.jsx'), f = await S.destravar(arq, cx); if (!f) return; setOcupado('Lendo o arquivo…');
        outra = normalizarPlanilha(/\.(csv|tsv)$/i.test(f.name) ? (await lerCsv(f)) : (await (await import('./xlsx/abrir.js')).lerArquivoExcel(f)).conteudo); nome = arq.name;
      }
      setOcupado('Comparando…'); await new Promise((r) => setTimeout(r, 30));
      await aoComparar({ outra, nome, esta, aoAndar: (i, n) => setOcupado(n > 1 ? `Comparando a aba ${i} de ${n}…` : 'Comparando…') });
    } catch (e) { setErro('Não deu para comparar: ' + ((e && e.message) || e)); } finally { setOcupado(''); }
  };
  return (
    <Janela titulo="Comparar com outra planilha" icone="n:compararDoc" classe="rg-jan" aoFechar={aoFechar} rodape={<><span className="cmp-ocup" role="status">{ocupado}</span><span className="sp" style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-cmp-ok disabled={!!ocupado} onClick={ok}>Comparar</button></>}>
      <div className="janela-c rg-corpo" data-janela-comparar-pl>
        <section className="rg-cartao"><span className="rg-cab">A outra planilha</span>
          <div className="rg-seg" role="group" aria-label="Onde está a outra planilha"><button type="button" aria-pressed={tipo === 'aqui'} data-cmp-tipo="aqui" disabled={!!lista && !lista.length} onClick={() => setTipo('aqui')}>No Vértice</button><button type="button" aria-pressed={tipo === 'arquivo'} data-cmp-tipo="arquivo" onClick={() => setTipo('arquivo')}>Arquivo do computador</button></div>
          {tipo === 'aqui' ? <select value={id} data-foco data-cmp-id aria-label="Planilha do Vértice" onChange={(e) => { setId(e.target.value); setErro(''); }}><option value="">{lista ? 'Escolha a planilha' : 'Lendo…'}</option>{(lista || []).map((f) => <option key={f.id} value={f.id}>{[f.codigo, f.nome].filter(Boolean).join(' · ')} ({dataHora(f.alteradoEm).slice(0, 10)})</option>)}</select>
            : <input type="file" accept={ACEITA} data-cmp-arq aria-label="Arquivo do Excel, LibreOffice ou CSV" onChange={(e) => { setArq(e.target.files[0] || null); setErro(''); }} />}
        </section>
        <section className="rg-cartao"><span className="rg-cab">A planilha aberta é</span>
          <div className="rg-seg" role="group" aria-label="A planilha aberta é"><button type="button" aria-pressed={esta === 'depois'} data-cmp-esta="depois" onClick={() => setEsta('depois')}>A nova (Depois)</button><button type="button" aria-pressed={esta === 'antes'} data-cmp-esta="antes" onClick={() => setEsta('antes')}>A antiga (Antes)</button></div>
        </section>
        {erro && <p className="rg-erro" role="alert">{erro}</p>}
      </div>
    </Janela>
  );
}
async function lerCsv(f) { const C = await import('./csv.js'), t = C.textoDoCsv(new Uint8Array(await f.arrayBuffer())), sep = C.acharSeparador(t); return C.planilhaDoCsv(t, { sep, decimal: C.acharDecimal(C.lerLinhasCsv(t, sep, 200), sep), nome: C.nomeSemCsv(f.name) }).conteudo; }

const Pedaco = ({ q, i }) => <span className="cmp-pd">{i ? ', ' : ''}{q.cor && <i style={{ background: q.cor }} aria-hidden="true" />}{q.t}</span>;
const Lado = ({ T, l }) => (l.length ? <T>{l.map((q, i) => <Pedaco key={i} i={i} q={q} />)}</T> : null);

export function CompararPlanilhas({ c, ficha, cx, irPara, aoFechar }) {
  const [r, setR] = useState(null), [atual, setAtual] = useState(-1), [ver, setVer] = useState(() => new Set(ASSUNTOS.map((x) => x[0]))), [filtro, setFiltro] = useState(false), lista = useRef(null), agora = useRef(c); agora.current = c;
  const abas = useMemo(() => (r ? r.res.abas.map((a) => ({ ...a, itens: a.itens.filter((x) => ver.has(assuntoDe(x))) })).filter((a) => a.itens.length || (a.nomeAntes && ver.has('conteudo'))) : []), [r, ver]);
  const itens = useMemo(() => abas.flatMap((a) => a.itens.map((x) => ({ ...x, a }))), [abas]), conta = useMemo(() => { const m = {}; if (r) for (const a of r.res.abas) for (const x of a.itens) m[assuntoDe(x)] = (m[assuntoDe(x)] || 0) + 1; return m; }, [r]);
  const comparar = async ({ outra, nome, esta, aoAndar }) => { const eu = agora.current, res = await compararPlanilhas(esta === 'depois' ? outra : eu, esta === 'depois' ? eu : outra, aoAndar); setR({ res, nome, esta }); setAtual(-1); setVer(new Set(ASSUNTOS.map((x) => x[0]))); setFiltro(false); };
  if (!r) return <Escolher cx={cx} ficha={ficha} aoComparar={comparar} aoFechar={aoFechar} />;
  const { res, nome, esta } = r, antes = esta === 'depois' ? nome : ficha.nome, depois = esta === 'depois' ? ficha.nome : nome;
  const abaAqui = (a) => c.ordem.find((id) => c.abas[id].nome === (esta === 'depois' ? a.aba : a.nomeAntes || a.aba));
  const lugarAqui = (x) => (esta === 'depois' ? x.falta !== 'depois' && x.k : x.falta !== 'antes' && x.kA);
  const temLugar = (x) => (x.tipo === 'cel' ? true : assuntoDe(x) !== 'conteudo' ? !!lugarAqui(x) : x.tipo[3] === (esta === 'depois' ? '+' : '-'));
  const vai = (i) => { const x = itens[i]; if (!x) return; setAtual(i); const id = abaAqui(x.a); if (id && temLugar(x)) { if (x.tipo === 'cel' || assuntoDe(x) !== 'conteudo') { const p = lerChave(esta === 'depois' ? x.k : x.kA); irPara({ abaId: id, l: p.l, c: p.c }); } else if (x.tipo[0] === 'l') irPara({ abaId: id, l: x.pos, c: 0 }); else irPara({ abaId: id, l: 0, c: x.pos }); } const el = lista.current && lista.current.querySelector(`[data-cmp-i="${i}"]`); if (el) el.scrollIntoView({ block: 'nearest' }); };
  const relatorio = () => cx.criarCom('planilha', `Comparação ${ficha.nome}`.slice(0, 120), planilhaDoRelatorio(res, antes, depois), `"{nome}" criada com ${res.total} ${res.total === 1 ? 'diferença' : 'diferenças'}.`);
  let n = -1;
  return (
    <div className="qd-assist card pl-problemas pl-cmp" role="dialog" aria-label="Diferenças entre as planilhas" data-cmp onPointerDown={(ev) => ev.stopPropagation()} onKeyDown={(ev) => { if (ev.key === 'Escape') { ev.stopPropagation(); aoFechar(); } }}>
      <header><b data-cmp-total>{res.total === 0 ? 'Nenhuma diferença' : `${res.total.toLocaleString('pt-BR')} ${res.total === 1 ? 'diferença' : 'diferenças'}`}</b><span className="pl-insp-b">{itens.length > 0 && <><button type="button" className="iconbtn" aria-label="Diferença anterior" title="Anterior" disabled={atual <= 0} onClick={() => vai(atual - 1)}><Icone n="setaEsq" /></button><button type="button" className="iconbtn" aria-label="Próxima diferença" title="Próxima" data-cmp-prox disabled={atual >= Math.min(itens.length, MOSTRA) - 1} onClick={() => vai(atual + 1)}><Icone n="setaDir" /></button></>}<button type="button" className="iconbtn" aria-label="Fechar a comparação" title="Fechar" data-cmp-fechar onClick={aoFechar}><Icone n="x" /></button></span></header>
      <p className="cmp-quem"><span><b>Antes</b> {antes}</span><span><b>Depois</b> {depois}</span></p>
      {res.total === 0 && <p className="qd-assist-ok"><Icone n="check" />As duas têm os mesmos valores, fórmulas, formatação, comentários, gráficos e imagens.</p>}
      {res.total > 0 && <div className="cmp-filtro"><button type="button" className="btn sm" data-cmp-filtro aria-expanded={filtro} onClick={() => setFiltro(!filtro)}><Icone n="filtro" />Mostrar: {ver.size === ASSUNTOS.length ? 'tudo' : ver.size ? ASSUNTOS.filter((x) => ver.has(x[0])).map((x) => x[1].toLowerCase()).join(', ') : 'nada'}</button>
        {filtro && <div className="cmp-ops" role="group" aria-label="O que mostrar na lista">{ASSUNTOS.map(([k, t]) => <label key={k}><input type="checkbox" data-cmp-ver={k} checked={ver.has(k)} onChange={(e) => { const v = new Set(ver); if (e.target.checked) v.add(k); else v.delete(k); setVer(v); setAtual(-1); }} />{t}<small>{conta[k] || 0}</small></label>)}</div>}</div>}
      <div className="cmp-lista" ref={lista}>
        {ver.has('conteudo') && (res.novas.length > 0 || res.tiradas.length > 0) && <ul>{res.novas.map((x) => <li key={'n' + x}><span className="cmp-t mais">Aba nova</span> {x}</li>)}{res.tiradas.map((x) => <li key={'t' + x}><span className="cmp-t menos">Aba que saiu</span> {x}</li>)}</ul>}
        {abas.map((a) => (
          <section key={a.abaId}><h3>{a.aba}{a.nomeAntes ? ` (antes: ${a.nomeAntes})` : ''}<small>{a.itens.length}</small></h3>
            <ul>{a.itens.map((x) => { n++; const i = n; if (i >= MOSTRA) return null; return (
              <li key={i}><button type="button" data-cmp-i={i} className={'cmp-it' + (i === atual ? ' on' : '')} disabled={!temLugar(x)} onClick={() => vai(i)}>
                <span className="cmp-l"><b>{lugarDoItem(x)}</b><span className={'cmp-t' + (x.tipo[3] === '+' || x.falta === 'antes' ? ' mais' : x.tipo[3] === '-' || x.falta === 'depois' ? ' menos' : '')}>{oQueMudou(x)}</span></span>
                {x.nome && !x.falta && /"/.test(x.nome) && <span className="cmp-nome">{x.nome.slice(x.nome.indexOf('"'))}</span>}
                {assuntoDe(x) !== 'conteudo' ? <span className="cmp-v"><Lado T="del" l={x.de} /><Lado T="ins" l={x.pa} /></span> : x.tipo === 'cel' ? <span className="cmp-v"><del>{x.conta ? (x.fa !== undefined ? '=' + x.fa : x.at) : x.at || 'vazia'}</del><ins>{x.conta ? (x.fb !== undefined ? '=' + x.fb : x.dt) : x.dt || 'vazia'}</ins></span> : <span className="cmp-v">{x.texto}</span>}
              </button></li>); })}</ul>
          </section>))}
        {itens.length > MOSTRA && <p className="cmp-mais">Aqui aparecem as primeiras {MOSTRA}. O relatório tem todas.</p>}
      </div>
      <footer className="cmp-pe"><button type="button" className="btn sm" onClick={() => setR(null)}>Comparar com outra</button>{res.total > 0 && <button type="button" className="btn sm primary" data-cmp-relatorio onClick={relatorio}>Criar planilha com o relatório</button>}</footer>
    </div>
  );
}
