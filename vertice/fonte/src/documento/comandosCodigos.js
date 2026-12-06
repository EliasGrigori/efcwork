/* Vértice Docs · Documento (v0.6.153, 0.7.6e): os códigos de campo e o Índice de Autoridades, como no Word. Carrega no primeiro uso.
   Alt+F9 mostra ou esconde os códigos de todos os campos; Shift+F9 só o do cursor; Ctrl+Shift+F9 desvincula (o campo vira texto comum);
   Ctrl+F11 trava (o F9 não muda mais) e Ctrl+Shift+F11 destrava; F11 e Shift+F11 vão ao próximo campo e ao anterior; Editar Campo
   troca o código. Referências › Índice de Autoridades: Marcar Citação, Inserir Índice de Autoridades e Atualizar Tabela. */
import { TextSelection, NodeSelection } from 'prosemirror-state';
import { esquema, paraPm } from './esquema.js';
import { lerCorpo } from './docx/lerDocx.js';
import { escapar, textoVisivel } from './docx/xmlBruto.js';
import { CHAVE_CODIGOS, camposDoDoc, campoNoCursor, codigosLigados, comTrava, ehEscondido } from './camposCodigo.js';
import * as A from './autoridadesXml.js';
import { larguraTwips } from './sumarioXml.js';

