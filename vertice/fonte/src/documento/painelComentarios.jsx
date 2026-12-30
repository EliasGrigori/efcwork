/* Vértice Docs · Documento (v0.6.144, 0.7.5a): os balões dos comentários, como no Word.
   No PC, na margem direita da folha, cada um na altura do texto comentado (o escolhido fica na altura dele e empurra os outros);
   no celular, num painel embaixo (a folha continua à vista em cima). Cada balão: quem, quando, o texto, as respostas, Responder,
   Resolver ou Reabrir, Editar (lápis) e Excluir (lixeira no canto de cima, como nas outras telas). Carrega só com comentário na tela. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Icone } from '../ui/comum.jsx';
import { iniciaisDe, instante } from './comentariosXml.js';
import { nomeDoAparelho, loginDoCwork } from '../nucleo/quem.js';

const VAO = 8;
const quando = (d) => { const t = instante(d); if (!t) return ''; const x = new Date(t); const p = (n) => String(n).padStart(2, '0'); return `${p(x.getDate())}/${p(x.getMonth() + 1)}/${x.getFullYear()} ${p(x.getHours())}:${p(x.getMinutes())}`; };
const pararTeclas = { onKeyUp: (e) => e.stopPropagation(), onKeyPress: (e) => e.stopPropagation() };

/** caixa de escrever (comentário novo, resposta ou edição): Ctrl+Enter publica, Esc desiste */
function Escrever({ inicial = '', rotulo, botao, aoPublicar, aoCancelar, foco = true, pedeNome = false, limpar = false }) {
  const [t, setT] = useState(inicial);
  const [nome, setNome] = useState('');
  const ref = useRef(null);
  useEffect(() => { if (foco && ref.current) { ref.current.focus({ preventScroll: true }); const n = ref.current.value.length; ref.current.setSelectionRange(n, n); } }, [foco]);
  const publicar = () => { aoPublicar(t, nome.trim()); if (limpar) setT(''); }; /* a caixa Responder fica vazia depois de responder (crítico da v0.6.144) */
  return (
    <div className="dc-bal-escrever" onMouseDown={(e) => e.stopPropagation()}>
      {pedeNome && <input className="dc-bal-nome" value={nome} maxLength={60} placeholder="Seu nome (aparece no comentário)" aria-label="Seu nome" data-com-nome onChange={(e) => setNome(e.target.value)} onKeyDown={(e) => e.stopPropagation()} {...pararTeclas} />}
      <textarea ref={ref} rows={2} value={t} placeholder={rotulo} aria-label={rotulo} data-com-texto onChange={(e) => setT(e.target.value)}
        onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); publicar(); } if (e.key === 'Escape') { e.preventDefault(); aoCancelar(); } }} {...pararTeclas} />
      <div className="dc-bal-botoes">
        <button type="button" className="btn sm" data-com-cancelar onClick={aoCancelar}>Cancelar</button>
        <button type="button" className="btn sm primary" data-com-publicar disabled={!t.trim()} title="Ctrl+Enter" onClick={publicar}>{botao}</button>
      </div>
    </div>
  );
}

