/* Vértice Docs · Documento (v0.6.147, 0.7.5d): Histórico de Versões (W019), como no Word: as versões guardadas dentro do documento
   (no aparelho), para ver quando e quem, restaurar, comparar com a atual ou abrir uma cópia.
   - uma versão automática antes da primeira mudança de cada vez que o documento é aberto (no máximo uma a cada 10 minutos) e as
     que a pessoa salva com "Salvar Versão Agora" (com um motivo);
   - cada versão guarda o texto (corpo) e as partes de texto do .docx (estilos, numeração, cabeçalhos); as imagens não são
     copiadas: ao restaurar, vêm as de agora (limite: imagem apagada depois da versão não volta);
   - no máximo 12 versões e 1,5 MB: passou disso, a mais antiga sai. Parte sem tela (testada no node). */
export const MAX_VERSOES = 12, MAX_BYTES = 1.5e6, INTERVALO_AUTO = 10 * 60 * 1000;
const tamanho = (l) => JSON.stringify(l).length;

/** a versão de um conteúdo ({ corpo, partes }) */
export function novaVersao({ corpo, partes }, { por = '', motivo = '', em = new Date().toISOString(), auto = false } = {}) {
  return { id: 'v' + Date.parse(em).toString(36) + Math.random().toString(36).slice(2, 6), em, por: String(por || '').slice(0, 80), motivo: String(motivo || '').slice(0, 120), auto: !!auto, corpo, partes: (partes || []).filter((p) => p.texto != null).map((p) => ({ nome: p.nome, texto: p.texto })) };
}
/** a lista com a versão nova no fim (as mais antigas saem quando passa do limite) */
export function comVersao(versoes, v) {
  const l = [...(versoes || []), v];
  while (l.length > 1 && (l.length > MAX_VERSOES || tamanho(l) > MAX_BYTES)) l.shift();
  return l;
}
/** precisa de uma versão automática agora? (nenhuma ainda, ou a última tem mais de 10 minutos) */
export function precisaAuto(versoes, agora = Date.now()) {
  const u = (versoes || [])[(versoes || []).length - 1];
  return !u || agora - Date.parse(u.em) >= INTERVALO_AUTO;
}
/** o conteúdo da versão, com as imagens (partes binárias) de agora */
export function conteudoDaVersao(v, atual) {
  const nomes = new Set(v.partes.map((p) => p.nome));
  return { ...atual, corpo: v.corpo, partes: [...v.partes.map((p) => ({ ...p })), ...(atual.partes || []).filter((p) => p.texto == null && !nomes.has(p.nome))] };
}
export const quandoVersao = (em) => { const x = new Date(em), p = (n) => String(n).padStart(2, '0'); return `${p(x.getDate())}/${p(x.getMonth() + 1)}/${x.getFullYear()} ${p(x.getHours())}:${p(x.getMinutes())}`; };
