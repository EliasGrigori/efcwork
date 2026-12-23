# Roteiro do Grok · Vértice Docs v0.6.228 (Tabela dinâmica: botões de filtro, gráfico e estilos)

Use só dados inventados. Ramo `lote08250`, não publicada. A v0.6.227 está no ar.

## O que foi feito
1. Botões de filtro (segmentação de dados) ligados à tabela dinâmica: por Inserir › Segmentação de Dados ou pelo menu do campo no painel.
2. Gráfico que acompanha o resumo (botão Gráfico no painel).
3. Estilos de cor (botão Estilo no painel).
4. Os três vão no arquivo do Excel. Segmentação de tabela dinâmica feita no Excel abre funcionando no Vértice.

## Como conferir (com o Excel de verdade)
- Abra `Teste no Excel - botoes de filtro.xlsx`. O Excel pede para reparar? Os botões aparecem nas 3 abas e filtram depois de Habilitar Edição?
- A aba "2 Já filtrada" abre com Talhão 2 e Talhão 4 ligados e total 29.780? Continua assim depois de Atualizar?
- Toque nos botões no Excel, salve, abra no Vértice: o filtro é o mesmo?
- Faça no Excel uma tabela dinâmica com 2 segmentações (uma de campo que não está no resumo, uma de data agrupada) e abra no Vértice.
- Abra e salve sem mexer: volta igual? Toque num botão no Vértice, salve e abra no Excel: há uma tabela dinâmica só, com os botões ligados a ela?

## No Vértice
- Um toque, Ctrl+toque, seleção múltipla, limpar, Ctrl+Z. Some à mão um total filtrado e compare.
- Botões de um campo que está em Linhas: o filtro aparece também na seta do resumo?
- Leve um campo filtrado pelos botões para Colunas e tire de novo: o filtro continua?
- Gráfico: filtre, troque os campos, ponha grupos, feche um grupo, deixe só um campo em Valores. Ele acompanha? Algum total entra como barra?
- Estilo: troque a cor, ponha faixas, atualize. Os números mudam?
- Apague os botões, a tabela dinâmica, a aba. Sobra filtro escondido?
- Celular: os botões nascem na tela? O gráfico fica legível?

## Outros erros para procurar
- Campo com 200 itens; item vazio; duas tabelas dinâmicas da mesma lista, cada uma com seus botões.
- Segmentação de tabela e de tabela dinâmica na mesma aba.
- Duplicar a aba do resumo; mover o gráfico para outra aba; renomear a aba.
- Perfil Visitante: os botões deixam filtrar?

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos).
