# Monitoramento v0.7.31 (08/12/2026) · Pintar o mapa por situação, dias sem visita, variedade ou estádio (ITENS 937 a 939; 888)

Respostas de 08/12 19:37: 937 OPÇÃO 1 (dentro do filtro de cima), 938 e 939 Passa. Questionário: o Indicador some com outra camada (volta na Situação); a legenda nos dois lugares (dentro do filtro e o cartão embaixo só nas camadas novas); "Pode iniciar" (Opus 5.5 · alto).

- camadas.js novo (prefixo cam): S.camPor ('sit', 'dias', 'vari', 'est'), guardado no aparelho (monitoramento-camada); camGrupo, camLegenda, camCor, camCartao.
- telas1.js: o campo "Pintar por" (dd camPor) no topo do filtro do mapa geral; o resumo do filtro começa pela camada; o Indicador some com outra camada; a legenda do filtro troca (título #f-legt); desenhaGeral manda a cor da camada (estado.cor, nivel 'K': sem o alerta de Dano nos nomes) e mostra o cartão.
- mapa.js: estado.cor pinta o talhão (opacidade 0,78); o disco do pivô e o círculo dos talhões, afastado, ficam na cor que mais aparece entre os talhões dele.
- Cores (ITEM 938): dias 0 a 7 #9cc3e6, 8 a 14 #4f86c6, mais de 14 #1f4a8a, nunca #8a8f98; variedade #2a9d8f, #8e6cc1, #e07a5f, #3d7ec9, #c9a227, #d16ba5 (na ordem do nome), sem variedade cinza; estádio vegetativo #7fb24a, floração #d987b4, frutificação #e09a3a, colheita #9a5b34, sem estádio cinza.
- De onde vem (ITEM 939): dias = a última visita; variedade = campo Variedade do cadastro do talhão no Cwork; estádio = o mais marcado nos pontos da última visita.
- Testes: t_v0731 novo (46 ok; com a v0.7.30 falha). 
- Não provado: celular real; dados reais com variedade (a demonstração não tem; o teste preenche).
