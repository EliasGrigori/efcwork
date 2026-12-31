/* Vértice Docs · Documento (v0.6.160, 0.7.8b): a janela Localizar e Substituir do Word, com a Localização Avançada (Mais: Pesquisar
   Tudo, Abaixo ou Acima; maiúsculas, palavras inteiras, curingas, prefixo, sufixo, sem pontuação, sem espaços; Formatar; Especial;
   Realce de Leitura; Localizar em) e a aba Ir Para (página, seção, linha, indicador, comentário, notas, campo, tabela, elemento
   gráfico, equação, objeto e título; número, +n e -n, Anterior e Próximo). Carrega só quando abre. */
import { useMemo, useRef, useState } from 'react';
import { TextSelection, SelectionRange } from 'prosemirror-state';
import { Janela } from '../ui/comum.jsx';
import { acharAvancado, textoDaTroca, ESPECIAIS, ESPECIAIS_TROCA, ALVOS, lugaresDe, escolherAlvo } from './localizarAvancado.js';
import { chaveBusca, nivelTopico } from './buscaDoc.js';
import { SelecaoVarios } from './comandosLocalizar.js';
import { estilosDoArquivo } from './partesDoc.js';
import { irParaPagina, mostrarPosicao } from './vistasDoc.jsx';
import * as F from './formatar.js';

const parar = { onKeyUp: (e) => e.stopPropagation() };
const OPCOES = [['caso', 'Diferenciar maiúsc./minúsc.'], ['palavra', 'Localizar apenas palavras inteiras'], ['curinga', 'Usar caracteres curinga'], ['prefixo', 'Coincidir prefixo'], ['sufixo', 'Coincidir sufixo'], ['semPontuacao', 'Ignorar caracteres de pontuação'], ['semEspacos', 'Ignorar espaços em branco']];
const ROTULO_IR = { pagina: 'Digite o número da página', secao: 'Digite o número da seção', linha: 'Digite o número da linha', indicador: 'Digite o nome do indicador', comentario: 'Digite o número do comentário', notaRodape: 'Digite o número da nota de rodapé', notaFim: 'Digite o número da nota de fim', campo: 'Digite o número do campo', tabela: 'Digite o número da tabela', grafico: 'Digite o número do elemento gráfico', equacao: 'Digite o número da equação', objeto: 'Digite o número do objeto', titulo: 'Digite o número do título' };

