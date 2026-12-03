/* Vértice Docs · Documento (v0.6.105): as listas da faixa do Documento (fontes, tamanhos, cores, margens, papéis).
   Arquivo sem dependências: a faixa usa sem carregar o editor (que vem à parte). */
export const FONTES_DOC = ['Calibri', 'Calibri Light', 'Aptos', 'Arial', 'Cambria', 'Times New Roman', 'Verdana', 'Tahoma', 'Georgia', 'Courier New'];
export const TAMANHOS_DOC = [8, 9, 10, 10.5, 11, 12, 14, 16, 18, 20, 22, 24, 26, 28, 36, 48, 72];
/* "Cores padrão" do Word */
export const CORES_DOC = [['C00000', 'Vermelho-escuro'], ['FF0000', 'Vermelho'], ['FFC000', 'Laranja'], ['FFFF00', 'Amarelo'], ['92D050', 'Verde-claro'],
  ['00B050', 'Verde'], ['00B0F0', 'Azul-claro'], ['0070C0', 'Azul'], ['002060', 'Azul-escuro'], ['7030A0', 'Roxo']];
export const REALCES_DOC = [['yellow', 'Amarelo'], ['green', 'Verde-limão'], ['cyan', 'Turquesa'], ['magenta', 'Rosa'], ['blue', 'Azul'], ['red', 'Vermelho'], ['lightGray', 'Cinza 25%']];
export const ESPACAMENTOS = [1, 1.15, 1.5, 2, 2.5, 3];
/* margens do Word em português (cm → twips): Normal 2,5/3; Estreita 1,27; Moderada 2,54/1,91; Larga 2,54/5,08 */
export const MARGENS_DOC = {
  normal: { nome: 'Normal', t: 1417, b: 1417, l: 1701, r: 1701, dica: 'Em cima e embaixo 2,5 cm; nos lados 3 cm.' },
  estreita: { nome: 'Estreita', t: 720, b: 720, l: 720, r: 720, dica: '1,27 cm nos quatro lados.' },
  moderada: { nome: 'Moderada', t: 1440, b: 1440, l: 1080, r: 1080, dica: 'Em cima e embaixo 2,54 cm; nos lados 1,91 cm.' },
  larga: { nome: 'Larga', t: 1440, b: 1440, l: 2880, r: 2880, dica: 'Em cima e embaixo 2,54 cm; nos lados 5,08 cm.' },
};
export const PAPEIS_DOC = { a4: { nome: 'A4', w: 11906, h: 16838, dica: '21 × 29,7 cm' }, carta: { nome: 'Carta', w: 12240, h: 15840, dica: '21,59 × 27,94 cm' },
  oficio: { nome: 'Ofício (Legal)', w: 12240, h: 20160, dica: '21,59 × 35,56 cm' }, a5: { nome: 'A5', w: 8391, h: 11906, dica: '14,8 × 21 cm' }, a3: { nome: 'A3', w: 16838, h: 23811, dica: '29,7 × 42 cm' } };
/* as cores de realce que o Word guarda pelo nome (w:highlight) */
export const REALCES = { yellow: '#ffff00', green: '#00ff00', cyan: '#00ffff', magenta: '#ff00ff', blue: '#0000ff', red: '#ff0000', darkBlue: '#000080', darkCyan: '#008080',
  darkGreen: '#008000', darkMagenta: '#800080', darkRed: '#800000', darkYellow: '#808000', darkGray: '#808080', lightGray: '#c0c0c0', black: '#000000', white: '#ffffff' };
/* v0.6.108: Biblioteca de Marcadores e de Numeração (o nível 1 da lista) */
export const MARCAS_DOC = [['•', 'Ponto'], ['○', 'Círculo'], ['■', 'Quadrado'], ['◆', 'Losango'], ['➢', 'Seta'], ['✓', 'Visto'], ['–', 'Traço']];
export const NUMEROS_DOC = [['decimal', '%1.', '1.  2.  3.'], ['decimal', '%1)', '1)  2)  3)'], ['upperRoman', '%1.', 'I.  II.  III.'], ['upperLetter', '%1.', 'A.  B.  C.'],
  ['lowerLetter', '%1)', 'a)  b)  c)'], ['lowerLetter', '%1.', 'a.  b.  c.'], ['lowerRoman', '%1.', 'i.  ii.  iii.']];
