# Roteiro do Grok · Vértice Docs v0.6.272 (Excel 95 e .xls que é página da web)

Use só dados inventados. **Está no ar** (as quatro, v0.6.270 a v0.6.273, foram juntas, com o Cwork v0.6.104). Confira no rodapé do menu: Vértice Docs v0.6.273.

Não precisa de login. **Os arquivos vão junto deste ZIP** (`Teste-excel95.xls` e `Teste-pagina-web.xls`). O do Excel 95 é o que faltava na pasta 6 da v0.6.265.

## O que foi feito
O Vértice abre o Excel 95 (com ou sem senha) e o .xls que por dentro é página da web, página única (MHT), XML do Excel 2003 ou .xls simples.

## Como conferir
- 272.1 Abra Teste-excel95.xls: o relatório diz que é do Excel antigo; abre com 3 abas (uma oculta) e 11 contas.
- 272.2 Clique numa célula da coluna Total: a conta aparece em português.
- 272.3 Abra Teste-pagina-web.xls: o relatório diz que é uma página da web; cores, negrito e células juntas aparecem. O código 001 continua com os zeros.
- 272.4 Salve cada um como .xlsx e abra de novo: igual.
- 272.5 Se você tem um sistema que exporta .xls, exporte um relatório inventado e abra.
- 272.6 Renomeie um arquivo de texto para .xls: o sistema recusa e explica.

## Limites conhecidos
Do Excel 95 não vêm gráficos, desenhos e macros; da página da web não vêm imagens. Ver L-187.

## Outros erros para procurar
- acentos trocados; data virando número; número com vírgula virando texto; página da web com várias tabelas; arquivo muito grande.

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos). O que não der para testar, diga por quê.
