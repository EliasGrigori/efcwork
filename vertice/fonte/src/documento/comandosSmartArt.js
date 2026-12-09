/* Vértice Docs · Documento (v0.6.167, 0.8.0c): os comandos do SmartArt (Inserir › SmartArt e a aba Design do SmartArt), carregados no
   primeiro uso: inserir.smartArt (abre a janela), smartArt.inserir|layout, smartArt.adicionar|depois|antes|acima|abaixo,
   smartArt.promover, smartArt.rebaixar, smartArt.painelTexto, smartArt.layout|id, smartArt.cores|id e smartArt.redefinir; WordArt: inserir.wordArt|estilo, wordArt.estilo|k,
   wordArt.preenchimento|cor, wordArt.contorno|cor, wordArt.espessura|pt e wordArt.transformar|prst. */
import { smartArtDe } from './smartArtVista.js';
import * as WA from './wordArt.js';

export function acoesSmartArt({ ctx }) {
  const A = () => smartArtDe({ ...ctx.graficoDoc.ed, aoJanela: ctx.aoJanela });
  return {
    'inserir.smartArt': () => { if (!ctx.view.editable) return false; A().carregar(); if (ctx.aoJanela) ctx.aoJanela('smartArt', {}); return true; },
    'smartArt.inserir': (k) => A().inserir(k || 'default'),
    'smartArt.adicionar': (onde) => A().adicionar(onde || 'depois'),
    'smartArt.promover': () => A().promover(),
    'smartArt.rebaixar': () => A().rebaixar(),
    'smartArt.painelTexto': () => A().painel(),
    'smartArt.layout': (id) => A().layout(id),
    'smartArt.cores': (id) => A().cores(id),
    'smartArt.redefinir': () => A().redefinir(),
    /* v0.6.167: WordArt (Inserir › WordArt e Formato da Forma › Estilos de WordArt) */
    'inserir.wordArt': (k) => (ctx.formaDoc ? ctx.formaDoc.wordArt(k || 'preto') : false),
    'wordArt.estilo': (k) => (ctx.formaDoc ? ctx.formaDoc.mudarBruto((b) => WA.comEstiloWA(b, k || 'preto')) : false),
    'wordArt.preenchimento': (c) => (ctx.formaDoc && c ? ctx.formaDoc.mudarBruto((b) => WA.comPreenchimentoTexto(b, c)) : false),
    'wordArt.contorno': (c) => (ctx.formaDoc && c ? ctx.formaDoc.mudarBruto((b) => WA.comContornoTexto(b, { cor: c })) : false),
    'wordArt.espessura': (w) => (ctx.formaDoc && w ? ctx.formaDoc.mudarBruto((b) => WA.comContornoTexto(b, { w: Number(w) })) : false),
    'wordArt.transformar': (p) => (ctx.formaDoc && p ? ctx.formaDoc.mudarBruto((b) => WA.comTransformar(b, p)) : false),
  };
}
