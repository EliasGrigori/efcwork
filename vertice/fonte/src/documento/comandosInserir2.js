/* Vértice Docs · Documento (v0.6.248): Planilha dentro do Documento, Instantâneo de Tela e Brilho e Reflexo. Carrega no primeiro uso. */
import { EFEITO_BR, chaveDoReflexo } from './brilhoReflexo.js';
import { garantirTabelaComGrade } from './tabelaPm.js';
/** v0.6.250: o gráfico da planilha entra onde está o cursor. o: { livro, novo, m } (ligacoesPlanilha.js); m = null: sem ligação */
async function porGrafico(ctx, o, larguraPt) {
  const [K, G, L] = await Promise.all([ctx.graficoDoc.carregar(), import('./graficoDaPlanilha.js'), import('./ligacoesPlanilha.js')]), e = ctx.graficoDoc.ed, xl = await G.pastaDoGrafico(o.livro.c, o.livro.motor, o.novo.xml), r = await K.comGraficoDaPlanilha(e.partes(), o.novo, xl);
  const v = ctx.view, f = Math.min(1, larguraPt / o.novo.w); let id = 0; v.state.doc.descendants((n) => { if (n.attrs && n.attrs.bruto) for (const x of n.attrs.bruto.matchAll(/<wp:docPr id="(\d+)"/g)) id = Math.max(id, +x[1]); }); e.porPartes(r.partes);
  let b = K.trechoGrafico({ rId: r.rId, rImg: r.rImg, novo: r.novo, cx: Math.round(o.novo.w * f * 12700), cy: Math.round(o.novo.h * f * 12700), id: id + 1 }); if (o.m) b = L.marcarGrafico(b, o.m);
  let tr = v.state.tr; if (tr.selection.node) tr.setSelection(tr.selection.constructor.near(tr.doc.resolve(tr.selection.to))); tr = tr.replaceSelectionWith(e.esquema.nodes.ilhaInline.create({ bruto: b, nome: 'w:r', texto: '' }), false); v.dispatch(tr.scrollIntoView()); v.focus();
}
export function acoesInserir2({ ctx, trechos, estado, inserirTabela, largura }) {
  const aviso = (m) => { if (ctx.aoAviso) ctx.aoAviso(m); return true; }, pode = () => ctx.view.editable || aviso('Este documento não aceita mudanças (está protegido ou só para ver).');
  const naTabela = () => { const { $from } = ctx.view.state.selection; return $from.parent.type.name === 'paragrafo'; };
  const abrirBR = (aba) => { if (!pode() || !ctx.aoJanela) return true; const { from, to, empty } = ctx.view.state.selection, r = estado().trecho || {}, am = empty ? '' : ctx.view.state.doc.textBetween(from, to, ' ', '').replace(/\s+/g, ' ').trim().slice(0, 24); ctx.aoJanela('brilhoReflexo', { aba, amostra: am || 'Texto', trecho: r, brilho: r.w14Brilho ? { rad: Math.round(r.w14Brilho.rad), cor: r.w14Brilho.cor } : null, reflexo: chaveDoReflexo(r.w14Reflexo) }); return true; };
  return {
    'inserir.planilhaDoc': (xml) => {
      if (!pode()) return true;
      if (!xml) { if (ctx.aoJanela) ctx.aoJanela('planilhaDoc', { largura: largura(), porGrafico: (o) => (pode() === true && ctx.view.editable ? porGrafico(ctx, o, largura()) : null) }); return true; }
      if (!naTabela()) return aviso('Clique no texto, no lugar da tabela, e tente de novo.');
      if (!inserirTabela(0, 0, xml.replace('%ESTILO%', (garantirTabelaComGrade(ctx.parte('word/styles.xml')) || {}).id || ''))) return aviso('Não deu para pôr a tabela aqui. Clique num parágrafo e tente de novo.');
      return true;
    },
    'inserir.instantaneo': () => { if (pode() && ctx.aoJanela) ctx.aoJanela('instantaneo', { inserir: (f) => ctx.imagemDoc.inserir(f) }); return true; },
    'arquivo.ligacoes': () => { if (ctx.aoJanela) ctx.aoJanela('ligacoes', { largura: largura() }); return true; }, /* v0.6.250 */
    'formatar.brilho': () => abrirBR('brilho'), 'formatar.reflexo': () => abrirBR('reflexo'),
    'efeito.brilhoReflexo': (v) => { if (!pode()) return true; let o; try { o = JSON.parse(v); } catch { return true; } trechos(EFEITO_BR(o)); return true; },
  };
}