export function JanelaLocalizarAvancado({ ed, dados, area, pagina = 1, aoFechar }) {
  const ctx = ed.ligado('valor.ctxDoc');
  const [aba, setAba] = useState(dados.aba || 'localizar'), [q, setQ] = useState(dados.texto || ''), [troca, setTroca] = useState(''), [mais, setMais] = useState(false);
  const [o, setO] = useState({ caso: false, palavra: false, curinga: false, prefixo: false, sufixo: false, semPontuacao: false, semEspacos: false, sentido: 'tudo' });
  const [ativo, setAtivo] = useState('localizar'), [fmt, setFmt] = useState({}), [menu, setMenu] = useState(null), [msg, setMsg] = useState(''), [alvo, setAlvo] = useState('pagina'), [num, setNum] = useState('');
  const campo = useRef(null);
  const estilos = useMemo(() => estilosDoArquivo((ctx && ctx.parte('word/styles.xml')) || '').filter((s) => s.tipo === 'paragraph' || !s.tipo), [ctx]);
  const v = ed.view, st = () => v.state;
  const nomes = () => new Map(estilos.map((s) => [s.id, s.nome]));
  /* Formatar: o texto achado precisa ter a formatação pedida */
  const filtro = () => {
    const ks = Object.keys(fmt).filter((k) => fmt[k] != null && fmt[k] !== '');
    if (!ks.length || !ctx) return null;
    const E = ctx.E();
    return (de, ate) => { let ok = true; st().doc.nodesBetween(de, ate, (n, pos, pai) => { if (!ok || !n.isText) return ok; const b = F.base(E, pai), r = E.trecho(b.r, F.rPrDe(n.marks)); for (const k of ks) { if (k === 'estilo' ? b.p.estilo !== fmt.estilo : k === 'realce' ? !!r.realce !== fmt.realce : !!r[k] !== fmt[k]) ok = false; } return false; }); return ok; };
  };
  const todos = (faixa = null) => acharAvancado(st().doc, q, o, filtro(), faixa);
  const resumo = [...OPCOES.filter(([k]) => o[k]).map(([, n]) => n.replace('Localizar apenas ', '').replace('Diferenciar maiúsc./minúsc.', 'Diferenciar maiúsculas')), o.sentido !== 'tudo' ? (o.sentido === 'abaixo' ? 'Abaixo' : 'Acima') : ''].filter(Boolean).join(', ');
  const resumoFmt = [fmt.negrito != null && (fmt.negrito ? 'Negrito' : 'Sem negrito'), fmt.italico != null && (fmt.italico ? 'Itálico' : 'Sem itálico'), fmt.sublinhado != null && (fmt.sublinhado ? 'Sublinhado' : 'Sem sublinhado'), fmt.realce != null && (fmt.realce ? 'Realce' : 'Sem realce'), fmt.estilo && `Estilo: ${(estilos.find((s) => s.id === fmt.estilo) || {}).nome || fmt.estilo}`].filter(Boolean).join(', ');
  const escolher = (a) => { v.dispatch(st().tr.setSelection(TextSelection.create(st().doc, a.de, Math.min(a.ate, st().doc.content.size))).scrollIntoView()); };
  function proxima() {
    if (!q && !resumoFmt) return;
    const ac = todos(); if (!ac.length) { setMsg('O Vértice concluiu a pesquisa no documento e não encontrou o item procurado.'); return null; }
    const s = st().selection;
    let a = o.sentido === 'acima' ? [...ac].reverse().find((x) => x.ate <= s.from) : ac.find((x) => x.de >= s.to && !(x.de === s.from && x.ate === s.to)) || ac.find((x) => x.de > s.from);
    if (!a && o.sentido === 'tudo') { a = ac[0]; setMsg('Chegou ao fim do documento: continuou do começo.'); } else setMsg(`${ac.length} ${ac.length === 1 ? 'item encontrado' : 'itens encontrados'}.`);
    if (!a) { setMsg(o.sentido === 'abaixo' ? 'Chegou ao fim do documento.' : 'Chegou ao começo do documento.'); return null; }
    escolher(a); return a;
  }
  const realcar = (sim) => { v.dispatch(st().tr.setMeta(chaveBusca, sim ? { achados: todos().map(({ de, ate }) => ({ de, ate })), atual: -1, estilo: '' } : { q: '', achados: [], atual: -1, estilo: '' })); setMenu(null); if (sim) setMsg(`${todos().length} itens realçados.`); };
  function localizarEm(onde) {
    setMenu(null);
    const s = st().selection, ac = todos(onde === 'selecao' && !s.empty ? { de: s.from, ate: s.to } : null);
    if (!ac.length) { setMsg('Nenhum item encontrado.'); return; }
    const tr = st().tr;
    if (ac.length === 1) tr.setSelection(TextSelection.create(st().doc, ac[0].de, ac[0].ate));
    else tr.setSelection(new SelecaoVarios(ac.map((a) => new SelectionRange(st().doc.resolve(a.de), st().doc.resolve(a.ate))))).setMeta(chaveBusca, { achados: ac.map(({ de, ate }) => ({ de, ate })), estilo: 'selecao', atual: -1 });
    v.dispatch(tr); setMsg(`O Vértice encontrou ${ac.length} ${ac.length === 1 ? 'item' : 'itens'} e escolheu todos.`);
  }
  /* o texto novo no lugar do achado (com ^p vira parágrafo novo) */
  function porTroca(tr, a) {
    const novo = textoDaTroca(troca, a, o.curinga), partes = novo.split('\n');
    const marcas = tr.doc.resolve(a.de).marks();
    tr.delete(a.de, a.ate);
    let p = a.de;
    partes.forEach((t, i) => { if (i) { tr.split(p); p += 2; } if (t) { tr.insert(p, ctx.view.state.schema.text(t, marcas)); p += t.length; } });
    return p;
  }
  function substituir() {
    if (!v.editable) { setMsg('Este documento não aceita mudanças.'); return; }
    const s = st().selection, ac = todos(), a = ac.find((x) => x.de === s.from && x.ate === s.to);
    if (a) { const tr = st().tr, fim = porTroca(tr, a); v.dispatch(tr.setSelection(TextSelection.create(tr.doc, Math.min(fim, tr.doc.content.size)))); }
    proxima();
  }
  function substituirTudo() {
    if (!v.editable) { setMsg('Este documento não aceita mudanças.'); return; }
    const ac = todos(); if (!ac.length) { setMsg('O Vértice não encontrou o item procurado.'); return; }
    const tr = st().tr; for (let i = ac.length - 1; i >= 0; i--) porTroca(tr, ac[i]);
    v.dispatch(tr.scrollIntoView()); setMsg(`Pronto. O Vértice fez ${ac.length} ${ac.length === 1 ? 'substituição' : 'substituições'}.`);
  }
  const campoTroca = useRef(null);
  const inserirCodigo = (c) => { setMenu(null); if (ativo === 'substituir' && aba === 'substituir') { setTroca((t) => t + c); if (campoTroca.current) campoTroca.current.focus(); } else { setQ((t) => t + c); if (campo.current) campo.current.focus(); } }; /* Especial vale para a caixa que estava com o cursor, como no Word */

  /* ---------- Ir Para ---------- */
  const linhasDaTela = () => {
    const out = [];
    for (const el of v.dom.querySelectorAll(':scope > .dc-p, :scope > table, :scope > *')) {
      const rg = document.createRange(); rg.selectNodeContents(el);
      for (const r of rg.getClientRects()) { if (r.height < 3 || r.width < 1) continue; const u = out[out.length - 1]; if (!u || Math.abs(u.top - r.top) > r.height * 0.5) out.push({ top: r.top, left: r.left, h: r.height, el }); }
    }
    return out;
  };
  /* v0.6.303: o lugar da linha pelo texto, e não por um ponto da tela: com a linha fora da tela o Ir Para não saía do lugar */
  const comecoDaLinha = (l) => {
    let a = v.posAtDOM(l.el, 0), b = a; try { const no = st().doc.resolve(a); b = no.depth ? no.end(1) : a + ((st().doc.nodeAt(a) || {}).nodeSize || 1) - 1; } catch { return a; }
    const topo = (p) => { try { const c = v.coordsAtPos(p, 1); return (c.top + c.bottom) / 2; } catch { return -Infinity; } }, meta = l.top - l.h * 0.2;
    while (a < b) { const m = (a + b) >> 1; if (topo(m) >= meta) b = m; else a = m + 1; } return a;
  };
  function ir(voltar) {
    const d = st().doc, s = st().selection;
    if (alvo === 'pagina') {
      const k0 = Math.max(0, pagina - 1), total = area ? area.querySelectorAll('.dc-folha').length : 1;
      const k = escolherAlvo(total, num, k0, voltar); if (k < 0) { setMsg('Digite um número de página válido.'); return; }
      irParaPagina(ed, area, k); setMsg(`Página ${k + 1} de ${total}.`); return;
    }
    if (alvo === 'linha') {
      const ls = linhasDaTela(), cur = v.coordsAtPos(s.head), atual = Math.max(0, ls.findIndex((l) => Math.abs(l.top - cur.top) < l.h * 0.6));
      const k = escolherAlvo(ls.length, num, atual, voltar); if (k < 0) { setMsg('Digite um número de linha válido.'); return; }
      const p = comecoDaLinha(ls[k]); v.dispatch(st().tr.setSelection(TextSelection.near(d.resolve(p))).scrollIntoView()); mostrarPosicao(v, st().selection.head); setMsg(`Linha ${k + 1}.`); return;
    }
    if (alvo === 'comentario' && ed.revisao) {
      const cs = ed.revisao.lista().filter((c) => c.pos !== Infinity).sort((a, b) => a.pos - b.pos);
      const atual = cs.reduce((m, c, i) => (c.pos <= s.from ? i : m), -1), k = escolherAlvo(cs.length, num, atual, voltar);
      if (k < 0) { setMsg('Não há comentários neste documento.'); return; }
      ed.revisao.escolher(cs[k].id, { rolar: true }); setMsg(`Comentário ${k + 1} de ${cs.length}.`); return;
    }
    const N = nomes(), ls = lugaresDe(d, alvo, (pPr) => { const n = nivelTopico(pPr, N); return n < 10 ? n : 0; });
    let k;
    if (alvo === 'indicador' && num && !/^[+-]?\d+$/.test(num.trim())) k = ls.findIndex((x) => (x.nome || '').toLowerCase() === num.trim().toLowerCase());
    else { const atual = ls.reduce((m, x, i) => (x.pos <= s.from ? i : m), -1); k = escolherAlvo(ls.length, num, atual, voltar); }
    if (k < 0 || !ls[k]) { setMsg(`Não há ${(ALVOS.find((a) => a[0] === alvo) || [])[1].toLowerCase()} ${num ? 'com esse número' : 'neste documento'}.`); return; }
    v.dispatch(st().tr.setSelection(TextSelection.near(d.resolve(Math.min(ls[k].pos, d.content.size)))).scrollIntoView()); mostrarPosicao(v, st().selection.head);
    setMsg(`${(ALVOS.find((a) => a[0] === alvo) || [])[1]} ${k + 1} de ${ls.length}${ls[k].nome && alvo !== 'titulo' ? ': ' + ls[k].nome : ''}.`);
  }
  const indicadores = alvo === 'indicador' ? lugaresDe(st().doc, 'indicador').map((x) => x.nome).filter(Boolean) : [];

  const marca = (k, n) => <label key={k} className="dc-marca"><input type="checkbox" checked={!!o[k]} data-op={k} onChange={(e) => setO({ ...o, [k]: e.target.checked, ...(k === 'curinga' && e.target.checked ? { palavra: false, prefixo: false, sufixo: false, semPontuacao: false, semEspacos: false } : {}) })} disabled={o.curinga && k !== 'curinga' && k !== 'caso'} /> {n}</label>;
  const Menu = ({ id, itens }) => (menu === id ? <div className="dc-la-menu" role="menu">{itens.map(([k, n, f]) => <button key={k} type="button" role="menuitem" data-la-item={k} onClick={f}>{n}</button>)}</div> : null);
  const btnMenu = (id, rot) => <button type="button" className="btn sm" aria-haspopup="menu" aria-expanded={menu === id} data-la-menu={id} onClick={() => setMenu(menu === id ? null : id)}>{rot} ▾</button>;
  const rodape = aba === 'irpara'
    ? <><span style={{ flex: 1 }} /><button type="button" className="btn sm" data-ir="anterior" onClick={() => ir(true)} disabled={!!num.trim()}>Anterior</button><button type="button" className="btn sm primary" data-ir="proximo" onClick={() => ir(false)}>{num.trim() ? 'Ir para' : 'Próximo'}</button><button type="button" className="btn sm" onClick={aoFechar}>Fechar</button></>
    : <><button type="button" className="btn sm" data-la-mais onClick={() => setMais(!mais)}>{mais ? '<< Menos' : 'Mais >>'}</button><span style={{ flex: 1 }} />
      {aba === 'substituir' && <><button type="button" className="btn sm" data-la="substituir" onClick={substituir}>Substituir</button><button type="button" className="btn sm" data-la="substituirTudo" onClick={substituirTudo}>Substituir Tudo</button></>}
      <button type="button" className="btn sm primary" data-la="proxima" onClick={proxima}>Localizar Próxima</button><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button></>;
  return (
    <Janela titulo="Localizar e Substituir" icone="busca" subtitulo={aba === 'irpara' ? 'Ir Para' : 'Localização Avançada'} aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-la" rodape={rodape}>
      <div className="janela-c" data-janela-localizar onClick={(e) => { if (menu && !e.target.closest('.dc-la-menu, [data-la-menu]')) setMenu(null); }}>
        <div className="dc-seg" role="tablist" aria-label="Localizar, Substituir ou Ir Para" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
          {[['localizar', 'Localizar'], ['substituir', 'Substituir'], ['irpara', 'Ir Para']].map(([k, n]) => <button key={k} type="button" role="tab" aria-selected={aba === k} className={'btn sm' + (aba === k ? ' on' : '')} data-la-aba={k} onClick={() => { setAba(k); setMsg(''); setMenu(null); }}>{n}</button>)}
        </div>
        {aba !== 'irpara' ? <>
          <label className="campo rg-campo"><span>Localizar</span><input ref={campo} data-foco value={q} data-campo="localizar" onFocus={() => setAtivo('localizar')} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); proxima(); } else if (e.key !== 'Escape') e.stopPropagation(); }} {...parar} /></label>
          {(resumo || resumoFmt) && <p className="dc-nota" data-la-resumo>{resumo && <>Opções: {resumo}</>}{resumo && resumoFmt ? ' · ' : ''}{resumoFmt && <>Formato: {resumoFmt}</>}</p>}
          {aba === 'substituir' && <label className="campo rg-campo"><span>Substituir por</span><input ref={campoTroca} value={troca} data-campo="substituir" onFocus={() => setAtivo('substituir')} onChange={(e) => setTroca(e.target.value)} onKeyDown={(e) => { if (e.key !== 'Escape') e.stopPropagation(); }} {...parar} /></label>}
          {aba === 'localizar' && <div className="dc-la-linha">
            <span className="dc-la-rel">{btnMenu('realce', 'Realce de Leitura')}<Menu id="realce" itens={[['tudo', 'Realçar Tudo', () => realcar(true)], ['limpar', 'Limpar Realce', () => realcar(false)]]} /></span>
            <span className="dc-la-rel">{btnMenu('em', 'Localizar em')}<Menu id="em" itens={[['documento', 'Documento Principal', () => localizarEm('documento')], ...(st().selection.empty ? [] : [['selecao', 'Seleção Atual', () => localizarEm('selecao')]])]} /></span>
          </div>}
          {mais && <section className="rg-cartao" data-la-opcoes><h3>Opções de pesquisa</h3>
            <label className="campo rg-campo dc-la-sentido"><span>Pesquisar</span><select value={o.sentido} data-campo="sentido" onChange={(e) => setO({ ...o, sentido: e.target.value })}><option value="tudo">Tudo</option><option value="abaixo">Abaixo</option><option value="acima">Acima</option></select></label>
            <div className="dc-la-ops">{OPCOES.map(([k, n]) => marca(k, n))}</div>
            <div className="dc-la-linha">
              <span className="dc-la-rel">{btnMenu('formatar', 'Formatar')}<Menu id="formatar" itens={[['negrito', 'Negrito', () => { setFmt({ ...fmt, negrito: true }); setMenu(null); }], ['italico', 'Itálico', () => { setFmt({ ...fmt, italico: true }); setMenu(null); }], ['sublinhado', 'Sublinhado', () => { setFmt({ ...fmt, sublinhado: true }); setMenu(null); }], ['realce', 'Realce', () => { setFmt({ ...fmt, realce: true }); setMenu(null); }], ['estilo', 'Estilo…', () => setMenu('estilos')]]} />
                <Menu id="estilos" itens={estilos.map((s) => [s.id, s.nome.replace(/^heading (\d)$/i, 'Título $1').replace(/^Normal$/, 'Normal'), () => { setFmt({ ...fmt, estilo: s.id }); setMenu(null); }])} /></span>
              <span className="dc-la-rel">{btnMenu('especial', 'Especial')}<Menu id="especial" itens={(ativo === 'substituir' && aba === 'substituir' ? ESPECIAIS_TROCA : ESPECIAIS).map(([c, n]) => [c, n, () => inserirCodigo(c)])} /></span>
              <button type="button" className="btn sm" data-la-semformato disabled={!resumoFmt} onClick={() => setFmt({})}>Sem Formatação</button>
            </div>
          </section>}
        </> : <>
          <div className="dc-la-ir">
            <label className="campo rg-campo"><span>Ir para o quê</span><select size={8} value={alvo} data-campo="alvo" onChange={(e) => { setAlvo(e.target.value); setNum(''); setMsg(''); }}>{ALVOS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
            <div>
              <label className="campo rg-campo"><span>{ROTULO_IR[alvo]}</span>{alvo === 'indicador' && indicadores.length ? <select value={num} data-campo="numero" onChange={(e) => setNum(e.target.value)}><option value="">(escolha)</option>{indicadores.map((n) => <option key={n} value={n}>{n}</option>)}</select>
                : <input data-foco value={num} data-campo="numero" onChange={(e) => setNum(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); ir(false); } else if (e.key !== 'Escape') e.stopPropagation(); }} {...parar} />}</label>
              <p className="dc-nota">Digite + e - para andar a partir de onde está. Exemplo: +4 anda quatro itens para a frente.</p>
            </div>
          </div>
        </>}
        {msg && <p className="dc-la-msg" role="status" data-la-msg>{msg}</p>}
      </div>
    </Janela>
  );
}
