/* Vértice Docs · Documento (v0.6.155, 0.7.7b): Página Inicial › Parágrafo como no Word: Bordas (inferior, superior, esquerda,
   direita, todas, externas, internas, Linha Horizontal e a janela Bordas e Sombreamento), Sombreamento, Tabulações, Classificar,
   Distribuído, direção do texto e Inserir › Letra Capitular (no texto ou na margem). Carrega no primeiro uso. */
import { TextSelection } from 'prosemirror-state';
import { esquema, cssDoTrecho } from './esquema.js';
import { porPPr, porRPr, porSect, filhoXml } from './docx/propsXml.js';
import { emTodasAsSecoes } from './secoes.js';
import * as F from './formatar.js';
import { comparar } from './dadosTabela.js';
import { padraoDoSettings, definirTabPadrao } from './tabsDoc.js';

const CM = 72 / 2.54;
const LADOS = ['top', 'left', 'bottom', 'right', 'between'];
const hex = (c) => String(c || '').replace('#', '').toUpperCase();
/** o w:pBdr com os lados pedidos (a ordem do Word: top, left, bottom, right, between) */
export function pBdrXml(lados, { val = 'single', sz = 0.5, cor = '', sombra = false } = {}) {
  const l = LADOS.filter((k) => lados[k]);
  if (!l.length) return null;
  return '<w:pBdr>' + l.map((k) => { const o = lados[k] === true ? {} : lados[k]; const esp = o.espaco ?? (k === 'left' || k === 'right' ? 4 : 1); return `<w:${k} w:val="${o.val || val}" w:sz="${Math.round((o.sz || sz) * 8)}" w:space="${esp}" w:color="${hex(o.cor || cor) || 'auto'}"${(o.sombra ?? sombra) && k !== 'between' ? ' w:shadow="1"' : ''}/>`; }).join('') + '</w:pBdr>';
}

