# Monitoramento v0.7.15 e v0.7.16 (04/12/2026) · APROVADAS e PUBLICADAS (04/12 21:33)

Decididas no questionário de 04/12 09:2x.

## v0.7.15 · guiar até o ponto
- Seta tracejada (dourada) de onde a pessoa está até o próximo ponto (o que falta e está mais perto), com uma bolinha-seta virada para ele. O mapa dos pontos fica com o norte para cima, então a seta vale sem bússola.
- Ao entrar na margem do próximo ponto: vibra uma vez (90-60-90 ms) e avisa "Você chegou ao ponto N: toque nele"; dentro da margem a seta some; andando dentro dela não vibra de novo; ponto já coletado não vibra.
- src/pontos.js (ptGuia, ptChegada), src/estilo.css. Teste t_v0715 (10; na v0.7.14, 9 falhas).

## v0.7.16 · folha impressa com o mapa dos pontos (folha nova AUTORIZADA pelo Elias)
- Ícone da impressora no alto da tela de pontos (44 px). Abre a impressão (iframe escondido) de uma folha A4 em pé: "Pontos de coleta · <talhão>", material, data, quantidade e jeito ("Sempre os mesmos"), o desenho do talhão em vetor (sem satélite) com as partes sem cultivo, os pontos numerados, o caminho tracejado, o norte e a escala.
- src/pontos.js (ptFolhaHTML, ptImprime), src/icones.js (impressora). Teste t_v0716 (8; na v0.7.15 falha). A marca d'água "MODELO NÃO OFICIAL · SÓ PARA TESTE" só entra na foto da página de aprovação (dado inventado), nunca no app.

Não provado: vibração e impressão num Android de verdade; impressora real.
