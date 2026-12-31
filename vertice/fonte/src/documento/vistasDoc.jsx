/* Vértice Docs · Documento (v0.6.159, 0.7.8a): Exibir › Várias Páginas e Lado a Lado (as folhas inteiras, uma ao lado da outra,
   montadas como na impressão; dois cliques numa folha voltam ao Layout de Impressão nela) e o Modo de Leitura do Word (tela
   cheia, o texto em colunas que passam de tela em tela com as setas, ou as folhas lado a lado; Largura da Coluna; Cor da Página
   Nenhuma, Sépia ou Inverso). Carrega só quando abre. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { TextSelection } from 'prosemirror-state';
import { Icone, usarEsc } from '../ui/comum.jsx';

const PT = 4 / 3;
const CHAVE_LEITURA = 'vertice-leitura-doc';
const lerPrefs = () => { try { return { largura: 'padrao', cor: 'nenhuma', layout: 'coluna', ...JSON.parse(localStorage.getItem(CHAVE_LEITURA) || '{}') }; } catch { return { largura: 'padrao', cor: 'nenhuma', layout: 'coluna' }; } };
const guardarPrefs = (p) => { try { localStorage.setItem(CHAVE_LEITURA, JSON.stringify(p)); } catch { /* sem espaço */ } };

/** rola até a folha k e põe o cursor no começo do texto dela */
export function irParaPagina(ed, area, k) {
  if (!ed || !area) return;
  const f = area.querySelector(`.dc-folha[data-folha="${k + 1}"]`); if (!f) return;
  area.scrollTop += f.getBoundingClientRect().top - area.getBoundingClientRect().top - 16;
  const r = f.getBoundingClientRect(), esc = r.width / (f.offsetWidth || r.width || 1), fi = ed.folhaInfo(k);
  let p = ed.view.posAtCoords({ left: r.left + (fi.g.pag.esq * PT + 6) * esc, top: r.top + (fi.g.topo * PT + 6) * esc });
  if (!p) { const y = r.top + fi.g.topo * PT * esc - 2, el = [...ed.view.dom.children].find((q) => { const b = q.getBoundingClientRect(); return b.height > 0 && b.top >= y && b.top < r.bottom; }); if (el) p = { pos: ed.view.posAtDOM(el, 0) }; } /* v0.6.303: com a janela Ir Para por cima do começo da folha, o cursor ficava onde estava */
  if (p) ed.view.dispatch(ed.view.state.tr.setSelection(TextSelection.near(ed.view.state.doc.resolve(Math.min(p.pos, ed.view.state.doc.content.size)))));
  ed.view.focus();
}

/** v0.6.230 (Grok 160.10): traz a posição para dentro da área à vista (com a janela aberta, o ProseMirror não rola: o cursor não está no texto) */
export function mostrarPosicao(view, p) {
  const area = view.dom.closest('.dc-area'); if (!area) return;
  const c = view.coordsAtPos(Math.min(p, view.state.doc.content.size)), a = area.getBoundingClientRect(), base = Math.min(a.bottom, innerHeight);
  if (c.top < a.top + 24 || c.bottom > base - 24) area.scrollTop += c.top - a.top - (base - a.top) * 0.35;
}
/** põe o cursor na posição p e rola até ela (Shift+F5 e Ir Para) */
export function irParaPosicao(ed, p, ate) {
  const d = ed.view.state.doc, a = Math.max(0, Math.min(p, d.content.size));
  const sel = ate != null ? TextSelection.create(d, a, Math.min(ate, d.content.size)) : TextSelection.near(d.resolve(a));
  ed.view.dispatch(ed.view.state.tr.setSelection(sel).scrollIntoView()); ed.view.focus(); mostrarPosicao(ed.view, sel.head);
}

