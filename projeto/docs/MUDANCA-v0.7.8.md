# Monitoramento v0.7.8 · varredura sem cara de IA (03/12/2026; trilho leve: só visual)

Página `aprovacao-monitoramento-v0.7.8-varredura.html` (ITENS 637 a 647). Aprovados em 03/12 17:12: 638, 644 e 647.

- Varredura: 388 estados medidos por programa (celular e PC, claro e escuro, dentro e fora do Cwork) sem achado; fotos de 28 telas
  olhadas uma a uma. Achados de olho, todos no PC (o print do Elias de 16:27 era do app antigo /Monitoramento/ v0.6.21, mas o
  mesmo desenho existia na v0.7.7).
- ITEM 638 (OPÇÃO 2 do rodapé): no PC, os botões de baixo da tela (`.tela>.rodape`, menos o de Ruas sem cultivo) ficam à direita,
  todos com pelo menos 200 px e 36 px de altura. Os rodapés de dentro das janelas da direita e o celular não mudam. (estilo.css)
- ITEM 644 (OPÇÃO 3 do detalhe): no PC, o detalhe do talhão com desenho (classe `tdg`) vira grade: dados numa coluna de 400 px à
  esquerda e o mapa à direita, com a altura da tela. Sem desenho, fica a coluna de 560 px. (estilo.css, telas3.js)
- ITEM 647: Ruas sem cultivo › "A rua vale para" em janela retrátil (`ddHTML('scv')`, `scVale`, `setDD('scv')`); era o único seletor
  do navegador. (telas8.js, app.js)
- Testes: t_v078 novo (8 falhas na v0.7.7, tudo ok); t_v0618 e t_v0620 ajustados (o seletor virou janela); t_v077 aceita a versão
  seguinte. Suíte 59: só a t_v0616 (antiga). Auditoria visual das telas mudadas: 116 estados, zero. Cwork t_v0671 e t_v0673 ok.
- NÃO provado: PC e celular de verdade.