export function acoesParagrafo({ ctx, pars, estado, fazer }) {
  const v = () => ctx.view, E = () => ctx.E();
  const aviso = (m) => { if (ctx.aoAviso) ctx.aoAviso(m); return true; };
  const pode = () => v().editable || aviso('Este documento não aceita mudanças (está protegido ou só para ver).');
  const json = (s) => { try { return JSON.parse(s); } catch { return null; } };
  const fDe = (pPr) => E().paragrafo(pPr || '', { semNumero: true }).p;

  /* ---------- Bordas e Sombreamento ---------- */
  const lerLados = (b) => Object.fromEntries(LADOS.filter((k) => b && b[k]).map((k) => [k, { val: b[k].val, sz: b[k].sz, cor: b[k].cor, espaco: b[k].espaco, sombra: b[k].sombra }]));
  function borda(tipo) {
    if (!pode()) return true;
    const atual = lerLados(estado().par.bordas);
    const quer = { inferior: ['bottom'], superior: ['top'], esquerda: ['left'], direita: ['right'], todas: LADOS, externas: ['top', 'left', 'bottom', 'right'], internas: ['between'] }[tipo];
    const tem = quer && quer.every((k) => atual[k]);
    const novo = tipo === 'nenhuma' ? {} : { ...atual };
    if (quer) for (const k of quer) { if (tem) delete novo[k]; else novo[k] = atual[k] || true; }
    return pars((pPr) => porPPr(pPr, 'w:pBdr', pBdrXml(novo)));
  }
  function linhaHorizontal() {
    if (!pode()) return true;
    const s = v().state, $f = s.selection.$from; let d = $f.depth; while (d > 0 && $f.node(d).type.name !== 'paragrafo') d--;
    if (!d) return true;
    const fim = $f.after(d), p = esquema.nodes.paragrafo.create({ pPr: `<w:pPr><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="auto"/></w:pBdr></w:pPr>` });
    const tr = s.tr.insert(fim, p); tr.setSelection(TextSelection.near(tr.doc.resolve(Math.min(fim + p.nodeSize + 1, tr.doc.content.size))));
    v().dispatch(tr.scrollIntoView()); v().focus();
    return true;
  }
  const sombreamento = (cor) => (pode() ? pars((pPr) => porPPr(pPr, 'w:shd', cor ? `<w:shd w:val="clear" w:color="auto" w:fill="${hex(cor)}"/>` : null)) : true);
  /* v0.6.156: a aba Borda da Página (Design › Bordas da Página abre aqui), no sectPr de todas as seções, como o Word ("Documento inteiro") */
  const corpoSect = () => { let b = ''; v().state.doc.forEach((n) => { if (n.type.name === 'ilhaBloco' && n.attrs.nome === 'w:sectPr') b = n.attrs.bruto; }); return b; };
  function bordasDaPagina() {
    const pb = filhoXml(corpoSect(), 'w:sectPr', 'w:pgBorders') || '', l = {};
    for (const k of ['top', 'left', 'bottom', 'right']) { const m = new RegExp(`<w:${k}\\b([^>]*)/>`).exec(pb); if (m && !/w:val="(nil|none)"/.test(m[1])) l[k] = { val: (/w:val="(\w+)"/.exec(m[1]) || [])[1], sz: Number((/w:sz="(\d+)"/.exec(m[1]) || [])[1] || 4) / 8, cor: ((/w:color="(\w+)"/.exec(m[1]) || [])[1] || '').replace('auto', ''), sombra: /w:shadow="(1|true)"/.test(m[1]) }; }
    return { lados: l };
  }
  function aplicarPagina(o) {
    const lados = o.config === 'nenhuma' ? {} : o.config === 'caixa' || o.config === 'sombra' ? { top: true, left: true, bottom: true, right: true } : Object.fromEntries(['top', 'left', 'bottom', 'right'].filter((k) => o.lados && o.lados[k]).map((k) => [k, { espaco: 24 }]));
    for (const k of Object.keys(lados)) lados[k] = { espaco: 24 };
    const corpo = pBdrXml(lados, { val: o.val || 'single', sz: Number(o.sz) || 0.5, cor: o.cor || '', sombra: o.config === 'sombra' });
    const xml = corpo ? corpo.replace('<w:pBdr>', '<w:pgBorders w:offsetFrom="page">').replace('</w:pBdr>', '</w:pgBorders>') : null;
    return fazer(emTodasAsSecoes(v().state.tr, v().state.doc, (b) => porSect(b, 'w:pgBorders', xml)));
  }
  function janelaBordas(aba = 'bordas') {
    const f = estado().par || {};
    if (ctx.aoJanela) ctx.aoJanela('bordasSombreamento', { aba, lados: lerLados(f.bordas), sombreamento: f.sombreamento || '', pagina: bordasDaPagina() });
    return true;
  }
  function aplicarBordas(o) {
    if (!pode() || !o) return true;
    if (o.par) {
      const p = o.par, estilo = { val: p.val || 'single', sz: Number(p.sz) || 0.5, cor: p.cor || '', sombra: p.config === 'sombra' };
      const lados = p.config === 'nenhuma' ? {} : p.config === 'caixa' || p.config === 'sombra' ? { top: true, left: true, bottom: true, right: true, between: !!p.lados.between } : Object.fromEntries(LADOS.filter((k) => p.lados[k]).map((k) => [k, true]));
      pars((pPr) => porPPr(porPPr(pPr, 'w:pBdr', pBdrXml(lados, estilo)), 'w:shd', p.sombreamento ? `<w:shd w:val="clear" w:color="auto" w:fill="${hex(p.sombreamento)}"/>` : null));
    }
    if (o.pagina) aplicarPagina(o.pagina);
    return true;
  }

  /* ---------- Tabulações ---------- */
  function janelaTabs() {
    const f = estado().par || {};
    if (ctx.aoJanela) ctx.aoJanela('tabulacoes', { tabs: (f.tabs || []).map((t) => ({ pos: t.pos, tipo: t.tipo, lider: t.lider })), padrao: padraoDoSettings(ctx.parte('word/settings.xml')) });
    return true;
  }
  function aplicarTabs(o) {
    if (!pode() || !o) return true;
    const tw = (pt) => String(Math.round(pt * 20));
    pars((pPr) => {
      const doEstilo = fDe(porPPr(pPr, 'w:tabs', null)).tabs || [], quer = (o.tabs || []).filter((t) => t.pos >= 0);
      const igual = (a, b) => Math.abs(a.pos - b.pos) < 0.5;
      const itens = [
        ...doEstilo.filter((t) => !quer.some((q) => igual(q, t) && q.tipo === t.tipo && (q.lider || 'none') === (t.lider || 'none'))).map((t) => ({ pos: t.pos, x: `<w:tab w:val="clear" w:pos="${tw(t.pos)}"/>` })),
        ...quer.filter((q) => !doEstilo.some((t) => igual(q, t) && q.tipo === t.tipo && (q.lider || 'none') === (t.lider || 'none'))).map((q) => ({ pos: q.pos, x: `<w:tab w:val="${q.tipo}"${q.lider && q.lider !== 'none' ? ` w:leader="${q.lider}"` : ''} w:pos="${tw(q.pos)}"/>` })),
      ].sort((a, b) => a.pos - b.pos);
      return porPPr(pPr, 'w:tabs', itens.length ? `<w:tabs>${itens.map((i) => i.x).join('')}</w:tabs>` : null);
    });
    if (o.padrao > 0) {
      const st = ctx.parte('word/settings.xml') || '', novo = String(Math.round(o.padrao * 20));
      const x = /<w:defaultTabStop\b[^>]*\/>/.test(st) ? st.replace(/<w:defaultTabStop\b[^>]*\/>/, `<w:defaultTabStop w:val="${novo}"/>`) : st.replace(/(<w:settings\b[^>]*>)/, `$1<w:defaultTabStop w:val="${novo}"/>`);
      if (st && x !== st) { ctx.mudarParte('word/settings.xml', x); definirTabPadrao(o.padrao); if (ctx.refazer) ctx.refazer(); }
    }
    return true;
  }

  /* ---------- Classificar ---------- */
  function blocosEscolhidos() {
    const s = v().state, { from, to } = s.selection, out = [];
    s.doc.forEach((n, pos) => { if (n.type.name === 'paragrafo' && pos + n.nodeSize > from && pos < to) out.push({ n, pos }); });
    return out;
  }
  function janelaClassificar() {
    const l = blocosEscolhidos();
    if (l.length < 2) return aviso('Escolha dois ou mais parágrafos para classificar.');
    if (ctx.aoJanela) ctx.aoJanela('classificarTexto', { n: l.length, primeiro: l[0].n.textContent.slice(0, 60) });
    return true;
  }
  function classificar(o) {
    if (!pode() || !o) return true;
    const l = blocosEscolhidos(); if (l.length < 2) return true;
    const ini = l[0].pos, fim = l[l.length - 1].pos + l[l.length - 1].n.nodeSize;
    const cab = o.cabecalho ? [l[0]] : [], resto = o.cabecalho ? l.slice(1) : l;
    const vazios = resto.filter((x) => !x.n.textContent.trim()), cheios = resto.filter((x) => x.n.textContent.trim());
    cheios.sort((a, b) => comparar(a.n.textContent, b.n.textContent, o.tipo || 'texto') * (o.ordem === 'decr' ? -1 : 1));
    const nos = [...cab, ...vazios, ...cheios].map((x) => x.n); /* como no Word: os vazios vão para o alto */
    const tr = v().state.tr.replaceWith(ini, fim, nos);
    tr.setSelection(TextSelection.create(tr.doc, ini + 1, ini + nos.reduce((s, n) => s + n.nodeSize, 0) - 1));
    v().dispatch(tr.scrollIntoView()); v().focus();
    return aviso(`${cheios.length} parágrafos em ordem ${o.ordem === 'decr' ? 'decrescente' : 'crescente'}.`);
  }

  /* ---------- Letra Capitular ---------- */
  const ehCapitular = (n) => n && n.type.name === 'paragrafo' && /<w:framePr\b[^>]*w:dropCap="(drop|margin)"/.test(n.attrs.pPr || '');
  function ondeEsta() {
    const s = v().state, $f = s.selection.$from; if ($f.depth < 1) return null;
    const idx = $f.index(0), atual = s.doc.child(idx);
    let pos = 0; for (let i = 0; i < idx; i++) pos += s.doc.child(i).nodeSize;
    if (ehCapitular(atual)) return { cap: { n: atual, pos }, texto: idx + 1 < s.doc.childCount ? { n: s.doc.child(idx + 1), pos: pos + atual.nodeSize } : null };
    const ant = idx > 0 ? s.doc.child(idx - 1) : null;
    if (ehCapitular(ant)) return { cap: { n: ant, pos: pos - ant.nodeSize }, texto: { n: atual, pos } };
    return { cap: null, texto: atual.type.name === 'paragrafo' ? { n: atual, pos } : null };
  }
  function tirar(onde, tr) {
    const { cap, texto } = onde; if (!cap) return tr;
    const letra = cap.n.textContent, m = cap.n.firstChild && cap.n.firstChild.marks.find((x) => x.type.name === 'formato');
    let rPr = m ? m.attrs.rPr : ''; for (const t of ['w:sz', 'w:szCs', 'w:position', 'w:rFonts']) rPr = porRPr(rPr, t, null);
    if (texto && letra) { const rp = E().paragrafo(texto.n.attrs.pPr, { semNumero: true }).r; tr.insertText(letra, texto.pos + 1); if (rPr) tr.addMark(texto.pos + 1, texto.pos + 1 + letra.length, esquema.marks.formato.create({ rPr, css: cssDoTrecho(E().trecho(rp, rPr), rp) })); else tr.removeMark(texto.pos + 1, texto.pos + 1 + letra.length, esquema.marks.formato); }
    tr.delete(cap.pos, cap.pos + cap.n.nodeSize);
    return tr;
  }
  function capitular(o) {
    if (!pode()) return true;
    const onde = ondeEsta(); if (!onde || !onde.texto) return aviso('Ponha o cursor no parágrafo que vai ganhar a letra capitular.');
    let tr = tirar(onde, v().state.tr);
    if (o.tipo === 'none') { v().dispatch(tr); return true; }
    const pos = tr.mapping.map(onde.texto.pos), par = tr.doc.nodeAt(pos);
    const t = par && par.firstChild && par.firstChild.isText ? par.firstChild : null;
    if (!t || !t.text.trim()) { v().dispatch(tr); return aviso('O parágrafo precisa começar com texto para ter letra capitular.'); }
    const pf = E().paragrafo(par.attrs.pPr, { semNumero: true }), linhas = Math.max(1, Math.min(10, Number(o.linhas) || 3));
    const lh = pf.p.linha && pf.p.linha.tipo === 'auto' ? pf.r.pt * 1.22 * pf.p.linha.mult : pf.p.linha ? pf.p.linha.pt : pf.r.pt * 1.22;
    const total = lh * linhas, dist = Math.max(0, Number(o.distancia) || 0) * CM;
    const m0 = t.marks.find((x) => x.type.name === 'formato');
    let rPr = m0 ? m0.attrs.rPr : '';
    if (o.fonte) rPr = porRPr(rPr, 'w:rFonts', `<w:rFonts w:ascii="${o.fonte}" w:hAnsi="${o.fonte}" w:cs="${o.fonte}"/>`);
    const sz = Math.round(total * 1.34 * 2);
    rPr = porRPr(porRPr(porRPr(rPr || '', 'w:position', `<w:position w:val="${-Math.round(total * 0.1) * 2}"/>`), 'w:sz', `<w:sz w:val="${sz}"/>`), 'w:szCs', `<w:szCs w:val="${sz}"/>`);
    const pPr = `<w:pPr><w:keepNext/><w:framePr w:dropCap="${o.tipo === 'margin' ? 'margin' : 'drop'}" w:lines="${linhas}" w:wrap="around" w:vAnchor="text" w:hAnchor="${o.tipo === 'margin' ? 'page' : 'text'}"${dist ? ` w:hSpace="${Math.round(dist * 20)}"` : ''}/><w:spacing w:after="0" w:line="${Math.round(total * 20)}" w:lineRule="exact"/><w:textAlignment w:val="baseline"/></w:pPr>`;
    const rp = E().paragrafo(pPr, { semNumero: true }).r;
    const letra = esquema.text(t.text[0], [esquema.marks.formato.create({ rPr, css: cssDoTrecho(E().trecho(rp, rPr), rp) })]);
    tr = tr.delete(pos + 1, pos + 2).insert(pos, esquema.nodes.paragrafo.create({ pPr }, letra));
    tr.setSelection(TextSelection.near(tr.doc.resolve(Math.min(pos + 3 + 1, tr.doc.content.size))));
    v().dispatch(tr.scrollIntoView()); v().focus();
    return true;
  }
  function janelaCapitular() {
    const onde = ondeEsta(), cap = onde && onde.cap;
    const fr = cap ? filhoXml(cap.n.attrs.pPr, 'w:pPr', 'w:framePr') || '' : '';
    const m = cap && cap.n.firstChild && cap.n.firstChild.marks.find((x) => x.type.name === 'formato');
    if (ctx.aoJanela) ctx.aoJanela('capitular', { tipo: cap ? ((/w:dropCap="(\w+)"/.exec(fr) || [])[1] || 'drop') : 'none', linhas: Number((/w:lines="(\d+)"/.exec(fr) || [])[1]) || 3, distancia: Number((/w:hSpace="(\d+)"/.exec(fr) || [])[1] || 0) / 20 / CM, fonte: m ? ((/w:ascii="([^"]+)"/.exec(m.attrs.rPr) || [])[1] || '') : '', fontes: F.FONTES_DOC });
    return true;
  }

  return {
    'paragrafo.borda': (t) => borda(t || 'inferior'),
    'paragrafo.linhaHorizontal': () => linhaHorizontal(),
    'paragrafo.sombreamento': (c) => sombreamento(c || ''),
    'paragrafo.bordasSombreamento': (a) => janelaBordas(a || 'bordas'),
    'paragrafo.aplicarBordas': (a) => aplicarBordas(json(a)),
    'paragrafo.tabulacoes': () => janelaTabs(),
    'paragrafo.aplicarTabs': (a) => aplicarTabs(json(a)),
    'formatar.classificarTexto': () => janelaClassificar(),
    'classificar.aplicar': (a) => classificar(json(a)),
    'formatar.distribuido': () => (pode() ? pars(F.ALINHAR(E(), 'distribute')) : true),
    'formatar.rtl': () => (pode() ? pars(F.PARAGRAFO(E(), { rtl: true, alin: 'right' })) : true),
    'formatar.ltr': () => (pode() ? pars(F.PARAGRAFO(E(), { rtl: false, alin: 'left' })) : true),
    'inserir.capitular': (t) => capitular({ tipo: t || 'drop', linhas: 3 }),
    'inserir.opcoesCapitular': () => janelaCapitular(),
    'capitular.aplicar': (a) => { const o = json(a); return o ? capitular(o) : true; },
  };
}
