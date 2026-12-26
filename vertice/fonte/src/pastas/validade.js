/* Vértice Docs v0.6.184 (etapa 0.8.5c) · Documentos externos com validade (decisões do Elias de 25/10 e 11/12/2026):
   - Controle por validade, não por revisão. Avisos aos 60, 30 e 7 dias antes; vencido em vermelho.
   - Os avisos aparecem no app: selo na lista e aviso no Início (e-mail só com a nuvem, v0.9.0).
   - "Renovar": arquivo novo e validade nova; o anterior vira Substituído e fica guardado. Nunca se apagam sozinhos.
   Parte sem tela (testada no node). */

export const ESTAGIOS = [60, 30, 7];
export const CHAVE_VISTOS = 'efcdocs:validade-vistos';
const DIA = 86400000;

/** "AAAA-MM-DD" válido (anos de 2000 a 2100, como as datas do app)? */
export function dataValida(t) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(t || ''));
  if (!m) return false;
  const [a, me, d] = [+m[1], +m[2], +m[3]];
  if (a < 2000 || a > 2100) return false;
  const x = new Date(Date.UTC(a, me - 1, d));
  return x.getUTCFullYear() === a && x.getUTCMonth() === me - 1 && x.getUTCDate() === d;
}
const meiaNoite = (d) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
/** Dias de hoje até a data (0 = vence hoje; negativo = vencido). */
export function diasAte(ate, hoje = new Date()) {
  const [a, m, d] = String(ate).split('-').map(Number);
  return Math.round((Date.UTC(a, m - 1, d) - meiaNoite(hoje)) / DIA);
}
export const dataBr = (ate) => { const [a, m, d] = String(ate || '').split('-'); return d && m && a ? `${d}/${m}/${a}` : ''; };
const plural = (n, um, varios) => n + ' ' + (n === 1 ? um : varios);

/**
 * Situação da validade: { estado, dias, tom, texto }.
 * estado: 'substituido' | 'sem' (não vence) | 'falta' (sem a data ainda) | 'ok' | '60' | '30' | '7' | 'vencido'.
 * tom (R6): '' cinza, 'ok', 'warn' (a vencer, até 60 dias) e 'crit' (vencido: o único com caixa, em vermelho).
 */
export function situacaoValidade(f, hoje = new Date()) {
  if (f && f.substituido) return { estado: 'substituido', dias: null, tom: '', texto: 'Substituído' };
  const v = f && f.validade;
  if (!v) return { estado: 'falta', dias: null, tom: '', texto: 'Validade não informada' };
  if (v.naoVence) return { estado: 'sem', dias: null, tom: '', texto: 'Não vence' };
  if (!dataValida(v.ate)) return { estado: 'falta', dias: null, tom: '', texto: 'Validade não informada' };
  const dias = diasAte(v.ate, hoje);
  if (dias < 0) return { estado: 'vencido', dias, tom: 'crit', texto: `Vencido há ${plural(-dias, 'dia', 'dias')}` };
  const quando = dias === 0 ? 'Vence hoje' : dias === 1 ? 'Vence amanhã' : `Vence em ${dias} dias`;
  if (dias <= 7) return { estado: '7', dias, tom: 'warn', texto: quando };
  if (dias <= 30) return { estado: '30', dias, tom: 'warn', texto: quando };
  if (dias <= 60) return { estado: '60', dias, tom: 'warn', texto: quando };
  return { estado: 'ok', dias, tom: 'ok', texto: 'Válido até ' + dataBr(v.ate) };
}

/** Confere os dados de validade da janela. Devolve o texto do erro ou ''. */
export function conferirValidade({ ate, naoVence }) {
  if (naoVence) return '';
  if (!ate) return 'Informe até quando o documento vale, ou marque "Não vence".';
  if (!dataValida(ate)) return 'Data de validade inválida (use uma data entre 2000 e 2100).';
  return '';
}

/** A validade que fica na ficha. */
export const validadeDaFicha = ({ ate, naoVence, emissor, numero }) => ({
  ate: naoVence ? null : ate, naoVence: !!naoVence,
  emissor: String(emissor || '').trim().slice(0, 80), numero: String(numero || '').trim().slice(0, 40),
});

/** O documento externo vigente (aparece na lista e conta nos avisos)? */
export const vigenteExterno = (f) => !!f && f.tipo === 'pdf' && f.status !== 'lixeira' && !f.substituido;

/** Mudanças na ficha do documento anterior ao renovar: vira Substituído (fica guardado, nunca é apagado). */
export const mudancasSubstituido = (novoId, quem, agora = new Date().toISOString()) =>
  ({ substituido: { em: agora, por: String((quem && quem.nome) || (quem && quem.id) || 'neste aparelho').slice(0, 80), novo: novoId } });

/** As versões anteriores de um documento (a corrente de "Renovar"), da mais nova para a mais velha. */
export function anteriores(fichas, f) {
  const out = [], vistos = new Set([f.id]);
  let atual = f;
  while (atual && atual.renovaDe && !vistos.has(atual.renovaDe)) {
    vistos.add(atual.renovaDe);
    atual = (fichas || []).find((x) => x.id === atual.renovaDe);
    if (atual) out.push(atual);
  }
  return out;
}

/** Os avisos do Início: vencidos sempre; a vencer quando entra num estágio (60, 30, 7) que a pessoa ainda não viu. */
export function avisosDeValidade(fichas, vistos = {}, hoje = new Date()) {
  const out = [];
  for (const f of fichas || []) {
    if (!vigenteExterno(f)) continue;
    const s = situacaoValidade(f, hoje);
    if (s.estado === 'vencido' || (['60', '30', '7'].includes(s.estado) && vistos[f.id] !== s.estado)) out.push({ f, s });
  }
  return out.sort((a, b) => a.s.dias - b.s.dias);
}

export function lerVistos(g = typeof localStorage !== 'undefined' ? localStorage : null, chave = CHAVE_VISTOS) {
  try { const v = JSON.parse((g && g.getItem(chave)) || '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; }
}
export function marcarVistos(itens, g = typeof localStorage !== 'undefined' ? localStorage : null, chave = CHAVE_VISTOS) {
  const v = lerVistos(g, chave);
  for (const { f, s } of itens) if (s.estado !== 'vencido') v[f.id] = s.estado;
  try { if (g) g.setItem(chave, JSON.stringify(v)); } catch { /* aparelho cheio: o aviso volta na próxima vez */ }
  return v;
}

/* ---------- v0.6.269: os vistos da mesma conta em dois aparelhos ---------- */
const ORDEM = ['60', '30', '7'];
/** Junta: de cada documento vale o estágio mais perto do vencimento que a pessoa já viu. */
export function juntarVistos(a, b) {
  const out = {}; for (const v of [a, b]) for (const [id, e] of Object.entries(v && typeof v === 'object' ? v : {})) if (ORDEM.includes(e) && ORDEM.indexOf(e) > ORDEM.indexOf(out[id])) out[id] = e;
  return vistosEmOrdem(out);
}
export const vistosEmOrdem = (v) => Object.fromEntries(Object.entries(v || {}).filter(([, e]) => ORDEM.includes(e)).sort(([x], [y]) => (x < y ? -1 : 1)));
