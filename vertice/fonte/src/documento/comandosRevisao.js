/* Vértice Docs · Documento (v0.6.144, 0.7.5a): Revisão › Comentários, como no Word (W159, W289 a W297).
   Novo Comentário (sem nada escolhido, comenta a palavra do cursor), Excluir (o escolhido, os resolvidos ou todos), Anterior,
   Próximo, Mostrar Comentários; no balão: Publicar, Responder, Resolver, Reabrir, Editar e Excluir.
   As marcas no texto não entram no Ctrl+Z do texto (o comentário mora em outra parte do arquivo): o Desfazer do app desfaz os dois juntos.
   Carrega no primeiro uso. */
import { TextSelection } from 'prosemirror-state';
import { idLivre, marcas, comComentario, comTexto, comResolvido, semComentarios, semParteDeComentarios, semMarcasXml, marcaDaIlha, idsNoXml, dataWord } from './comentariosXml.js';
import { ancorasDe } from './revisaoVista.js';

const NOME_MARCA = { ini: 'w:commentRangeStart', fim: 'w:commentRangeEnd', ref: 'w:r' };
const PALAVRA = /[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu;

export function acoesRevisao({ ctx }) {
  const v = () => ctx.view;
  const aviso = (m) => { if (ctx.aoAviso) ctx.aoAviso(m); return true; };
  const pode = () => (ctx.podeComentar ? ctx.podeComentar() : v().editable);
  const R = () => ctx.revisao;
  const json = (s) => { try { return JSON.parse(s); } catch { return null; } };
  const ilha = (bruto, tipo) => v().state.schema.nodes.ilhaInline.create({ bruto, nome: NOME_MARCA[tipo], texto: '' });
  const xmlDoTexto = (doc) => { let s = ''; doc.descendants((n) => { if (n.attrs && n.attrs.bruto) s += n.attrs.bruto; return true; }); return s; };
  const autor = () => (ctx.autor && ctx.autor()) || 'Autor';
  const despachar = (tr) => v().dispatch(tr.setMeta('addToHistory', false));

  /* tira do texto as marcas dos comentários ids (a ilha que é só a marca some; a que tem a marca dentro perde só a marca) */
  function semMarcas(tr, ids) {
    const alvo = new Set(ids.map(String)), lista = [];
    tr.doc.descendants((n, pos) => {
      const b = n.attrs && n.attrs.bruto;
      if (!b || !/<w:comment(?:RangeStart|RangeEnd|Reference)\b/.test(b)) return true;
      const mk = n.type.name === 'ilhaInline' ? marcaDaIlha(b) : null;
      if (mk) { if (alvo.has(mk.id)) lista.push({ pos, n, apagar: true }); return false; }
      if (idsNoXml(b).some((id) => alvo.has(id))) lista.push({ pos, n, apagar: false });
      return n.type.name !== 'ilhaInline' && n.type.name !== 'ilhaBloco';
    });
    for (const x of lista.reverse()) {
      if (x.apagar) tr.delete(x.pos, x.pos + x.n.nodeSize);
      else tr.setNodeMarkup(x.pos, null, { ...x.n.attrs, bruto: semMarcasXml(x.n.attrs.bruto, [...alvo]) });
    }
    return tr;
  }
  /* o trecho do comentário novo: o escolhido; sem nada escolhido, a palavra do cursor (como no Word) */
  function trecho(st) {
    let { from, to } = st.selection;
    const $f = st.doc.resolve(from), $t = st.doc.resolve(to);
    if (!$f.parent.inlineContent || !$t.parent.inlineContent) { const s = TextSelection.near(st.doc.resolve(st.selection.head)); from = s.from; to = s.to; }
    if (from !== to) return { from, to };
    const $p = st.doc.resolve(from), base = from - $p.parentOffset, t = $p.parent.textBetween(0, $p.parent.content.size, null, '￼');
    for (const m of t.matchAll(PALAVRA)) if (m.index <= $p.parentOffset && $p.parentOffset <= m.index + m[0].length) return { from: base + m.index, to: base + m.index + m[0].length };
    return { from, to };
  }
  function novo() {
    if (!pode()) return aviso('Este documento não aceita comentários (está protegido ou só para ver).');
    const st = v().state, { from, to } = trecho(st);
    const id = idLivre(ctx.partes(), xmlDoTexto(st.doc)), M = marcas(id);
    const tr = st.tr.insert(to, [ilha(M.fim, 'fim'), ilha(M.ref, 'ref')]).insert(from, ilha(M.ini, 'ini'));
    tr.setSelection(TextSelection.create(tr.doc, from + 1, to + 1));
    ctx.trocarPartes((p) => comComentario(p, { id, autor: autor(), data: dataWord(), texto: '' }));
    R().definirMostrar(true);
    despachar(tr);
    if (ctx.gravarAgora) ctx.gravarAgora('Novo comentário');
    R().definirEditando(id); R().escolher(id);
    return true;
  }
  function excluir(ids, rotulo) {
    if (!ids.length) return aviso('Nenhum comentário para excluir.');
    if (!pode()) return aviso('Este documento não aceita mudar os comentários.');
    const todos = R().comentarios(), fora = new Set(ids.map(String));
    for (const c of todos) if (c.pai && fora.has(c.pai)) fora.add(c.id);
    ctx.trocarPartes((p) => semParteDeComentarios(semComentarios(p, [...fora])));
    despachar(semMarcas(v().state.tr, [...fora]));
    if (fora.has(String(R().ativo()))) R().escolher(null);
    if (R().editando() && fora.has(String(R().editando()))) R().definirEditando(null);
    if (ctx.gravarAgora) ctx.gravarAgora(rotulo);
    return true;
  }
  const atual = () => { const a = R().ativo(); return a != null && R().comentarios().some((c) => c.id === String(a)) ? String(a) : null; };
  function ir(dir) {
    const l = R().lista().filter((c) => c.pos !== Infinity);
    if (!l.length) return aviso('Este documento não tem comentários.');
    const { from, to } = v().state.selection;
    /* do cursor (ou do comentário escolhido agora), como no Word: o próximo começa depois, o anterior antes */
    let i = dir > 0 ? l.findIndex((c) => c.pos >= to) : l.map((c) => c.pos < from - 1).lastIndexOf(true);
    if (i < 0) { if (ctx.aoAviso) ctx.aoAviso(dir > 0 ? 'Fim dos comentários: voltando ao primeiro.' : 'Começo dos comentários: indo para o último.'); i = dir > 0 ? 0 : l.length - 1; }
    const c = l[i], an = c.ancora;
    R().definirMostrar(true);
    const de = an.ini != null ? an.ini + 1 : c.pos, ate = an.fim != null && an.fim > de ? an.fim : de;
    v().dispatch(v().state.tr.setSelection(TextSelection.create(v().state.doc, de, ate)).setMeta('addToHistory', false));
    R().escolher(c.id, { rolar: true });
    return true;
  }
  /* resposta: as marcas dela ficam junto das do comentário de cima (como o Word grava) */
  function responder(o) {
    if (!o || !o.pai || !String(o.texto || '').trim()) return false;
    if (!pode()) return aviso('Este documento não aceita comentários.');
    const st = v().state, a = ancorasDe(st.doc).get(String(o.pai)) || {};
    const id = idLivre(ctx.partes(), xmlDoTexto(st.doc)), M = marcas(id);
    let tr = st.tr;
    if (a.fim != null && a.ini != null && st.doc.nodeAt(a.fim) && st.doc.nodeAt(a.ini) && st.doc.nodeAt(a.ini).type.name === 'ilhaInline') {
      const depoisDoFim = a.ref != null && a.ref === a.fim + 1 ? a.ref + 1 : a.fim + 1;
      tr = tr.insert(depoisDoFim, [ilha(M.fim, 'fim'), ilha(M.ref, 'ref')]).insert(a.ini + 1, ilha(M.ini, 'ini'));
    }
    if (o.nome && ctx.guardarNome) ctx.guardarNome(o.nome);
    ctx.trocarPartes((p) => comComentario(p, { id, autor: o.nome || autor(), data: dataWord(), texto: String(o.texto).trim(), pai: String(o.pai) }));
    despachar(tr); if (ctx.gravarAgora) ctx.gravarAgora('Responder comentário');
    R().escolher(String(o.pai));
    return true;
  }
  const gravarPartes = (f, rotulo) => { if (!pode()) return aviso('Este documento não aceita mudar os comentários.'); ctx.gravarPartes(f, rotulo); R().redesenhar(); return true; };
  return {
    'editar.comentar': novo, 'revisao.novoComentario': novo,
    'revisao.excluirComentario': () => { const a = atual(); return a ? excluir([a], 'Excluir comentário') : aviso('Escolha um comentário (clique no balão ou no texto comentado) para excluir.'); },
    'revisao.excluirResolvidos': () => excluir(R().comentarios().filter((c) => c.resolvido && !c.pai).map((c) => c.id), 'Excluir comentários resolvidos'),
    'revisao.excluirTodos': () => excluir(R().comentarios().map((c) => c.id), 'Excluir todos os comentários'),
    'revisao.comentarioAnterior': () => ir(-1), 'revisao.comentarioProximo': () => ir(1),
    'revisao.mostrarComentarios': () => { R().definirMostrar(!R().mostrar()); return true; },
    'revisao.comentariosVista': (v) => { R().definirVista(v === 'lista' ? 'lista' : 'contextual'); return true; }, /* v0.6.213: Contextual ou Lista, como no Word */
    /** { id, texto, nome }: publica o texto do comentário novo (vazio = desiste e apaga) */
    'comentario.publicar': (s) => {
      const o = json(s); if (!o || o.id == null) return false;
      const t = String(o.texto || '').trim();
      R().definirEditando(null);
      if (!t) return excluir([String(o.id)], 'Comentário');
      if (o.nome && ctx.guardarNome) ctx.guardarNome(o.nome);
      return gravarPartes((p) => comTexto(p, String(o.id), t, o.nome || null), 'Novo comentário');
    },
    'comentario.cancelar': (id) => { R().definirEditando(null); const c = R().comentarios().find((x) => x.id === String(id)); return c && !c.texto.trim() ? excluir([String(id)], 'Comentário') : true; },
    'comentario.responder': (s) => responder(json(s)),
    'comentario.editar': (s) => { const o = json(s); if (!o || !String(o.texto || '').trim()) return false; return gravarPartes((p) => comTexto(p, String(o.id), String(o.texto).trim()), 'Editar comentário'); },
    'comentario.resolver': (id) => gravarPartes((p) => comResolvido(p, String(id), true), 'Resolver comentário'),
    'comentario.reabrir': (id) => gravarPartes((p) => comResolvido(p, String(id), false), 'Reabrir comentário'),
    'comentario.excluir': (id) => excluir([String(id)], 'Excluir comentário'),
  };
}
