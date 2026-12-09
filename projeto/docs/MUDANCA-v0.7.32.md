# Monitoramento v0.7.32 (08/12/2026) · Roleta deitada no "Cor mostra visitas de até" (ITEM 945 OPÇÃO 2; aprovação nos ITENS 946 a 948)

Respostas de 08/12: ITEM 945 OPÇÃO 2 (deitada, embaixo do nome); questionário "Pode iniciar" (Opus 5.5 · médio).

- roleta.js novo (prefixo rol): rolHTML, rolCentra, rolMarca, rolAcende, rolPerto, rolLiga, rolPoe, escolheDias. Entra no montar.py depois de camadas.
- telas1.js: a linha "Cor mostra visitas de até" vira coluna (nome em cima, roleta embaixo); filtroGeral guarda a roleta que já estava na tela e a põe de volta depois de remontar a legenda (com a rolagem e o foco), para não piscar nem voltar ao começo.
- app.js: data-act ldias com data-i escolhe o valor pelo índice (o − + antigo, por data-d, continua aceito).
- Comportamento: ao parar de rolar (150 ms) vale o do meio; com o dedo na roleta, nada muda até soltar; enquanto gira, o valor do meio acende; tocar escolhe e gira até o meio; setas do teclado andam um passo; com "reduzir movimento", sem giro.
- estilo.css: bloco v0.7.32 (.rol-lin, .rol, .rol-l, .rol-pad, .rol-i, .rol-m). Só opacidade e transform, 150 ms.
- Testes: t_v0732 novo (40 ok; com a v0.7.31 falha). t_v060 e t_v065 passaram a usar a roleta no lugar do botão +.
- Não provado: celular real (o arrastar com o dedo foi simulado pela rolagem; o encaixe de verdade é do navegador).
