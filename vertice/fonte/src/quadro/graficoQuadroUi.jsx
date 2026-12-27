/* Vértice Docs v0.6.186 a v0.6.188 (etapa 0.8.6, F159) · Gráfico no Quadro: a janela (tipo, dados e opções, com a prévia ao lado)
   e o gancho que liga o gráfico à tela do quadro: Inserir, dois cliques, a aba Design do Gráfico e a atualização das ligadas.
   Regras em graficoQuadro.js (desenho), graficoLigado.js (Planilha) e graficoPostits.js (contar os post-its). */
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Janela } from '../ui/comum.jsx';
import { TEMA_CLARO } from '../planilha/desenhoGrafico.js'; import { ler as lerPref } from '../nucleo/armazem.js';
import { dadosDaGrade, paraJanelaG, daJanelaG, comMenuG, comPacoteG, TIPOS_Q, DA_QUALIDADE, GRADE_PADRAO_Q, LEGENDAS, gValido, svgDoGraficoQ, gradeParaTipo, numeroBr, descricaoQ } from './graficoQuadro.js';
import { CONTAS_Q, gradeDosPostits, gradeAgora } from './graficoPostits.js';
import { PALETAS } from '../planilha/graficoPlano.js';
import './graficoQuadro.css';

const JanelaFormatar = lazy(() => import('../planilha/graficosUi.jsx').then((m) => ({ default: m.JanelaGrafico }))); /* só ao formatar */
const modelosG = () => { try { const v = lerPref('planilha-modelos-grafico', []); return Array.isArray(v) ? v.slice(0, 8) : []; } catch { return []; } }; /* Meus estilos: os guardados na Planilha */
const ROT = 'Atualizar gráfico da planilha';
const canalDasAbas = (demo) => { try { return typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('efcdocs-abas' + (demo ? '-demo' : '')) : null; } catch { return null; } };


/**
 * q = { c, cx, aplicarQ, inserir, umItem, somenteLeitura }
 * Devolve { janela, novo, abrir, trata('comando|valor') → bool, gq(it), atualizar }.
 */
