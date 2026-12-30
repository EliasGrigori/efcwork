/* Vértice Docs · Documento (v0.6.148, 0.7.6a): Referências › Notas de Rodapé e Sumário, como no Word (W233 a W241).
   Nota de rodapé e de fim (inserir, próxima, anterior, mostrar, opções, converter) e Sumário (Tabela Automática 1 e 2, Manual,
   Personalizado, Atualizar, Remover, Adicionar Texto). O texto das notas mora em footnotes.xml e endnotes.xml (notasXml.js);
   o sumário é um campo TOC dentro de um w:sdt (sumarioXml.js). Carrega no primeiro uso. */
import { NodeSelection, TextSelection } from 'prosemirror-state';
import { esquema, dePm } from './esquema.js';
import { textoVisivel } from './docx/xmlBruto.js';
import { comNota, idNotaLivre, refXml, opcoesDeNotas, comOpcoesDeNotas, converterNotas, lerNotas } from './notasXml.js';
import { ehSumario, titulosDoCorpo, comMarcasDeTitulo, comEstilosDoToc, estilosDoToc, sumarioXml, sumarioManualXml, linhasDoSumario, opcoesDoSumario, marcasDoSumario, larguraTwips } from './sumarioXml.js';

const RE_NOTA = /<w:(foot|end)noteReference\b[^>]*?\sw:id="(-?\d+)"/;
const MODELOS = { sumario1: { titulo: 'Sumário', niveis: 3, hiperlinks: true, numeros: true, alinhar: true, lider: 'dot' }, sumario2: { titulo: 'Conteúdo', niveis: 3, hiperlinks: true, numeros: true, alinhar: true, lider: 'dot' } };

