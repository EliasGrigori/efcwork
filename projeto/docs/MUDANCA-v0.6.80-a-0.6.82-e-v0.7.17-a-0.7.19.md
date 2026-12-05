# Cwork v0.6.80 a v0.6.82 + Monitoramento v0.7.17 a v0.7.19 (04/12/2026) · APROVADAS e PUBLICADAS (04/12 21:33)

Ordem do Elias (04/12 09:4x): fazer seguidas, "já aprovado, depois eu verifico, e autorizado a publicação". A publicação desta conversa foi barrada pela trava de segurança: precisa do "pode publicar" escrito.

## Cwork v0.6.80 · os pontos marcados vão junto com a amostra
- Ao lançar Coletado (programação ou plano), a parte "4 · Pontos de coleta" mostra, por área, "N de M pontos marcados" (as marcas do Monitoramento neste celular). Faltou ponto (ou nenhum): campo "Por que faltaram pontos" obrigatório (ex.: bateria fraca).
- Cada amostra leva pontosCol { n, marcados, modo, lista [{k, em, la, lo, prec, dist}], todos [{la, lo}], just }. Sem regra nova (o create de sv2_coletas não limita campos).
- Depois de lançar, as marcas usadas saem do celular. Marca de mais de 30 dias antes da coleta, lugar estranho ou de outro desenho (número de pontos mudou) não conta.
- Só aparece com o talhão desenhado, programação com id, quem usa o Monitoramento, e não em composto.
## Cwork v0.6.81 · na ficha da amostra
- "Pontos de coleta": mapinha do talhão com os marcados em verde e os que faltaram em cinza, "N de M pontos" (· sorteados nesta coleta) e a justificativa.
## Cwork v0.6.82 · a ponte diz quantos pontos o talhão tem por material (para o Monitoramento abrir sem programação)
## Monitoramento v0.7.17 · o celular guarda também o desenho dos pontos (para o Cwork mostrar os que faltaram); só abrir não renova a data; guarda 120, as com marca saem por último
## Monitoramento v0.7.18 · no detalhe do talhão: janela retrátil Solo / Folha / Fruta (com a quantidade) e o botão "Pontos de coleta"; material sem pontos por hectare não aparece; sem programação as marcas não vão para amostra
## Monitoramento v0.7.19 · folha impressa (comentário do ITEM 697): mapa menor, cartões 2 × 2 por página; no pivô, as fatias juntas (as outras com "Sempre os mesmos"), a quinta na página seguinte

Revisor novo (v0.6.80/81 + v0.7.17): 1 bloqueante (lista dentro de lista: o Firestore recusaria o lançamento; o teste de demonstração não pegava), 3 importantes (plano sem pontos; marcas velhas reaproveitadas no id de plano; número sem esc na ficha) e 3 detalhes: todos consertados, com verificação no t_v0680. As verificações do revisor não foram rodadas contra o código antes do conserto (provado por leitura).
Testes: t_v0680 (20), t_v0682 (8), t_v0717 (3), t_v0719 (8), t_v0716 ajustado. t_v0680, t_v0682 e t_v0717 falham na versão publicada.
Não provado: Firestore de verdade gravando pontosCol (o bloqueante só apareceria lá), Android de verdade, impressão real, folha com 5 ou mais fatias.
Ficou para a conversa nova: atualização 4 (medir a rapidez) e 5 (telas pequenas viram janela lateral).
