/* Vértice Docs · Documento (v0.6.161, 0.7.8c): Exibir › Janela, como no Word.
   Dividir: a tela em duas partes do MESMO documento (a de baixo também edita; o que muda numa aparece na outra; a barra do
   meio arrasta e, com dois cliques, tira a divisão). Exibir Lado a Lado: outro documento (do Vértice, uma versão deste ou um
   .docx) ao lado, só para ler, com Rolagem Sincronizada e Redefinir Posição da Janela (as duas metades iguais).
   Carrega só quando abre. */
import { ACEITA_DOC } from '../nucleo/formatosDoc.js'; /* v0.6.274 */
import { useEffect, useRef, useState } from 'react';
import { aposentar } from './aposentar.js';
import { EditorState, Selection, TextSelection } from 'prosemirror-state';
import { EditorView, DecorationSet } from 'prosemirror-view';
import { keymap } from 'prosemirror-keymap';
import { undo, redo } from 'prosemirror-history';
import { Icone, Janela } from '../ui/comum.jsx';

const PT = 4 / 3;
const DA_DIVISAO = 'vertice-divisao';

/** a barra que arrasta: devolve a fração (0,15 a 0,85) da largura ou da altura do pai */
function usarArrastar(ref, vertical, aoMudar) {
  return (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const pai = ref.current && ref.current.parentElement; if (!pai) return;
    const b = pai.getBoundingClientRect();
    const mover = (ev) => { const f = vertical ? (b.bottom - ev.clientY) / b.height : (b.right - ev.clientX) / b.width; aoMudar(Math.max(0.15, Math.min(0.85, f))); };
    const soltar = () => { removeEventListener('pointermove', mover); removeEventListener('pointerup', soltar); };
    addEventListener('pointermove', mover); addEventListener('pointerup', soltar);
  };
}

/* ---------- Dividir ---------- */
const novoEstado = (doc, plugins, sel) => {
  let s = null;
  try { s = sel ? Selection.fromJSON(doc, sel.toJSON()) : null; } catch { s = null; }
  return EditorState.create({ doc, plugins, selection: s || TextSelection.atStart(doc) });
};
export function DivisaoDoc({ ed, fracao, aoFracao, aoFechar }) {
  const caixa = useRef(null), alvo = useRef(null);
  useEffect(() => {
    const main = ed.view;
    const plugins = [
      keymap({ 'Mod-z': () => undo(main.state, (t) => main.dispatch(t)), 'Mod-y': () => redo(main.state, (t) => main.dispatch(t)), 'Mod-Shift-z': () => redo(main.state, (t) => main.dispatch(t)) }),
      ...main.state.plugins.filter((p) => !p.spec.state && !p.spec.key && p.props.handleKeyDown), /* o mesmo teclado da parte de cima (Enter, Tab, Ctrl+N...) */
    ];
    let v2 = null;
    /* o mesmo desenho dos parágrafos da parte de cima (estilos, recuos, tabelas), sem os vãos das folhas */
    const folhas = main.state.plugins.find((p) => String(p.key || '').startsWith('folhas$'));
    let cache = { set: null, doc: null, r: null };
    const decoracoes = (st) => {
      const set = folhas && folhas.getState(main.state); if (!set) return null;
      if (cache.set === set && cache.doc === st.doc) return cache.r;
      let r = null;
      try { r = DecorationSet.create(st.doc, set.find().filter((d) => d.from < d.to)); } catch { r = null; }
      cache = { set, doc: st.doc, r }; return r;
    };
    const v2Dispatch = (tr) => {
      if (!v2) return;
      if (!tr.docChanged) {
        v2.updateState(v2.state.apply(tr));
        /* a seleção de baixo vale para a faixa (Negrito, Fonte...): vai para a parte de cima sem rolar */
        if (tr.selectionSet && v2.hasFocus()) { try { main.dispatch(main.state.tr.setSelection(Selection.fromJSON(main.state.doc, tr.selection.toJSON())).setMeta('addToHistory', false)); } catch { /* fora de sincronia */ } }
        return;
      }
      if (!main.editable) return;
      const mt = main.state.tr;
      try { for (const s of tr.steps) mt.step(s); } catch { v2.updateState(novoEstado(main.state.doc, plugins, v2.state.selection)); return; }
      try { mt.setSelection(Selection.fromJSON(mt.doc, tr.selection.toJSON())); } catch { /* fica a mapeada */ }
      main.dispatch(mt.setMeta(DA_DIVISAO, tr));
    };
    v2 = new EditorView(alvo.current, {
      state: novoEstado(main.state.doc, plugins, null),
      nodeViews: main.props.nodeViews,
      decorations: decoracoes,
      editable: () => main.editable,
      attributes: { class: 'dc-texto dc-texto-div', spellcheck: 'false', lang: 'pt-BR', 'aria-label': 'Texto do documento (parte de baixo)' },
      dispatchTransaction: v2Dispatch,
    });
    /* o que muda em cima chega embaixo pelos mesmos passos (a seleção de baixo anda junto) */
    const orig = main.props.dispatchTransaction;
    main.setProps({
      dispatchTransaction(tr) {
        orig.call(this, tr);
        if (!v2 || !tr.docChanged) return;
        const t2 = tr.getMeta(DA_DIVISAO);
        try {
          if (t2) v2.updateState(v2.state.apply(t2));
          else { const t = v2.state.tr; for (const s of tr.steps) t.step(s); v2.updateState(v2.state.apply(t)); }
        } catch { v2.updateState(novoEstado(main.state.doc, plugins, v2.state.selection)); }
      },
    });
    /* trocou o documento por fora (Desfazer do app, outra aba): confere de tempo em tempo */
    const conferir = setInterval(() => { if (v2 && !v2.state.doc.eq(main.state.doc)) v2.updateState(novoEstado(main.state.doc, plugins, v2.state.selection)); }, 1200);
    /* começa no mesmo lugar da parte de cima */
    try { const c = main.coordsAtPos(main.state.selection.head), d = v2.coordsAtPos(main.state.selection.head), r = caixa.current.querySelector('.dc-div-rolo'); if (r) r.scrollTop += d.top - r.getBoundingClientRect().top - 40; void c; } catch { /* sem medida */ }
    return () => { clearInterval(conferir); main.setProps({ dispatchTransaction: orig }); const v = v2; v2 = null; aposentar(v); };
  }, [ed]);
  const larg = ed.view.dom.offsetWidth || 600;
  return (
    <div ref={caixa} className="dc-divisao" data-divisao style={{ height: (fracao * 100) + '%' }}>
      <div className="dc-div-barra" role="separator" aria-orientation="horizontal" aria-label="Barra de divisão (arraste; dois cliques tiram a divisão)" title="Arraste para mudar o tamanho; dois cliques tiram a divisão" data-div-barra onPointerDown={usarArrastar(caixa, true, aoFracao)} onDoubleClick={aoFechar} />
      <div className="dc-div-rolo"><div className="dc-div-papel" style={{ width: larg }}><div ref={alvo} data-div-editor /></div></div>
    </div>
  );
}

