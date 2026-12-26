/* Vértice Docs · Documento (v0.6.162 a v0.6.164, 0.7.9): os comandos da aba Correspondências (Mala Direta), como no Word.
   Os destinatários ficam no documento (conteudo.mala); quem chama passa o api do Documento (editor, gravar, janelas, avisos).
   Carrega só quando usa. */
import { esquema } from './esquema.js';
import { textoVisivel } from './docx/xmlBruto.js';
import { paragrafoXml } from './docx/gravarDocx.js';
import { lerCorpo } from './docx/lerDocx.js';
import * as M from './malaDireta.js';
import { Decoration } from 'prosemirror-view'; import { criarDecos } from './decoRapida.js';
import { camposDoDoc } from './camposCodigo.js';
import { primeiraEtiqueta, tabelaEtiquetas, comProximo, ETIQUETAS, ETIQUETA_PADRAO } from './malaEtiquetas.js';

export const temLista = (m) => !!(m && m.campos && m.campos.length);
const RE_CAMPO = /MERGEFIELD|ADDRESSBLOCK|GREETINGLINE|MERGEREC|MERGESEQ|w:instr=" (?:IF|NEXT|NEXTIF|SKIPIF|FILLIN|ASK|SET)\b|<w:instrText\b[^>]*>\s*(?:IF|NEXTIF|SKIPIF)\b/;
/** o XML do pedaço [de, ate) do texto (ilhas com o bruto delas e o texto como runs), para avaliar um campo composto */
function xmlDoTrecho(doc, de, ate) {
  let x = '';
  doc.nodesBetween(de, ate, (n, pos) => {
    if (n.isText) { const a = Math.max(de, pos), b = Math.min(ate, pos + n.nodeSize); const m = n.marks.find((k) => k.type.name === 'formato'); x += `<w:r>${m ? m.attrs.rPr : ''}<w:t xml:space="preserve">${escaparTexto(n.text.slice(a - pos, b - pos))}</w:t></w:r>`; return false; }
    if (n.type.name === 'ilhaInline') { if (pos >= de && pos < ate) x += n.attrs.bruto || ''; return false; }
    return true;
  });
  return x;
}
const escaparTexto = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const textoDosRuns = (xml) => (xml.match(/<w:t[^>]*>[^<]*<\/w:t>|<w:br\/>/g) || []).map((t) => (t === '<w:br/>' ? ' ' : t.replace(/<[^>]+>/g, ''))).join('').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
/** Visualizar Resultados: os campos mostram o registro de agora (ou os «Nomes», se desligado). Não entra no Desfazer.
    Vale para o campo numa ilha só (o que o Vértice põe) e para o composto espalhado no texto (o que vem do Word). */
