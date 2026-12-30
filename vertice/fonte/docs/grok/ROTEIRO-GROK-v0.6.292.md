# Roteiro do Grok · Vértice Docs v0.6.292 (Excel: o que ficava de fora)

Use só dados inventados. **Está no ar** (as oito, v0.6.290 a v0.6.297, foram juntas; o Cwork não mudou). Confira no rodapé do menu: Vértice Docs v0.6.297 ou mais nova.

Não precisa de login. Os códigos T são só deste roteiro: use o mesmo código no resultado. **Teste-excel-fora.xlsx vai junto.**

## O que foi feito
Filtro de data por ano e mês, duas condições e cor; cabeçalho com logotipo; área de impressão em partes; nome por aba; links; plano de fundo.

## Como conferir
- **T292-01** Teste-excel-fora.xlsx, seta da coluna Data: a lista vem por ano e mês. Desmarque 2025 e confirme.
- **T292-02** Filtros de data: "neste trimestre" e uma segunda condição com OU.
- **T292-03** Coluna Cloro: filtre pela cor amarela, salve como Excel e abra de novo: o filtro continua.
- **T292-04** Fórmulas > Gerenciador de Nomes: Meta aparece duas vezes, uma só na aba Outra. A célula E1 dá 20 na primeira aba e 100 na outra.
- **T292-05** (D-203) Crie o nome Meta.Cloro com um valor e use =Meta.Cloro*2.
- **T292-06** Cabeçalho e rodapé da impressão: ponha uma imagem, negrito e primeira página diferente. Confira na prévia e depois no Excel.
- **T292-07** (D-204) Defina a área de impressão, insira 3 linhas no meio e veja a prévia: a área cresce junto.
- **T292-08** Layout da Página > Plano de Fundo: escolha uma imagem. Apertando de novo, ela sai.

## Limites conhecidos
Grupo com mais de 64 colunas (L-20).

## Outros erros para procurar
Planilha de verdade do Excel com nomes, filtros e cabeçalhos: abra, salve e compare no Excel.

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos). O que não der para testar, diga por quê.
