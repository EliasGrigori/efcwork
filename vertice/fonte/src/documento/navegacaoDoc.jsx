/* Vértice Docs · Documento (v0.6.159, 0.7.8a): Exibir › Painel de Navegação, como o do Word: a caixa de pesquisar (os achados ficam
   marcados no texto) e as abas Títulos (a árvore dos Títulos, clicar vai, a setinha recolhe, arrastar um Título leva junto o que
   está embaixo dele), Páginas (as folhas pequenas, clicar vai) e Resultados (cada achado com o trecho em volta). */
import { useEffect, useMemo, useRef, useState } from 'react';
import { TextSelection } from 'prosemirror-state';
import { Icone } from '../ui/comum.jsx';
import { nivelDoTitulo } from './sumarioXml.js';
import { estilosDoArquivo } from './partesDoc.js';
import { acharTodos } from './buscaDoc.js';

const PT = 4 / 3;
const ehSecaoFinal = (n) => n && n.type.name === 'ilhaBloco' && /^<w:sectPr\b/.test(n.attrs.bruto || '');

/** os Títulos do documento: [{ pos, nivel, texto, fim }] (fim = onde acaba o que fica embaixo dele) */
export function titulosDoDoc(doc, estilosXml) {
  const nomes = new Map(estilosDoArquivo(estilosXml || '').map((s) => [s.id, s.nome])), out = [];
  doc.forEach((n, pos) => { if (n.type.name !== 'paragrafo') return; const nivel = nivelDoTitulo(n.attrs.pPr, nomes), texto = n.textContent.replace(/\s+/g, ' ').trim(); if (nivel && texto) out.push({ pos, nivel, texto }); });
  let limite = doc.content.size; const ult = doc.lastChild; if (ehSecaoFinal(ult)) limite -= ult.nodeSize;
  out.forEach((t, i) => { const prox = out.slice(i + 1).find((x) => x.nivel <= t.nivel); t.fim = prox ? prox.pos : limite; });
  return out;
}
/** move o Título de (com o que está embaixo dele) para antes do Título em alvoPos (ou para o fim); devolve a transação ou null */
export function moverTitulo(state, titulos, de, alvoPos) {
  const a = titulos.find((x) => x.pos === de); if (!a) return null;
  if (alvoPos >= a.pos && alvoPos <= a.fim) return null; /* para dentro dele mesmo: nada */
  const fatia = state.doc.slice(a.pos, a.fim);
  let tr = state.tr.delete(a.pos, a.fim);
  const onde = tr.mapping.map(alvoPos, -1);
  tr = tr.insert(onde, fatia.content);
  return tr.setSelection(TextSelection.near(tr.doc.resolve(Math.min(tr.doc.content.size, onde + 1)))).scrollIntoView();
}