function Balao({ c, on, ed, editando, pode, pedeNome, estilo, refEl, rolar = false }) {
  const [editarId, setEditarId] = useState(null);
  const cmd = (id, v) => ed.comando(id + (v != null ? '|' + (typeof v === 'string' ? v : JSON.stringify(v)) : ''));
  const novo = editando === c.id;
  const escolher = () => { if (!on) ed.revisao.escolher(c.id, { rolar }); }; /* v0.6.213: na Lista, a folha anda até o trecho */
  const pessoa = (x) => (
    <header className="dc-bal-quem">
      <span className="dc-bal-av" aria-hidden="true">{x.iniciais || iniciaisDe(x.autor)}</span>
      <span className="dc-bal-nomes"><b>{x.autor || 'Autor'}</b>{x.data && <time dateTime={x.data}>{quando(x.data)}</time>}</span>
      {pode && !novo && editarId !== x.id && (
        <span className="dc-bal-acoes" onMouseDown={(e) => e.stopPropagation()}>{/* v0.6.300: no celular, encostar no lápis abria a conversa, o painel subia e o toque caía fora do botão */}
          {x.id === c.id && !c.resolvido && <button type="button" className="btn sm ic" data-com-resolver aria-label="Resolver a conversa" title="Resolver" onClick={(e) => { e.stopPropagation(); cmd('comentario.resolver', c.id); }}><Icone n="check" /></button>}
          <button type="button" className="btn sm ic" data-com-editar aria-label={'Editar o comentário de ' + (x.autor || 'Autor')} title="Editar" onClick={(e) => { e.stopPropagation(); ed.revisao.escolher(c.id); setEditarId(x.id); }}><Icone n="renomear" /></button>
          <button type="button" className="btn sm ic" data-com-excluir aria-label={x.id === c.id ? 'Excluir a conversa' : 'Excluir a resposta'} title={x.id === c.id ? 'Excluir conversa' : 'Excluir resposta'} onClick={(e) => { e.stopPropagation(); cmd('comentario.excluir', x.id); }}><Icone n="lixeira" /></button>
        </span>
      )}
    </header>
  );
  const corpo = (x) => (editarId === x.id
    ? <Escrever inicial={x.texto} rotulo="Editar o comentário" botao="Salvar" aoCancelar={() => setEditarId(null)} aoPublicar={(t) => { setEditarId(null); cmd('comentario.editar', { id: x.id, texto: t }); }} />
    : <p className="dc-bal-txt">{x.letra ? x.letra.map((l, i) => <span key={i}>{i ? '\n' : ''}{l.map((y, k) => <span key={k} style={{ ...(y.n ? { fontWeight: 700 } : {}), ...(y.i ? { fontStyle: 'italic' } : {}), ...(y.s || y.r ? { textDecoration: [y.s && 'underline', y.r && 'line-through'].filter(Boolean).join(' ') } : {}) }}>{y.t}</span>)}</span>) : x.texto}</p>);
  return (
    <article ref={refEl} className={['dc-bal', on && 'on', c.resolvido && 'feito'].filter(Boolean).join(' ')} style={estilo} data-com-balao={c.id} aria-label={'Comentário de ' + (c.autor || 'Autor')} onMouseDown={escolher}>
      {pessoa(c)}
      {novo ? <Escrever rotulo="Escreva o comentário" botao="Publicar" pedeNome={pedeNome} aoCancelar={() => cmd('comentario.cancelar', c.id)} aoPublicar={(t, nome) => cmd('comentario.publicar', { id: c.id, texto: t, nome })} />
        : corpo(c)}
      {c.resolvido && <p className="dc-bal-estado" data-com-resolvido>Resolvido{pode && <button type="button" className="btn sm" data-com-reabrir onClick={(e) => { e.stopPropagation(); cmd('comentario.reabrir', c.id); }}>Reabrir</button>}</p>}
      {(!c.resolvido || on) && c.respostas.map((r) => <div key={r.id} className="dc-bal-resp" data-com-resposta={r.id}>{pessoa(r)}{corpo(r)}</div>)}
      {on && pode && !novo && !c.resolvido && !editarId && <Escrever key={'r' + c.id} limpar rotulo="Responder" botao="Responder" foco={false} pedeNome={pedeNome} aoCancelar={() => ed.revisao.escolher(null)} aoPublicar={(t, nome) => cmd('comentario.responder', { pai: c.id, texto: t, nome })} />}
    </article>
  );
}

