/* Vértice Docs · Documento (v0.6.140, 0.7.4a): os comandos da aba Desenvolvedor (Controles, Modo de Design, Propriedades)
   e o preencher dos controles (o painel pequeno que abre no clique). */
import { NodeSelection, TextSelection } from 'prosemirror-state';
import { esquema } from './esquema.js';
import * as C from './controlesDoc.js';
import { textoVisivel } from './docx/xmlBruto.js';
import { comMidiaDoc, trechoImagem, ajustar } from './imagemDoc.js';

const INLINE = ['texto', 'formatado', 'caixa', 'lista', 'combinacao', 'data', 'imagem'];
/** o controle escolhido (trecho ou bloco): { pos, node, bloco } ou null */
export function controleEscolhido(state) {
  const s = state.selection;
  if (s instanceof NodeSelection && (s.node.type.name === 'ilhaInline' || s.node.type.name === 'ilhaBloco') && C.ehControle(s.node.attrs.bruto)) return { pos: s.from, node: s.node, bloco: s.node.type.name === 'ilhaBloco' };
  return null;
}
const ilhaDe = (bruto, bloco) => (bloco ? esquema.nodes.ilhaBloco.create({ bruto, nome: 'w:sdt', texto: textoVisivel(bruto) }) : esquema.nodes.ilhaInline.create({ bruto, nome: 'w:sdt', texto: textoVisivel(bruto) }));

export function acoesControles({ ctx, fazer, st }) {
  const aviso = (m) => { if (ctx.aoAviso) ctx.aoAviso(m); return true; };
  let design = false;
  const inserirTrecho = (tipo) => {
    const { $from } = st().selection;
    if ($from.parent.type.name !== 'paragrafo') return aviso('O controle vai num parágrafo do texto.');
    const n = ilhaDe(C.novoControle(tipo, { titulo: '' }), false);
    const t0 = st().tr; if (t0.selection.node) t0.setSelection(t0.selection.constructor.near(t0.doc.resolve(t0.selection.to))); /* v0.6.143 (Grok 1) */
    const tr = t0.replaceSelectionWith(n, false).setMeta('controle', true);
    const pos = tr.selection.from - 1;
    return fazer(tr.setSelection(NodeSelection.create(tr.doc, pos)).scrollIntoView());
  };
  /** Seção repetida: o parágrafo do cursor vira o 1º item; Galeria: um bloco novo depois do parágrafo */
  const inserirBloco = (tipo) => {
    const { $from } = st().selection;
    if ($from.depth !== 1 || $from.parent.type.name !== 'paragrafo') return aviso('Este controle vai entre os parágrafos do texto (fora da tabela).');
    const ini = $from.before(1), fim = $from.after(1);
    if (tipo === 'repetida') {
      const corpo = ctx.paragrafoXml ? ctx.paragrafoXml($from.parent) : '<w:p/>';
      const tr = st().tr.replaceWith(ini, fim, ilhaDe(C.novaSecaoRepetida(corpo), true)).setMeta('controle', true);
      return fazer(tr.setSelection(NodeSelection.create(tr.doc, ini)).scrollIntoView());
    }
    const tr = st().tr.insert(fim, ilhaDe(C.novaGaleria('responsavel'), true)).setMeta('controle', true);
    return fazer(tr.setSelection(NodeSelection.create(tr.doc, fim)).scrollIntoView());
  };
  const mudarControle = (pos, f, rotulo) => {
    const n = st().doc.nodeAt(pos);
    if (!n || !C.ehControle(n.attrs.bruto)) return false;
    if (C.naoMuda(n.attrs.bruto)) return aviso('O conteúdo deste controle está bloqueado (Propriedades › O conteúdo não pode ser editado).');
    const novo = f(n.attrs.bruto);
    if (novo === n.attrs.bruto) return true;
    const tr = st().tr.setNodeMarkup(pos, null, { ...n.attrs, bruto: novo, texto: textoVisivel(novo) }).setMeta('controle', true).setMeta('rotulo', rotulo || 'Controle');
    return fazer(tr);
  };
  const json = (v) => { try { return JSON.parse(v); } catch { return null; } };
  return {
    ...Object.fromEntries(INLINE.map((t) => [`dev.${t}`, () => inserirTrecho(t)])),
    'dev.repetida': () => inserirBloco('repetida'), 'dev.galeria': () => inserirBloco('galeria'),
    'dev.design': () => { design = !design; ctx.view.dom.classList.toggle('dc-design', design); ctx.view.dispatch(ctx.view.state.tr); return true; },
    'dev.propriedades': () => {
      const c = controleEscolhido(st());
      if (!c) return aviso('Escolha um controle (clique nele no Modo de Design) e use Propriedades.');
      if (ctx.aoJanela) ctx.aoJanela('propsControle', { pos: c.pos, ...C.lerControle(c.node.attrs.bruto) });
      return true;
    },
    /** o painel de preencher: { pos, acao: 'texto' | 'item' | 'data' | 'marcar' | 'itens' | 'bloco', valor } */
    'controle.preencher': (v) => {
      const o = json(v); if (!o) return false;
      const f = { texto: (b) => C.comTexto(b, o.valor), item: (b) => C.comItem(b, o.valor), data: (b) => C.comData(b, o.valor), marcar: (b) => C.comMarcado(b, !!o.valor), itens: (b) => C.comItensDaSecao(b, o.valor), bloco: (b) => C.comBlocoPronto(b, o.valor) }[o.acao];
      return f ? mudarControle(o.pos, f, 'Preencher controle') : false;
    },
    'controle.props': (v) => { const o = json(v); return o ? mudarControle(o.pos, (b) => C.comPropriedades(b, o), 'Propriedades do controle') : false; },
    /** a imagem do controle de imagem: { pos, b64, ext, w, h, nome } */
    'controle.imagem': (v) => {
      const o = json(v); if (!o || !o.b64) return false;
      const r = comMidiaDoc(ctx.partes(), o.b64, o.ext === 'png' ? 'png' : 'jpeg');
      let id = 0; st().doc.descendants((x) => { if (x.attrs && x.attrs.bruto) for (const m of x.attrs.bruto.matchAll(/<wp:docPr id="(\d+)"/g)) id = Math.max(id, +m[1]); });
      /* v0.6.143 (Grok 12): a foto cabe no quadro do controle, como no Word (o tamanho da foto que já estava; sem foto, 3,8 × 3,8 cm) */
      const atual = /<wp:extent cx="(\d+)" cy="(\d+)"/.exec((st().doc.nodeAt(o.pos) || { attrs: {} }).attrs.bruto || '');
      const caixaW = atual ? +atual[1] / 12700 : 108, caixaH = atual ? +atual[2] / 12700 : 108, k = Math.min(caixaW / Math.max(1, o.w * 0.75), caixaH / Math.max(1, o.h * 0.75));
      const { cx, cy } = ajustar(o.w * k, o.h * k, Math.min(ctx.largura(), caixaW));
      if (ctx.porMidia) ctx.porMidia(r.partes); else ctx.mudarPartes(() => r.partes);
      return mudarControle(o.pos, (b) => C.comImagem(b, trechoImagem({ rId: r.rId, cx, cy, id: id + 1, nome: o.nome || 'Imagem' })), 'Imagem do controle');
    },
  };
}
export const ligadoControles = (id, ctx) => (id === 'dev.design' ? !!(ctx.view && ctx.view.dom.classList.contains('dc-design')) : undefined);

