# Cwork v0.6.94 (08/12/2026) · Números das tabelas à esquerda (ITEM 925)

Pedido do Elias (08/12, comentário do ITEM 921 do Monitoramento e questionário): "o que tá centralizado fica centralizado, o que tá à direita vai para a esquerda", nos dois apps.

- tabela.css: .tb-t td.n e th.n à esquerda (todas as telas com a tabela padrão); o título da coluna de número não encosta mais à direita; o total da barra de cima (.tb-tv) começa na esquerda da coluna; a impressão (#tb-imp td.n) também.
- almmes.css: a tabela do mês do Almoxarifado (.am-t .n) à esquerda.
- tabela.js: o menu da coluna abre embaixo do começo dela também nas colunas de número.
- base.js: VERSAO 0.6.94.
- Testes: t_v020 ajustado (números à esquerda). Listas que não são tabela (por exemplo Restaurar, Plano, Relatórios) ficaram como estavam.
