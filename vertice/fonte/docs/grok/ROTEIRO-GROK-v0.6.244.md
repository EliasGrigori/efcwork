# Roteiro do Grok · Vértice Docs v0.6.244 (Funções do Microsoft 365 e Financeira)

Use só dados inventados. Ramo `lote08380`, não publicada (as quatro, v0.6.242 a v0.6.245, vão juntas). No ar: v0.6.241. Arquivo de apoio: `Teste-excel-v0.6.245.xlsx` (senha: **teste**).

## O que foi feito
AGRUPARPOR, PIVOTAR, PORCENTAGEMDE, REGEXTEST, REGEXEXTRACT, REGEXREPLACE e IMAGEM. Em Fórmulas, a gaveta Financeira.

## Como conferir
- 244.1 Aba Funções 365: Mamão 25, Acerola 10, total 35. Nenhum #NOME?.
- 244.2 Mude uma quantidade de caixas: os resumos mudam sozinhos.
- 244.3 Abra no **Excel 365** e aperte F9: nenhum número pode mudar. Olhe em especial os quadros 3 e 8.
- 244.4 Digite `=agrup`: a lista sugere AGRUPARPOR. Digite `=SOMA` dentro de AGRUPARPOR, sem parênteses: aceita.
- 244.5 Fórmulas › Biblioteca › Financeira: abre a lista com PGTO, TIR, VPL.
- 244.6 Escreva algo no caminho do resultado: dá #DESPEJAR! e volta ao apagar.

## Limites conhecidos
Ver L-157 na memória. IMAGEM mostra a descrição no Vértice e a foto no Excel. Essas funções só existem no Microsoft 365; no Excel mais antigo aparecem com o valor guardado.

## Outros erros para procurar
- Tabela com linhas vazias, com texto no lugar de número, com mais de mil linhas; ordenar do maior para o menor; dois campos nas linhas; padrão de REGEX errado; REGEX com acento.

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos). O que não der para testar, diga por quê.
