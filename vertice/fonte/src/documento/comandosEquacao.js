/* Vértice Docs · Documento (v0.6.165, 0.8.0a): os comandos da Equação (Inserir › Equação e a aba Equação), carregados no primeiro uso.
   equacao.nova (Alt+=), equacao.pronta|id, equacao.estrutura|id, equacao.simbolo|caractere, equacao.exibicao, equacao.justificar|jc,
   equacao.comandos (o menu da estrutura) e equacao.acao|id (cada comando do menu). v0.6.166: equacao.unicode, equacao.latex,
   equacao.converter|atualProf|atualLin|tudoProf|tudoLin, equacao.textoNormal e equacao.numero. */
import * as E from './equacaoEditar.js';
import { modeloPorId, caractereNovo } from './equacaoGalerias.js';
import { formatoEq } from './equacaoVista.js';

export function acoesEquacao({ ctx }) {
  const v = () => ctx.view;
  return {
    'equacao.nova': () => E.inserirNova(v(), ctx),
    'equacao.pronta': (id) => { const it = id && modeloPorId(id); return it ? E.inserirNova(v(), ctx, it) : false; },
    'equacao.estrutura': (id) => { const it = id && modeloPorId(id); return it ? E.inserirItens(v(), ctx, it) : false; },
    'equacao.simbolo': (c) => (c ? E.inserirItens(v(), ctx, [caractereNovo(c)]) : false),
    'equacao.exibicao': () => E.alternarExibicao(v()),
    'equacao.justificar': (jc) => E.justificar(v(), jc || 'centerGroup'),
    'equacao.comandos': () => { const s = E.sessao(); if (!s) return false; E.menu(s.dom); return true; },
    'equacao.acao': (id) => E.acao(v(), id),
    /* v0.6.166 (0.8.0b): Conversões (Unicode ou LaTeX, Converter, Texto Normal) e o número da equação */
    'equacao.unicode': () => { formatoEq('unicode'); v().dispatch(v().state.tr.setMeta('equacaoFormato', 'unicode')); E.focarSessao(); return true; },
    'equacao.latex': () => { formatoEq('latex'); v().dispatch(v().state.tr.setMeta('equacaoFormato', 'latex')); E.focarSessao(); return true; },
    'equacao.converter': (q) => E.converter(v(), q || 'atualProf'),
    'equacao.textoNormal': () => E.textoNormal(v()),
    'equacao.numero': () => E.numerar(v()),
  };
}