export function acoesCodigos({ ctx }) {
  const v = () => ctx.view;
  const aviso = (m) => { if (ctx.aoAviso) ctx.aoAviso(m); return true; };
  const pode = () => v().editable || aviso('Este documento não aceita mudanças (está protegido ou só para ver).');
  const json = (s) => { try { return JSON.parse(s); } catch { return null; } };
  const ilha = (bruto, nome = 'w:r') => esquema.nodes.ilhaInline.create({ bruto, nome, texto: textoVisivel(bruto) });
  const blocoDaPos = (pos) => v().state.doc.resolve(Math.min(pos, v().state.doc.content.size)).index(0);
  const pagina = (pos) => (ctx.paginaDoBloco ? ctx.paginaDoBloco(blocoDaPos(pos)) : '1');

  /** os campos que a ação pega: os da seleção ou o do cursor (os de fora; o de dentro vai junto) */
  function escolhidos() {
    const { from, to, empty } = v().state.selection, todos = camposDoDoc(v().state.doc);
    if (empty) { const c = campoNoCursor(v().state.doc, from); return c ? [c] : []; }
    const l = todos.filter((c) => c.fim > from && c.ini < to);
    const min = Math.min(...l.map((c) => c.nivel));
    return l.filter((c) => c.nivel === min);
  }

  /* ---------- mostrar os códigos ---------- */
  function alternarTodos() { v().dispatch(v().state.tr.setMeta(CHAVE_CODIGOS, { todos: !codigosLigados(v().state) }).setMeta('addToHistory', false)); v().focus(); return true; }
  function alternarAqui() {
    const l = escolhidos();
    if (!l.length) return alternarTodos(); /* como o Word: fora de um campo, o Shift+F9 troca todos */
    for (const c of l) v().dispatch(v().state.tr.setMeta(CHAVE_CODIGOS, { trocar: c.ini }).setMeta('addToHistory', false));
    v().focus(); return true;
  }

  /* ---------- ir de campo em campo ---------- */
  function irCampo(dir) {
    const marcas = v().dom.classList.contains('dc-marcas');
    const l = camposDoDoc(v().state.doc).filter((c) => c.nivel === 0 && (marcas || !ehEscondido(c.instr)));
    if (!l.length) return aviso('Este documento não tem campos.');
    const { from, to } = v().state.selection;
    const c = dir > 0 ? (l.find((x) => x.ini >= to) || l.find((x) => x.ini > from) || l[0]) : ([...l].reverse().find((x) => x.fim <= from) || l[l.length - 1]);
    const tr = v().state.tr, sel = c.tipo === 'simples' ? NodeSelection.create(tr.doc, c.ini) : TextSelection.create(tr.doc, c.ini, c.fim);
    v().dispatch(tr.setSelection(sel).scrollIntoView()); v().focus();
    return true;
  }

  /* ---------- travar e desvincular ---------- */
  function travar(sim) {
    if (!pode()) return true;
    const l = escolhidos(); if (!l.length) return aviso('Ponha o cursor num campo (ou escolha o texto com os campos).');
    const tr = v().state.tr;
    for (const c of l) { const n = tr.doc.nodeAt(c.ini); if (n && n.attrs.bruto) { const b = comTrava(n.attrs.bruto, sim); if (b !== n.attrs.bruto) tr.setNodeMarkup(c.ini, null, { ...n.attrs, bruto: b }); } }
    if (tr.docChanged) v().dispatch(tr);
    return aviso(sim ? (l.length > 1 ? `${l.length} campos travados: o F9 não muda mais o resultado.` : 'Campo travado: o F9 não muda mais o resultado.') : 'Campo destravado: volta a se atualizar com o F9.');
  }
  /** o resultado de um campo simples como texto do editor (com o formato de cada trecho) */
  const resultadoPm = (bruto) => { const m = /^<w:fldSimple\b[^>]*>([\s\S]*)<\/w:fldSimple>$/.exec(bruto); return m && m[1].trim() ? paraPm(lerCorpo(`<w:document><w:body><w:p>${m[1]}</w:p></w:body></w:document>`)).firstChild.content : null; };
  function desvincular() {
    if (!pode()) return true;
    const l = escolhidos(); if (!l.length) return aviso('Ponha o cursor num campo (ou escolha o texto com os campos).');
    const tr = v().state.tr;
    for (const c of [...l].sort((a, b) => b.ini - a.ini)) {
      if (c.tipo === 'simples') { const n = tr.doc.nodeAt(c.ini), r = resultadoPm(n.attrs.bruto); if (r) tr.replaceWith(c.ini, c.fim, r); else tr.delete(c.ini, c.fim); continue; }
      /* composto: tira o começo, o código e o fim; o resultado fica (os campos de dentro do resultado também viram texto) */
      const tira = [];
      tr.doc.nodesBetween(c.ini, c.fim, (n, p) => { if (n.type.name === 'ilhaInline' && p >= c.ini && p < c.fim && (p < c.sep || /<w:fldChar\b|<w:instrText\b/.test(n.attrs.bruto))) tira.push([p, p + n.nodeSize]); return true; });
      for (const [a, b] of tira.reverse()) tr.delete(a, b);
    }
    v().dispatch(tr.scrollIntoView());
    return aviso(l.length > 1 ? `${l.length} campos viraram texto comum.` : 'O campo virou texto comum.');
  }

  /* ---------- Editar Campo ---------- */
  function janelaEditar() {
    const [c] = escolhidos(); if (!c) return aviso('Ponha o cursor num campo para editar o código.');
    if (ctx.aoJanela) ctx.aoJanela('editarCampo', { codigo: c.instr, travado: c.travado, ini: c.ini });
    return true;
  }
  function aplicarEdicao(o) {
    if (!pode() || !o) return true;
    const cod = String(o.codigo || '').replace(/[{}]/g, '').trim(); if (!cod) return aviso('Escreva o código do campo.');
    const c = camposDoDoc(v().state.doc).find((x) => x.ini === o.ini); if (!c) return aviso('O campo não está mais no documento.');
    const tr = v().state.tr, n = tr.doc.nodeAt(c.ini);
    if (c.tipo === 'simples') { const b = n.attrs.bruto.replace(/(^<w:fldSimple\b[^>]*\sw:instr=")[^"]*"/, `$1 ${escapar(cod).replace(/"/g, '&quot;')} "`); tr.setNodeMarkup(c.ini, null, { ...n.attrs, bruto: b, texto: textoVisivel(b) }); }
    else {
      const ini = `<w:r><w:fldChar w:fldCharType="begin"${c.travado ? ' w:fldLock="1"' : ''}/></w:r><w:r><w:instrText xml:space="preserve"> ${escapar(cod)} </w:instrText></w:r>` + (c.sep < c.fim ? '<w:r><w:fldChar w:fldCharType="separate"/></w:r>' : '<w:r><w:fldChar w:fldCharType="end"/></w:r>');
      const ate = c.sep < c.fim ? c.sep : c.fim;
      const tira = []; tr.doc.nodesBetween(c.ini, ate, (x, p) => { if (x.type.name === 'ilhaInline' && p >= c.ini && p < ate) tira.push([p, p + x.nodeSize]); return true; });
      for (const [a, b] of tira.reverse()) tr.delete(a, b);
      tr.insert(c.ini, ilha(ini));
    }
    v().dispatch(tr);
    if (ctx.aoAtalho) ctx.aoAtalho('referencias.atualizarCampos');
    v().focus();
    return true;
  }

  /* ---------- Índice de Autoridades ---------- */
  const marcasTA = () => camposDoDoc(v().state.doc).filter((c) => /^TA\b/i.test(c.instr)).map((c) => ({ instr: c.instr, pagina: pagina(c.ini), ini: c.ini, fim: c.fim }));
  function janelaMarcar() {
    const s = v().state.selection, texto = s.empty ? '' : v().state.doc.textBetween(s.from, s.to, ' ', '').replace(/\s+/g, ' ').trim().slice(0, 250);
    if (ctx.aoJanela) ctx.aoJanela('marcarCitacao', { longa: texto, curta: texto, categoria: 1, categorias: A.CATEGORIAS, curtas: A.curtasDoTexto(marcasTA()) });
    return true;
  }
  /** onde está cada vez que o texto aparece: [{ de, ate }] (dentro de um mesmo parágrafo, sem atravessar campos) */
  function ocorrencias(alvo) {
    if (!alvo) return [];
    const out = [];
    v().state.doc.descendants((n, pos) => {
      if (!n.isTextblock) return true;
      const segs = []; let txt = '';
      n.forEach((f, off) => { if (f.isText) { segs.push({ i: txt.length, p: pos + 1 + off }); txt += f.text; } else { segs.push({ i: txt.length, p: -1 }); txt += '\u0000'; } });
      let k = txt.indexOf(alvo);
      while (k >= 0) {
        const seg = [...segs].reverse().find((s) => s.i <= k);
        if (seg && seg.p >= 0 && !txt.slice(k, k + alvo.length).includes('\u0000')) out.push({ de: seg.p + (k - seg.i), ate: seg.p + (k - seg.i) + alvo.length });
        k = txt.indexOf(alvo, k + alvo.length);
      }
      return false;
    });
    return out;
  }
  function marcar(o) {
    if (!pode() || !o) return true;
    const longa = String(o.longa || '').trim(), curta = String(o.curta || '').trim() || longa;
    if (!longa && !curta) return aviso('Escreva a citação (ou escolha o texto antes).');
    const chave = (A.lerTA(A.codigoTA({ longa: longa || curta })) || {}).longa || '';
    let ja = marcasTA().some((m) => { const c = A.lerTA(m.instr); return c && c.longa && c.longa.toLowerCase() === chave.toLowerCase(); });
    const st = v().state, { to, empty } = st.selection, poe = []; /* [{ p, xml }]: tudo medido no texto de agora e posto de trás para a frente */
    const temTA = (p) => { const x = st.doc.nodeAt(p); return !!(x && x.type.name === 'ilhaInline' && /<w:instrText[^>]*>\s*TA\b/.test(x.attrs.bruto)); };
    const completa = () => { const x = A.taXml(ja ? { curta } : { longa, curta, categoria: o.categoria }); ja = true; return x; };
    if (!empty || !o.todas) poe.push({ p: to, xml: completa() });
    if (o.todas) {
      const lugares = [...new Map([...ocorrencias(curta), ...(longa && longa !== curta ? ocorrencias(longa) : [])].map((x) => [x.ate, x])).values()].sort((a, b) => a.ate - b.ate);
      for (const x of lugares) { if (temTA(x.ate) || (!empty && x.ate === to)) continue; poe.push({ p: x.ate, xml: ja ? A.taXml({ curta }) : completa() }); }
    }
    if (!poe.length) return aviso('A citação já está marcada em todos os lugares.');
    const tr = st.tr;
    for (const x of poe.sort((a, b) => b.p - a.p)) tr.insert(x.p, ilha(x.xml));
    v().dispatch(tr);
    return aviso(poe.length > 1 ? `Citação marcada ${poe.length} vezes. Use Inserir Índice de Autoridades para montar a lista.` : 'Citação marcada. A marca fica escondida (aparece com Mostrar Tudo).');
  }
  const indices = () => { const out = []; v().state.doc.forEach((n, pos) => { if (n.type.name === 'ilhaBloco' && A.ehIndiceAutoridades(n.attrs.bruto)) out.push({ n, pos }); }); return out; };
  function montar(o, semente) {
    const e = A.comEstilosAutoridades(ctx.parte('word/styles.xml')); if (e.xml !== ctx.parte('word/styles.xml')) ctx.mudarParte('word/styles.xml', e.xml);
    const tw = larguraTwips(ctx.geometria && ctx.geometria.pag ? ctx.geometria.pag : { largura: 595.3, esq: 85, dir: 85 });
    return A.indiceAutoridadesXml(A.citacoesDoTexto(marcasTA()), o, e, tw, semente);
  }
  function janelaIndice() {
    const usadas = [...new Set(A.citacoesDoTexto(marcasTA()).map((x) => x.categoria))];
    if (ctx.aoJanela) ctx.aoJanela('indiceAutoridades', { categorias: A.CATEGORIAS, usadas, categoria: 0, passim: true, lider: 'dot' });
    return true;
  }
  function inserirIndice(o) {
    if (!pode() || !o) return true;
    const st = v().state, idx = st.selection.$from.index(0), no = st.doc.child(idx);
    let ini = 0; for (let i = 0; i < idx; i++) ini += st.doc.child(i).nodeSize;
    const vazio = no.type.name === 'paragrafo' && no.childCount === 0, xml = montar(o, Date.now());
    v().dispatch(st.tr.replaceWith(vazio ? ini : ini + no.nodeSize, ini + no.nodeSize, esquema.nodes.ilhaBloco.create({ bruto: xml, nome: 'w:sdt', texto: textoVisivel(xml) })).scrollIntoView());
    atualizarIndice(true);
    return true;
  }
  function atualizarIndice(silencioso) {
    if (!indices().length) return silencioso || aviso('Este documento ainda não tem índice de autoridades. Use Inserir Índice de Autoridades.');
    for (let volta = 0; volta < 2; volta++) for (const x of indices().reverse()) {
      const atual = v().state.doc.nodeAt(x.pos), semente = Number((/<w:id w:val="(\d+)"/.exec(atual.attrs.bruto) || [])[1]) || 1;
      const novo = montar(A.opcoesDoIndice(atual.attrs.bruto), semente - 700000);
      if (novo !== atual.attrs.bruto) v().dispatch(v().state.tr.setNodeMarkup(x.pos, null, { ...atual.attrs, bruto: novo, texto: textoVisivel(novo) }));
    }
    return true;
  }

  return {
    'campos.alternarTodos': () => alternarTodos(),
    'campos.alternar': () => alternarAqui(),
    'campos.proximo': () => irCampo(1),
    'campos.anterior': () => irCampo(-1),
    'campos.travar': () => travar(true),
    'campos.destravar': () => travar(false),
    'campos.desvincular': () => desvincular(),
    'campos.editar': () => janelaEditar(),
    'campos.aplicarEdicao': (a) => aplicarEdicao(json(a)),
    'referencias.marcarCitacao': () => janelaMarcar(),
    'citacaoTA.marcar': (a) => marcar(json(a)),
    'referencias.indiceAutoridades': () => janelaIndice(),
    'autoridades.inserir': (a) => inserirIndice(json(a)),
    'referencias.atualizarAutoridades': () => atualizarIndice(false),
  };
}