export function PainelComentarios({ ed, cel, moldura, larguraPx, podeComentar }) {
  const [, setTick] = useState(0);
  const [aberto, setAberto] = useState(true);
  useEffect(() => ed.revisao.ouvir(() => setTick((t) => t + 1)), [ed]);
  const alturas = useRef(new Map());
  const els = useRef(new Map());
  const lista = ed.revisao.lista().filter((c) => c.pos !== Infinity);
  const ativo = ed.revisao.ativo(), editando = ed.revisao.editando();
  const pedeNome = !loginDoCwork() && !nomeDoAparelho();
  useLayoutEffect(() => { /* mede os balões; se a altura de algum mudou, arruma de novo */
    let mudou = false;
    for (const [id, el] of els.current) { const h = el ? el.offsetHeight : 0; if (alturas.current.get(id) !== h) { alturas.current.set(id, h); mudou = true; } }
    if (mudou) setTick((t) => t + 1);
  });
  if (!lista.length || !ed.revisao.mostrar()) return null;
  if (cel) { /* celular: um painel embaixo, o escolhido aberto */
    const sel = lista.find((c) => c.id === String(ativo)) || null;
    return (
      <aside className={'dc-coms-cel' + (aberto ? '' : ' fechado')} data-painel-comentarios aria-label="Comentários">
        <header>
          <button type="button" className="dc-coms-cel-tit" aria-expanded={aberto} onClick={() => setAberto((x) => !x)}><Icone n="comentario" /><b>Comentários</b><span className="dc-coms-n">{lista.length}</span><Icone n={aberto ? 'chevronBaixo' : 'chevronCima'} /></button>
          <span className="dc-coms-nav">
            <button type="button" className="btn sm ic" aria-label="Comentário anterior" title="Anterior" onClick={() => ed.comando('revisao.comentarioAnterior')}><Icone n="setaCima" /></button>
            <button type="button" className="btn sm ic" aria-label="Próximo comentário" title="Próximo" onClick={() => ed.comando('revisao.comentarioProximo')}><Icone n="setaBaixo" /></button>
          </span>
        </header>
        {aberto && <div className="dc-coms-lista">{(sel ? [sel, ...lista.filter((c) => c !== sel)] : lista).map((c) => <Balao key={c.id} c={c} on={c.id === String(ativo)} ed={ed} editando={editando} pode={podeComentar} pedeNome={pedeNome} refEl={() => {}} />)}</div>}
      </aside>
    );
  }
  /* PC: a altura de cada um é a do texto comentado; o escolhido fica no lugar dele e os outros abrem espaço em cima e embaixo */
  const caixa = moldura ? moldura.getBoundingClientRect() : { top: 0 };
  const cDe = (c) => { try { const p = c.ancora.ini != null ? c.ancora.ini + 1 : c.pos; return ed.view.coordsAtPos(Math.min(p, ed.view.state.doc.content.size)); } catch { return null; } };
  const yDe = (c) => { const k = cDe(c); return k ? k.top - caixa.top : 0; };
  const ys = lista.map((c) => ({ c, y: Math.max(0, yDe(c) - 6), h: alturas.current.get(c.id) || 72 }));
  const ia = ys.findIndex((x) => x.c.id === String(ativo));
  const top = new Array(ys.length);
  const ancora = ia >= 0 ? ia : 0;
  top[ancora] = ys[ancora] ? ys[ancora].y : 0;
  for (let i = ancora + 1; i < ys.length; i++) top[i] = Math.max(ys[i].y, top[i - 1] + ys[i - 1].h + VAO);
  for (let i = ancora - 1; i >= 0; i--) top[i] = Math.min(ys[i].y, top[i + 1] - ys[i].h - VAO);
  const desce = top.length && top[0] < 0 ? -top[0] : 0; /* nada acima do papel */
  /* S1 (v0.6.144, aprovada): como no Word, uma linha tracejada liga o balão escolhido ao trecho comentado (sai da margem da folha, na altura do trecho) */
  let ligacao = null;
  if (ia >= 0 && moldura) {
    const k = cDe(ys[ia].c);
    if (k) {
      const ay = k.top - caixa.top + 9, by = top[ia] + desce + 18; /* sai da margem direita da folha, na altura do trecho, e vai ao balão (não passa por cima do texto) */
      ligacao = <svg className="dc-bal-liga" data-bal-liga aria-hidden="true"><path d={`M -56 ${ay} H -14 L 0 ${by}`} /></svg>;
    }
  }
  return (
    <aside className="dc-coms" data-painel-comentarios aria-label="Comentários" style={{ left: larguraPx + 14 }}>
      {ligacao}
      {ys.map((x, i) => (
        <Balao key={x.c.id} c={x.c} on={x.c.id === String(ativo)} ed={ed} editando={editando} pode={podeComentar} pedeNome={pedeNome}
          estilo={{ top: top[i] + desce }} refEl={(el) => { if (el) els.current.set(x.c.id, el); else els.current.delete(x.c.id); }} />
      ))}
    </aside>
  );
}