/** as folhas do documento como na impressão (um elemento por folha, com largura e altura em pt) */
function folhasProntas(ed) {
  const r = ed.folhasParaImprimir();
  return [...r.raiz.children].map((el) => ({ el, w: parseFloat(el.style.width) || r.largura, h: parseFloat(el.style.height) || r.altura }));
}
/** uma folha encolhida para caber: a caixa do tamanho de fora e a folha dentro, com scale */
function folhaEm(f, k, escala) {
  const c = document.createElement('div');
  c.className = 'dc-vp-folha';
  c.setAttribute('data-pagina', String(k + 1));
  c.style.cssText = `width:${f.w * PT * escala}px;height:${f.h * PT * escala}px`;
  f.el.style.transform = `scale(${escala})`; f.el.style.transformOrigin = '0 0';
  c.appendChild(f.el);
  return c;
}

/** Várias Páginas (as folhas que cabem na altura, quantas couberem na largura) e Lado a Lado (de duas em duas, com as setas) */
export function VistaPaginas({ ed, modo, versao, aoAbrir }) {
  const ref = useRef(null), [tela, setTela] = useState(0), [total, setTotal] = useState(0), [tam, setTam] = useState(null);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const medir = () => setTam({ w: el.clientWidth, h: el.clientHeight });
    medir();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(medir) : null; if (ro) ro.observe(el);
    return () => { if (ro) ro.disconnect(); };
  }, []);
  useEffect(() => {
    const el = ref.current; if (!el || !tam || !tam.w) return;
    const fs = folhasProntas(ed), caixa = el.querySelector('.dc-vp-folhas');
    caixa.textContent = '';
    if (!fs.length) return;
    const H = Math.max(...fs.map((f) => f.h)) * PT, W = Math.max(...fs.map((f) => f.w)) * PT;
    const escala = modo === 'lado' ? Math.min((tam.h - 70) / H, (tam.w - 120) / (2 * W + 24)) : Math.min((tam.h - 56) / H, (tam.w - 48) / W);
    fs.forEach((f, k) => caixa.appendChild(folhaEm(f, k, Math.max(0.08, escala))));
    setTotal(fs.length);
    setTela((t) => Math.min(t, Math.max(0, Math.ceil(fs.length / 2) - 1)));
  }, [ed, modo, versao, tam]);
  useEffect(() => { /* Lado a Lado: a tela (duas folhas) de agora */
    const el = ref.current; if (!el || modo !== 'lado') return;
    const alvo = el.querySelector(`.dc-vp-folha[data-pagina="${tela * 2 + 1}"]`); if (alvo) el.querySelector('.dc-vp-folhas').scrollTo({ left: alvo.offsetLeft - 40, behavior: 'auto' });
  }, [tela, modo, total]);
  const telas = Math.max(1, Math.ceil(total / 2));
  const abrir = (ev) => { const f = ev.target.closest('.dc-vp-folha'); if (f) aoAbrir(Number(f.getAttribute('data-pagina')) - 1); };
  const teclas = (ev) => { if (modo !== 'lado') return; if (ev.key === 'ArrowRight' || ev.key === 'PageDown') { ev.preventDefault(); setTela((t) => Math.min(telas - 1, t + 1)); } if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { ev.preventDefault(); setTela((t) => Math.max(0, t - 1)); } };
  return (
    <div ref={ref} className={'dc-vp dc-imprimir ' + (modo === 'lado' ? 'lado' : 'varias')} data-vista-paginas={modo} tabIndex={0} onKeyDown={teclas} onDoubleClick={abrir}
      title="Clique duas vezes numa folha para editar nela">
      <div className="dc-vp-folhas" />
      {modo === 'lado' && total > 2 && <>
        <button type="button" className="dc-vp-seta esq" aria-label="Telas anteriores" data-vp-seta="anterior" disabled={tela === 0} onClick={() => setTela(tela - 1)}><Icone n="setaEsq" /></button>
        <button type="button" className="dc-vp-seta dir" aria-label="Próximas telas" data-vp-seta="proxima" disabled={tela >= telas - 1} onClick={() => setTela(tela + 1)}><Icone n="setaDir" /></button>
      </>}
      <span className="dc-vp-dica">{modo === 'lado' ? `Páginas ${tela * 2 + 1}${total > tela * 2 + 1 ? '–' + Math.min(total, tela * 2 + 2) : ''} de ${total}` : `${total} ${total === 1 ? 'página' : 'páginas'}`} · dois cliques numa folha para editar</span>
    </div>
  );
}

