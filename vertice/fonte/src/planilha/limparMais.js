/* Vértice Docs · Planilha (v0.6.333): Página Inicial › Limpar, como no Excel: Limpar Tudo, Comentários, Hiperlinks e Remover Hiperlinks.
   Conta pura, sem tela: cada uma devolve { mud, n }. */
import { Lote, limparFormatos, filtrada, passosExistentes } from './operacoes.js';
import { tirarDeFaixas } from './regras.js';
import { lerChave } from './ref.js';

const dentro = (fs, l, k) => fs.some((f) => l >= f.l1 && l <= f.l2 && k >= f.c1 && k <= f.c2);
function cada(aba, faixas, fn) { const some = filtrada(aba); for (const f of faixas) { const it = passosExistentes(aba, f); let r = it.next(); while (!r.done) r = it.next(); for (const [l, k, ch] of r.value) if (!some(l)) fn(ch, aba.cel[ch], l, k); } }
/** Comentários das faixas: { mapa novo ou undefined, n } */
function semComentarios(aba, faixas) { const some = filtrada(aba), com = { ...(aba.com || {}) }; let n = 0; for (const ch of Object.keys(com)) { const p = lerChave(ch); if (p && !some(p.l) && dentro(faixas, p.l, p.c)) { delete com[ch]; n++; } } return { com: Object.keys(com).length ? com : undefined, n }; }
export function limparComentarios(c, abaId, faixas) { const r = semComentarios(c.abas[abaId], faixas); return { n: r.n, mud: r.n ? { [`conteudo.abas.${abaId}.com`]: r.com } : {} }; }
/** formato = true: Remover Hiperlinks (tira também o azul sublinhado que o link pôs); false: Limpar Hiperlinks (a aparência fica). */
export function limparLinks(c, abaId, faixas, formato) {
  const lote = new Lote(c); let n = 0;
  cada(c.abas[abaId], faixas, (ch, cel) => { if (!cel.lk) return; n++; const x = { ...cel }; delete x.lk; const e = { ...(c.estilos[x.s] || {}) }; if (e.lkv) { if (formato) { delete e.cor; delete e.u; } delete e.lkv; const s = lote.estilo(e); if (s) x.s = s; else delete x.s; } lote.por(abaId, ch, x); });
  return { n, mud: n ? lote.mudancas() : {} };
}
/** Limpar Tudo: o conteúdo, a aparência, os comentários, os links, a validação, as regras de cor e os minigráficos das células escolhidas. */
export function limparTudo(c, abaId, faixas) {
  const aba = c.abas[abaId], lote = new Lote(c), p = `conteudo.abas.${abaId}.`; let n = 0;
  cada(aba, faixas, (ch) => { n++; lote.por(abaId, ch, undefined); });
  const fmt = limparFormatos(c, abaId, faixas).outras, mud = { ...lote.mudancas(), ...fmt }; n += Object.keys(fmt).length;
  const com = semComentarios(aba, faixas); if (com.n) { mud[p + 'com'] = com.com; n += com.n; }
  if (Object.keys(aba.ocF || {}).some((k) => aba.ocF[k])) return { n, mud }; /* com filtro ligado, as regras das linhas escondidas ficam */
  for (const k of ['val', 'cf']) { const l = aba[k]; if (!l || !l.length) continue; const nova = l.map((r) => { const fx = tirarDeFaixas(r.fx, faixas); return fx ? (fx === r.fx ? r : { ...r, fx }) : null; }).filter(Boolean); if (nova.length !== l.length || nova.some((r, i) => r !== l[i])) { mud[p + k] = nova.length ? nova : undefined; n++; } }
  if (aba.mini) { const m = Object.fromEntries(Object.entries(aba.mini).filter(([ch]) => { const q = lerChave(ch); return !q || !dentro(faixas, q.l, q.c); })); if (Object.keys(m).length !== Object.keys(aba.mini).length) { mud[p + 'mini'] = Object.keys(m).length ? m : undefined; n++; } }
  return { n, mud };
}
