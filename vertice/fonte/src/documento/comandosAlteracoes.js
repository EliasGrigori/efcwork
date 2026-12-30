/* Vértice Docs · Documento (v0.6.145, 0.7.5b): Revisão › Controle e Alterações, como no Word (W298 a W308).
   Controlar Alterações (liga e desliga; fica no arquivo), Exibir para Revisão, Mostrar Marcação, Painel de Revisão, Opções;
   Aceitar e Rejeitar (esta e avançar, só esta, todas as mostradas, todas, todas e parar de controlar), Anterior e Próxima.
   Aceitar: o inserido fica texto comum e o excluído sai; Rejeitar: o contrário. Vale também para a formatação controlada
   (w:rPrChange, w:pPrChange), a marca de parágrafo e o que veio do Word dentro das ilhas. Carrega no primeiro uso. */
import { TextSelection } from 'prosemirror-state';
import { listaAlteracoes } from './alteracoesVista.js';
import { MODOS } from './revisaoModo.js';
import { marcaPar, semMarcaPar as limpaPar, marcaLinha } from './estruturaControlada.js';
import { paraPm, cssDoTrecho } from './esquema.js';
import { lerParagrafo } from './docx/lerDocx.js';
import { filhos } from './docx/xmlBruto.js';

const SETTINGS = 'word/settings.xml';
const DEPOIS = ['w:doNotTrackMoves', 'w:doNotTrackFormatting', 'w:documentProtection', 'w:autoFormatOverride', 'w:styleLockTheme', 'w:styleLockQFSet', 'w:defaultTabStop', 'w:autoHyphenation', 'w:consecutiveHyphenLimit', 'w:hyphenationZone', 'w:doNotHyphenateCaps', 'w:showEnvelope', 'w:summaryLength', 'w:clickAndTypeStyle', 'w:defaultTableStyle', 'w:evenAndOddHeaders', 'w:drawingGridHorizontalSpacing', 'w:drawingGridVerticalSpacing', 'w:displayHorizontalDrawingGridEvery', 'w:displayVerticalDrawingGridEvery', 'w:doNotShadeFormData', 'w:noPunctuationKerning', 'w:characterSpacingControl', 'w:savePreviewPicture', 'w:hdrShapeDefaults', 'w:footnotePr', 'w:endnotePr', 'w:compat', 'w:docVars', 'w:rsids', 'm:mathPr', 'w:themeFontLang', 'w:clrSchemeMapping', 'w:doNotAutoCompressPictures', 'w14:docId', 'w15:docId', 'w:shapeDefaults', 'w:decimalSymbol', 'w:listSeparator'];
/** liga (ou desliga) o <w:trackRevisions/> no settings.xml, no lugar que o Word espera */
export function comControle(settings, ligar) {
  let s = (settings || '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"></w:settings>').replace(/<w:trackRevisions\b[^>]*\/>/g, '');
  if (!ligar) return s;
  let pos = -1;
  for (const n of DEPOIS) { const k = s.search(new RegExp(`<${n}[\\s/>]`)); if (k >= 0 && (pos < 0 || k < pos)) pos = k; }
  if (pos < 0) pos = s.lastIndexOf('</w:settings>');
  return s.slice(0, pos) + '<w:trackRevisions/>' + s.slice(pos);
}