/* ---------- Exibir Lado a Lado ---------- */
/** monta o outro documento fora da tela e devolve as folhas prontas (como na impressão) */
export async function folhasDoOutro(conteudo) {
  const m = await import('./editor.js');
  await Promise.all([m.prepararFormas(conteudo), import('./fontesDoc.js').then((F) => F.prepararFontes(conteudo))]);
  const fora = document.createElement('div');
  fora.style.cssText = 'position:fixed;left:-30000px;top:0;width:1000px;visibility:hidden;pointer-events:none';
  const alvo = document.createElement('div'); fora.appendChild(alvo); document.body.appendChild(fora);
  let e = null;
  try {
    await new Promise((ok) => { const t = setTimeout(ok, 4000); e = m.criarEditor(alvo, conteudo, { aoMudar: () => {}, podeEditar: () => false, aoFolhas: () => { clearTimeout(t); setTimeout(ok, 250); } }); });
    const r = e.folhasParaImprimir();
    return [...r.raiz.children].map((el) => ({ el, w: parseFloat(el.style.width) || r.largura, h: parseFloat(el.style.height) || r.altura }));
  } finally { if (e) { try { e.destruir(); } catch { /* */ } } fora.remove(); }
}
export function LadoALado({ area, outro, fracao, sinc, aoFracao, aoFechar }) {
  const caixa = useRef(null), rolo = useRef(null), [folhas, setFolhas] = useState(null), [erro, setErro] = useState('');
  const [larg, setLarg] = useState(0);
  useEffect(() => { let vivo = true; folhasDoOutro(outro.conteudo).then((f) => { if (vivo) setFolhas(f); }).catch((x) => vivo && setErro(String((x && x.message) || x))); return () => { vivo = false; }; }, [outro]);
  useEffect(() => { const el = rolo.current; if (!el) return undefined; const medir = () => setLarg(el.clientWidth); medir(); const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(medir) : null; if (ro) ro.observe(el); return () => ro && ro.disconnect(); }, []);
  useEffect(() => {
    const el = rolo.current; if (!el || !folhas || !larg) return;
    const caixaF = el.querySelector('.dc-lado-folhas'); caixaF.textContent = '';
    for (const [k, f] of folhas.entries()) {
      const esc = Math.min(1.5, (larg - 36) / (f.w * PT));
      const c = document.createElement('div'); c.className = 'dc-vp-folha'; c.setAttribute('data-pagina', String(k + 1));
      c.style.cssText = `width:${f.w * PT * esc}px;height:${f.h * PT * esc}px`;
      f.el.style.transform = `scale(${esc})`; f.el.style.transformOrigin = '0 0'; c.appendChild(f.el); caixaF.appendChild(c);
    }
  }, [folhas, larg]);
  /* Rolagem Sincronizada: as duas rolam juntas, na mesma proporção */
  useEffect(() => {
    const a = area, b = rolo.current; if (!sinc || !a || !b) return undefined;
    let quem = null;
    const prop = (el) => el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight);
    const de = (x, y) => () => { if (quem && quem !== x) return; quem = x; y.scrollTop = prop(x) * Math.max(0, y.scrollHeight - y.clientHeight); requestAnimationFrame(() => { quem = null; }); };
    const fa = de(a, b), fb = de(b, a);
    fa();
    a.addEventListener('scroll', fa, { passive: true }); b.addEventListener('scroll', fb, { passive: true });
    return () => { a.removeEventListener('scroll', fa); b.removeEventListener('scroll', fb); };
  }, [sinc, area, folhas]);
  return (
    <aside ref={caixa} className="dc-lado" data-lado-a-lado style={{ width: (fracao * 100) + '%' }} aria-label={'Lado a lado: ' + outro.nome}>
      <div className="dc-lado-barra" role="separator" aria-orientation="vertical" aria-label="Arraste para mudar a largura" title="Arraste para mudar a largura" data-lado-barra onPointerDown={usarArrastar(caixa, false, aoFracao)} />
      <header className="dc-lado-cab"><Icone n="docx" /><b data-lado-nome title={outro.nome}>{outro.nome}</b><span className="dc-lado-so">Só leitura</span>{sinc && <span className="dc-lado-so" data-lado-sinc>Rolagem sincronizada</span>}<span style={{ flex: 1 }} /><button type="button" className="btn sm ic" title="Fechar o Lado a Lado" aria-label="Fechar o Lado a Lado" data-lado-fechar onClick={aoFechar}><Icone n="n:x" /></button></header>
      <div ref={rolo} className="dc-lado-rolo" data-lado-rolo>
        {!folhas && !erro && <p className="dc-carregando">Abrindo {outro.nome}...</p>}
        {erro && <p className="rg-alerta nivel-warning">Não deu para abrir: {erro}</p>}
        <div className="dc-lado-folhas" />
      </div>
    </aside>
  );
}

