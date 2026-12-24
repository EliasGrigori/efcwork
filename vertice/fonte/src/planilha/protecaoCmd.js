/* Vértice Docs · Planilha (v0.6.240): os comandos de Revisão › Proteger. As regras estão em protecao.js e as janelas em protecaoUi.jsx (carregadas só quando abrem). */
import { createElement, lazy, Suspense } from 'react';
import { normalFaixa, textoFaixa } from './ref.js';

const preguica = (n) => { const L = lazy(() => import('./protecaoUi.jsx').then((m) => ({ default: m[n] }))); return (p) => createElement(Suspense, { fallback: null }, createElement(L, p)); };
const JanelaPasta = preguica('JanelaPasta'), JanelaIntervalos = preguica('JanelaIntervalos'), JanelaSenhaIntervalo = preguica('JanelaSenhaIntervalo');
export const pedirSenhaDoIntervalo = (cx, b, denovo) => cx.perguntar({ Componente: JanelaSenhaIntervalo, props: { b, denovo } });
export function tratarProtecao(id, x) {
  if (id === 'revisao.protegerPasta') return x.ed(() => x.cx.perguntar({ Componente: JanelaPasta, props: { x } }));
  if (id === 'revisao.intervalos') return x.ed(() => x.cx.perguntar({ Componente: JanelaIntervalos, props: { x, area: x.faixas.map((f) => textoFaixa(normalFaixa(f))).join(' ') } }));
  return undefined;
}
