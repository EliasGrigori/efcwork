/* Vértice Docs v0.6.226 — a porta da Tabela dinâmica dentro da Planilha: cria (Inserir › Tabela dinâmica) e carrega o painel sob demanda. */
import { lazy, Suspense } from 'react';
import { chave } from './ref.js';
import { refsDaAba, refDaCelula, usarRef } from './dinamicasVarias.js'; /* v0.6.233 */

const Dinamica = lazy(() => import('./dinamicaUi.jsx'));
const pedidos = new Map(); /* aba → quantas vezes pediram para abrir o painel */
export const temDinamica = (aba) => refsDaAba(aba, 'x').length > 0;

/** Inserir › Tabela dinâmica: na aba do resumo, abre o painel; numa lista, cria o resumo numa aba nova. */
export async function abrirDinamica({ c, abaId, ativa, faixa, motor, mudar, cx, trocarAba, redesenhar }) {
  const aqui = c.abas[abaId], refs = refsDaAba(aqui, abaId), cAt = aqui.cel[chave(ativa.l, ativa.c)], dims = refs.map((r) => (r === abaId ? aqui.din : aqui.dins.find((d) => abaId + '~' + d.k === r)));
  /* v0.6.233: numa célula vazia fora dos resumos: mais uma na mesma aba, a partir dela */
  if (refs.length && dims.every((d) => d.area) && !refDaCelula(aqui, abaId, ativa.l, ativa.c) && !(cAt && (cAt.f != null || (cAt.v !== undefined && cAt.v !== '')))) {
    let U; try { U = await import('./dinamicaExtrasUi.jsx'); } catch { cx.avisar('Não deu para abrir a tabela dinâmica. Confira a internet e tente de novo.', { ic: 'aviso' }); return; }
    U.maisUma({ c, abaId, din: { ...dims[0], src: dims[0].src || {} }, motor, mudar, cx }, { l: ativa.l, c: ativa.c }); return;
  }
  if (refs.length) { const r = refDaCelula(aqui, abaId, ativa.l, ativa.c); if (r) usarRef(abaId, r); pedidos.set(abaId, (pedidos.get(abaId) || 0) + 1); redesenhar(); return; }
  const nao = (c.abas[abaId].dinNao || []).find((x) => x.l1 == null || (ativa.l >= x.l1 && ativa.l <= x.l2 && ativa.c >= x.c1 && ativa.c <= x.c2));
  if (nao) { cx.avisar(`Esta tabela dinâmica do Excel não dá para mudar aqui: ${nao.m}. Ela fica guardada e volta igual ao salvar.`, { ic: 'info', longo: true }); return; }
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
