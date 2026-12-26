/* Vértice Docs v0.6.267 (0.8.63) · lançar sem internet e números repetidos (decisão do Elias de 26/12/2026: "Lançar e esperar o número").
   - Sem internet o registro já fica lançado e travado, com "aguardando número"; o número sai da nuvem quando a internet volta,
     na ordem em que foram lançados. Enquanto espera, não sobe, não ganha revisão e não repete número de ninguém.
   - Números repetidos de antes da nuvem (cada aparelho contava sozinho): nada muda sozinho, porque o número pode já estar num papel.
     O mais antigo fica; o outro aparece como "Número repetido" e quem lança pode dar um número novo (o antigo fica no histórico).
   Parte sem tela (testada no node). */
import { situacaoLanc } from './lancamento.js';

export const numeroProvisorio = (sigla, ano) => `${sigla}-${ano}-aguardando`;
export const aguardando = (f) => !!(f && f.lanc && f.lanc.aguarda);

/** Dá o número aos registros que esperavam. reservar(sigla, ano) → { numero }. Para no primeiro erro (o resto espera). Devolve { feitos, parou }. */
export async function numerarPendentes({ banco, reservar, agora = () => new Date().toISOString() }) {
  const fila = (await banco.fichas()).filter(aguardando).sort((a, b) => String(a.lanc.em).localeCompare(String(b.lanc.em)) || String(a.id).localeCompare(String(b.id)));
  const feitos = [];
  for (const f of fila) {
    let numero; try { numero = (await reservar(f.lanc.aguarda.sigla, f.lanc.aguarda.ano)).numero; } catch (e) { return { feitos, parou: String((e && e.message) || e) }; }
    const r = await banco.backend.um(f.id); if (!r || !aguardando(r.ficha)) continue; /* outra aba já deu */
    const { aguarda, ...lanc } = r.ficha.lanc; // eslint-disable-line no-unused-vars
    await banco.mudarFicha(f.id, { lanc: { ...lanc, numero, numeradoEm: agora() } }, 'recebeu o número', { numero });
    feitos.push({ id: f.id, numero });
  }
  return { feitos, parou: null };
}

/** Os registros vigentes que repetem o número de outro mais antigo: Map(id → a ficha do mais antigo). */
export function numerosRepetidos(fichas) {
  const por = new Map(), out = new Map();
  for (const f of fichas || []) { if (situacaoLanc(f) !== 'lancado' || aguardando(f)) continue; const k = f.lanc.numero; (por.get(k) || por.set(k, []).get(k)).push(f); }
  for (const l of por.values()) if (l.length > 1) { l.sort((a, b) => String(a.lanc.em).localeCompare(String(b.lanc.em)) || String(a.id).localeCompare(String(b.id))); for (const f of l.slice(1)) out.set(f.id, l[0]); }
  return out;
}

/** As revisões anteriores que são só deste registro (a corrente "substitui"). */
export function correnteDoRegistro(fichas, f) {
  const out = [f]; let a = f;
  for (let i = 0; i < 200 && a.lanc.substitui; i++) { const ant = (fichas || []).find((x) => x.id === a.lanc.substitui); if (!ant || !ant.lanc || !ant.lanc.obsoleto || ant.lanc.obsoleto.novo !== a.id || out.includes(ant)) break; out.push(ant); a = ant; }
  return out;
}
/** A mudança na ficha ao dar um número novo. O número antigo fica guardado com quem trocou e quando. */
export function comNumeroNovo(f, numero, quem, agora = new Date().toISOString(), aguarda = null) {
  const por = String((quem && quem.nome) || (quem && quem.id) || 'neste aparelho').slice(0, 80), { aguarda: _a, ...lanc } = f.lanc; // eslint-disable-line no-unused-vars
  return { lanc: { ...lanc, numero, numeradoEm: agora, antigos: [...(f.lanc.antigos || []), { numero: f.lanc.numero, em: agora, por }], ...(aguarda ? { aguarda } : {}) } };
}
/** A sigla e o ano do número (para pedir outro na mesma sequência). */
export const partesDoNumero = (numero) => { const m = /^([A-Z][A-Z0-9]*)-(\d{4})-/.exec(String(numero || '')); return m ? { sigla: m[1], ano: +m[2] } : null; };
