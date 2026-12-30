/* Vértice Docs · Documento (v0.6.150, 0.7.6b): Referências › Legendas (Inserir Legenda, Índice de Ilustrações, Atualizar Tabela,
   Referência Cruzada), Inserir › Indicador e Atualizar Campos (F9), como no Word. Carrega no primeiro uso. */
import { TextSelection } from 'prosemirror-state';
import { esquema, dePm, paraPm } from './esquema.js';
import { lerCorpo } from './docx/lerDocx.js';
import { textoVisivel } from './docx/xmlBruto.js';
import * as L from './legendasXml.js';
import { titulosDoCorpo, larguraTwips } from './sumarioXml.js'; import { numerosDasNotas, opcoesDeNotas, lerNotas, formatoDeNumero } from './notasXml.js';
import * as W from './camposWord.js'; /* v0.6.152: os campos do Word e a fórmula da tabela também se atualizam no F9 */
import { gradeDaCelula } from './comandosPartes.js';

const NOME_INI = /<w:bookmarkStart\b[^>]*w:id="(\d+)"[^>]*w:name="([^"]*)"|<w:bookmarkStart\b[^>]*w:name="([^"]*)"[^>]*w:id="(\d+)"/;
const marcaDe = (bruto) => { const m = NOME_INI.exec(bruto || ''); return m ? { id: m[1] || m[4], nome: m[2] || m[3] } : null; };
const fimDe = (bruto) => (/<w:bookmarkEnd\b[^>]*w:id="(\d+)"/.exec(bruto || '') || [])[1] || null;

export function acoesLegendas({ ctx }) {
  const v = () => ctx.view;
  const aviso = (m) => { if (ctx.aoAviso) ctx.aoAviso(m); return true; };
  const pode = () => v().editable || aviso('Este documento não aceita mudanças (está protegido ou só para ver).');
  const json = (s) => { try { return JSON.parse(s); } catch { return null; } };
  const ilha = (bruto, nome) => esquema.nodes.ilhaInline.create({ bruto, nome, texto: textoVisivel(bruto) });
  const estilos = () => ctx.parte('word/styles.xml');
  const xmlTudo = () => { let s = ''; v().state.doc.descendants((n) => { if (n.attrs && n.attrs.bruto) s += n.attrs.bruto; return true; }); return s + ctx.partes().map((p) => p.texto || '').join(''); };
  const nomesUsados = () => new Set([...xmlTudo().matchAll(/w:name="([^"]*)"/g)].map((m) => m[1]));
  const blocoDaPos = (pos) => v().state.doc.resolve(Math.min(pos, v().state.doc.content.size)).index(0);
  const pagina = (pos) => (ctx.paginaDoBloco ? ctx.paginaDoBloco(blocoDaPos(pos)) : '1');

  /** os indicadores do texto: [{ nome, id, pos, texto }] (o texto entre o começo e o fim) */
  function indicadores() {
    const abertos = new Map(), out = [];
    v().state.doc.descendants((n, pos) => {
      if (n.isText) { for (const a of abertos.values()) a.texto += n.text; return false; }
      if (n.type.name === 'ilhaInline') {
        const m = marcaDe(n.attrs.bruto);
        if (m) { const r = { nome: m.nome, id: m.id, pos, texto: '' }; abertos.set(m.id, r); out.push(r); return false; }
        const f = fimDe(n.attrs.bruto);
        if (f && abertos.has(f)) { abertos.delete(f); return false; }
        if (n.attrs.texto) for (const a of abertos.values()) a.texto += n.attrs.texto;
        return false;
      }
      return true;
    });
    return out.map((x) => ({ ...x, texto: x.texto.replace(/\s+/g, ' ').trim() }));
  }

  /** v0.6.300: "acima" ou "abaixo"; em outra página, "na página 3", como o Word */
  const ondeFica = (alvo, daqui) => { const p = pagina(alvo); return p !== pagina(daqui) ? 'na página ' + p : alvo < daqui ? 'acima' : 'abaixo'; };
  /** o número da nota que vem logo depois do indicador (no formato escolhido) */
  function numeroDaNota(pos) { let k = ''; const d = v().state.doc; d.nodesBetween(pos, Math.min(d.content.size, pos + 3), (n) => { const m = !k && n.type.name === 'ilhaInline' && /<w:(foot|end)noteReference\b[^>]*?\sw:id="(-?\d+)/.exec(n.attrs.bruto || ''); if (m) k = (m[1] === 'foot' ? 'f:' : 'e:') + m[2]; return true; }); const n = k && numerosDasNotas(dePm(d, { antes: '', depois: '' })).get(k); if (!n) return ''; const o = opcoesDeNotas(ctx.partes(), k[0]); return formatoDeNumero(o.fmt, n + o.ini - 1); }

  /* ---------- Atualizar Campos (F9) ---------- */
  const infoCampos = () => { const p = W.propriedades(ctx.parte('docProps/core.xml')), n = v().state.doc.childCount; let palavras = 0; v().state.doc.descendants((x) => { if (x.isText) palavras += (x.text.match(/[\p{L}\p{N}]+/gu) || []).length; return true; }); return { ...p, agora: new Date().toISOString(), total: ctx.paginaDoBloco ? ctx.paginaDoBloco(n - 1) : '1', palavras, usuario: (ctx.autor && ctx.autor()) || '' }; };
  function atualizarCampos(silencioso = false) {
    const st = v().state, lista = [];
    st.doc.descendants((n, pos) => { if (n.type.name === 'ilhaInline' && n.attrs.nome === 'w:fldSimple') lista.push({ chave: pos, bruto: n.attrs.bruto, n }); return n.type.name !== 'ilhaInline'; });
    const nums = L.numerosSeq(lista), marcas = new Map(indicadores().map((x) => [x.nome, x]));
    const tr = st.tr; let mudou = 0;
    for (const x of lista) {
      if (/^<w:fldSimple\b[^>]*\bw:fldLock="(1|true|on)"/.test(x.bruto)) continue; /* v0.6.153: campo travado (Ctrl+F11) não muda, como no Word */
      const c = L.campoSimples(x.bruto); let novo = null;
      if (c.codigo === 'SEQ' && nums.has(x.chave)) novo = nums.get(x.chave);
      else if ((c.codigo === 'REF' || c.codigo === 'NOTEREF') && marcas.has(c.args[0])) { const a = marcas.get(c.args[0]); novo = c.args.includes('\\p') ? ondeFica(a.pos, x.chave) : c.codigo === 'NOTEREF' ? numeroDaNota(a.pos) : a.texto; } /* v0.6.300: acima e abaixo; número da nota */
      else if (c.codigo === 'PAGEREF' && marcas.has(c.args[0])) novo = pagina(marcas.get(c.args[0]).pos);
      else if (c.codigo.startsWith('=')) { const f = W.lerFormula(c.instr), g = gradeDaCelula(st, x.chave); if (f && g) novo = W.formatarNumero(W.avaliarFormula(f.formula, g.grade, g.l, g.c), f.fmt); }
      else if (c.codigo !== 'PAGE') { const r = W.resultadoDoCampo(c.instr, infoCampos()); if (r != null) novo = r; }
      if (novo == null || novo === x.n.attrs.texto) continue;
      const b = L.comResultado(x.bruto, novo);
      tr.setNodeMarkup(x.chave, null, { ...x.n.attrs, bruto: b, texto: textoVisivel(b) }); mudou++;
    }
    if (mudou) v().dispatch(tr);
    if (!silencioso && !mudou) aviso('Os campos já estão atualizados.');
    return true;
  }

  /* ---------- Legenda ---------- */
  function sugestaoDeRotulo() {
    const { $from } = v().state.selection;
    if ($from.depth > 1) return 'Tabela';
    const p = $from.parent;
    let img = false; p.forEach((n) => { if (n.type.name === 'ilhaInline' && /<w:drawing\b|<w:pict\b/.test(n.attrs.bruto)) img = true; });
    return img ? 'Figura' : 'Figura';
  }
  function janelaLegenda() {
    if (ctx.aoJanela) ctx.aoJanela('legenda', { rotulos: L.ROTULOS, rotulo: sugestaoDeRotulo(), posicao: 'abaixo' });
    return true;
  }
  function inserirLegenda(o) {
    if (!pode()) return true;
    const rot = String(o.rotulo || 'Figura').trim().slice(0, 30) || 'Figura';
    const e = L.comEstiloLegenda(estilos()); if (e.xml !== estilos()) ctx.mudarParte('word/styles.xml', e.xml);
    const st = v().state, $f = st.selection.$from, idx = $f.index(0), no = st.doc.child(idx);
    let ini = 0; for (let i = 0; i < idx; i++) ini += st.doc.child(i).nodeSize;
    const lugar = o.posicao === 'acima' ? ini : ini + no.nodeSize;
    const xml = L.legendaXml({ rotulo: rot, numero: 1, texto: o.texto, estilo: e.id, marca: L.nomeRef(nomesUsados()), idMarca: L.maiorId(xmlTudo()) + 1, semRotulo: !!o.semRotulo });
    const tr = st.tr.insert(lugar, noDoXml(xml));
    tr.setSelection(TextSelection.near(tr.doc.resolve(lugar + 1)));
    v().dispatch(tr.scrollIntoView());
    atualizarCampos(true);
    v().focus();
    return true;
  }
  /** o nó do editor a partir do XML de um parágrafo (o mesmo caminho de abrir um Word) */
  const noDoXml = (xml) => paraPm(lerCorpo('<w:document><w:body>' + xml + '</w:body></w:document>')).firstChild;

  /* ---------- Índice de Ilustrações ---------- */
  function legendas(rotulo) {
    const out = [], doc = v().state.doc;
    let pos = 0;
    doc.forEach((n, p, i) => {
      if (n.type.name === 'paragrafo') {
        const b = dePm(esquema.nodes.doc.create(null, [n]), { antes: '', depois: '' }).blocos[0];
        const l = L.legendaDoParagrafo(b.itens);
        if (l && (!rotulo || l.rotulo.toLowerCase() === rotulo.toLowerCase())) out.push({ ...l, pagina: ctx.paginaDoBloco ? ctx.paginaDoBloco(i) : '1', pos: p });
      }
      pos = p;
    });
    return out;
  }
  const indices = () => { const out = []; v().state.doc.forEach((n, pos) => { if (n.type.name === 'ilhaBloco' && n.attrs.nome === 'w:sdt' && L.ehIndiceIlustracoes(n.attrs.bruto)) out.push({ n, pos }); }); return out; };
  function montarIndice(o) {
    const e = L.comEstiloIndice(estilos()); if (e.xml !== estilos()) ctx.mudarParte('word/styles.xml', e.xml);
    const twips = larguraTwips(ctx.geometria && ctx.geometria.pag ? ctx.geometria.pag : { largura: 595.3, esq: 85, dir: 85 });
    return L.indiceXml(legendas(o.rotulo).map((l) => ({ texto: l.texto, marca: l.marca, pagina: l.pagina })), o, e.id, twips, Date.now());
  }
  function inserirIndice(o) {
    if (!pode()) return true;
    const st = v().state, idx = st.selection.$from.index(0), no = st.doc.child(idx);
    let ini = 0; for (let i = 0; i < idx; i++) ini += st.doc.child(i).nodeSize;
    const vazio = no.type.name === 'paragrafo' && no.childCount === 0;
    const xml = montarIndice(o), bloco = esquema.nodes.ilhaBloco.create({ bruto: xml, nome: 'w:sdt', texto: textoVisivel(xml) });
    v().dispatch(st.tr.replaceWith(vazio ? ini : ini + no.nodeSize, vazio ? ini + no.nodeSize : ini + no.nodeSize, bloco).scrollIntoView());
    atualizarIndice(true);
    return true;
  }
  function atualizarIndice(silencioso = false) {
    const l = indices();
    if (!l.length) return silencioso || aviso('Este documento ainda não tem índice de ilustrações. Use Inserir Índice de Ilustrações.');
    atualizarCampos(true);
    for (let volta = 0; volta < 2; volta++) for (const x of indices().reverse()) {
      const atual = v().state.doc.nodeAt(x.pos), o = { rotulo: L.rotuloDoIndice(atual.attrs.bruto), lider: (/w:leader="(\w+)"/.exec(atual.attrs.bruto) || [])[1] || (/<w:tabs>/.test(atual.attrs.bruto) ? 'none' : 'dot'), numeros: !/Nenhuma entrada/.test(atual.attrs.bruto) || /<w:tabs>/.test(atual.attrs.bruto), links: true };
      const novo = montarIndice(o);
      if (novo.replace(/w:id w:val="\d+"/, '') !== atual.attrs.bruto.replace(/w:id w:val="\d+"/, '')) v().dispatch(v().state.tr.setNodeMarkup(x.pos, null, { ...atual.attrs, bruto: novo, texto: textoVisivel(novo) }));
    }
    return true;
  }

  /* ---------- Indicador ---------- */
  const visiveis = () => indicadores().filter((x) => !x.nome.startsWith('_'));
  function janelaIndicador() {
    const s = v().state.selection, sugestao = s.empty ? '' : L.limparNome(v().state.doc.textBetween(s.from, s.to, ' ', ''));
    if (ctx.aoJanela) ctx.aoJanela('indicador', { lista: visiveis().map((x) => ({ nome: x.nome, texto: x.texto, pagina: pagina(x.pos) })), sugestao });
    return true;
  }
  function adicionarIndicador(nome) {
    if (!pode()) return true;
    const n = L.limparNome(nome);
    if (!L.nomeValido(n)) return aviso('O nome do indicador começa com uma letra e não tem espaço (até 40 letras, números ou _).');
    const ja = indicadores().find((x) => x.nome.toLowerCase() === n.toLowerCase());
    let tr = v().state.tr;
    if (ja) { /* como o Word: o mesmo nome passa para o lugar novo */
      const tira = []; v().state.doc.descendants((x, pos) => { if (x.type.name === 'ilhaInline' && ((marcaDe(x.attrs.bruto) || {}).id === ja.id || fimDe(x.attrs.bruto) === ja.id)) tira.push({ pos, t: x.nodeSize }); return x.type.name !== 'ilhaInline'; });
      for (const t of tira.reverse()) tr.delete(t.pos, t.pos + t.t);
    }
    const { from, to } = tr.selection, $f = tr.doc.resolve(from);
    if (!$f.parent.inlineContent) return aviso('Ponha o cursor no texto para criar o indicador.');
    const id = L.maiorId(xmlTudo()) + 1;
    tr = tr.insert(to, ilha(L.marcaFim(id), 'w:bookmarkEnd')).insert(from, ilha(L.marcaIni(id, n), 'w:bookmarkStart'));
    v().dispatch(tr);
    if (ctx.aoAviso) ctx.aoAviso(`Indicador "${n}" ${ja ? 'mudou de lugar' : 'criado'}.`);
    return true;
  }
  function irIndicador(nome) {
    const x = indicadores().find((i) => i.nome === nome);
    if (!x) return aviso('Este indicador não está mais no documento.');
    v().dispatch(v().state.tr.setSelection(TextSelection.near(v().state.doc.resolve(x.pos + 1))).scrollIntoView());
    v().focus();
    return true;
  }
  function excluirIndicador(nome) {
    if (!pode()) return true;
    const x = indicadores().find((i) => i.nome === nome); if (!x) return true;
    const tr = v().state.tr, tira = [];
    v().state.doc.descendants((n, pos) => { if (n.type.name === 'ilhaInline' && ((marcaDe(n.attrs.bruto) || {}).id === x.id || fimDe(n.attrs.bruto) === x.id)) tira.push({ pos, t: n.nodeSize }); return n.type.name !== 'ilhaInline'; });
    for (const t of tira.reverse()) tr.delete(t.pos, t.pos + t.t);
    v().dispatch(tr);
    return true;
  }

  /* ---------- Referência Cruzada ---------- */
  function itensDaReferencia() {
    const corpo = dePm(v().state.doc, { antes: '', depois: '' });
    const tit = titulosDoCorpo(corpo, estilos()).map((t) => ({ chave: 't:' + t.bloco, texto: t.texto, nivel: t.nivel }));
    const ind = visiveis().map((x) => ({ chave: 'i:' + x.nome, texto: x.nome }));
    const leg = legendas('').map((l) => ({ chave: 'l:' + l.marca, texto: l.texto, rotulo: l.rotulo }));
    const nums = numerosDasNotas(corpo), notas = (t) => { const o = opcoesDeNotas(ctx.partes(), t), tx = new Map(lerNotas(ctx.partes(), t).map((n) => [n.id, n.texto])); return [...nums].filter(([k]) => k[0] === t).map(([k, n]) => ({ chave: 'n:' + k, texto: formatoDeNumero(o.fmt, n + o.ini - 1) + ' ' + (tx.get(k.slice(2)) || '').replace(/\s+/g, ' ').slice(0, 90) })); }; /* v0.6.300 */
    return { titulos: tit, indicadores: ind, legendas: leg, notasRodape: notas('f'), notasFim: notas('e') };
  }
  function janelaReferencia() {
    if (ctx.aoJanela) ctx.aoJanela('referenciaCruzada', { ...itensDaReferencia(), rotulos: [...new Set([...L.ROTULOS, ...legendas('').map((l) => l.rotulo)])] });
    return true;
  }
  /** a marca (indicador) para onde a referência aponta; o título ganha um _Ref… quando ainda não tem */
  function marcaDoAlvo(chave) {
    if (chave.startsWith('i:') || chave.startsWith('l:')) return chave.slice(2);
    if (chave.startsWith('n:')) { /* a nota: o indicador fica em volta do número dela */
      const re = new RegExp(`<w:${chave[2] === 'f' ? 'foot' : 'end'}noteReference\\b[^>]*?\\sw:id="${chave.slice(4)}"`); let onde = -1; v().state.doc.descendants((n, pos) => { if (onde < 0 && n.type.name === 'ilhaInline' && re.test(n.attrs.bruto)) onde = pos; return onde < 0; }); if (onde < 0) return '';
      const $p = v().state.doc.resolve(onde), antes = $p.nodeBefore && $p.nodeBefore.type.name === 'ilhaInline' && marcaDe($p.nodeBefore.attrs.bruto); if (antes && /^_Ref/.test(antes.nome)) return antes.nome;
      const nome = L.nomeRef(nomesUsados()), id = L.maiorId(xmlTudo()) + 1; v().dispatch(v().state.tr.insert(onde + 1, ilha(L.marcaFim(id), 'w:bookmarkEnd')).insert(onde, ilha(L.marcaIni(id, nome), 'w:bookmarkStart')).setMeta('addToHistory', false)); return nome;
    }
    const bloco = Number(chave.slice(2)); let ini = 0; const doc = v().state.doc;
    for (let i = 0; i < bloco; i++) ini += doc.child(i).nodeSize;
    const p = doc.child(bloco);
    let ja = ''; p.forEach((n) => { const m = n.type.name === 'ilhaInline' && marcaDe(n.attrs.bruto); if (m && /^_(Ref|Toc)/.test(m.nome) && !ja) ja = m.nome; });
    if (ja) return ja;
    const nome = L.nomeRef(nomesUsados()), id = L.maiorId(xmlTudo()) + 1;
    v().dispatch(v().state.tr.insert(ini + p.nodeSize - 1, ilha(L.marcaFim(id), 'w:bookmarkEnd')).insert(ini + 1, ilha(L.marcaIni(id, nome), 'w:bookmarkStart')).setMeta('addToHistory', false));
    return nome;
  }
  function inserirReferencia(o) {
    if (!pode()) return true;
    if (!o || !o.alvo) return aviso('Escolha para qual item a referência aponta.');
    const marca = marcaDoAlvo(o.alvo), nota = o.alvo.startsWith('n:'), marcas = new Map(indicadores().map((x) => [x.nome, x])), alvo = marcas.get(marca);
    const pagina0 = alvo ? pagina(alvo.pos) : '1';
    if (!alvo) return aviso('Não achei esse item no documento.');
    const st = v().state, xml = L.refXml(marca, o.como === 'pagina' ? 'PAGEREF' : nota ? 'NOTEREF' : 'REF', o.como === 'pagina' ? pagina0 : o.como === 'posicao' ? ondeFica(alvo.pos, st.selection.from) : nota ? numeroDaNota(alvo.pos) : alvo.texto, o.link !== false, o.como === 'posicao' ? ' \\p' : nota && o.como === 'sobrescrito' ? ' \\f' : '');
    v().dispatch(st.tr.replaceSelectionWith(ilha(xml, 'w:fldSimple'), true).scrollIntoView());
    v().focus();
    return true;
  }

  return {
    'referencias.legenda': () => janelaLegenda(),
    'referencias.aplicarLegenda': (a) => { const o = json(a); return o ? inserirLegenda(o) : true; },
    'referencias.indiceIlustracoes': () => { if (ctx.aoJanela) ctx.aoJanela('indiceIlustracoes', { rotulos: [...new Set([...L.ROTULOS, ...legendas('').map((l) => l.rotulo)])], rotulo: (legendas('')[0] || {}).rotulo || 'Figura', lider: 'dot', numeros: true, links: true }); return true; },
    'referencias.aplicarIndice': (a) => { const o = json(a); return o ? inserirIndice(o) : true; },
    'referencias.atualizarIndice': () => atualizarIndice(false),
    'referencias.atualizarCampos': () => atualizarCampos(false),
    'referencias.referenciaCruzada': () => janelaReferencia(),
    'referencias.aplicarReferencia': (a) => { const o = json(a); return o ? inserirReferencia(o) : true; },
    'inserir.indicador': () => janelaIndicador(),
    'indicador.adicionar': (n) => adicionarIndicador(n || ''),
    'indicador.ir': (n) => irIndicador(n || ''),
    'indicador.excluir': (n) => excluirIndicador(n || ''),
  };
}
