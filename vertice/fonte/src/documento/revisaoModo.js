/* Vértice Docs · Documento (v0.6.145, 0.7.5b): como as alterações controladas aparecem (Revisão › Exibir para Revisão), como no Word:
   'simples' (Marcação Simples: o texto como fica, com a barra vermelha na margem; o padrão), 'todas' (Todas as Marcações: inserido
   sublinhado e excluído riscado, na cor de quem mudou), 'nenhuma' (Sem Marcação: o texto como fica) e 'original' (o texto de antes).
   A medida das folhas e a tela usam o mesmo modo (senão as linhas não batem). Sem dependências: a medida (paginar.js) também lê. */
export const MODOS = { simples: 'Marcação Simples', todas: 'Todas as Marcações', nenhuma: 'Sem Marcação', original: 'Original' };
let modo = 'simples';
let mostrarTipos = { insercoes: true, formatacao: true };
export const modoRev = () => modo;
export const definirModoRev = (m) => { if (MODOS[m]) modo = m; return modo; };
export const tiposRev = () => mostrarTipos;
export const definirTiposRev = (t) => { mostrarTipos = { ...mostrarTipos, ...t }; };
/** o trecho desta alteração some da tela neste modo? */
export const revOculta = (t, m = modo) => (t === 'del' ? m !== 'original' && !(m === 'todas' && mostrarTipos.insercoes) : t === 'ins' ? m === 'original' : false);
/** riscado ou sublinhado na cor da pessoa (só em Todas as Marcações) */
export const revMarcada = (m = modo) => m === 'todas' && mostrarTipos.insercoes;
/* a cor de cada pessoa, como no Word (a mesma pessoa, a mesma cor) */
const CORES = ['#b5082e', '#2e74b5', '#538135', '#7030a0', '#c55a11', '#1f6f78', '#9c5700', '#7b4a9e'];
export function corDoAutor(nome) { let h = 0; for (const c of String(nome || '')) h = (h * 31 + c.codePointAt(0)) >>> 0; return CORES[h % CORES.length]; }
/** o estilo de tela de um trecho com alteração (o mesmo na medida e no editor) */
export function cssRev(rev, m = modo) {
  if (!rev) return '';
  if (revOculta(rev.t, m)) return 'display:none;';
  if (!revMarcada(m)) return '';
  return `color:${corDoAutor(rev.autor)};text-decoration:${rev.t === 'del' ? 'line-through' : 'underline'};`;
}
