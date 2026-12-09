/* Vértice Docs · Documento (v0.6.168, 0.8.0d): os comandos da aba Desenhar e o Ocultar Tinta da Revisão, carregados no primeiro uso.
   desenhar.caneta|i, desenhar.adicionarCaneta|caneta|lapis|marca, desenhar.corCaneta|i:#RRGGBB, desenhar.espessura|i:mm,
   desenhar.excluirCaneta|i, desenhar.borracha|traco|ponto|pontoPequena, desenhar.selecionar, desenhar.laco,
   desenhar.tintaParaForma, desenhar.tela, desenhar.repeticao e revisao.ocultarTinta. */
import { tintaDe } from './tintaEditar.js';
import * as S from './tintaEstado.js';

const ligados = new WeakSet();
const par = (v) => { const [i, x] = String(v || '').split(':'); return { i: Number(i) || 0, x }; };
export function acoesTinta({ ctx }) {
  const T = () => tintaDe({ ...ctx.graficoDoc.ed, forma: ctx.formaDoc, aoJanela: ctx.aoJanela });
  /* a faixa se desenha de novo quando a ferramenta muda (ela pergunta ao editor o que está ligado) */
  if (!ligados.has(ctx)) { ligados.add(ctx); S.ouvir(() => { try { if (ctx.view && !ctx.view.isDestroyed) ctx.view.dispatch(ctx.view.state.tr.setMeta('tinta', true)); } catch { /* documento fechado */ } }); }
  const caneta = (i) => T().ligar({ caneta: Math.max(0, Math.min(S.canetas().length - 1, i)) });
  return {
    'desenhar.selecionar': () => T().ligar(null),
    'desenhar.laco': () => T().ligar('laco'),
    'desenhar.borracha': (v) => { if (v && ['traco', 'ponto', 'pontoPequena'].includes(v)) S.definir('borracha', v); return T().ligar('borracha'); },
    'desenhar.caneta': (i) => caneta(Number(i) || 0),
    'desenhar.adicionarCaneta': (tipo) => caneta(S.adicionarCaneta(S.TIPOS_CANETA[tipo] ? tipo : 'caneta')),
    'desenhar.corCaneta': (v) => { const { i, x } = par(v); return /^#[0-9a-f]{6}$/i.test(x || '') && S.mudarCaneta(i, { cor: x.toUpperCase() }) ? caneta(i) : false; },
    'desenhar.espessura': (v) => { const { i, x } = par(v); return Number(x) > 0 && S.mudarCaneta(i, { mm: Number(x) }) ? caneta(i) : false; },
    'desenhar.excluirCaneta': (v) => { const ok = S.excluirCaneta(par(v).i); if (ok) T().ligar(S.estado().ferramenta); return ok; },
    'desenhar.tintaParaForma': () => { S.alternar('tintaParaForma'); return true; },
    'desenhar.tela': () => T().tela(),
    'desenhar.repeticao': () => T().repetir(),
    'revisao.ocultarTinta': () => T().ocultar(S.alternar('oculta')),
  };
}
