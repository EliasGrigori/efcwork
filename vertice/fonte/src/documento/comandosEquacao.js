/* Vértice Docs · Documento (v0.6.165, 0.8.0a): os comandos da Equação (Inserir › Equação e a aba Equação), carregados no primeiro uso.
   equacao.nova (Alt+=), equacao.pronta|id, equacao.estrutura|id, equacao.simbolo|caractere, equacao.exibicao, equacao.justificar|jc,
   equacao.comandos (o menu da estrutura) e equacao.acao|id (cada comando do menu). */
import * as E from './equacaoEditar.js';
import { modeloPorId, caractereNovo } from './equacaoGalerias.js';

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
  };
}
