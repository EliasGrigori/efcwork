/* Vértice Docs · Documento (v0.6.152, 0.7.6d): Inserir › Partes Rápidas (Galeria, AutoTexto, Campo, Salvar Seleção), Texto de Arquivo,
   Layout da Tabela › Fórmula e Referências › Índice (Marcar Entrada, Inserir Índice, Atualizar Índice), como no Word.
   Partes Rápidas e AutoTexto ficam no aparelho e começam vazias (decisão do Elias de 05/12). Carrega no primeiro uso. */
import { ACEITA_DOC } from '../nucleo/formatosDoc.js'; /* v0.6.274 */
import { erroClaro } from '../nucleo/erroClaro.js';
import { TextSelection } from 'prosemirror-state';
import { Slice } from 'prosemirror-model';
import { esquema, dePm, paraPm } from './esquema.js';
import { textoVisivel } from './docx/xmlBruto.js'; import { paragrafoXml } from './docx/gravarDocx.js';
import { lerCorpo } from './docx/lerDocx.js';
import * as W from './camposWord.js';

const CHAVE = 'vertice-partes-rapidas';
export const lerPartes = () => { try { const l = JSON.parse(localStorage.getItem(CHAVE) || '[]'); return Array.isArray(l) ? l.slice(0, 300) : []; } catch { return []; } };
const gravarPartesRapidas = (l) => { try { localStorage.setItem(CHAVE, JSON.stringify(l.slice(0, 300))); return true; } catch { return false; } };
const noDoXml = (xml) => paraPm(lerCorpo('<w:document><w:body>' + xml + '</w:body></w:document>'));

/** a grade de textos da tabela onde está a posição, e a linha e a coluna da célula: { grade, l, c } ou null */
export function gradeDaCelula(state, pos) {
  const $p = state.doc.resolve(pos);
  let t = -1, li = -1, ce = -1;
  for (let d = $p.depth; d > 0; d--) { const n = $p.node(d).type.name; if (n === 'celula' && ce < 0) ce = d; else if (n === 'linha' && li < 0) li = d; else if (n === 'tabela') { t = d; break; } }
  if (t < 0 || li < 0 || ce < 0) return null;
  const tab = $p.node(t), grade = [];
  tab.forEach((linha) => { const r = []; linha.forEach((cel) => r.push(cel.textContent)); grade.push(r); });
  return { grade, l: $p.index(t), c: $p.index(li) };
}

