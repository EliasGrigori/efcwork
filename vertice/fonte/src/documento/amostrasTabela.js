/* Vértice Docs · Documento (v0.6.117): as amostras da galeria de Estilos de Tabela (só as cores, para desenhar a miniatura;
   o XML de cada estilo fica em estilosTabela.js, que só carrega com o Documento). a: borda, fundo, cabeçalho (cab, cabTexto,
   cabNeg, cabBaixo), 1ª coluna (col1), tira (fundo de uma linha sim, outra não), linhaTira (linha entre as tiras), so: 'fora' (só a borda de fora) */
export const AMOSTRAS_TABELA = [
  { k: 'grade', pt: 'Tabela com Grade', a: { borda: '000000' } },
  { k: 'simples1', pt: 'Tabela Simples 1', a: { borda: 'BFBFBF', tira: 'F2F2F2', cabNeg: true } },
  { k: 'grade1', pt: 'Tabela de Grade 1 Clara', a: { borda: '999999', cabNeg: true, cabBaixo: '666666' } },
  { k: 'grade4azul', pt: 'Tabela de Grade 4 - Ênfase 1', a: { borda: '8EAADB', cab: '4472C4', cabTexto: 'FFFFFF', tira: 'D9E2F3' } },
  { k: 'grade4verde', pt: 'Tabela de Grade 4 - Ênfase 6', a: { borda: 'A8D08D', cab: '70AD47', cabTexto: 'FFFFFF', tira: 'E2EFD9' } },
  { k: 'lista3azul', pt: 'Tabela de Lista 3 - Ênfase 1', a: { borda: '4472C4', so: 'fora', cab: '4472C4', cabTexto: 'FFFFFF', linhaTira: '4472C4' } },
  { k: 'grade5azul', pt: 'Tabela de Grade 5 Escura - Ênfase 1', a: { borda: 'FFFFFF', fundo: 'D9E2F3', cab: '4472C4', cabTexto: 'FFFFFF', col1: '4472C4', tira: 'B4C6E7' } },
  { k: 'lista1', pt: 'Tabela de Lista 1 Clara', a: { cabNeg: true, cabBaixo: '666666', tira: 'E7E6E6' } },
];