/** Exibir Lado a Lado: com qual documento (como a janela "Comparar Lado a Lado" do Word) */
export function JanelaLadoALado({ docs, versoes, aoEscolher, aoFechar }) {
  const [x, setX] = useState(null);
  const arquivo = useRef(null);
  const itens = [...docs.map((d) => ({ k: 'd:' + d.id, nome: d.nome || 'Documento', sub: 'Documento do Vértice', o: { tipo: 'ficha', id: d.id, nome: d.nome } })),
    ...versoes.map((v) => ({ k: 'v:' + v.id, nome: v.nome, sub: 'Versão deste documento', o: { tipo: 'versao', id: v.id, nome: v.nome } }))];
  return (
    <Janela titulo="Comparar Lado a Lado" icone="n:verLadoALado" subtitulo="Escolha o documento que fica ao lado deste" aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-lado"
      rodape={<><button type="button" className="btn sm" data-lado-arquivo onClick={() => arquivo.current && arquivo.current.click()}>Arquivo do Word…</button><span style={{ flex: 1 }} />
        <button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button>
        <button type="button" className="btn sm primary" data-janela-ok disabled={!x} onClick={() => aoEscolher(x)}>OK</button></>}>
      <div className="janela-c">
        <input ref={arquivo} type="file" accept={ACEITA_DOC} hidden data-lado-input onChange={(e) => { const f = e.target.files && e.target.files[0]; if (f) aoEscolher({ tipo: 'arquivo', arquivo: f, nome: f.name.replace(/\.docx$/i, '') }); }} />
        {!itens.length ? <p className="dc-pr-resumo" data-lado-nenhum>Não há outro documento nem versão deste. Use “Arquivo do Word…” para abrir um .docx ou .doc ao lado.</p> : (
          <ul className="dc-lado-lista" role="listbox" aria-label="Documentos">
            {itens.map((i) => <li key={i.k}><button type="button" role="option" aria-selected={!!x && x.k === i.k} className={x && x.k === i.k ? 'ativo' : ''} data-lado-item={i.k} onClick={() => setX({ ...i.o, k: i.k })} onDoubleClick={() => aoEscolher(i.o)}><Icone n="docx" /><span><b>{i.nome}</b><small>{i.sub}</small></span></button></li>)}
          </ul>
        )}
      </div>
    </Janela>
  );
}
