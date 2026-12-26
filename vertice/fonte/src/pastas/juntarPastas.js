/* Vértice Docs v0.6.268 (0.8.64) · as pastas próprias iguais em todos os aparelhos (decisão do Elias de 26/12/2026: "as 5 do Cwork mais as
   próprias", só para Administrador e Líder ★). Cada aparelho pode ter mudado a lista sem internet; juntar dá sempre o mesmo
   resultado, em qualquer ordem. Parte sem tela (testada no node). */
import { normalizar, siglaSugerida, vivas, INICIAIS } from './pastas.js';
const semAcento = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, ''), chave = (t) => semAcento(t).trim().toLowerCase().replace(/\s+/g, ' ');
const ultimo = (p) => (p.eventos || []).reduce((m, e) => (String(e.em) > m ? String(e.em) : m), String(p.criadaEm || ''));
const depois = (em) => { const t = Date.parse(em); return Number.isFinite(t) ? new Date(t + 1).toISOString() : em; };
const lugar = (p) => { const i = INICIAIS.findIndex((x) => x.id === p.id); return i < 0 ? 99 : i; }; /* as iniciais têm a mesma data: na ordem de sempre */
const porOrdem = (a, b) => String(a.criadaEm).localeCompare(String(b.criadaEm)) || lugar(a) - lugar(b) || String(a.id).localeCompare(String(b.id));
export const POR_VERTICE = 'Vértice (ao juntar os aparelhos)';

/** Os eventos dos dois lados, sem repetir, em ordem. */
function eventosJuntos(a, b) {
  const vistos = new Set(), out = [];
  for (const e of [...a, ...b]) { const k = [e.o, e.em, e.por].join('|'); if (!vistos.has(k)) { vistos.add(k); out.push(e); } }
  return out.sort((x, y) => String(x.em).localeCompare(String(y.em)) || String(x.o).localeCompare(String(y.o))).slice(-200);
}
/** A mesma pasta mudada em dois lugares: vale a mudança mais nova; o histórico fica com as duas. */
function juntarUma(a, b) {
  const ua = ultimo(a), ub = ultimo(b), nova = ub > ua || (ub === ua && JSON.stringify(b) > JSON.stringify(a)) ? b : a;
  return { ...nova, eventos: eventosJuntos(a.eventos, b.eventos) };
}
/** Duas pastas vivas com o mesmo nome ou a mesma sigla (criadas em aparelhos diferentes): a mais nova ganha "(2)" e outra sigla. */
export function semRepetir(r) {
  let pastas = r.pastas; const nomes = new Map(), siglas = new Set();
  for (const p of vivas(r).sort(porOrdem)) {
    const rN = nomes.has(chave(p.nome)), rS = siglas.has(p.sigla);
    if (rN || rS) {
      let nome = p.nome; if (rN) for (let i = 2; i < 100; i++) { nome = `${p.nome.replace(/ \(\d+\)$/, '').slice(0, 54)} (${i})`; if (!nomes.has(chave(nome))) break; }
      const sigla = rS ? siglaSugerida(nome.replace(/ \(\d+\)$/, ''), [...siglas]) : p.sigla, em = depois(ultimo(p));
      const n = { ...p, nome, sigla, eventos: [...p.eventos, { o: 'renomeada', em, por: POR_VERTICE, de: `${p.nome} (${p.sigla})`, para: `${nome} (${sigla})` }] };
      pastas = pastas.map((x) => (x.id === p.id ? n : x)); nomes.set(chave(nome), 1); siglas.add(sigla);
    } else { nomes.set(chave(p.nome), 1); siglas.add(p.sigla); }
  }
  return { ...r, pastas };
}
/** Pasta excluída (vazia aqui) que recebeu lançamento de outro aparelho: volta, porque registro nunca fica sem pasta. */
export function reabrirComLancamento(r, fichas) {
  const usadas = new Set((fichas || []).filter((f) => f && f.lanc).map((f) => f.lanc.pasta)); let mudou = false;
  const pastas = r.pastas.map((p) => { if (!p.excluida || !usadas.has(p.id)) return p; mudou = true; return { ...p, excluida: null, eventos: [...p.eventos, { o: 'reaberta', em: depois(ultimo(p)), por: 'Vértice (tinha lançamento de outro aparelho)' }] }; });
  return mudou ? { ...r, pastas } : r;
}
/** A lista em ordem fixa, para comparar. */
export const emOrdem = (r) => { const n = normalizar(r); return { v: 1, pastas: [...n.pastas].sort(porOrdem) }; };
/** Junta a lista da nuvem com a deste aparelho. */
export function juntarPastas(nuvem, minha) {
  const a = normalizar(nuvem), b = normalizar(minha), por = new Map(a.pastas.map((p) => [p.id, p]));
  for (const p of b.pastas) por.set(p.id, por.has(p.id) ? juntarUma(por.get(p.id), p) : p);
  return emOrdem(semRepetir({ v: 1, pastas: [...por.values()] }));
}