export function PainelNavegacao({ ed, versao, pagina, aoIrPagina, aoFechar }) {
  const [aba, setAba] = useState('titulos'), [q, setQ] = useState(''), [rec, setRec] = useState(() => new Set()), [arr, setArr] = useState(null), [sobre, setSobre] = useState(null), [total, setTotal] = useState(0);
  const miniRef = useRef(null), campo = useRef(null);
  const estilos = (ed.partes().find((p) => p.nome === 'word/styles.xml') || {}).texto || '';
  const doc = ed.view.state.doc;
  const titulos = useMemo(() => titulosDoDoc(doc, estilos), [doc, estilos, versao]); // eslint-disable-line react-hooks/exhaustive-deps
  const atual = (() => { const p = ed.view.state.selection.from; let a = null; for (const t of titulos) if (t.pos <= p) a = t; return a; })();
  /* pesquisar: marca no texto (a busca do editor) e lista os achados */
  useEffect(() => {
    const id = setTimeout(() => { setTotal(q ? ed.busca.procurar(q) : 0); if (!q) ed.busca.procurar(''); if (q && aba === 'titulos') setAba('resultados'); }, 220);
    return () => clearTimeout(id);
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { try { ed.busca.procurar(''); } catch { /* o editor já fechou */ } }, [ed]);
  const achados = useMemo(() => (q ? acharTodos(doc, q) : []), [doc, q]);
  /* Páginas: as folhas pequenas */
  useEffect(() => {
    if (aba !== 'paginas' || !miniRef.current) return;
    const box = miniRef.current; box.textContent = '';
    const r = ed.folhasParaImprimir();
    [...r.raiz.children].forEach((el, k) => {
      const w = parseFloat(el.style.width) || r.largura, h = parseFloat(el.style.height) || r.altura, esc = 132 / (w * PT);
      const b = document.createElement('button'); b.type = 'button'; b.className = 'dc-nv-mini' + (k + 1 === pagina ? ' on' : ''); b.setAttribute('data-nav-pagina', String(k + 1)); b.setAttribute('aria-label', 'Página ' + (k + 1));
      b.style.cssText = `width:${w * PT * esc}px;height:${h * PT * esc}px`;
      el.style.transform = `scale(${esc})`; el.style.transformOrigin = '0 0'; el.style.pointerEvents = 'none';
      const n = document.createElement('small'); n.textContent = String(k + 1);
      b.append(el, n); b.onclick = () => aoIrPagina(k);
      box.appendChild(b);
    });
  }, [aba, ed, versao, pagina, aoIrPagina]);
  const ir = (pos, ate) => { const v = ed.view; v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, pos, ate ?? pos)).scrollIntoView()); v.focus(); };
  const soltar = (alvo) => {
    setSobre(null); const de = arr; setArr(null);
    if (de == null || !ed.view.editable) return;
    const fim = (() => { let l = doc.content.size; if (ehSecaoFinal(doc.lastChild)) l -= doc.lastChild.nodeSize; return l; })();
    const tr = moverTitulo(ed.view.state, titulos, de, alvo == null ? fim : alvo);
    if (tr) { ed.view.dispatch(tr); ed.view.focus(); }
  };
  /* os que ficam escondidos (pai recolhido) */
  const escondido = (i) => { const t = titulos[i]; for (let j = i - 1; j >= 0; j--) { const p = titulos[j]; if (p.nivel < t.nivel && rec.has(p.pos) && p.fim >= t.fim) return true; } return false; };
  const temFilhos = (i) => titulos[i + 1] && titulos[i + 1].nivel > titulos[i].nivel;
  const trecho = (a) => { const de = Math.max(0, a.de - 40), ate = Math.min(doc.content.size, a.ate + 50), $de = doc.resolve(a.de); const ini = Math.max($de.start(), de), fim = Math.min($de.end(), ate); return [doc.textBetween(ini, a.de, ' '), doc.textBetween(a.de, a.ate, ' '), doc.textBetween(a.ate, fim, ' ')]; };
  return (
    <aside className="dc-painel-rev dc-painel-nav" data-painel-navegacao aria-label="Navegação">
      <header><b>Navegação</b><span style={{ flex: 1 }} /><button type="button" className="dc-painel-x" aria-label="Fechar o Painel de Navegação" data-nav-fechar onClick={aoFechar}><Icone n="x" /></button></header>
      <div className="dc-nv-busca">
        <Icone n="busca" />
        <input ref={campo} type="search" value={q} placeholder="Pesquisar no documento" aria-label="Pesquisar no documento" data-nav-busca onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (e.shiftKey) ed.busca.anterior(); else ed.busca.proxima(); } else if (e.key !== 'Escape') e.stopPropagation(); }} />
        {q && <span className="dc-nv-n" data-nav-total>{total ? `${total} ${total === 1 ? 'resultado' : 'resultados'}` : 'Nenhum resultado'}</span>}
        {q && <><button type="button" className="btn sm ic" aria-label="Resultado anterior" data-nav-anterior onClick={() => ed.busca.anterior()}><Icone n="chevronCima" /></button><button type="button" className="btn sm ic" aria-label="Próximo resultado" data-nav-proximo onClick={() => ed.busca.proxima()}><Icone n="chevronBaixo" /></button></>}
      </div>
      <div className="dc-nv-abas" role="tablist">
        {[['titulos', 'Títulos'], ['paginas', 'Páginas'], ['resultados', 'Resultados']].map(([k, n]) => <button key={k} type="button" role="tab" aria-selected={aba === k} className={aba === k ? 'on' : undefined} data-nav-aba={k} onClick={() => setAba(k)}>{n}</button>)}
      </div>
      {aba === 'titulos' && (titulos.length ? (
        <ul className="dc-nv-titulos" data-nav-titulos onDragOver={(e) => { if (arr != null) e.preventDefault(); }}>
          {titulos.map((t, i) => (escondido(i) ? null : (
            <li key={t.pos} className={(atual && atual.pos === t.pos ? 'on ' : '') + (sobre === t.pos ? 'sobre' : '')} style={{ paddingLeft: 4 + (t.nivel - 1) * 14 }} data-nav-titulo={t.nivel}
              draggable={ed.view.editable} onDragStart={(e) => { setArr(t.pos); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', t.texto); } catch { /* */ } }}
              onDragOver={(e) => { if (arr != null) { e.preventDefault(); setSobre(t.pos); } }} onDragLeave={() => setSobre(null)} onDrop={(e) => { e.preventDefault(); soltar(t.pos); }} onDragEnd={() => { setArr(null); setSobre(null); }}>
              {temFilhos(i) ? <button type="button" className="dc-nv-seta" aria-label={rec.has(t.pos) ? 'Expandir' : 'Recolher'} aria-expanded={!rec.has(t.pos)} data-nav-recolher onClick={() => setRec((s) => { const n = new Set(s); if (n.has(t.pos)) n.delete(t.pos); else n.add(t.pos); return n; })}><Icone n={rec.has(t.pos) ? 'chevronDir' : 'chevronBaixo'} /></button> : <i className="dc-nv-seta" />}
              <button type="button" className="dc-nv-ir" title={t.texto} onClick={() => ir(t.pos + 1)}>{t.texto}</button>
            </li>
          )))}
          <li className={'dc-nv-fim' + (sobre === 'fim' ? ' sobre' : '')} onDragOver={(e) => { if (arr != null) { e.preventDefault(); setSobre('fim'); } }} onDrop={(e) => { e.preventDefault(); soltar(null); }} aria-hidden="true" />
        </ul>
      ) : <p className="dc-pr-resumo" data-nav-vazio>Crie um esquema interativo do seu documento: use os estilos de Título (Página Inicial › Estilos) nos títulos e eles aparecem aqui.</p>)}
      {aba === 'paginas' && <div ref={miniRef} className="dc-nv-paginas dc-imprimir" data-nav-paginas />}
      {aba === 'resultados' && (!q ? <p className="dc-pr-resumo">Pesquise texto no documento: os resultados aparecem aqui, com o trecho em volta.</p> : achados.length ? (
        <ul className="dc-nv-res" data-nav-resultados>
          {achados.slice(0, 300).map((a) => { const [antes, meio, depois] = trecho(a); return <li key={a.de}><button type="button" onClick={() => ir(a.de, a.ate)}>{antes}<mark>{meio}</mark>{depois}</button></li>; })}
        </ul>
      ) : <p className="dc-pr-resumo">Nenhum resultado para "{q}".</p>)}
    </aside>
  );
}