export function acoesPartes({ ctx }) {
  const v = () => ctx.view;
  const aviso = (m) => { if (ctx.aoAviso) ctx.aoAviso(m); return true; };
  const pode = () => v().editable || aviso('Este documento não aceita mudanças (está protegido ou só para ver).');
  const json = (s) => { try { return JSON.parse(s); } catch { return null; } };
  const ilha = (bruto, nome = 'w:fldSimple') => esquema.nodes.ilhaInline.create({ bruto, nome, texto: textoVisivel(bruto) });
  const poe = (n) => { v().dispatch(v().state.tr.replaceSelectionWith(n, true).scrollIntoView()); v().focus(); return true; };
  const info = () => {
    const p = W.propriedades(ctx.parte('docProps/core.xml')), n = v().state.doc.childCount;
    let palavras = 0; v().state.doc.descendants((x) => { if (x.isText) palavras += (x.text.match(/[\p{L}\p{N}]+/gu) || []).length; return true; });
    return { ...p, agora: new Date().toISOString(), total: ctx.paginaDoBloco ? ctx.paginaDoBloco(n - 1) : '1', palavras, arquivo: (ctx.nomeDoArquivo && ctx.nomeDoArquivo()) || '', usuario: (ctx.autor && ctx.autor()) || '' };
  };

  /* ---------- Campo ---------- */
  function inserirCampo(o) {
    if (!pode()) return true;
    const cod = W.codigoDoCampo(o.codigo, o.formato || ''), r = W.resultadoDoCampo(cod, info());
    if (o.codigo === 'PAGE') return poe(ilha(W.campoXml('PAGE', '1')));
    return poe(ilha(W.campoXml(cod, r == null ? '' : r)));
  }

  /* ---------- Fórmula ---------- */
  function janelaFormula() {
    const g = gradeDaCelula(v().state, v().state.selection.from);
    if (!g) return aviso('Ponha o cursor numa célula da tabela para inserir a fórmula.');
    const acima = g.grade.slice(0, g.l).some((r) => /\d/.test(r[g.c] || '')), esq = (g.grade[g.l] || []).slice(0, g.c).some((x) => /\d/.test(x || ''));
    if (ctx.aoJanela) ctx.aoJanela('formula', { formula: acima ? '=SUM(ABOVE)' : esq ? '=SUM(LEFT)' : '=', funcoes: W.FUNCOES_FORMULA, formatos: W.FORMATOS_NUMERO });
    return true;
  }
  function inserirFormula(o) {
    if (!pode()) return true;
    const g = gradeDaCelula(v().state, v().state.selection.from);
    if (!g) return aviso('Ponha o cursor numa célula da tabela para inserir a fórmula.');
    const r = W.avaliarFormula(o.formula, g.grade, g.l, g.c);
    return poe(ilha(W.campoXml(W.codigoDaFormula(o.formula, o.formato), W.formatarNumero(r, o.formato))));
  }

  /* ---------- Índice remissivo ---------- */
  function janelaEntrada() {
    const s = v().state.selection;
    if (ctx.aoJanela) ctx.aoJanela('entrada', { entrada: s.empty ? '' : v().state.doc.textBetween(s.from, s.to, ' ', '').trim().slice(0, 80) });
    return true;
  }
  function marcarEntrada(o) {
    if (!pode()) return true;
    if (!String(o.entrada || '').trim()) return aviso('Escreva a entrada do índice.');
    const st = v().state, pos = st.selection.to;
    const xml = W.entradaXml(o.entrada, o.sub);
    const n = esquema.nodes.ilhaInline.create({ bruto: xml, nome: 'w:r', texto: '' });
    v().dispatch(st.tr.insert(pos, n));
    if (o.todas) { /* Marcar Todas: a mesma palavra no resto do texto (a 1ª ocorrência de cada parágrafo) */
      const alvo = String(o.entrada).trim().toLowerCase(), lugares = [], tr = v().state.tr;
      v().state.doc.descendants((x, p) => {
        if (x.type.name !== 'paragrafo') return true;
        if (p <= pos && pos <= p + x.nodeSize) return false; /* o parágrafo onde a entrada acabou de entrar */
        let feito = false;
        x.descendants((f, o2) => { if (feito || !f.isText) return !feito; const i = f.text.toLowerCase().indexOf(alvo); if (i >= 0) { lugares.push(p + 1 + o2 + i + alvo.length); feito = true; } return false; });
        return false;
      });
      for (const p of lugares.reverse()) tr.insert(p, esquema.nodes.ilhaInline.create({ bruto: xml, nome: 'w:r', texto: '' }));
      v().dispatch(tr);
    }
    aviso(`Entrada "${o.entrada}${o.sub ? ': ' + o.sub : ''}" marcada. Use Inserir Índice para montar o índice.`);
    return true;
  }
  /** as entradas do texto, com a página: [{ entrada, sub, pagina }] (a entrada com begin, instrText e end juntos ou separados) */
  function entradas() {
    const out = [];
    v().state.doc.forEach((bloco, pos, i) => {
      const pg = ctx.paginaDoBloco ? ctx.paginaDoBloco(i) : '1';
      bloco.descendants((n) => { if (n.type.name === 'ilhaInline') { const e = W.lerEntrada(n.attrs.bruto); if (e) out.push({ ...e, pagina: pg }); return false; } return true; });
    });
    return out;
  }
  const indices = () => { const out = []; v().state.doc.forEach((n, pos) => { if (n.type.name === 'ilhaBloco' && W.ehIndiceRemissivo(n.attrs.bruto)) out.push({ n, pos }); }); return out; };
  function inserirIndice() {
    if (!pode()) return true;
    const st = v().state, idx = st.selection.$from.index(0), no = st.doc.child(idx);
    let ini = 0; for (let i = 0; i < idx; i++) ini += st.doc.child(i).nodeSize;
    const vazio = no.type.name === 'paragrafo' && no.childCount === 0, xml = W.indiceRemissivoXml(W.linhasDoIndice(entradas()), {}, Date.now());
    v().dispatch(st.tr.replaceWith(vazio ? ini : ini + no.nodeSize, ini + no.nodeSize, esquema.nodes.ilhaBloco.create({ bruto: xml, nome: 'w:sdt', texto: textoVisivel(xml) })).scrollIntoView());
    atualizarIndice(true);
    return true;
  }
  function atualizarIndice(silencioso) {
    const l = indices(); if (!l.length) return silencioso || aviso('Este documento ainda não tem índice. Use Inserir Índice.');
    for (let volta = 0; volta < 2; volta++) for (const x of indices().reverse()) {
      const atual = v().state.doc.nodeAt(x.pos), novo = W.indiceRemissivoXml(W.linhasDoIndice(entradas()), {}, Number((/<w:id w:val="(\d+)"/.exec(atual.attrs.bruto) || [])[1]) || 1);
      if (novo !== atual.attrs.bruto) v().dispatch(v().state.tr.setNodeMarkup(x.pos, null, { ...atual.attrs, bruto: novo, texto: textoVisivel(novo) }));
    }
    return true;
  }

  /* ---------- Partes Rápidas e AutoTexto ---------- */
  function selecaoXml() {
    const st = v().state, { from, to, $from, $to } = st.selection;
    if (from === to) return null;
    if ($from.parent === $to.parent && $from.parent.type.name === 'paragrafo') {
      const p = $from.parent.type.create($from.parent.attrs, $from.parent.content.cut($from.parentOffset, $to.parentOffset));
      return { xml: ctx.paragrafoXml(p), inline: true, texto: p.textContent };
    }
    const xs = []; let texto = '';
    st.doc.nodesBetween(from, to, (n) => { if (n.type.name === 'paragrafo') { xs.push(ctx.paragrafoXml(n)); texto += n.textContent + ' '; return false; } return true; });
    return xs.length ? { xml: xs.join(''), inline: false, texto } : null;
  }
  function janelaSalvar() {
    const s = selecaoXml(); if (!s) return aviso('Escolha o trecho que vai virar a Parte Rápida.');
    if (ctx.aoJanela) ctx.aoJanela('salvarParte', { nome: s.texto.trim().split(/\s+/).slice(0, 4).join(' ').slice(0, 40), galeria: 'Partes Rápidas' });
    return true;
  }
  function salvar(o) {
    const s = selecaoXml(); if (!s) return aviso('Escolha o trecho que vai virar a Parte Rápida.');
    const nome = String(o.nome || '').trim().slice(0, 60); if (!nome) return aviso('Dê um nome para a Parte Rápida.');
    const l = lerPartes().filter((x) => !(x.nome.toLowerCase() === nome.toLowerCase() && x.galeria === o.galeria));
    if (!gravarPartesRapidas([...l, { id: 'pr' + Date.now().toString(36), nome, galeria: o.galeria === 'AutoTexto' ? 'AutoTexto' : 'Partes Rápidas', xml: s.xml, inline: s.inline, texto: s.texto.trim().slice(0, 120) }])) return aviso('Não deu para guardar neste aparelho (sem espaço?).');
    return aviso(`"${nome}" guardado em ${o.galeria === 'AutoTexto' ? 'AutoTexto' : 'Partes Rápidas'}, neste aparelho.`);
  }
  function inserirParte(id) {
    if (!pode()) return true;
    const x = lerPartes().find((p) => p.id === id); if (!x) return aviso('Esta Parte Rápida não está mais neste aparelho.');
    const doc = noDoXml(x.xml), st = v().state, $f = st.selection.$from;
    if (x.inline && doc.childCount === 1 && $f.parent.inlineContent) { v().dispatch(st.tr.replaceSelection(new Slice(doc.firstChild.content, 0, 0)).scrollIntoView()); v().focus(); return true; }
    return blocosNoCursor(doc);
  }
  /** põe blocos (parágrafos e tabelas) depois do parágrafo do cursor (ou no lugar dele, se vazio) */
  function blocosNoCursor(doc) {
    const st = v().state, idx = st.selection.$from.index(0), no = st.doc.child(idx), blocos = [];
    doc.forEach((n) => { if (!(n.type.name === 'ilhaBloco' && n.attrs.nome === 'w:sectPr')) blocos.push(n); });
    if (!blocos.length) return true;
    let ini = 0; for (let i = 0; i < idx; i++) ini += st.doc.child(i).nodeSize;
    const vazio = no.type.name === 'paragrafo' && no.childCount === 0;
    const tr = st.tr.replaceWith(vazio ? ini : ini + no.nodeSize, ini + no.nodeSize, blocos);
    tr.setSelection(TextSelection.near(tr.doc.resolve(Math.min(tr.doc.content.size, (vazio ? ini : ini + no.nodeSize) + 1))));
    v().dispatch(tr.scrollIntoView()); v().focus();
    return true;
  }
  /* ---------- Texto de Arquivo ---------- */
  /* v0.6.313: o arquivo tem quebra de seção: cada parte dele entra com o papel, as margens, o cabeçalho e o rodapé dela, depois do parágrafo do cursor, como no Word (a última segue o documento) */
  async function comSecoes(novo) {
    const { inserirComSecoes, secoesDaCopia, semSecoes } = await import('./colarSecoes.js'), view = v(), $f = view.state.selection.$from, l = []; secoesDaCopia(novo.content, novo, false).forEach((n) => { if (!(n.type.name === 'ilhaBloco' && n.attrs.nome === 'w:sectPr')) l.push(n); });
    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, $f.end(1)))); const t = inserirComSecoes({ PM: { TextSelection }, mudarPartes: (f) => ctx.mudarPartes(f) }, view, l); if (!t) { blocosNoCursor(novo.type.create(null, semSecoes(l))); return true; } view.dispatch(t.scrollIntoView()); view.focus(); return true;
  }
  function textoDeArquivo() {
    if (!pode()) return true;
    const i = document.createElement('input'); i.type = 'file'; i.accept = ACEITA_DOC + ',text/plain'; i.setAttribute('data-texto-arquivo', '');
    i.onchange = async () => {
      const f = i.files && i.files[0]; i.remove(); if (!f) return;
      try {
        if (/\.txt$/i.test(f.name)) { const { textoDoCsv } = await import('../planilha/csv.js'), t = textoDoCsv(new Uint8Array(await f.arrayBuffer())); /* v0.6.230: também em ANSI */ const xml = t.split(/\r?\n/).map((l) => `<w:p><w:r><w:t xml:space="preserve">${l.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</w:t></w:r></w:p>`).join(''); blocosNoCursor(noDoXml(xml)); }
        else { const C = await import('./conteudo.js'), a = ctx.aoDestravar ? await ctx.aoDestravar(f) : f; if (!a) return; /* v0.6.252 */ const c = await C.conteudoDoDocx(new Uint8Array(await a.arrayBuffer()), { nome: f.name }), { juntar } = await import('./juntarDocx.js'); let j; const xml = c.corpo.blocos.filter((b) => b.nome !== 'w:sectPr').map((b) => (b.tipo === 'p' ? paragrafoXml(b) : b.bruto)).join(''), sec = /<w:sectPr\b/.test(xml) && v().state.selection.$from.depth === 1; ctx.mudarPartes((ps) => { j = juntar(ps, c.partes, xml, { secoes: !!sec }); return j.partes; }); const novo = paraPm(lerCorpo('<w:document><w:body>' + j.corpo + '</w:body></w:document>'), esquema, ctx.E ? ctx.E() : null); if (!sec || !await comSecoes(novo)) blocosNoCursor(novo); } /* v0.6.293: com as figuras, as listas, os links e os estilos dele (as figuras vinham trocadas) */
        aviso(`O texto de "${f.name}" entrou no documento.`);
      } catch (e) { aviso('Não deu para ler o arquivo: ' + erroClaro(e, 'ele está quebrado ou não é do Word.')); }
    };
    i.hidden = true; i.addEventListener('cancel', () => i.remove()); /* v0.6.216 (revisão geral): sem o "Escolher arquivo" no pé da tela quando se cancela */
    document.body.appendChild(i); i.click();
    return true;
  }
  const lerTudo = () => lerPartes();
  return {
    'inserir.campoWord': () => { if (ctx.aoJanela) ctx.aoJanela('campo', { campos: W.CAMPOS, formatos: W.FORMATOS_DATA, previa: (cod, fmt) => W.resultadoDoCampo(W.codigoDoCampo(cod, fmt), info()) }); return true; },
    'campo.inserir': (a) => { const o = json(a); return o ? inserirCampo(o) : true; },
    'tabelaDoc.formula': () => janelaFormula(),
    'formula.inserir': (a) => { const o = json(a); return o ? inserirFormula(o) : true; },
    'referencias.marcarEntrada': () => janelaEntrada(),
    'entrada.marcar': (a) => { const o = json(a); return o ? marcarEntrada(o) : true; },
    'referencias.inserirIndice': () => inserirIndice(),
    'referencias.atualizarIndiceRem': () => atualizarIndice(false),
    'partes.galeria': () => { if (ctx.aoJanela) ctx.aoJanela('partes', { ler: lerTudo, galeria: '' }); return true; },
    'partes.autotexto': () => { if (ctx.aoJanela) ctx.aoJanela('partes', { ler: lerTudo, galeria: 'AutoTexto' }); return true; },
    'partes.salvarSelecao': () => janelaSalvar(),
    'partes.salvar': (a) => { const o = json(a); return o ? salvar(o) : true; },
    'partes.inserir': (id) => inserirParte(id || ''),
    'partes.excluir': (id) => { gravarPartesRapidas(lerPartes().filter((p) => p.id !== id)); return true; },
    'inserir.textoArquivo': () => textoDeArquivo(),
  };
}