export function usarGraficoQ(q) {
  const { c, cx, aplicarQ, inserir, umItem, somenteLeitura } = q;
  const [fmt, setFmt] = useState(null); /* v0.6.264: { id, aba } */
  const [jan, setJan] = useState(null); /* { id (null = novo), it } */
  const cRef = useRef(c); cRef.current = c;
  const graf = umItem && umItem.tipo === 'grafico' ? umItem : null;

  const novo = useCallback(() => setJan({ id: null, it: { gr: { t: 'colunas', titulo: '', op: { legenda: 'baixo', rotulos: false } }, grade: GRADE_PADRAO_Q.map((l) => [...l]), origem: 'grade' } }), []);
  const abrir = useCallback((it) => { if (!somenteLeitura) setJan({ id: it.id, it }); }, [somenteLeitura]);
  const ok = (dados) => {
    const campos = { gr: gValido(dados.gr), grade: dados.grade, origem: dados.origem, texto: dados.texto || '', ...(dados.lig ? { lig: dados.lig } : {}), ...(dados.conta ? { conta: dados.conta } : {}) };
    if (!jan.id) inserir('grafico', campos);
    else {
      const it = cRef.current.itens[jan.id];
      if (!it) return;
      const novoIt = { ...it, ...campos }; if (!dados.lig) delete novoIt.lig; if (!dados.conta) delete novoIt.conta;
      aplicarQ({ ['itens.' + it.id]: novoIt }, 'Editar gráfico', 'editou gráfico');
    }
    setJan(null);
  };

  /* ---------- v0.6.187: ligadas à Planilha: ao abrir o quadro e quando a Planilha é salva (em outra janela) ---------- */
  const atualizando = useRef(false), vivos = useRef(new Map()), chaveLig = (l) => l.id + '|' + (l.abaId || l.aba) + '|' + l.faixa;
  /* v0.6.285 (Grok 187.O4): desfazer outra coisa podia trazer os números velhos junto; os de agora voltam sozinhos */
  useEffect(() => { if (somenteLeitura) return; const m = {}; for (const [id, v] of vivos.current) { const it = c.itens[id]; if (it && it.origem === 'planilha' && it.lig && chaveLig(it.lig) === v.k && JSON.stringify(it.grade) !== JSON.stringify(v.grade)) m['itens.' + id] = { ...it, grade: v.grade, lig: v.lig }; } if (Object.keys(m).length) aplicarQ(m, ROT, 'atualizou gráfico', { semHistorico: true }); }, [c]); // eslint-disable-line react-hooks/exhaustive-deps
  const atualizar = useCallback(async (soIds = null, avisar = false) => {
    if (atualizando.current) return;
    const cc = cRef.current;
    const ligados = Object.values(cc.itens).filter((it) => it.tipo === 'grafico' && it.origem === 'planilha' && it.lig && (!soIds || soIds.includes(it.lig.id)));
    if (!ligados.length) { if (avisar) cx.avisar('Este gráfico não está ligado a uma planilha.', { ic: 'info' }); return; }
    atualizando.current = true;
    try {
      const L = await import('./graficoLigado.js');
      const lidas = new Map();
      for (const id of new Set(ligados.map((it) => it.lig.id))) {
        const r = await cx.banco.abrir(id).catch(() => null);
        lidas.set(id, r && r.ficha && r.ficha.tipo === 'planilha' && r.ficha.status !== 'lixeira' ? { conteudo: r.conteudo, nome: r.ficha.nome } : null);
      }
      const atual = cRef.current;
      const { mudancas, sumiram, atualizados, semAba } = L.mudancasDosLigados(ligados.map((it) => atual.itens[it.id]).filter(Boolean), lidas);
      if (Object.keys(mudancas).length && !somenteLeitura) aplicarQ(mudancas, ROT, 'atualizou gráfico', avisar ? {} : { semHistorico: true });
      for (const it0 of ligados) { const it = (mudancas['itens.' + it0.id]) || atual.itens[it0.id]; if (it && it.lig && !it.lig.sumiu) vivos.current.set(it.id, { k: chaveLig(it.lig), grade: it.grade, lig: it.lig }); }
      if (sumiram) cx.avisar(sumiram === 1 ? 'A planilha de um gráfico não está mais aqui: ele ficou com os últimos dados.' : `As planilhas de ${sumiram} gráficos não estão mais aqui: eles ficaram com os últimos dados.`, { ic: 'aviso', longo: true });
      else if (semAba) cx.avisar('A aba da planilha que o gráfico usava não existe mais: ele ficou com os últimos dados.', { ic: 'aviso', longo: true });
      else if (avisar) cx.avisar(atualizados ? 'Gráfico atualizado com os dados da planilha.' : 'O gráfico já está com os dados de agora da planilha.', { ic: 'check' });
    } finally { atualizando.current = false; }
  }, [cx, aplicarQ, somenteLeitura]);
  useEffect(() => { atualizar(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const atualizarRef = useRef(atualizar); atualizarRef.current = atualizar;
  /* um canal só enquanto o quadro está aberto (criar um a cada desenho deixava o zoom lento no quadro grande) */
  useEffect(() => {
    const canal = canalDasAbas(cx.demo);
    if (!canal) return undefined;
    const tratar = (ev) => { const m = ev.data || {}; if (m.t === 'salvou' && m.arq && Object.values(cRef.current.itens).some((it) => it.tipo === 'grafico' && it.lig && it.lig.id === m.arq)) atualizarRef.current([m.arq]); };
    canal.addEventListener('message', tratar);
    return () => { canal.removeEventListener('message', tratar); canal.close(); };
  }, [cx.demo]);

  /* ---------- v0.6.188: a aba Design do Gráfico (só com um gráfico escolhido) ---------- */
  useEffect(() => {
    const ctx = cx.contexto || {};
    if (!!ctx.graficoQ !== !!graf && cx.setContexto) cx.setContexto({ ...ctx, graficoQ: !!graf });
  }, [graf ? graf.id : null]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { const ctx = cx.contexto || {}; if (ctx.graficoQ && cx.setContexto) cx.setContexto({ ...ctx, graficoQ: false }); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const mudarGr = (f, rot) => { if (!graf) return false; aplicarQ({ ['itens.' + graf.id]: { ...graf, gr: gValido(f(gValido(graf.gr))) } }, rot, 'editou gráfico'); return true; };
  const trata = (idCheio) => {
    const k = idCheio.indexOf('|'), cmd = k < 0 ? idCheio : idCheio.slice(0, k), v = k < 0 ? '' : idCheio.slice(k + 1);
    if (cmd === 'inserir.grafico') { if (v && TIPOS_Q.some(([k]) => k === v)) setJan({ id: null, it: { gr: { t: v, titulo: '', op: { legenda: 'baixo' } }, grade: gradeParaTipo(v, GRADE_PADRAO_Q), origem: 'grade' } }); else novo(); return true; }
    if (!cmd.startsWith('grafQ.')) return false;
    if (!graf) { cx.avisar('Escolha um gráfico no quadro.', { ic: 'info' }); return true; }
    switch (cmd) {
      case 'grafQ.dados': abrir(graf); return true;
      case 'grafQ.tipo': if (!v) { abrir(graf); return true; } return mudarGr((g) => ({ ...g, t: v }), 'Tipo do gráfico');
      case 'grafQ.titulo': if (!v) return true; return mudarGr((g) => comMenuG(g, { titulo: v === 'nenhum' ? '' : g.titulo || (g.fx && g.fx.titulo && g.fx.titulo.texto) || 'Título do gráfico' }), 'Título do gráfico');
      case 'grafQ.legenda': if (!v) return true; return mudarGr((g) => comMenuG(g, { op: { legenda: v } }), 'Legenda do gráfico');
      case 'grafQ.rotulos': if (!v) return true; return mudarGr((g) => comMenuG(g, { op: { rotulos: v === 'sim' } }), 'Rótulos do gráfico');
      case 'grafQ.cores': { if (!v) return true; const p = PALETAS.find(([k]) => k === v); if (gValido(graf.gr).fx) return mudarGr((g) => comPacoteG(g, 'cores', v, gradeAgora(cRef.current, graf)), 'Cores do gráfico'); return mudarGr((g) => ({ ...g, estilo: v, op: { ...g.op, cores: p ? p[2] : [] } }), 'Cores do gráfico'); }
      /* v0.6.264: Formatar gráfico, como na Planilha */
      case 'grafQ.formatar': setFmt({ id: graf.id, aba: v || undefined }); return true;
      case 'grafQ.estilo': case 'grafQ.layout': { if (!v) { setFmt({ id: graf.id, aba: 'estilo' }); return true; } const tp = cmd.slice(6); return mudarGr((g) => comPacoteG(g, tp, v, gradeAgora(cRef.current, graf)), tp === 'estilo' ? 'Estilo do gráfico' : 'Layout do gráfico'); }
      case 'grafQ.limpar': if (!gValido(graf.gr).fx) { cx.avisar('Este gráfico já está com o formato padrão.', { ic: 'info' }); return true; } return mudarGr((g) => comPacoteG(g, 'limpar', '', []), 'Tirar a formatação do gráfico');
      case 'grafQ.atualizar': if (graf.origem !== 'planilha') { cx.avisar('Só o gráfico ligado a uma planilha se atualiza. Este usa a tabelinha própria ou os post-its.', { ic: 'info' }); return true; } atualizar([graf.lig.id], true); return true;
      case 'grafQ.desligar': {
        if (graf.origem === 'grade') { cx.avisar('Este gráfico já usa a tabelinha própria.', { ic: 'info' }); return true; }
        const grade = gradeAgora(cRef.current, graf).map((l) => [...l]); const it = { ...graf, origem: 'grade', grade }; delete it.lig; delete it.conta;
        aplicarQ({ ['itens.' + graf.id]: it }, 'Usar dados próprios', 'editou gráfico'); cx.avisar('Pronto: o gráfico guardou os dados de agora e não muda mais sozinho.', { ic: 'check' }); return true;
      }
      default: return false;
    }
  };
  const gq = (it) => (it.tipo === 'grafico' && it.origem === 'postits' ? JSON.stringify(gradeAgora(c, it)) : undefined);
  const itF = fmt && c.itens[fmt.id], gradeF = itF ? gradeAgora(c, itF) : null;
  const janelaF = itF && itF.tipo === 'grafico' && <Suspense fallback={null}><JanelaFormatar cel={cx.cel} abaInicial={fmt.aba} inicial={paraJanelaG(itF.gr)} faixaPadrao="" tema={TEMA_CLARO} tamanho={{ w: itF.w, h: itF.h }} modelos={modelosG()}
    fonteDados={itF.origem === 'planilha' ? 'planilha "' + ((itF.lig && itF.lig.nome) || '') + '"' : itF.origem === 'postits' ? 'post-its deste quadro' : 'tabelinha do gráfico'}
    lerDados={(fx, pl) => ({ d: dadosDaGrade(gradeF, pl), aba: '', fx: '' })}
    aoAplicar={(g) => { const it = cRef.current.itens[fmt.id]; if (!it) return; const gr = daJanelaG(g); aplicarQ({ ['itens.' + it.id]: { ...it, gr, texto: descricaoQ({ gr, grade: gradeF }) } }, 'Formatar gráfico', 'editou gráfico'); }}
    aoFechar={() => setFmt(null)} /></Suspense>;
  const janela = janelaF || jan && <JanelaGraficoQ c={c} cx={cx} novo={!jan.id} inicial={jan.it} aoFechar={() => setJan(null)} aoOk={ok} />;
  return { janela, novo, abrir, trata, gq, atualizar };
}

const MAX_JL = 60, MAX_JC = 12;
/** A janela do gráfico: tipo, de onde vêm os dados (tabelinha, Planilha ou post-its), título, legenda, rótulos e as linhas da qualidade */
export function JanelaGraficoQ({ c, cx, novo, inicial, aoFechar, aoOk }) {
  const [gr, setGr] = useState(() => gValido(inicial.gr));
  const [origem, setOrigem] = useState(inicial.origem || 'grade');
  const [grade, setGrade] = useState(() => (inicial.origem === 'grade' || !inicial.origem ? inicial.grade : GRADE_PADRAO_Q).map((l) => [...l]));
  const [conta, setConta] = useState((inicial.conta && inicial.conta.por) || 'coluna');
  /* Planilha (v0.6.187) */
  const [lista, setLista] = useState([]);
  const [lig, setLig] = useState(() => (inicial.lig ? { ...inicial.lig } : { id: '', nome: '', aba: '', faixa: '' }));
  const [abas, setAbas] = useState([]);
  const [lida, setLida] = useState(() => (inicial.origem === 'planilha' ? { grade: inicial.grade } : null));
  const [erro, setErro] = useState('');
  const conteudoRef = useRef(null);
  useEffect(() => { cx.banco.fichas().then((fs) => setLista(fs.filter((f) => f.tipo === 'planilha' && f.status !== 'lixeira' && !f.lanc).sort((a, b) => a.nome.localeCompare(b.nome)))).catch(() => setLista([])); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const L = useRef(null);
  const ler = async (id, aba, faixa, sugerir = false) => {
    setErro('');
    if (!id) { setLida(null); setAbas([]); return; }
    if (!L.current) L.current = await import('./graficoLigado.js');
    if (!conteudoRef.current || conteudoRef.current.id !== id) { const r = await cx.banco.abrir(id).catch(() => null); conteudoRef.current = r ? { id, conteudo: r.conteudo, nome: r.ficha.nome } : null; }
    const p = conteudoRef.current;
    if (!p) { setErro('Não deu para abrir essa planilha.'); setLida(null); return; }
    const ab = L.current.abasDaPlanilha(p.conteudo); setAbas(ab);
    const abaUsar = aba && ab.includes(aba) ? aba : ab[0];
    const fx = sugerir || !faixa ? L.current.faixaUsada(p.conteudo, abaUsar) : faixa;
    const r = L.current.gradeDaPlanilha(p.conteudo, abaUsar, fx);
    setLig({ id, nome: p.nome, aba: abaUsar, faixa: r.faixa || fx, ...(r.abaId ? { abaId: r.abaId } : {}) });
    if (r.erro) { setErro(r.erro); setLida(null); } else setLida({ grade: r.grade });
  };
  useEffect(() => { if (origem === 'planilha' && lig.id) ler(lig.id, lig.aba, lig.faixa); }, [origem]); // eslint-disable-line react-hooks/exhaustive-deps

  const gradeUsada = origem === 'postits' ? gradeDosPostits(c, conta) : origem === 'planilha' ? (lida ? lida.grade : [['']]) : grade;
  const previa = useMemo(() => svgDoGraficoQ({ gr, grade: gradeUsada, w: 330, h: 210 }, { w: 330, h: 210 }), [gr, gradeUsada]);
  const mudar = (l, cc, v) => setGrade((x) => x.map((r, i) => (i === l ? r.map((y, j) => (j === cc ? v : y)) : r)));
  const nC = Math.max(...grade.map((r) => r.length));
  const linha = () => grade.length < MAX_JL && setGrade((x) => [...x, [`Categoria ${x.length}`, ...Array(nC - 1).fill('')]]);
  const coluna = () => nC < MAX_JC && setGrade((x) => x.map((r, i) => [...r, i === 0 ? `Série ${nC}` : '']));
  const tirarL = () => grade.length > 2 && setGrade((x) => x.slice(0, -1));
  const tirarC = () => nC > 2 && setGrade((x) => x.map((r) => r.slice(0, -1)));
  const trocarTipo = (t) => { setGr({ ...gr, t }); if (origem === 'grade') setGrade((g) => gradeParaTipo(t, g)); };
  const opNum = (k, v) => { const n = numeroBr(v); const op = { ...gr.op }; if (n == null) delete op[k]; else op[k] = n; setGr({ ...gr, op }); };
  const podeOk = origem !== 'planilha' || (lig.id && lida && !erro);
  const confirmar = () => {
    const dados = { gr, origem, grade: origem === 'grade' ? grade : origem === 'planilha' ? lida.grade : gradeUsada };
    if (origem === 'planilha') dados.lig = { id: lig.id, nome: lig.nome, aba: lig.aba, faixa: lig.faixa, ...(lig.abaId ? { abaId: lig.abaId } : {}), em: new Date().toISOString() };
    if (origem === 'postits') dados.conta = { por: conta };
    dados.texto = descricaoQ({ gr, grade: dados.grade });
    aoOk(dados);
  };
  const q = DA_QUALIDADE.has(gr.t), campoNum = (k, rot, ph) => (
    <label className="campo rg-campo qg-num"><span>{rot}</span><input inputMode="decimal" data-qg-op={k} placeholder={ph} defaultValue={gr.op[k] != null ? String(gr.op[k]).replace('.', ',') : ''} onChange={(e) => opNum(k, e.target.value)} /></label>
  );
  return (
    <Janela titulo={novo ? 'Inserir Gráfico' : 'Editar Gráfico'} icone="grafico" subtitulo={origem === 'planilha' ? 'Dados da planilha, atualizados sozinhos' : origem === 'postits' ? 'Contado dos post-its deste quadro' : 'Dados na tabelinha do gráfico'} aoFechar={aoFechar} classe="rg-jan qg-jan"
      rodape={<><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-qg-ok disabled={!podeOk} onClick={confirmar}>OK</button></>}>
      <div className="janela-c qg-corpo" data-janela-grafico-q>
        <div className="qg-tipos" role="radiogroup" aria-label="Tipo de gráfico">
          {TIPOS_Q.map(([k, n]) => <button key={k} type="button" role="radio" aria-checked={gr.t === k} className={gr.t === k ? 'on' : undefined} data-qg-tipo={k} onClick={() => trocarTipo(k)}>{n}</button>)}
        </div>
        <div className="qg-duas">
          <section className="rg-cartao qg-dados"><span className="rg-cab">Dados</span>
            <div className="rg-seg qg-origem" role="group" aria-label="De onde vêm os dados">
              {[['grade', 'Tabelinha'], ['planilha', 'Planilha'], ['postits', 'Post-its']].map(([k, n]) => <button key={k} type="button" aria-pressed={origem === k} data-qg-origem={k} onClick={() => setOrigem(k)}>{n}</button>)}
            </div>
            {origem === 'grade' && <>
              <div className="qg-grade" role="grid" aria-label="Dados do gráfico">
                {grade.map((r, l) => <div key={l} role="row" className="qg-lin">{Array.from({ length: nC }, (_, cc) => <input key={cc} role="gridcell" aria-label={`Linha ${l + 1}, coluna ${cc + 1}`} className={l === 0 || cc === 0 ? 'cab' : undefined} value={r[cc] ?? ''} data-qg-cel={`${l}:${cc}`} inputMode={l && cc ? 'decimal' : 'text'} onChange={(e) => mudar(l, cc, e.target.value)} />)}</div>)}
              </div>
              <div className="qg-mais">
                <button type="button" className="btn sm" data-qg="linha" onClick={linha} disabled={grade.length >= MAX_JL}>+ Categoria</button>
                <button type="button" className="btn sm" data-qg="coluna" onClick={coluna} disabled={nC >= MAX_JC}>+ Série</button>
                <button type="button" className="btn sm" onClick={tirarL} disabled={grade.length <= 2}>− Categoria</button>
                <button type="button" className="btn sm" onClick={tirarC} disabled={nC <= 2}>− Série</button>
              </div>
            </>}
            {origem === 'planilha' && <div className="qg-plan">
              <label className="campo rg-campo"><span>Planilha</span>
                <select data-qg-planilha value={lig.id} onChange={(e) => ler(e.target.value, '', '', true)}>
                  <option value="">Escolha a planilha</option>
                  {lista.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
                </select>
              </label>
              {lig.id && <div className="qg-par">
                <label className="campo rg-campo"><span>Aba</span><select data-qg-aba value={lig.aba} onChange={(e) => ler(lig.id, e.target.value, '', true)}>{abas.map((a) => <option key={a} value={a}>{a}</option>)}</select></label>
                <label className="campo rg-campo"><span>Faixa</span><input data-qg-faixa value={lig.faixa} placeholder="A1:C6" onChange={(e) => setLig({ ...lig, faixa: e.target.value.toUpperCase() })} onBlur={() => ler(lig.id, lig.aba, lig.faixa)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); ler(lig.id, lig.aba, lig.faixa); } }} /></label>
              </div>}
              {erro ? <p className="rg-alerta nivel-warning" data-qg-erro>{erro}</p>
                : <small className="op-dica">{!lista.length ? 'Não há planilha neste aparelho.' : lig.id && lida ? `${lida.grade.length} linhas lidas. O gráfico se atualiza sozinho ao abrir o quadro e quando a planilha é salva.` : 'A 1ª linha são os nomes das séries; a 1ª coluna, as categorias.'}</small>}
            </div>}
            {origem === 'postits' && <div className="qg-plan">
              <label className="campo rg-campo"><span>Contar os post-its por</span>
                <select data-qg-conta value={conta} onChange={(e) => setConta(e.target.value)}>{CONTAS_Q.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
              </label>
              <small className="op-dica">O gráfico muda sozinho quando um post-it muda de coluna, de cor, de etiqueta ou é marcado como feito.</small>
            </div>}
          </section>
          <section className="rg-cartao qg-previa" aria-label="Prévia do gráfico"><span className="rg-cab">Prévia</span>
            <div className="qg-svg" data-qg-previa dangerouslySetInnerHTML={{ __html: previa }} />
            <label className="campo rg-campo"><span>Título</span><input type="text" value={gr.titulo} data-qg-titulo placeholder="Sem título" maxLength={120} onChange={(e) => setGr({ ...gr, titulo: e.target.value })} /></label>
            <div className="qg-par">
              <label className="campo rg-campo"><span>Legenda</span><select value={gr.op.legenda} data-qg-legenda onChange={(e) => setGr({ ...gr, op: { ...gr.op, legenda: e.target.value } })}>{LEGENDAS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
              <label className="qg-marcar"><input type="checkbox" checked={!!gr.op.rotulos} data-qg-rotulos onChange={(e) => setGr({ ...gr, op: { ...gr.op, rotulos: e.target.checked } })} /><span>Mostrar os valores</span></label>
            </div>
            {(q || ['colunas', 'barras', 'linha', 'combinado', 'area'].includes(gr.t)) && <div className="qg-par" data-qg-qualidade>
              {gr.t === 'controle' ? <>{campoNum('lsc', 'LSC', 'calculado')}{campoNum('lic', 'LIC', 'calculado')}</>
                : gr.t === 'velocimetro' ? <>{campoNum('min', 'Mínimo', '0')}{campoNum('max', 'Máximo', '100')}{campoNum('meta', 'Meta', 'sem meta')}</>
                : gr.t === 'histograma' || gr.t === 'pareto' ? null
                : campoNum('meta', 'Linha de meta', 'sem meta')}
            </div>}
          </section>
        </div>
      </div>
    </Janela>
  );
}