/** o texto do documento pronto para ler: a cópia sem os vãos das folhas e sem as posições da página */
function textoParaLer(ed) {
  const c = ed.view.dom.cloneNode(true);
  c.removeAttribute('contenteditable'); c.className = 'dc-texto dc-lt-texto';
  c.querySelectorAll('[contenteditable]').forEach((x) => x.removeAttribute('contenteditable'));
  c.querySelectorAll('.dc-vao, .ProseMirror-widget.dc-vao, .ProseMirror-gapcursor, .dc-img-sel-alcas, .dc-alca').forEach((x) => x.remove());
  c.querySelectorAll('.dc-cauda').forEach((x) => { x.style.left = ''; x.style.top = ''; });
  c.querySelectorAll('[style*="margin-top"]').forEach((x) => { if (parseFloat(x.style.marginTop) > 40) x.style.marginTop = '12pt'; });
  return c;
}

/** Modo de Leitura: tela cheia, só para ler (Exibir › Editar Documento ou Esc volta) */
export function ModoLeitura({ ed, titulo, aoFechar }) {
  const [prefs, setPrefs] = useState(lerPrefs), [tela, setTela] = useState(0), [telas, setTelas] = useState(1), [menu, setMenu] = useState(false), [tam, setTam] = useState(0);
  const raiz = useRef(null), colunas = useRef(null), papel = useRef(null), menuRef = useRef(null);
  usarEsc(() => setMenu(false), menu, menuRef);
  usarEsc(aoFechar, !menu, raiz);
  const mudar = (k, v) => { const p = { ...prefs, [k]: v }; setPrefs(p); guardarPrefs(p); setTela(0); };
  useEffect(() => { /* tela cheia do navegador quando der (como o Word, que some com tudo) */
    const el = document.documentElement; let ligou = false;
    if (!document.fullscreenElement && el.requestFullscreen) el.requestFullscreen().then(() => { ligou = true; }).catch(() => {});
    if (raiz.current) raiz.current.focus();
    return () => { if (ligou && document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
  }, []);
  const teclasRef = useRef(null);
  useEffect(() => { const f = (e) => teclasRef.current && teclasRef.current(e); document.addEventListener('keydown', f); return () => document.removeEventListener('keydown', f); }, []); /* as setas valem com o foco em qualquer lugar da tela */
  useLayoutEffect(() => {
    const medir = () => setTam(window.innerWidth * 10000 + window.innerHeight);
    window.addEventListener('resize', medir); return () => window.removeEventListener('resize', medir);
  }, []);
  useLayoutEffect(() => { /* monta o conteúdo: colunas de texto ou as folhas */
    if (prefs.layout === 'coluna') {
      const box = colunas.current; if (!box) return;
      box.textContent = ''; box.appendChild(textoParaLer(ed));
      const passo = box.clientWidth + 56;
      setTelas(Math.max(1, Math.round((box.scrollWidth + 56) / passo)));
    } else {
      const box = papel.current; if (!box) return;
      box.textContent = '';
      const fs = folhasProntas(ed), H = Math.max(...fs.map((f) => f.h)) * PT, W = Math.max(...fs.map((f) => f.w)) * PT;
      const esc = Math.min((box.clientHeight - 24) / H, (box.clientWidth - 48) / (2 * W + 32));
      fs.forEach((f, k) => box.appendChild(folhaEm(f, k, Math.max(0.1, esc))));
      setTelas(Math.max(1, Math.ceil(fs.length / 2)));
    }
  }, [ed, prefs.layout, prefs.largura, tam]);
  useEffect(() => { /* vai para a tela de agora */
    if (prefs.layout === 'coluna') { const box = colunas.current; if (box) box.scrollLeft = tela * (box.clientWidth + 56); }
    else { const box = papel.current, f = box && box.querySelector(`.dc-vp-folha[data-pagina="${tela * 2 + 1}"]`); if (f) box.scrollLeft = f.offsetLeft - (box.clientWidth - Math.min(box.scrollWidth, (f.offsetWidth + 32) * 2)) / 2; }
  }, [tela, telas, prefs.layout]);
  const ir = (d) => { setTela((t) => Math.max(0, Math.min(telas - 1, t + d))); if (raiz.current && !raiz.current.contains(document.activeElement)) raiz.current.focus(); };
  const teclas = (ev) => {
    if (menu || (ev.target && ev.target.closest && ev.target.closest('.dc-lt-painel'))) return;
    if (['ArrowRight', 'PageDown', ' ', 'ArrowDown'].includes(ev.key)) { ev.preventDefault(); ir(1); }
    else if (['ArrowLeft', 'PageUp', 'ArrowUp'].includes(ev.key)) { ev.preventDefault(); ir(-1); }
    else if (ev.key === 'Home') { ev.preventDefault(); setTela(0); } else if (ev.key === 'End') { ev.preventDefault(); setTela(telas - 1); }
  };
  teclasRef.current = teclas;
  const Seg = ({ k, opcoes, rotulo }) => <div className="rg-seg" role="radiogroup" aria-label={rotulo}>{opcoes.map(([v, n]) => <button key={v} type="button" role="radio" aria-checked={prefs[k] === v} aria-pressed={prefs[k] === v} data-leitura={k + ':' + v} onClick={() => mudar(k, v)}>{n}</button>)}</div>;
  return (
    <div ref={raiz} className={`dc-leitura cor-${prefs.cor} larg-${prefs.largura} lay-${prefs.layout}`} data-modo-leitura data-prende-tab tabIndex={-1} role="dialog" aria-label="Modo de Leitura">
      <header className="dc-lt-topo">
        <div className="dc-lt-menus">
          <button type="button" className="dc-lt-menu" aria-haspopup="menu" aria-expanded={menu} data-leitura-menu onClick={() => setMenu(!menu)}>Exibir</button>
          {menu && <div ref={menuRef} className="dc-lt-painel" role="menu" data-leitura-painel>
            <button type="button" className="dc-lt-item" data-leitura-editar onClick={aoFechar}><Icone n="renomear" />Editar Documento</button>
            <span className="dc-lt-cab">Largura da Coluna</span><Seg k="largura" rotulo="Largura da Coluna" opcoes={[['estreita', 'Estreita'], ['padrao', 'Padrão'], ['larga', 'Larga']]} />
            <span className="dc-lt-cab">Cor da Página</span><Seg k="cor" rotulo="Cor da Página" opcoes={[['nenhuma', 'Nenhuma'], ['sepia', 'Sépia'], ['inverso', 'Inverso']]} />
            <span className="dc-lt-cab">Layout</span><Seg k="layout" rotulo="Layout" opcoes={[['coluna', 'Layout de Coluna'], ['papel', 'Layout de Papel']]} />
          </div>}
        </div>
        <span className="dc-lt-titulo">{titulo}</span>
        <button type="button" className="dc-lt-fechar" aria-label="Sair do Modo de Leitura (Esc)" title="Sair do Modo de Leitura (Esc)" data-leitura-sair onClick={aoFechar}><Icone n="x" /></button>
      </header>
      <div className="dc-lt-corpo" onClick={() => menu && setMenu(false)}>
        {prefs.layout === 'coluna' ? <div ref={colunas} className="dc-lt-colunas" data-leitura-colunas /> : <div ref={papel} className="dc-lt-papel dc-imprimir" data-leitura-papel />}
        <button type="button" className="dc-lt-seta esq" aria-label="Tela anterior" data-leitura-seta="anterior" disabled={tela === 0} onClick={() => ir(-1)}><Icone n="setaEsq" /></button>
        <button type="button" className="dc-lt-seta dir" aria-label="Próxima tela" data-leitura-seta="proxima" disabled={tela >= telas - 1} onClick={() => ir(1)}><Icone n="setaDir" /></button>
      </div>
      <footer className="dc-lt-rodape"><span data-leitura-tela>Tela {tela + 1} de {telas}</span></footer>
    </div>
  );
}
