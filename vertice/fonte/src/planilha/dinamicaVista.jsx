/* Vértice Docs v0.6.226 — a porta da Tabela dinâmica dentro da Planilha: cria (Inserir › Tabela dinâmica) e carrega o painel sob demanda. */
import { lazy, Suspense } from 'react';

const Dinamica = lazy(() => import('./dinamicaUi.jsx'));
const pedidos = new Map(); /* aba → quantas vezes pediram para abrir o painel */
export const temDinamica = (aba) => !!(aba && aba.din);

/** Inserir › Tabela dinâmica: na aba do resumo, abre o painel; numa lista, cria o resumo numa aba nova. */
export async function abrirDinamica({ c, abaId, ativa, faixa, motor, mudar, cx, trocarAba, redesenhar }) {
  if (temDinamica(c.abas[abaId])) { pedidos.set(abaId, (pedidos.get(abaId) || 0) + 1); redesenhar(); return; }
  let T; try { T = await import('./dinamica.js'); } catch { cx.avisar('Não deu para abrir a tabela dinâmica. Confira a internet e tente de novo.', { ic: 'aviso' }); return; }
  const o = T.origemDaCelula(c, motor, abaId, ativa, faixa);
  if (o.erro) { cx.avisar(o.erro, { ic: 'aviso', longo: true }); return; }
  const r = T.criarDinamica(c, abaId, o.src, o.fonte.campos);
  if (!mudar(r.mud, 'Criar tabela dinâmica')) return;
  pedidos.set(r.id, 1);
  setTimeout(() => trocarAba(r.id), 0);
}

export function VistaDinamica(p) {
  if (!temDinamica(p.c.abas[p.abaId])) return null;
  return <Suspense fallback={null}><Dinamica key={p.abaId} {...p} pedido={pedidos.get(p.abaId) || 0} /></Suspense>;
}