export function acoesReferencias({ ctx }) {
  const v = () => ctx.view;
  const aviso = (m) => { if (ctx.aoAviso) ctx.aoAviso(m); return true; };
  const pode = () => v().editable;
  const xmlDoTexto = (doc) => { let s = ''; doc.descendants((n) => { if (n.attrs && n.attrs.bruto) s += n.attrs.bruto; return true; }); return s; };
  const corpoAgora = () => dePm(v().state.doc, { antes: '', depois: '' });

  /* ---------- notas ---------- */
  /** as marcas de nota do texto: [{ pos, t, id }] na ordem */
  function marcasDoTexto(t = null) {
    const out = [];
    v().state.doc.descendants((n, pos) => {
      if (n.type.name !== 'ilhaInline') return true;
      const m = RE_NOTA.exec(n.attrs.bruto || '');
      if (m && (!t || (m[1] === 'foot' ? 'f' : 'e') === t)) out.push({ pos, t: m[1] === 'foot' ? 'f' : 'e', id: m[2] });
      return false;
    });
    return out;
  }
  function focarNota(t, id) {
    setTimeout(() => {
      const el = document.querySelector(`[data-nota-ed="${t}:${id}"] .dc-nt-p`);
      if (!el) return;
      el.scrollIntoView({ block: 'nearest' });
      el.focus();
      try { const r = document.createRange(); r.selectNodeContents(el); r.collapse(false); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); } catch { /* sem cursor */ }
    }, 60);
  }
  function inserirNota(t) {
    if (!pode()) return aviso('Este documento não aceita mudanças (está protegido ou só para ver).');
    const st = v().state;
    if (!st.selection.$from.parent.inlineContent) return aviso('Ponha o cursor no texto para inserir a nota.');
    const id = idNotaLivre(ctx.partes(), t, xmlDoTexto(st.doc));
    ctx.trocarPartes((p) => comNota(p, t, id, ''));
    const ilha = esquema.nodes.ilhaInline.create({ bruto: refXml(t, id), nome: 'w:r', texto: '' });
    const tr = st.tr.replaceSelectionWith(ilha, false);
    v().dispatch(tr.scrollIntoView());
    if (t === 'f' || t === 'e') focarNota(t, id);
    return true;
  }
  function irParaMarca(sentido, t) {
    const lista = marcasDoTexto(t);
    if (!lista.length) return aviso(t === 'e' ? 'Este documento não tem notas de fim.' : 'Este documento não tem notas de rodapé.');
    const pos = v().state.selection.to, antes = v().state.selection.from;
    const alvo = sentido > 0 ? (lista.find((m) => m.pos >= pos) || lista[0]) : ([...lista].reverse().find((m) => m.pos < antes) || lista[lista.length - 1]);
    v().dispatch(v().state.tr.setSelection(NodeSelection.create(v().state.doc, alvo.pos)).scrollIntoView());
    v().focus();
    return true;
  }
  function mostrarNotas() {
    const lista = marcasDoTexto();
    if (!lista.length) return aviso('Este documento ainda não tem notas. Use Inserir Nota de Rodapé.');
    const sel = v().state.selection, pos = sel.from;
    const dela = sel instanceof NodeSelection ? lista.find((m) => m.pos === sel.from) : null;
    const alvo = dela || lista.find((m) => m.pos >= pos) || lista[lista.length - 1];
    focarNota(alvo.t, alvo.id);
    return true;
  }
  function janelaOpcoes() {
    const p = ctx.partes();
    const n = (t) => lerNotas(p, t).length;
    if (ctx.aoJanela) ctx.aoJanela('opcoesNotas', { f: opcoesDeNotas(p, 'f'), e: opcoesDeNotas(p, 'e'), nf: n('f'), ne: n('e') });
    return true;
  }
  function aplicarOpcoes(o) {
    if (!pode()) return aviso('Este documento não aceita mudanças (está protegido ou só para ver).');
    ctx.gravarPartes((p) => comOpcoesDeNotas(comOpcoesDeNotas(p, 'f', { fmt: o.f.fmt, ini: o.f.ini }), 'e', { fmt: o.e.fmt, ini: o.e.ini }), 'Opções de notas');
    if (o.converter) converter(o.converter);
    else ctx.refazer();
    return true;
  }
  /** de 'f' para 'e' (ou o contrário): todas, ou só a nota escolhida */
  function converter(de) {
    if (!pode()) return true;
    const ids = lerNotas(ctx.partes(), de).map((n) => n.id);
    if (!ids.length) return aviso(de === 'f' ? 'Não há notas de rodapé para converter.' : 'Não há notas de fim para converter.');
    const corpo = corpoAgora();
    const r = converterNotas(ctx.partes(), corpo, de, ids, xmlDoTexto(v().state.doc));
    if (!r.mapa) return true;
    ctx.trocarPartes(() => r.partes);
    /* as marcas do texto mudam de nome: cada ilha com a marca velha é trocada pela nova */
    const tr = v().state.tr, para = de === 'f' ? 'e' : 'f';
    v().state.doc.descendants((n, pos) => {
      if (n.type.name !== 'ilhaInline') return true;
      const m = RE_NOTA.exec(n.attrs.bruto || '');
      if (m && (m[1] === 'foot' ? 'f' : 'e') === de && r.mapa.has(m[2])) tr.setNodeMarkup(pos, null, { ...n.attrs, bruto: refXml(para, r.mapa.get(m[2])) });
      return false;
    });
    v().dispatch(tr);
    return true;
  }

  /* ---------- sumário ---------- */
  const estilosXml = () => ctx.parte('word/styles.xml');
  const blocosSumario = () => { const out = []; v().state.doc.forEach((n, pos) => { if (n.type.name === 'ilhaBloco' && n.attrs.nome === 'w:sdt' && ehSumario(n.attrs.bruto)) out.push({ n, pos }); }); return out; };
  /** o número da página de cada bloco do corpo: Map bloco → texto */
  function paginasDosBlocos(corpo) {
    const m = new Map();
    corpo.blocos.forEach((b, i) => { if (b.tipo === 'p') m.set(i, ctx.paginaDoBloco ? ctx.paginaDoBloco(i) : '1'); });
    for (const t of titulosDoCorpo(corpo, estilosXml(), { tabelas: true })) if (t.dentro != null) m.set(t.bloco + '.' + t.linha, ctx.paginaDoBloco ? ctx.paginaDoBloco(t.bloco, t.linha) : '1'); /* v0.6.300 */
    return m;
  }
  /** dá um indicador _Toc a cada Título (no texto do editor) e devolve os Títulos */
  function marcarTitulos() {
    let corpo = corpoAgora();
    const antes = titulosDoCorpo(corpo, estilosXml(), { tabelas: true });
    const r = comMarcasDeTitulo(corpo, antes);
    const novos = r.titulos.filter((t, k) => !antes[k].marca);
    if (novos.length) {
      const tr = v().state.tr, pos = [];
      v().state.doc.forEach((n, p) => pos.push({ n, p }));
      for (const t of [...novos].reverse()) {
        let alvo = pos[t.bloco]; if (alvo && t.dentro != null && alvo.n.type.name === 'tabela') { let k = -1, q = null; alvo.n.descendants((n, p) => { if (n.type.name === 'paragrafo' && ++k === t.dentro) q = { n, p: alvo.p + 1 + p }; return !q && !n.isTextblock; }); alvo = q; }
        if (!alvo || alvo.n.type.name !== 'paragrafo') continue;
        const b = r.corpo.blocos[t.bloco], ini = t.ini || b.itens[0], fim = t.fim || b.itens[b.itens.length - 1];
        tr.insert(alvo.p + alvo.n.nodeSize - 1, esquema.nodes.ilhaInline.create({ bruto: fim.bruto, nome: fim.nome, texto: '' }));
        tr.insert(alvo.p + 1, esquema.nodes.ilhaInline.create({ bruto: ini.bruto, nome: ini.nome, texto: '' }));
      }
      v().dispatch(tr.setMeta('addToHistory', false));
    }
    return r.titulos;
  }
  function gerar(opcoes, soMarcas = null) {
    const titulos = marcarTitulos(), corpo = corpoAgora();
    let tit = titulos;
    if (soMarcas) tit = titulos.filter((t) => soMarcas.has(t.marca));
    const est = estilosDoToc(estilosXml(), opcoes.niveis || 3);
    return { xml: (est0) => sumarioXml(linhasDoSumario(tit, paginasDosBlocos(corpo), opcoes.niveis || 3), opcoes, est0, larguraTwips(ctx.geometria ? ctx.geometria.pag : { largura: 595.3, esq: 85, dir: 85 }), Date.now()), est };
  }
  function ajustarEstilos() {
    const x = estilosXml(), novo = comEstilosDoToc(x, 9);
    if (novo !== x) ctx.mudarParte('word/styles.xml', novo); /* refaz os estilos da tela (TOC 1, 2, 3) */
    return estilosDoToc(novo, 9);
  }
  function lugarDoSumario() {
    const st = v().state, $f = st.selection.$from;
    const idx = $f.index(0), no = st.doc.child(idx), ini = $f.before(1);
    if (no.type.name === 'paragrafo' && no.textContent === '' && no.childCount === 0) return { de: ini, ate: ini + no.nodeSize };
    return { de: ini + no.nodeSize, ate: ini + no.nodeSize };
  }
  function inserirSumario(o, manual = false) {
    if (!pode()) return aviso('Este documento não aceita mudanças (está protegido ou só para ver).');
    ajustarEstilos();
    const est = estilosDoToc(estilosXml(), 9), twips = larguraTwips(ctx.geometria && ctx.geometria.pag ? ctx.geometria.pag : { largura: 595.3, esq: 85, dir: 85 });
    let xml;
    if (manual) xml = sumarioManualXml(est, twips, Date.now());
    else { const g = gerar(o); xml = g.xml(est); }
    const { de, ate } = lugarDoSumario();
    const ilha = esquema.nodes.ilhaBloco.create({ bruto: xml, nome: 'w:sdt', texto: textoVisivel(xml) });
    const tr = v().state.tr.replaceWith(de, ate, ilha);
    v().dispatch(tr.scrollIntoView());
    if (!manual) atualizar(false); /* o sumário ocupou lugar: refaz os números de página */
    return true;
  }
  /** refaz o sumário (todos): os Títulos e os números de página. soNumeros: só os que já estão nele */
  function atualizar(soNumeros) {
    const lista = blocosSumario();
    if (!lista.length) return aviso('Este documento ainda não tem sumário. Use Sumário para inserir.');
    ajustarEstilos();
    for (const x of lista.reverse()) {
      const atual = v().state.doc.nodeAt(x.pos); if (!atual) continue;
      const o = opcoesDoSumario(atual.attrs.bruto);
      const est = estilosDoToc(estilosXml(), 9), g = gerar({ ...o, niveis: o.niveis }, soNumeros ? marcasDoSumario(atual.attrs.bruto) : null);
      const novo = g.xml(est);
      if (novo === atual.attrs.bruto) continue;
      const atual2 = v().state.doc.nodeAt(x.pos);
      v().dispatch(v().state.tr.setNodeMarkup(x.pos, null, { ...atual2.attrs, bruto: novo, texto: textoVisivel(novo) }));
    }
    /* a primeira volta pode mudar o tamanho do sumário e as páginas: uma segunda volta confere */
    for (const x of blocosSumario().reverse()) {
      const atual = v().state.doc.nodeAt(x.pos), o = opcoesDoSumario(atual.attrs.bruto);
      const g = gerar({ ...o }, soNumeros ? marcasDoSumario(atual.attrs.bruto) : null), novo = g.xml(estilosDoToc(estilosXml(), 9));
      if (novo !== atual.attrs.bruto) v().dispatch(v().state.tr.setNodeMarkup(x.pos, null, { ...atual.attrs, bruto: novo, texto: textoVisivel(novo) }));
    }
    return true;
  }
  function janelaAtualizar() {
    if (!blocosSumario().length) return aviso('Este documento ainda não tem sumário. Use Sumário para inserir.');
    if (ctx.aoJanela) ctx.aoJanela('atualizarSumario', {});
    return true;
  }
  function janelaPersonalizado() {
    const lista = blocosSumario(), o = lista.length ? opcoesDoSumario(lista[0].n.attrs.bruto) : { ...MODELOS.sumario1 };
    if (ctx.aoJanela) ctx.aoJanela('sumario', { ...o, existe: !!lista.length });
    return true;
  }
  function removerSumario() {
    if (!pode()) return aviso('Este documento não aceita mudanças (está protegido ou só para ver).');
    const lista = blocosSumario();
    if (!lista.length) return aviso('Este documento não tem sumário.');
    const tr = v().state.tr;
    for (const x of lista.reverse()) tr.delete(x.pos, x.pos + x.n.nodeSize);
    v().dispatch(tr);
    return true;
  }
  /** Adicionar Texto: o parágrafo vira Título 1, 2 ou 3 (ou volta a Normal), como no Word */
  function adicionarTexto(n) {
    ctx.comando(n >= 1 ? 'formatar.estilo|t' + n : 'formatar.estilo|normal');
    return true;
  }
  const json = (s) => { try { return JSON.parse(s); } catch { return null; } };
  return {
    'referencias.nota': () => inserirNota('f'),
    'referencias.notaFim': () => inserirNota('e'),
    'referencias.proximaNota': () => irParaMarca(1, 'f'),
    'referencias.notaAnterior': () => irParaMarca(-1, 'f'),
    'referencias.proximaNotaFim': () => irParaMarca(1, 'e'),
    'referencias.notaFimAnterior': () => irParaMarca(-1, 'e'),
    'referencias.mostrarNotas': () => mostrarNotas(),
    'referencias.opcoesNotas': () => janelaOpcoes(),
    'referencias.aplicarOpcoesNotas': (a) => { const o = json(a); return o ? aplicarOpcoes(o) : true; },
    'referencias.converterNotas': (de) => converter(de === 'e' ? 'e' : 'f'),
    'referencias.sumario1': () => inserirSumario(MODELOS.sumario1),
    'referencias.sumario2': () => inserirSumario(MODELOS.sumario2),
    'referencias.sumarioManual': () => inserirSumario(MODELOS.sumario1, true),
    'referencias.sumarioPersonalizado': () => janelaPersonalizado(),
    'referencias.aplicarSumario': (a) => { const o = json(a); if (!o) return true; if (o.existe) { const lista = blocosSumario(); if (lista.length) { const tr = v().state.tr; for (const x of lista.reverse()) tr.delete(x.pos, x.pos + x.n.nodeSize); v().dispatch(tr); } } return inserirSumario(o); },
    'referencias.atualizarSumario': () => janelaAtualizar(),
    'referencias.atualizarSumarioTudo': () => atualizar(false),
    'referencias.atualizarSumarioNumeros': () => atualizar(true),
    'referencias.removerSumario': () => removerSumario(),
    'referencias.addTexto0': () => adicionarTexto(0),
    'referencias.addTexto1': () => adicionarTexto(1),
    'referencias.addTexto2': () => adicionarTexto(2),
    'referencias.addTexto3': () => adicionarTexto(3),
  };
}
