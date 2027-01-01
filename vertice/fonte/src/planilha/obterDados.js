/* Vértice Docs · Planilha (v0.6.338): Dados › Obter Dados: traz abas de outra planilha (do Vértice ou de um arquivo) para esta, só com os valores
   e a aparência, e sabe de onde veio para atualizar depois. Conta pura, sem tela.
   aba.fonteDados = { tipo: 'vertice' | 'arquivo', id?, arq, aba, em } */
import { Motor } from './motor.js';
import { abaVazia, estiloDe, indiceEstilo } from './modelo.js';
import { Erro } from './valores.js';
import { nomeLivre } from './hipoteses.js';

const COPIA = ['larg', 'alt', 'ocL', 'ocC', 'mesc', 'cong', 'largP', 'altP', 'semGrade'];
/** as abas de outra planilha que têm alguma coisa: [{ id, nome, linhas, colunas }] */
export function abasDaFonte(o, motor = new Motor(o)) { return o.ordem.map((id) => { const u = motor.usado(id), a = o.abas[id]; return { id, nome: a.nome, linhas: u.lMax + 1, colunas: u.cMax + 1, oculta: !!a.oculta }; }).filter((a) => a.linhas > 0 && a.colunas > 0 && !o.abas[a.id].painel); }
function celulas(o, motor, id, estilos0) {
  let estilos = estilos0; const mapa = new Map(), est = (s) => { if (!s) return 0; if (mapa.has(s)) return mapa.get(s); const r = indiceEstilo(estilos, estiloDe(o, { s })); estilos = r.estilos; mapa.set(s, r.s); return r.s; }, cel = {}; let contas = 0; const a = o.abas[id];
  for (const k of Object.keys(a.cel)) { const x = a.cel[k]; if (!x) continue; const s = est(x.s), n = s ? { s } : {}; if (x.f != null) { contas++; const m = /^([A-Z]+)(\d+)$/.exec(k), c = [...m[1]].reduce((q, h) => q * 26 + h.charCodeAt(0) - 64, 0) - 1, v = motor.valor(id, +m[2] - 1, c); n.v = v instanceof Erro ? { e: v.cod } : v && typeof v === 'object' ? '' : v ?? 0; } else if (x.v !== undefined) n.v = x.v; if (x.im) n.im = x.im; if (n.v !== undefined || n.s || n.im) cel[k] = n; }
  /* as células que uma conta preenche em volta (a área derramada) */
  const derr = motor.spillDe && motor.spillDe[id]; if (derr) for (const [, q] of derr) for (let l = q.l1; l <= q.l2; l++) for (let c = q.c1; c <= q.c2; c++) { let t = '', n = c + 1; while (n) { t = String.fromCharCode(65 + ((n - 1) % 26)) + t; n = Math.floor((n - 1) / 26); } const k = t + (l + 1); if (!cel[k] || cel[k].v === undefined) { const v = motor.valor(id, l, c); if (v != null && typeof v !== 'object') cel[k] = { ...(cel[k] || {}), v }; } }
  return { cel, estilos, contas };
}
/** ids = as abas escolhidas na outra planilha. → { mud, abas: [{ id, nome }], contas } */
export function trazerAbas(c, depoisDe, o, ids, fonte, em = new Date().toISOString()) {
  const motor = new Motor(o), ordem = [...c.ordem], mud = {}, abas = []; let estilos = c.estilos, seq = c.seq || c.ordem.length + 1, contas = 0, c2 = c, at = ordem.indexOf(depoisDe) + 1;
  for (const id of ids) { const r = celulas(o, motor, id, estilos), nid = 'a' + seq++, a = o.abas[id], nome = nomeLivre(c2, a.nome), nova = { ...abaVazia(nid, nome), cel: r.cel, fonteDados: { ...fonte, aba: a.nome, em } }; for (const k of COPIA) if (a[k] !== undefined) nova[k] = JSON.parse(JSON.stringify(a[k])); estilos = r.estilos; contas += r.contas; mud[`conteudo.abas.${nid}`] = nova; ordem.splice(at++, 0, nid); c2 = { ...c2, ordem: ordem.slice(), abas: { ...c2.abas, [nid]: nova } }; abas.push({ id: nid, nome }); }
  return { mud: { ...mud, 'conteudo.ordem': ordem, 'conteudo.seq': seq, ...(estilos !== c.estilos ? { 'conteudo.estilos': estilos } : {}) }, abas, contas };
}
/** Atualiza a aba abaId com os dados de agora da outra planilha. → { mud, mudou } ou { erro } */
export function atualizarAba(c, abaId, o, em = new Date().toISOString()) {
  const a = c.abas[abaId], f = a.fonteDados, id = o.ordem.find((q) => o.abas[q].nome.toLowerCase() === String(f.aba).toLowerCase()); if (!id) return { erro: `A outra planilha não tem mais uma aba chamada "${f.aba}".` };
  const r = celulas(o, new Motor(o), id, c.estilos), p = `conteudo.abas.${abaId}.`, k1 = Object.keys(r.cel), k0 = Object.keys(a.cel), igual = (x, y) => JSON.stringify(x && x.v) === JSON.stringify(y && y.v); let mudou = 0; for (const k of k1) if (!igual(r.cel[k], a.cel[k])) mudou++; for (const k of k0) if (!r.cel[k] && a.cel[k].v !== undefined) mudou++;
  const mud = { [p + 'fonteDados']: { ...f, em } }; if (mudou || k1.length !== k0.length) { mud[p + 'cel'] = r.cel; if (r.estilos !== c.estilos) mud['conteudo.estilos'] = r.estilos; const m = o.abas[id].mesc; if (JSON.stringify(m || []) !== JSON.stringify(a.mesc || [])) mud[p + 'mesc'] = m && m.length ? m.slice() : undefined; } return { mud, mudou };
}
export const comFonte = (c) => c.ordem.filter((id) => c.abas[id].fonteDados);
