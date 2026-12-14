# v0.7.38 · textos da linha paralela (13/12/2026) · ITENS 966 a 970

Assunto único: os cinco textos aprovados na Fase 0.

| ITEM | Onde | Antes | Depois |
|---|---|---|---|
| 966 | Resumo da área | "Pontos: 13 pontos" e "Pontos por área: 1 ponto a cada 0,41 ha" | "Plantas olhadas: 13" e "Pontos: um ponto a cada 0,41 ha" |
| 967 | Semana, ícone de informação | só os números | mais a frase "Cada área é visitada a cada 7 dias" (com o prazo de verdade de cada área; se os talhões tiverem prazos diferentes: "Cada área no seu prazo (7, 14 dias)") |
| 968 | Faixa da visita | a 5 m fora do desenho: "Dentro do TD03" | "Na borda do TD03" (dentro da folga de 10 m, que continua deixando marcar). No desenho: "Dentro do". A regra de marcar não muda |
| 969 | Ficha da praga | "Limites de Controle e Dano" | "Onde a cor muda" |
| 970 | Ponto, texto de apoio (ex.: "folhas nesta planta") | 12,5 px, contraste 6,5 | 14 px, contraste acima de 7 nos dois temas (cor própria `--atxSol`). Só no Ponto (resposta do dono, 13/12) |

Teste novo `testes/app/a_textos.mjs` (5 testes), escrito antes: falha nos 5 na v0.7.37 e passa na v0.7.38. Medida do Ponto: 4 tamanhos de letra (iguais aos de antes, porque 14 px já existia), nenhum botão abaixo de 44 px, nenhum contraste fraco.