/* tira ou desembrulha uma marca de alteração num pedaço de XML (o que não é texto editável: ilhas do Word) */
const tirar = (s, tag) => s.replace(new RegExp(`<w:${tag}\\b[^>]*/>`, 'g'), '').replace(new RegExp(`<w:${tag}\\b[^>]*>[\\s\\S]*?</w:${tag}>`, 'g'), '');
const desembrulhar = (s, tag) => s.replace(new RegExp(`<w:${tag}\\b[^>]*/>`, 'g'), '').replace(new RegExp(`<w:${tag}\\b[^>]*>([\\s\\S]*?)</w:${tag}>`, 'g'), '$1');
const voltarTexto = (s) => s.replace(/<w:delText\b/g, '<w:t').replace(/<\/w:delText>/g, '</w:t>').replace(/<w:delInstrText\b/g, '<w:instrText').replace(/<\/w:delInstrText>/g, '</w:instrText>');
const marcasDeMover = (s) => s.replace(/<w:(?:moveFromRangeStart|moveFromRangeEnd|moveToRangeStart|moveToRangeEnd)\b[^>]*\/>/g, '');
/** formatação controlada do trecho: aceitar tira o w:rPrChange; rejeitar volta o rPr antigo (o que está dentro dele) */
export const rPrAceito = (rPr) => rPr.replace(/<w:rPrChange\b[^>]*\/>|<w:rPrChange\b[^>]*>[\s\S]*?<\/w:rPrChange>/g, '');
export function rPrRejeitado(rPr) {
  const m = /<w:rPrChange\b[^>]*>(?:<w:rPr>([\s\S]*?)<\/w:rPr>|<w:rPr\/>)?<\/w:rPrChange>/.exec(rPr);
  if (!m) return rPr;
  const velho = m[1] || '';
  return velho ? `<w:rPr>${velho}</w:rPr>` : '';
}
/** o parágrafo: aceitar tira o w:pPrChange; rejeitar volta o pPr antigo (com a marca ¶ e a seção que já estavam) */
export function pPrAceito(pPr) { return pPr.replace(/<w:pPrChange\b[^>]*>[\s\S]*?<\/w:pPrChange>/g, ''); }
export function pPrRejeitado(pPr) {
  const m = /<w:pPrChange\b[^>]*>(?:<w:pPr>([\s\S]*?)<\/w:pPr>|<w:pPr\/>)?<\/w:pPrChange>/.exec(pPr);
  if (!m) return pPr;
  const rPr = (/<w:rPr>[\s\S]*?<\/w:rPr>/.exec(pPr) || [''])[0], sect = (/<w:sectPr\b[\s\S]*?<\/w:sectPr>/.exec(pPr) || [''])[0];
  const corpo = (m[1] || '') + rPr + sect;
  return corpo ? `<w:pPr>${corpo}</w:pPr>` : '';
}
/** a marca de inserção/exclusão da marca ¶ (dentro do rPr do pPr) */
export const semMarcaPar = (p) => limpaPar(p) || (p ? '<w:pPr></w:pPr>' : '');
const RE_LINHA = /<w:trPr>(?:(?!<\/w:trPr>)[\s\S])*?<w:(ins|del)\b[^>]*\/>/;
export const marcaDaLinha = (trPr) => (RE_LINHA.exec(trPr || '') || [])[1] || '', semMarcaLinha = (trPr) => trPr.replace(/(<w:trPr>(?:(?!<\/w:trPr>)[\s\S])*?)<w:(?:ins|del)\b[^>]*\/>/g, '$1').replace(/<w:trPr><\/w:trPr>/g, '');
/** v0.6.296: a linha de tabela inserida ou excluída (a marca fica no trPr): sai inteira, ou fica sem a marca */
function linhasDecididas(xml, aceitar) {
  let s = xml; for (let m = RE_LINHA.exec(s), n = 0; m && n < 5000; m = RE_LINHA.exec(s), n++) {
    const i = Math.max(s.lastIndexOf('<w:tr>', m.index), s.lastIndexOf('<w:tr ', m.index)); if (i < 0) break; const pr = s.slice(m.index, s.indexOf('</w:trPr>', m.index)), sai = (aceitar ? /<w:del\b/ : /<w:ins\b/).test(pr);
    s = sai ? s.slice(0, i) + s.slice(filhos(s, i)[0].fim) : s.slice(0, m.index) + semMarcaLinha(m[0] + '</w:trPr>').replace(/<\/w:trPr>$/, '') + (semMarcaLinha(m[0] + '</w:trPr>') ? '' : '<w:trPr>') + s.slice(m.index + m[0].length);
  }
  return s;
}
/** aceitar ou rejeitar tudo o que ficou dentro de um pedaço de XML do Word */
export function xmlDecidido(bruto, aceitar) {
  let s = marcasDeMover(linhasDecididas(bruto, aceitar));
  if (aceitar) { s = tirar(tirar(s, 'del'), 'moveFrom'); s = desembrulhar(desembrulhar(s, 'ins'), 'moveTo'); s = s.replace(/<w:rPrChange\b[^>]*\/>|<w:rPrChange\b[^>]*>[\s\S]*?<\/w:rPrChange>/g, '').replace(/<w:pPrChange\b[^>]*>[\s\S]*?<\/w:pPrChange>/g, ''); }
  else { s = tirar(tirar(s, 'ins'), 'moveTo'); s = voltarTexto(desembrulhar(desembrulhar(s, 'del'), 'moveFrom')); s = s.replace(/<w:rPr>((?:(?!<\/w:rPr>)[\s\S])*?)<w:rPrChange\b[^>]*>(?:<w:rPr>([\s\S]*?)<\/w:rPr>|<w:rPr\/>)?<\/w:rPrChange><\/w:rPr>/g, (x, a, b) => (b ? `<w:rPr>${b}</w:rPr>` : '')).replace(/<w:pPr>[\s\S]*?<\/w:pPr>/g, (p) => pPrRejeitado(p)); }
  return s;
}

