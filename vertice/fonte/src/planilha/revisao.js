/* Vértice Docs · v0.6.270 (0.8.66): "Pedir para editar" (escolha do Elias em 26/12/2026: propor uma revisão num rascunho). Parte sem tela.
   Quem só lê muda uma CÓPIA; a proposta é a lista das células mudadas, com o antes e o depois. Quem salva confere e aplica.
   item = { abaId, aba, cel: 'B5', av, at, dv, dt, nf? }  (a = antes, d = depois; v = valor guardado, t = como aparece na folha) */
import { Motor } from './motor.js';
import { chave, lerChave } from './ref.js';
import { estiloDe, indiceEstilo } from './modelo.js';
import { textoCelula } from './grade.js';
import { gerarImpressao } from './imprimirLivro.js';
import { celulaLivre, senhaDaAba } from './dados.js';
import { escreverNaCelula, impDoDocumento } from './modoDocumento.js';

export const MAX_ITENS = 300; /* o mesmo limite do Cwork (vtrev.js) */
const nada = (v) => v === undefined || v === null || v === '';
const igual = (a, b) => (nada(a) && nada(b)) || JSON.stringify(a) === JSON.stringify(b);
const mostra = (motor, c, abaId, l, col) => String(textoCelula(motor, c, abaId, l, col).t ?? '').trim();
const valorDe = (c, abaId, k) => { const x = c.abas[abaId].cel[k]; return x && x.v !== undefined ? x.v : null; };

/** Dá para propor mudança nesta célula? A conta não: ela se refaz sozinha (o que deve mudar nela vai no motivo). */
export const podePropor = (c, abaId, l, col) => { const x = c.abas[abaId].cel[chave(l, col)]; return !(x && x.f !== undefined); };

/** Escreve na cópia, em qualquer célula sem conta. { conteudo, aviso? } ou { erro } */
export function proporNaCelula(c, motor, abaId, l, col, texto) {
  if (!podePropor(c, abaId, l, col)) return { erro: 'Esta célula é uma conta: ela se refaz sozinha. Se a conta está errada, escreva isso no motivo.' };
  return escreverNaCelula(c, motor, abaId, l, col, texto);
}

/** As mudanças da cópia em relação ao original. tocadas: [{ abaId, k }] (o que a pessoa mexeu); voltar ao que era tira da lista. */
export function mudancas(orig, atual, tocadas) {
  const mo = new Motor(orig), ma = new Motor(atual), out = [], vistas = new Set();
  for (const { abaId, k } of tocadas) {
    const p = lerChave(k), id = abaId + '|' + k;
    if (!p || vistas.has(id) || !orig.abas[abaId] || !atual.abas[abaId]) continue;
    vistas.add(id);
    const av = valorDe(orig, abaId, k), dv = valorDe(atual, abaId, k);
    if (igual(av, dv)) continue;
    const nf = estiloDe(atual, atual.abas[abaId].cel[k] || {}).nf, nf0 = estiloDe(orig, orig.abas[abaId].cel[k] || {}).nf;
    out.push({ abaId, aba: orig.abas[abaId].nome, cel: k, av, at: mostra(mo, orig, abaId, p.l, p.c), dv, dt: mostra(ma, atual, abaId, p.l, p.c), ...(nf && nf !== nf0 ? { nf } : {}) });
  }
  return out;
}

const abaDoItem = (c, x) => (c.abas[x.abaId] ? x.abaId : c.ordem.find((id) => c.abas[id].nome === x.aba) || '');

/** Cada mudança contra o documento de agora. sit: 'ok' | 'ja' (já está assim) | 'mudou' (alguém mexeu depois) | 'conta' (virou conta) | 'sem' (a aba saiu) */
export function avaliar(c, itens) {
  const motor = new Motor(c);
  return itens.map((x) => {
    const abaId = abaDoItem(c, x), p = lerChave(x.cel);
    if (!abaId || !p) return { ...x, sit: 'sem', agora: '' };
    const agora = mostra(motor, c, abaId, p.l, p.c), v = valorDe(c, abaId, x.cel), base = { ...x, abaId, aba: c.abas[abaId].nome, agora };
    if (!podePropor(c, abaId, p.l, p.c)) return { ...base, sit: 'conta' };
    const cel = c.abas[abaId].cel[x.cel];
    const trava = !!senhaDaAba(c.abas[abaId]) && !celulaLivre(c, cel || {}); /* aba com senha: quem aprova precisa dela */
    return { ...base, ...(trava ? { trava } : {}), sit: igual(v, x.dv) ? 'ja' : igual(v, x.av) ? 'ok' : 'mudou' };
  });
}

/** Aplica as mudanças (já avaliadas) e devolve o conteúdo novo. Só o valor muda: cor, borda e formato da célula ficam. */
export function aplicarItens(c, itens) {
  let estilos = c.estilos; const abas = { ...c.abas };
  for (const x of itens) {
    const id = abaDoItem(c, x), p = lerChave(x.cel); if (!id || !p || !podePropor(c, id, p.l, p.c)) continue;
    const A = abas[id], nova = { ...(A.cel[x.cel] || {}) };
    delete nova.v; delete nova.da; delete nova.lg;
    if (!nada(x.dv)) nova.v = x.dv;
    if (x.nf) { const r = indiceEstilo(estilos, { ...estiloDe({ ...c, estilos }, nova), nf: x.nf }); estilos = r.estilos; if (r.s) nova.s = r.s; }
    const cel = { ...A.cel }; if (Object.keys(nova).length) cel[x.cel] = nova; else delete cel[x.cel];
    abas[id] = { ...A, cel };
  }
  const n = { ...c, estilos, abas }; delete n.calcExcel; return n;
}

/** As folhas com o lugar de TODAS as células (para tocar em qualquer uma e pintar as mudadas). */
export function paginasDaRevisao(c, abaId, nomeArquivo) {
  const motor = new Motor(c);
  const g = gerarImpressao(c, motor, { imp: impDoDocumento(c, motor, abaId, []), alvo: 'aba', abaId, nomeArquivo, editavel: () => true });
  return { paginas: g.paginas, aviso: g.aviso, motor };
}

/* ---------- o rascunho, guardado no aparelho por conta e por documento, até enviar ou descartar ---------- */
const chaveRasc = (uid, arq) => `efcdocs:rascunho-rev:${uid}:${arq}`;
export function lerRascunho(g, uid, arq) { try { const r = JSON.parse(g.getItem(chaveRasc(uid, arq)) || 'null'); return r && Array.isArray(r.itens) && r.itens.length ? r : null; } catch { return null; } }
export function guardarRascunho(g, uid, arq, r) { try { if (r && r.itens && r.itens.length) g.setItem(chaveRasc(uid, arq), JSON.stringify(r)); else g.removeItem(chaveRasc(uid, arq)); return true; } catch { return false; } }
