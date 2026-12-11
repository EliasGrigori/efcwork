# Roteiro do Grok · Vértice Docs v0.6.176 (ida e volta com o Excel)

Use só dados inventados. Ramo `lote0830`, não publicada.

## O que foi feito
1. Escala de cor e conjunto de ícones da formatação condicional entram do Excel, aparecem na grade (fundo pela cor da escala; ícone à esquerda da célula) e voltam ao salvar. Antes sumiam.
2. Página Inicial › Formatação condicional › Nova regra: a lista ganhou "Escala de cor" (5 escalas prontas) e "Conjunto de ícones" (20 conjuntos, Inverter a ordem, Mostrar só o ícone).
3. O botão Mesclar ganhou a setinha: Mesclar e Centralizar, Mesclar Através, Mesclar Células, Desfazer Mesclagem. Com valor em mais de uma célula, avisa antes que só o da primeira fica.
4. Amostra nova de tudo junto: `testes/amostras/amostra-v06176.xlsx`.

## Como conferir
- Abra `testes/amostras/amostra-v06176.xlsx`: a coluna Caixas com a escala de cor (vermelho, amarelo, verde) e os totais com setas.
- Salve como Excel e abra no Excel ou LibreOffice: a escala e as setas continuam lá.
- Escreva números em B2:B5, escolha a faixa, Formatação condicional › Nova regra › Conjunto de ícones › 3 sinais de trânsito › OK: as bolinhas aparecem. Marque "Mostrar só o ícone": o número some, a bolinha fica.
- Escolha D1:G2 e Mesclar › Mesclar Através: fica uma mescla por linha. Ctrl+Z desfaz.
- Mesclar › Desfazer Mesclagem numa célula mesclada: volta a ser células separadas.

## Outros erros para procurar
- Escala de cor com célula vazia ou texto no meio.
- Conjunto de ícones com números todos iguais ou com negativos.
- Mesclar Através numa faixa que já tem mesclas, ou dentro de uma tabela do Excel (deve recusar como o Mesclar normal).
- Copiar e colar uma célula com escala de cor para outra aba.
- Tema escuro: as cores da escala e os ícones visíveis.
- Arquivo do Excel com ícones escolhidos um a um (Excel 2010): deve avisar que ficou de fora (limite L-116).

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos).