export function acoesAlteracoes({ ctx }) {
  const v = () => ctx.view;
  const aviso = (m) => { if (ctx.aoAviso) ctx.aoAviso(m); return true; };
  const A = () => ctx.alteracoes;
  const pode = () => v().editable;
  const gravar = (rotulo) => { if (ctx.gravarAgora) ctx.gravarAgora(rotulo); };
  const mostradas = (l) => l.filter((x) => (x.tipo === 'formato' || (x.tipo === 'paragrafo' && x.sub === 'pPr') ? A().tipos().formatacao : A().tipos().insercoes));
  /* a alteração escolhida: a que toca a seleção (ou o cursor); sem nenhuma, nada */
  const doCursor = (l) => { const { from, to } = v().state.selection; return l.filter((x) => x.de < Math.max(to, from + 1) && x.ate > from - (from === to ? 1 : 0)); };
  /* o pedaço novo (texto e ilhas) que sai de um XML de trechos, com o formato de tela do parágrafo pPr */
  function nosDoXml(xml, pPr) {
    const w = `<w:p>${xml}</w:p>`, f = filhos(w)[0];
    if (!f) return null;
    const p = lerParagrafo(w, f);
    const d = paraPm({ blocos: [{ ...p, pPr }] }, v().state.schema, ctx.E());
    return d.firstChild.content;
  }
  function decidir(lista, aceitar, rotulo) {
    if (!pode()) return aviso('Este documento não pode ser editado (está protegido ou só para ver).');
    if (!lista.length) return aviso(aceitar ? 'Nenhuma alteração para aceitar aqui.' : 'Nenhuma alteração para rejeitar aqui.');
    const st = v().state, sc = st.schema, tr = st.tr.setMeta('semControle', true), E = ctx.E(), todas = lista.length >= A().lista().length; /* v0.6.298: excluído por um e inserido por outro: Rejeitar só esta volta a ser inserido; Rejeitar todas tira */
    /* 1º a formatação dos trechos (não muda as posições) */
    for (const x of lista.filter((y) => y.tipo === 'formato')) {
      tr.doc.nodesBetween(x.de, x.ate, (n, pos, pai) => {
        if (!n.isText) return true;
        const f = n.marks.find((m) => m.type === sc.marks.formato);
        if (!f || !/<w:rPrChange\b/.test(f.attrs.rPr)) return false;
        const rPr = aceitar ? rPrAceito(f.attrs.rPr) : rPrRejeitado(f.attrs.rPr);
        const rp = E && pai && pai.type.name === 'paragrafo' ? E.paragrafo(pai.attrs.pPr, { semNumero: true }).r : null;
        const a = Math.max(pos, x.de), b = Math.min(pos + n.nodeSize, x.ate);
        tr.removeMark(a, b, sc.marks.formato);
        if (rPr) tr.addMark(a, b, sc.marks.formato.create({ rPr, css: rp ? cssDoTrecho(E.trecho(rp, rPr), rp) : '' }));
        return false;
      });
    }
    /* depois o resto, de trás para a frente (o que muda de tamanho não mexe no que vem antes) */
    for (const x of lista.filter((y) => y.tipo !== 'formato').sort((a, b) => b.de - a.de)) {
      if (x.tipo === 'ins') { if (aceitar) tr.removeMark(x.de, x.ate, sc.marks.revisao); else tr.delete(x.de, x.ate); continue; }
      if (x.tipo === 'del') { const t = tr.doc.nodeAt(x.de), m = t && t.marks.find((q) => q.type === sc.marks.revisao), i = m && m.attrs.ins; if (aceitar || (i && todas)) tr.delete(x.de, x.ate); else { tr.removeMark(x.de, x.ate, sc.marks.revisao); if (i) tr.addMark(x.de, x.ate, sc.marks.revisao.create({ t: 'ins', ...i })); } continue; }
      const n = tr.doc.nodeAt(x.de);
      if (!n) continue;
      if (x.tipo === 'paragrafo') {
        const q = marcaPar(n.attrs.pPr), dois = !!q && q.t === 'del' && q.ins, pPr = x.sub === 'pPr' ? (aceitar ? pPrAceito(n.attrs.pPr) : pPrRejeitado(n.attrs.pPr)) : limpaPar(n.attrs.pPr, dois && !aceitar && !todas ? 'del' : '');
        tr.setNodeMarkup(x.de, null, { ...n.attrs, pPr });
        const juntar = (x.sub === 'del' && aceitar) || (x.sub === 'ins' && !aceitar) || (dois && !aceitar && todas && x.sub === 'del');
        const fim = x.de + n.nodeSize, prox = tr.doc.resolve(fim).nodeAfter;
        if (juntar && prox && prox.type.name === 'paragrafo') { try { tr.join(fim); } catch { /* não junta */ } }
        continue;
      }
      if (x.tipo === 'ilha') {
        const bruto = xmlDecidido(n.attrs.bruto, aceitar);
        if (n.type.name === 'ilhaBloco') { if (!filhos(bruto).length) tr.delete(x.de, x.de + n.nodeSize); else tr.setNodeMarkup(x.de, null, { ...n.attrs, bruto }); continue; }
        const $p = tr.doc.resolve(x.de), novos = nosDoXml(bruto, $p.parent.attrs.pPr || '');
        if (!novos) continue;
        tr.replaceWith(x.de, x.de + n.nodeSize, novos);
      }
    }
    /* v0.6.296: a linha inserida ou excluída, depois que não sobra nenhuma alteração dentro dela: sai, ou perde a marca */
    const ls = []; tr.doc.descendants((n, pos) => { if (n.type.name === 'linha' && marcaDaLinha(n.attrs.cabeca)) ls.push([n, pos]); return !n.isTextblock; });
    for (const [n, pos] of ls.reverse()) {
      let resta = false; n.descendants((x) => { if (x.marks.some((m) => m.type === sc.marks.revisao) || (x.type.name === 'paragrafo' && /<w:rPr>(?:(?!<\/w:rPr>)[\s\S])*?<w:(?:ins|del)\b/.test(x.attrs.pPr))) resta = true; return !resta; }); if (resta) continue;
      const ml = marcaLinha(n.attrs.cabeca); if (aceitar ? ml.t === 'del' : ml.t === 'ins' || ml.ins) { const $l = tr.doc.resolve(pos), so = $l.parent.childCount === 1; if (so) tr.delete($l.before(), $l.after()); else tr.delete(pos, pos + n.nodeSize); } else tr.setNodeMarkup(pos, null, { ...n.attrs, cabeca: semMarcaLinha(n.attrs.cabeca) });
    }
    v().dispatch(tr.scrollIntoView());
    gravar(rotulo);
    return true;
  }
  function ir(dir, depois = null) {
    const l = mostradas(A().lista());
    if (!l.length) { if (!depois) aviso('Este documento não tem alterações controladas.'); return false; }
    const { from, to } = v().state.selection;
    let i = dir > 0 ? l.findIndex((x) => x.de >= (depois != null ? depois : to)) : l.map((x) => x.ate <= from).lastIndexOf(true);
    if (i < 0) { if (!depois) aviso(dir > 0 ? 'Fim das alterações: voltando à primeira.' : 'Começo das alterações: indo para a última.'); i = dir > 0 ? 0 : l.length - 1; }
    const x = l[i], de = x.tipo === 'paragrafo' ? x.de + 1 : x.de, ate = x.tipo === 'paragrafo' ? x.ate - 1 : x.ate;
    try { v().dispatch(v().state.tr.setSelection(TextSelection.create(v().state.doc, de, Math.max(de, ate))).setMeta('addToHistory', false).scrollIntoView()); v().focus(); } catch { /* fora do texto */ }
    return true;
  }
  const decidirAqui = (aceitar, avancar) => {
    const l = A().lista(), aqui = doCursor(l);
    if (!aqui.length) return avancar ? ir(1) : aviso('Ponha o cursor numa alteração (ou use Próxima).');
    const fim = Math.min(...aqui.map((x) => x.de));
    decidir(aqui, aceitar, aceitar ? 'Aceitar alteração' : 'Rejeitar alteração');
    if (avancar) { const p = Math.min(fim, v().state.doc.content.size); try { v().dispatch(v().state.tr.setSelection(TextSelection.create(v().state.doc, p)).setMeta('addToHistory', false)); } catch { /* */ } ir(1, p); }
    return true;
  };
  const controlar = (ligar) => { if (!pode()) return aviso('Este documento não pode ser editado.'); ctx.gravarPartes((p) => p.map((x) => (x.nome === SETTINGS ? { ...x, texto: comControle(x.texto, ligar) } : x)).concat(p.some((x) => x.nome === SETTINGS) ? [] : [{ nome: SETTINGS, texto: comControle('', ligar) }]), ligar ? 'Controlar Alterações (ligado)' : 'Controlar Alterações (desligado)'); v().dispatch(v().state.tr.setMeta('addToHistory', false)); aviso(ligar ? 'Controlar Alterações ligado: o que você mudar fica marcado.' : 'Controlar Alterações desligado.'); return true; };
  const json = (s) => { try { return JSON.parse(s); } catch { return null; } };
  return {
    'revisao.controlar': () => controlar(!A().controlando()),
    'revisao.exibir': (m) => { if (!MODOS[m]) return false; A().definirModo(m); return true; },
    'revisao.mostrarInsercoes': () => { A().definirTipos({ insercoes: !A().tipos().insercoes }); return true; },
    'revisao.mostrarFormatacao': () => { A().definirTipos({ formatacao: !A().tipos().formatacao }); return true; },
    'revisao.painel': () => { if (ctx.aoJanela) ctx.aoJanela('painelRevisao'); return true; },
    'revisao.opcoes': () => { if (ctx.aoJanela) ctx.aoJanela('opcoesRevisao', { modo: A().modo(), tipos: A().tipos(), comentarios: ctx.revisao ? ctx.revisao.mostrar() : true, nome: (ctx.autor && ctx.autor()) || '' }); return true; },
    /** { modo, insercoes, formatacao, comentarios, nome } (a janela Opções de Controle de Alterações) */
    'revisao.aplicarOpcoes': (s) => { const o = json(s); if (!o) return false; if (o.nome && ctx.guardarNome) ctx.guardarNome(o.nome); if (ctx.revisao && o.comentarios != null) ctx.revisao.definirMostrar(!!o.comentarios); A().definirTipos({ insercoes: o.insercoes !== false, formatacao: o.formatacao !== false }); if (MODOS[o.modo]) A().definirModo(o.modo); return true; },
    'revisao.aceitar': () => decidirAqui(true, true), 'revisao.aceitarEsta': () => decidirAqui(true, false),
    'revisao.aceitarMostradas': () => decidir(mostradas(A().lista()), true, 'Aceitar as alterações mostradas'),
    'revisao.aceitarTodas': () => decidir(A().lista(), true, 'Aceitar todas as alterações'),
    'revisao.aceitarTodasParar': () => { decidir(A().lista(), true, 'Aceitar todas as alterações'); return A().controlando() ? controlar(false) : true; },
    'revisao.rejeitar': () => decidirAqui(false, true), 'revisao.rejeitarEsta': () => decidirAqui(false, false),
    'revisao.rejeitarMostradas': () => decidir(mostradas(A().lista()), false, 'Rejeitar as alterações mostradas'),
    'revisao.rejeitarTodas': () => decidir(A().lista(), false, 'Rejeitar todas as alterações'),
    'revisao.rejeitarTodasParar': () => { decidir(A().lista(), false, 'Rejeitar todas as alterações'); return A().controlando() ? controlar(false) : true; },
    'revisao.alteracaoAnterior': () => ir(-1), 'revisao.alteracaoProxima': () => ir(1),
    /** do Painel de Revisão: { de, ate, aceitar } decide só aquela */
    'revisao.decidirItem': (s) => { const o = json(s); if (!o) return false; const l = A().lista().filter((x) => x.de === o.de && x.ate === o.ate); return decidir(l, !!o.aceitar, o.aceitar ? 'Aceitar alteração' : 'Rejeitar alteração'); },
    'revisao.irItem': (s) => { const o = json(s); if (!o) return false; try { v().dispatch(v().state.tr.setSelection(TextSelection.create(v().state.doc, o.de, Math.max(o.de, o.ate))).scrollIntoView().setMeta('addToHistory', false)); v().focus(); } catch { /* */ } return true; },
  };
}
