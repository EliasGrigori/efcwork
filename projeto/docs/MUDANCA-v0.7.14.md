# Monitoramento v0.7.14 · pontos de coleta no mapa (04/12/2026) · APROVADAS (04/12 09:18) e PUBLICADAS

Pedido do Elias (04/12 08:16) e questionário de 08:1x: pontos de coleta pré-definidos no mapa, para o coletor seguir e coletar perto do ponto.

- Tela nova "Pontos de coleta" (src/pontos.js), aberta pelo Cwork (porta.alvo com { talhao, pontos: { n, prog, rot } }).
- O talhão (a parte cultivada: sem ruas e sem o centro do pivô) é dividido em n partes de área parecida (amostragem fina + k-means com semente); um ponto em cada parte, sempre dentro dela, numerados num caminho curto: começa no ponto mais ao norte, vai sempre ao mais perto e desfaz os cruzamentos (o zigue-zague por faixas fazia o número pular nas fatias do pivô).
- "Sempre os mesmos" (padrão): o mesmo talhão com o mesmo n dá sempre os mesmos pontos, em qualquer aparelho. "Sorteados nesta coleta": as mesmas partes, com o ponto sorteado dentro de cada uma, igual para quem abrir a mesma programação. Com ponto marcado, o jeito não troca.
- Marcar: o coletor toca no ponto; só vale se o GPS estiver dentro da margem. Margem proporcional à parte: metade da distância ao ponto mais perto, até o raio do círculo de mesma área, nunca menos de 10 m (numa fatia de pivô de teste: 36 a 49 m). De longe, diz quanto falta. Marcado fica verde com o visto; desmarcar pede dois toques.
- O rodapé diz "N de M pontos coletados" e o próximo ponto com a distância; a margem aparece só no próximo ponto.
- Guarda hora, lugar, precisão do GPS e distância de cada ponto NESTE CELULAR (por programação, as 60 mais novas). Ainda não vai para a nuvem.
- Talhão sem desenho: abre o talhão e avisa que os pontos precisam do desenho.

Arquivos: src/pontos.js (novo), src/pivcw.js, src/estilo.css, src/versao.js, tools/montar.py; tools/testes/t_v0714.js (24 verificações; na v0.7.13 falha).
Não provado: GPS de verdade no campo (erro do GPS perto da margem), Android de verdade, talhão juntado de vários pedaços.
