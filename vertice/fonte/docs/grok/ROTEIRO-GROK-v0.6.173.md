# Roteiro do Grok · Vértice Docs v0.6.173 (ida e volta com o Word de tudo junto)

Use só dados inventados. Ramo `lote0820b`, não publicada. Word de teste: `python3 scripts/gerar-doc-tudo.py tudo.docx` (tudo inventado).

## O que foi feito
1. Um Word com tudo junto (letras, listas, tabela, figura, caixa de texto, forma, equação, comentário, alterações, link, controle de conteúdo, notas, sumário, seções, colunas, cabeçalho e rodapé) abre, é mexido, salva e volta igual.
2. O "Página X de Y" que o Word grava (campos PAGE e NUMPAGES) fica vivo: cada folha mostra o número dela e o total (antes todas mostravam o número gravado no arquivo, como "Página 1 de 1").

## Como conferir
- Abra o tudo.docx, escreva uma palavra em cada parte (título, lista, célula, legenda, equação, comentário, trecho inserido, link, seção deitada, colunas), salve como Word.
- Abra o salvo no Word e no LibreOffice: as mesmas folhas, todas as peças no lugar, as palavras novas lá.
- Abra o salvo de novo no Vértice e salve outra vez: nada muda.
- Num Word com "Página X de Y" no rodapé (feito no Word, Inserir › Número de Página › Página X de Y): cada folha mostra o número certo e o total. Escreva até criar uma folha nova: o total muda.
- Mexa no rodapé (escreva algo do lado do número) e salve: no Word o número continua vivo.

## Outros erros para procurar
- Word com seções que recomeçam a numeração (Formatar Números de Página › Iniciar em).
- Número de página em algarismos romanos ou letras.
- Rodapé diferente na primeira página e em páginas pares e ímpares.
- "Página X de Y" dentro de uma tabela ou caixa de texto do rodapé.

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos).
