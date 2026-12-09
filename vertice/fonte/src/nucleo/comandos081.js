/* Vértice Docs · catálogo (v0.6.169 a v0.6.171, 0.8.1): as funções do Word que faltavam (Fechar o Word), à parte para o comandos.js
   não passar de 800 linhas. */
const V6169 = 'v0.6.169';
const C = (id, nome, ic, extra = {}) => ({ id, nome, ic, sin: [], mods: ['docx'], ...extra });
export const COMANDOS_081 = [
  C('pagina.reduzir', 'Reduzir uma Página', 'n:reduzirPagina', { chega: V6169, sin: ['caber em uma página', 'diminuir uma página', 'encolher o texto', 'ajustar a uma página', 'sobrou uma linha na outra página'] }),
  C('design.efeitos', 'Efeitos', 'n:efeitosTema', { chega: V6169, sin: ['efeitos do tema', 'sombra das formas', 'brilho das formas', 'estilo das formas do tema'] }),
];