export function aplicarPrevia(ed, mala) {
  if (!ed) return;
  const v = ed.view, doc = v.state.doc, regs = M.registrosAtivos(mala || {});
  const ver = !!(mala && mala.ver && regs.length);
  const cx = ver ? M.contexto(mala, regs, Math.min(regs.length, Math.max(1, mala.registro || 1)) - 1) : { marcadores: true };
  const trocas = [];
  for (const c of camposDoDoc(doc)) {
    if (c.nivel > 0) continue;
    const um = c.fim - c.ini === 1 && doc.nodeAt(c.ini);
    if (um) {
      const b = um.attrs.bruto || ''; if (!RE_CAMPO.test(b)) continue;
      const nb = M.previaDaIlha(b, cx); if (nb !== b) trocas.push({ ilha: true, pos: c.ini, n: um, nb });
      continue;
    }
    if (!M.ehDaMala(c.instr)) continue;
    const txt = textoDosRuns(M.avaliarPedaco(xmlDoTrecho(doc, c.ini, c.fim), cx, 'mesclar'));
    const fimRes = c.fim - 1, de = Math.min(c.sep, fimRes);
    let marcas = null; doc.nodesBetween(de, fimRes, (n) => { if (!marcas && n.isText) marcas = n.marks; return !marcas; });
    if (doc.textBetween(de, fimRes, '', '') !== txt) trocas.push({ de, ate: fimRes, txt, marcas: marcas || [] });
  }
  if (!trocas.length) return;
  const tr = v.state.tr;
  for (const t of trocas.reverse()) {
    if (t.ilha) tr.setNodeMarkup(t.pos, null, { ...t.n.attrs, bruto: t.nb, texto: textoVisivel(t.nb) });
    else if (t.txt) tr.replaceWith(t.de, t.ate, esquema.text(t.txt, t.marcas)); else tr.delete(t.de, t.ate);
  }
  v.dispatch(tr.setMeta('addToHistory', false));
}
/** Realçar Campos de Mesclagem: os campos da mala ficam com fundo cinza (enfeite da tela, não muda o documento) */
export function ligarRealce(ed, sim) {
  if (!ed) return;
  if (!sim) { ed.view.setProps({ decorations: undefined }); return; }
  let cache = { doc: null, set: null };
  ed.view.setProps({ decorations: (st) => {
    if (cache.doc === st.doc) return cache.set;
    const ds = [];
    for (const c of camposDoDoc(st.doc)) {
      if (c.nivel > 0) continue;
      const um = c.fim - c.ini === 1 && st.doc.nodeAt(c.ini);
      if (um ? !RE_CAMPO.test(um.attrs.bruto || '') : !M.ehDaMala(c.instr)) continue;
      st.doc.nodesBetween(c.ini, c.fim, (n, p) => { if (n.isInline && p >= c.ini && p < c.fim) ds.push(n.isText ? Decoration.inline(p, p + n.nodeSize, { class: 'dc-mm-campo' }) : Decoration.node(p, p + n.nodeSize, { class: 'dc-mm-campo' })); return true; });
    }
    cache = { doc: st.doc, set: criarDecos(st.doc, ds) };
    return cache.set;
  } });
}
/** o XML do corpo em blocos e o w:sectPr do fim (para mesclar) */
export function blocosDoCorpo(corpo) {
  const blocos = corpo.blocos.map((b) => (b.tipo === 'p' ? paragrafoXml(b) : b.bruto));
  let sect = '';
  if (blocos.length && /^<w:sectPr\b/.test(blocos[blocos.length - 1])) sect = blocos.pop();
  return { blocos, sect };
}
/** Concluir e Mesclar: o conteúdo do documento novo com uma carta por registro */
export function conteudoMesclado(ed, mala, opcoes) {
  const corpo = ed.corpo(), { blocos, sect } = blocosDoCorpo(corpo);
  /* os campos voltam ao código antes (a prévia pode estar ligada) */
  const r = M.mesclarXml(blocos.map((b) => M.avaliarBloco(b, { marcadores: true }, 'previa')), sect, mala, opcoes);
  if (!r.n) return { r, conteudo: null };
  return { r, conteudo: { v: 1, partes: ed.partes(), corpo: lerCorpo(corpo.antes + r.xml + sect + corpo.depois) } };
}
/** imprime (ou salva em PDF pela janela de imprimir) um conteúdo montado fora da tela */
export async function imprimirConteudo(conteudo, titulo) {
  const m = await import('./editor.js');
  await Promise.all([m.prepararFormas(conteudo), import('./fontesDoc.js').then((F) => F.prepararFontes(conteudo))]);
  const fora = document.createElement('div');
  fora.style.cssText = 'position:fixed;left:-30000px;top:0;width:1000px;visibility:hidden;pointer-events:none';
  const alvo = document.createElement('div'); fora.appendChild(alvo); document.body.appendChild(fora);
  let e = null;
  try {
    await new Promise((ok) => { const t = setTimeout(ok, 6000); e = m.criarEditor(alvo, conteudo, { aoMudar: () => {}, podeEditar: () => false, aoFolhas: () => { clearTimeout(t); setTimeout(ok, 300); } }); });
    const f = e.folhasParaImprimir();
    const { imprimirFolhas } = await import('./imprimirDoc.js');
    await imprimirFolhas(f, titulo);
    return f.raiz.children.length;
  } finally { if (e) { try { e.destruir(); } catch { /* */ } } fora.remove(); }
}
/** o corpo com o miolo dado (o que vai dentro do w:body, com o w:sectPr do fim) */
export const corpoCom = (ed, miolo) => { const c = ed.corpo(); return lerCorpo(c.antes + miolo + c.depois); };
/** Adicionar ao Documento (Envelopes): o envelope numa seção antes do texto de agora */
export function corpoComAntes(ed, miolo) { const c = ed.corpo(), { blocos, sect } = blocosDoCorpo(c); return lerCorpo(c.antes + miolo + blocos.join('') + sect + c.depois); }
/** Atualizar Etiquetas: a primeira etiqueta vai para todas as outras (cada uma começa com «Próximo Registro») */
export function corpoEtiquetasAtualizadas(ed, mala) {
  const c = ed.corpo(), { blocos, sect } = blocosDoCorpo(c), i = blocos.findIndex((b) => /^<w:tbl\b/.test(b));
  if (i < 0) return null;
  const prim = primeiraEtiqueta(blocos[i]); if (prim == null) return null;
  const et = (mala && mala.etiqueta) || ETIQUETAS.find((x) => x.id === ETIQUETA_PADRAO);
  blocos[i] = tabelaEtiquetas(et, (k) => (k === 0 ? prim : comProximo(prim)));
  return lerCorpo(c.antes + blocos.join('') + sect + c.depois);
}
const rPrDoCursor = (ed) => { const m = ed.view.state.selection.$from.marks().find((x) => x.type.name === 'formato'); return m ? `<w:rPr>${String(m.attrs.rPr || '').replace(/^<w:rPr>|<\/w:rPr>$/g, '')}</w:rPr>` : ''; };
/** põe um pedaço de XML de campo no cursor (uma ilha só; a regra composta também) */
export function porCampo(ed, montar) {
  const v = ed.view; if (!v.editable) return false;
  const xml = montar(rPrDoCursor(ed));
  const n = esquema.nodes.ilhaInline.create({ bruto: xml, nome: /^<w:fldSimple\b/.test(xml) ? 'w:fldSimple' : 'w:r', texto: textoVisivel(xml) });
  v.dispatch(v.state.tr.replaceSelectionWith(n, true).scrollIntoView()); v.focus();
  return true;
}
const TIPOS_INICIAR = { cartas: 'Cartas', diretorio: 'Diretório', envelopes: 'Envelopes', etiquetas: 'Etiquetas', normal: 'Documento Normal do Word' };

