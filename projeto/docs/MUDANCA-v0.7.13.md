# Monitoramento v0.7.13 · faixa de giro: a pecinha embaixo (04/12/2026) · APROVADA (04/12 08:15) e PUBLICADA

Pedido do Elias (ITEM 657, "pode ser mais fina"); escolhida a OPÇÃO 7 da página sugestoes-faixa-de-giro-2.html (04/12 07:10).

- Parada: pecinha de 26 x 104 px no canto de baixo, à direita do mapa, com 45% de transparência.
- Só o toque em cima dela abre (a área de toque é a própria pecinha, a pedido dele, abaixo dos 44 px do padrão, para sobrar mapa).
- Aberta: cresce para cima até a altura da faixa antiga, 48 px de largura, cor normal; o número do giro aparece como antes.
- Fecha 1,5 s depois de soltar; tocar de novo antes disso mantém aberta. No PC, abre com o foco do teclado e fecha 1,5 s depois de perder o foco.
- Movimento 250 ms (altura) e 150 ms (largura, transparência); sem animação com "movimento reduzido".
- O nome da classe é gp-ab (".ab" já era da tela de abertura e deixava a faixa invisível; pego no teste).

Arquivos: src/estilo.css, src/pivgiro.js, src/versao.js; tools/testes/t_v0713.js (novo, 20 verificações; na v0.7.12, 12 falhas); t_v0711.js aceita a largura nova.
Bateria: 64 arquivos; t_v0616 (antiga); t_v065 falhou uma vez com a máquina carregada e passou sozinho duas vezes (animação de legenda, não mexida).
Não provado: Android de verdade (dedo na pecinha de 26 px).
