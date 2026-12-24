/* Vértice Docs · Documento (v0.6.248): Planilha dentro do Documento, Instantâneo de Tela e Brilho e Reflexo. Carrega no primeiro uso. */
import { EFEITO_BR, chaveDoReflexo } from './brilhoReflexo.js';
import { garantirTabelaComGrade } from './tabelaPm.js';
export function acoesInserir2({ ctx, trechos, estado, inserirTabela, largura }) {
  const aviso = (m) => { if (ctx.aoAviso) ctx.aoAviso(m); return true; }, pode = () => ctx.view.editable || aviso('Este documento não aceita mudanças (está protegido ou só para ver).');
  const naTabela = () => { const { $from } = ctx.view.state.selection; return $from.parent.type.name === 'paragrafo'; };
  const abrirBR = (aba) => { if (!pode() || !ctx.aoJanela) return true; const { from, to, empty } = ctx.view.state.selection, r = estado().trecho || {}, am = empty ? '' : ctx.view.state.doc.textBetween(from, to, ' ', '').replace(/\s+/g, ' ').trim().slice(0, 24); ctx.aoJanela('brilhoReflexo', { aba, amostra: am || 'Texto', trecho: r, brilho: r.w14Brilho ? { rad: Math.round(r.w14Brilho.rad), cor: r.w14Brilho.cor } : null, reflexo: chaveDoReflexo(r.w14Reflexo) }); return true; };
  return {
    'inserir.planilhaDoc': (xml) => {
      if (!pode()) return true;
      if (!xml) { if (ctx.aoJanela) ctx.aoJanela('planilhaDoc', { largura: largura() }); return true; }
      if (!naTabela()) return aviso('Clique no texto, no lugar da tabela, e tente de novo.');
      if (!inserirTabela(0, 0, xml.replace('%ESTILO%', (garantirTabelaComGrade(ctx.parte('word/styles.xml')) || {}).id || ''))) return aviso('Não deu para pôr a tabela aqui. Clique num parágrafo e tente de novo.');
      return true;
    },
    'inserir.instantaneo': () => { if (pode() && ctx.aoJanela) ctx.aoJanela('instantaneo', { inserir: (f) => ctx.imagemDoc.inserir(f) }); return true; },
    'formatar.brilho': () => abrirBR('brilho'), 'formatar.reflexo': () => abrirBR('reflexo'),
    'efeito.brilhoReflexo': (v) => { if (!pode()) return true; let o; try { o = JSON.parse(v); } catch { return true; } trechos(EFEITO_BR(o)); return true; },
  };
}
