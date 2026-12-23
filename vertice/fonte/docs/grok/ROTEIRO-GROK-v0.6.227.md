# Roteiro do Grok · Vértice Docs v0.6.227 (Tabela dinâmica: Excel, datas, % e linhas)

Use só dados inventados. Ramo `lote08240`, não publicada. A v0.6.226 está no ar.

## O que foi feito
1. Salvar como Excel leva a tabela dinâmica de verdade (com painel de campos no Excel).
2. A tabela dinâmica que veio do Excel aparece no painel do Vértice e pode ser mudada aqui.
3. Data entra por mês (e por ano, se a lista tem mais de um); dá para agrupar por ano, trimestre, mês ou dia.
4. Mostrar em % do total geral, da linha ou da coluna.
5. Dois cliques num número do resumo abrem uma aba com as linhas que formaram ele.

## Como conferir (com o Excel de verdade)
- Abra `Teste no Excel - tabelas dinamicas.xlsx`. O Excel pede para reparar? As 5 abas têm o painel "Campos da Tabela Dinâmica"? Os números são os mesmos antes e depois de Habilitar Edição?
- Em cada aba: arraste um campo, filtre, clique em Atualizar, dê dois cliques num número.
- Mude um peso na aba Colheitas e atualize: o resumo muda?
- Salve pelo Excel, abra no Vértice e veja se os campos são os mesmos.
- Faça tabelas dinâmicas no próprio Excel e abra no Vértice: compacta, em estrutura de tópicos, tabular, com data agrupada, com filtro, com itens fechados, com ordem por valor, com % do total.
- Abra e salve sem mexer: volta igual? Mexa e salve: volta uma só, com a mudança?
- As que têm segmentação, campo calculado, filtro de rótulo ou origem externa: o Vértice explica o motivo ao tocar em Tabela dinâmica? Voltam ao salvar?

## Outros erros para procurar
- Lista com data vazia, data com hora, texto na coluna de data, lista de vários anos.
- % com Contagem; % com um campo filtrado; dois valores e um em %.
- Dois cliques em total, subtotal, célula vazia, título; no celular, dois toques.
- Inserir linhas acima do resumo; duplicar a aba; renomear a aba da lista.
- Lista com 50 mil linhas: salvar demora?

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos).