/** os comandos da aba Correspondências */
export function acaoMala(id, v, api) {
  const { ed } = api, mala = api.mala(), base = mala || M.malaVazia();
  const precisa = () => { if (temLista(mala)) return true; api.avisar('Primeiro escolha os destinatários: Correspondências › Selecionar Destinatários.'); return false; };
  const gravar = (m, rot) => { api.gravar(m, rot); if (m) aplicarPrevia(ed, m); };
  const regs = () => M.registrosAtivos(mala || {});
  const ir = (n) => { const N = regs().length; if (!N) return precisa(); return gravar({ ...mala, ver: true, registro: Math.max(1, Math.min(N, n)) }, 'Registro ' + Math.max(1, Math.min(N, n))); };
  switch (id) {
    case 'mala.tipo': {
      if (v === 'normal') { if (mala) { aplicarPrevia(ed, { ...mala, ver: false }); gravar(null, 'Documento Normal do Word'); } api.avisar('Documento normal: os campos ficam no texto, sem lista de destinatários.'); return true; }
      if (v === 'envelopes' || v === 'etiquetas') return api.janela(v === 'envelopes' ? 'opcoesEnvelope' : 'opcoesEtiqueta', { mala: true }), true;
      gravar({ ...base, tipo: v || 'cartas' }, 'Iniciar Mala Direta: ' + (TIPOS_INICIAR[v] || 'Cartas'));
      api.avisar(`Mala Direta: ${TIPOS_INICIAR[v] || 'Cartas'}. Agora escolha os destinatários.`); return true;
    }
    case 'mala.novaLista': return api.janela('novaLista', { campos: mala && mala.fonte && mala.fonte.de === 'nova' ? mala.campos : M.COLUNAS_WORD, linhas: mala && mala.fonte && mala.fonte.de === 'nova' ? mala.linhas : [] }), true;
    case 'mala.usarLista': return api.janela('usarLista', {}), true;
    case 'mala.editarLista': if (precisa()) api.janela('editarLista', {}); return true;
    case 'mala.realcar': return gravar({ ...base, realcar: !(mala && mala.realcar) }, 'Realçar Campos de Mesclagem'), true;
    case 'mala.campo':
      if (!precisa()) return true;
      if (v) { porCampo(ed, (rPr) => M.campoMalaXml(v, rPr)); if (mala.ver) aplicarPrevia(ed, mala); return true; }
      return api.janela('inserirCampo', {}), true;
    case 'mala.blocoEndereco': if (precisa()) api.janela('blocoEndereco', {}); return true;
    case 'mala.saudacao': if (precisa()) api.janela('saudacao', {}); return true;
    case 'mala.regra': {
      if (!precisa()) return true;
      const r = v && M.codigoDaRegra(v, {});
      if (r && r.codigo && /^(MERGEREC|MERGESEQ|NEXT)$/.test(r.codigo)) { porCampo(ed, (rPr) => M.campoCodigoXml(r.codigo, r.mostra, rPr)); if (mala.ver) aplicarPrevia(ed, mala); return true; }
      return api.janela('regra', { tipo: v || 'se' }), true;
    }
    case 'mala.coincidir': if (precisa()) api.janela('coincidir', {}); return true;
    case 'mala.visualizar': if (!precisa()) return true; return gravar({ ...mala, ver: !mala.ver, registro: mala.registro || 1 }, mala.ver ? 'Visualizar Resultados: desligado' : 'Visualizar Resultados'), true;
    case 'mala.primeiro': return ir(1), true;
    case 'mala.anterior': return ir(((mala && mala.registro) || 1) - 1), true;
    case 'mala.proximo': return ir(((mala && mala.registro) || 1) + 1), true;
    case 'mala.ultimo': return ir(regs().length), true;
    case 'mala.ir': return ir(Number(v) || 1), true;
    case 'mala.localizar': if (precisa()) api.janela('localizar', {}); return true;
    case 'mala.verificar': if (precisa()) api.janela('verificar', {}); return true;
    case 'mala.concluir': if (precisa()) api.janela('concluir', { destino: v === 'pdf' ? 'pdf' : 'documento' }); return true;
    case 'mala.envelopes': return api.janela('envelopes', {}), true;
    case 'mala.etiquetas': return api.janela('etiquetas', {}), true;
    case 'mala.atualizarEtiquetas': {
      if (!precisa()) return true;
      const novo = mala.tipo === 'etiquetas' ? corpoEtiquetasAtualizadas(ed, mala) : null;
      if (!novo) { api.avisar('Atualizar Etiquetas vale numa mala direta de Etiquetas (Iniciar Mala Direta › Etiquetas).'); return true; }
      api.aplicarConteudo({ 'conteudo.corpo': novo }, 'Atualizar Etiquetas'); return true;
    }
    default: return false;
  }
}
