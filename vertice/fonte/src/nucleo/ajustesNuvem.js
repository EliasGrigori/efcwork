/* Vértice Docs v0.6.268 · um "ajuste" pequeno (a lista de pastas, os avisos vistos) igual em todos os aparelhos, pela mesma porta da nuvem.
   Vai como um arquivo que o Cwork guarda e não mostra (id 'cfg-...', status 'lixeira'; ver registrosNuvem.js). Quem não salva no
   Cwork só recebe. Mudou nos dois lados: junta e grava o resultado. Parte sem tela (testada no node). */
import { PASTA_BASE } from './registrosNuvem.js';
/** Um número curto que muda quando o texto muda (FNV-1a com o tamanho). */
export const impressao = (v) => { const t = JSON.stringify(v); let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36) + '.' + t.length; };
const lerSabido = (g, k) => { try { return JSON.parse((g && g.getItem(k)) || 'null') || {}; } catch { return {}; } };

/**
 * Acerta um ajuste. local = { ler(), gravar(v) }; junta(daNuvem, meu) → o resultado (sempre igual, em qualquer ordem);
 * comeco = o valor de quem nunca mexeu (não sobe). Devolve 'igual' | 'recebeu' | 'enviou'.
 */
export async function acertarAjuste({ remoto, lista, id, nome, local, junta, ordem = (v) => v, comeco = null, podeSalvar, guarda = null }) {
  const k = 'efcdocs:ajuste:' + id, it = (lista || []).find((x) => x && x.id === id), s = lerSabido(guarda, k);
  let feito = 'igual', versao = s.versao || 0, tx = s.tx || '';
  const saber = (v, t) => { versao = v; tx = t; try { if (guarda) guarda.setItem(k, JSON.stringify({ versao, tx })); } catch { /* aparelho cheio: confere de novo na próxima */ } };
  const receber = async () => {
    const d = await remoto.ler(id); if (!d) { saber(0, ''); return; }
    const vem = d.pacote && d.pacote.dados, meu = ordem(local.ler()), j = junta(vem, meu);
    if (impressao(j) !== impressao(meu)) { local.gravar(j); feito = 'recebeu'; }
    saber(d.versao, impressao(ordem(vem)));
  };
  if (it ? it.versao !== versao : versao) await receber();
  if (!podeSalvar) return feito;
  for (let i = 0; i < 5; i++) {
    const meu = ordem(local.ler()), t = impressao(meu);
    if (t === tx || (!versao && comeco !== null && t === impressao(ordem(comeco)))) return feito;
    const r = await remoto.gravar({ ficha: { id, nome, tipo: 'ajuste', status: 'lixeira', pastaNome: PASTA_BASE, codigo: '' }, pacote: { v: 1, dados: meu } }, versao);
    if (r && r.ok) { saber(r.versao, t); return 'enviou'; }
    await receber();
  }
  return feito;
}