/** v0.6.213 (0.8.15a): Revisão › Mostrar Comentários › Lista, como no Word: todos os comentários num painel preso na borda direita,
    na ordem do texto, com as respostas; clicar leva ao trecho; Novo, Anterior, Próximo e Mostrar resolvidos */
export function ListaComentarios({ ed, podeComentar, aoFechar }) {
  const [, setTick] = useState(0);
  const [resolvidos, setResolvidos] = useState(true);
  const caixa = useRef(null);
  useEffect(() => ed.revisao.ouvir(() => setTick((t) => t + 1)), [ed]);
  const todos = ed.revisao.lista(), lista = todos.filter((c) => resolvidos || !c.resolvido);
  const ativo = ed.revisao.ativo(), editando = ed.revisao.editando();
  const pedeNome = !loginDoCwork() && !nomeDoAparelho();
  useEffect(() => { const el = caixa.current && ativo != null && caixa.current.querySelector(`[data-com-balao="${CSS.escape(String(ativo))}"]`); if (el) el.scrollIntoView({ block: 'nearest' }); }, [ativo]);
  const nada = (e) => e.preventDefault();
  return (
    <aside className="dc-painel-rev dc-painel-dir dc-painel-coms" data-painel-comentarios-lista aria-label="Comentários">
      <header><b>Comentários</b><span className="dc-coms-n" data-coms-total>{todos.length}</span><span style={{ flex: 1 }} /><button type="button" className="dc-painel-x" aria-label="Fechar o painel de comentários" title="Fechar" data-coms-fechar onClick={aoFechar}><Icone n="n:x" /></button></header>
      <div className="dc-coms-barra">
        <button type="button" className="btn sm" data-coms-novo disabled={!podeComentar} onMouseDown={nada} onClick={() => ed.comando('editar.comentar')}><Icone n="comentario" /> Novo</button>
        <span style={{ flex: 1 }} />
        <button type="button" className="btn sm ic" aria-label="Comentário anterior" title="Anterior" data-coms-anterior disabled={!todos.length} onMouseDown={nada} onClick={() => ed.comando('revisao.comentarioAnterior')}><Icone n="setaCima" /></button>
        <button type="button" className="btn sm ic" aria-label="Próximo comentário" title="Próximo" data-coms-proximo disabled={!todos.length} onMouseDown={nada} onClick={() => ed.comando('revisao.comentarioProximo')}><Icone n="setaBaixo" /></button>
      </div>
      <label className="dc-marca"><input type="checkbox" checked={resolvidos} data-coms-resolvidos onChange={(e) => setResolvidos(e.target.checked)} /> Mostrar resolvidos</label>
      {lista.length
        ? <div className="dc-coms-lista dc-coms-pc" ref={caixa}>{lista.map((c) => <Balao key={c.id} c={c} on={c.id === String(ativo)} ed={ed} editando={editando} pode={podeComentar} pedeNome={pedeNome} rolar refEl={() => {}} />)}</div>
        : <p className="dc-coms-vazio" data-coms-vazio>{todos.length ? 'Todos os comentários estão resolvidos.' : 'Ainda não há comentários. Escolha um trecho e clique em Novo.'}</p>}
    </aside>
  );
}
