# Roteiro do Grok · Vértice Docs v0.6.238 (Funções do Excel que faltavam)

Use só dados inventados. Ramo `lote08340`, não publicada (as quatro, v0.6.238 a v0.6.241, vão juntas). No ar: v0.6.237. Arquivo de apoio: `Teste-excel-v0.6.241.xlsx` (senha de tudo: **teste**).

## O que foi feito
Mais 357 funções (Financeira, Estatística, Engenharia, Matemática, Data, Texto, Busca, Banco de dados), LAMBDA com nome próprio, INFODADOSTABELADINÂMICA. No Documento, Inserir › Tabela e Tabelas Rápidas valem dentro da célula. A caixa de ajuda da fórmula não sai mais da tela.

## Como conferir
- 238.1 `=PGTO(1,2%;48;-180000)` dá 4.954,96. Abra a aba Funções do arquivo de apoio no **Excel de verdade**, aperte F9 e veja se algum número muda.
- 238.2 Escolha 20 funções em Fórmulas › Mais Funções e compare com o Excel.
- 238.3 Dar nome: `Dobro` = `=LAMBDA(x;x*2)`; depois `=Dobro(21)` dá 42.
- 238.4 `=INFODADOSTABELADINÂMICA(...)` acompanha a tabela dinâmica quando a lista muda.
- 238.5 Documento: cursor numa célula, Inserir › Tabela 2x2 e Tabelas Rápidas; salvar em Word e abrir.
- 238.6 Digite `=PROCX(` numa célula perto da borda direita: a ajuda aparece inteira.

## Limites conhecidos
Não calculam: CUBO, RTD, SERVIÇOWEB, FILTROXML, IMAGEM, TRADUZIR, REGEX, AGRUPARPOR e PIVOTARPOR. MAP, REDUCE, SCAN, BYROW, BYCOL e MAKEARRAY ficam com o nome em inglês. PREVISÃO.ETS pode diferir um pouco do Excel.

## Outros erros para procurar
- Função com argumento vazio (`=PGTO(1%;12;;1000)`), com texto no lugar de número, com faixa vazia; função antiga (DESVPAD, PERCENTIL); LAMBDA que chama a si mesma.

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos). O que não der para testar, diga por quê.