/** o clique no controle (fora do Modo de Design): a caixa marca e desmarca na hora; os outros abrem o painel de preencher */
export function cliqueNoControle(ctx, pos, node, alvo) {
  if (ctx.view.dom.classList.contains('dc-design')) return false;
  const c = C.lerControle(node.attrs.bruto);
  if (c.tipo === 'caixa') { ctx.comando('controle.preencher|' + JSON.stringify({ pos, acao: 'marcar', valor: !c.marcado })); return true; }
  if (node.type.name === 'ilhaBloco' && ctx.editarBloco && C.daParaEscrever(node.attrs.bruto)) { ctx.editarBloco(pos); return true; } /* v0.6.293: escreve na própria folha */
  const r = alvo.getBoundingClientRect();
  if (ctx.aoJanela) ctx.aoJanela('controle', { pos, ...c, texto: c.plc ? '' : C.textoDoControle(node.attrs.bruto), itensSecao: c.tipo === 'repetida' ? C.itensDaSecao(node.attrs.bruto).map((i) => i.texto) : null, blocos: c.tipo === 'galeria' ? C.BLOCOS_PRONTOS.map((b) => ({ id: b.id, nome: b.nome })) : null, rect: { x: r.left, y: r.bottom, w: r.width, top: r.top } });
  return true;
}

export { travaControles } from './controlesBase.js'; /* v0.6.142: a trava fica no que carrega ao abrir */
export { TextSelection };
