# Monitoramento v0.7.11 · girar o pivô no editor (03/12/2026; trilho completo, revisor novo) · APROVADA (04/12 04:14) e PUBLICADA

Página: aprovacao-monitoramento-v0.7.11-girar-pivo.html (ITENS 657 a 666). Feita sem acompanhamento (ordem do Elias de 03/12
22:00 e 22:02: três etapas, escolher as recomendadas, não publicar).

## Decisões
- Do Elias (questionários): o número é "quanto girei" (começa em 0; +2,5 = sentido do relógio); faixa à direita do mapa, para cima =
  relógio; só no Editar de um pivô já salvo; precisão pela velocidade; número que se digita; fatias e pousio giram juntas; ruas sem
  cultivo só com aviso.
- Minhas (vão na página): botão ± (teclado numérico do Android não tem menos); mapa do editor 260 para 320 px; divisas de antes
  tracejadas; avisos de conflito.

## Como funciona
- `src/pivgiro.js` (novo, prefixo gp): contas do giro, campo, faixa. `src/pivcwed.js`: editor e `peSalva`. `telas3.js`, `estilo.css`,
  `versao.js`, `tools/montar.py`.
- O pivô guarda `giroUlt` {em, quem, graus, itens:[{tal, de0, de1, para0, para1, ge}]}. Pendência = o talhão ainda tem os ângulos
  `de` E o mesmo carimbo `geoEm` que o giro viu. Salvar de novo termina sem girar duas vezes.
- Sem regra nova no Firebase. Só a pasta monitoramento/ muda (Cwork continua 0.6.74).

## Revisor novo (sem a conversa): 1 bloqueante, 4 importantes e detalhes
1. Bloqueante: áreas giravam antes de a nuvem confirmar o pivô. CORRIGIDO (ITEM 663).
2. Outro aparelho salvou e a mudança não chegou: giro somado em cima do velho. CORRIGIDO (664).
3. Talhão desativado com fatia não girava. CORRIGIDO (665).
4. Fatia com dois pedaços perdia o segundo (desde a v0.7.9). CORRIGIDO (666).
5. Pendência dependia dos relógios. CORRIGIDO (carimbo `ge`).
6. Arredondamento podia abrir fresta entre vizinhas. CORRIGIDO (cada divisa arredondada sozinha).
7. Rascunho com número inválido voltava incoerente. CORRIGIDO.
8. Campo editável durante o Salvando. CORRIGIDO.
9. Digitação "0,04" e "1.000": DISPENSADO (detalhe).
10. Regras e porta do desenho: conferido, sem mudança.
Achado meu na auditoria visual: a alça do raio pulava de parte em parte ao girar (empate entre partes iguais). CORRIGIDO.

## Provas
- `tools/testes/t_v0711.js`: 55 verificações. Falhava na v0.7.10; os blocos do revisor e o da alça falhavam antes das correções.
- Bateria: 62 arquivos, só a `t_v0616` (falha antiga). Cwork 0.6.74 com o Monitoramento novo: e2e do giro 6 de 6; `t_v0674` 12 ok.
- Visual (390 e 1280 px, claro e escuro): 6 tamanhos de letra; nada rola de lado; nenhum erro.

## Limites e NÃO provado
- Firebase de verdade (e quais regras estão coladas); dedo num Android de verdade; duas pessoas salvando no mesmo instante.
- Aparelho ainda na v0.7.10 não conhece o `giroUlt` nem o carimbo.
- Sem confirmação da nuvem e app fechado antes de subir: o próximo Salvar termina as fatias, mas o vizinho colado na borda não
  acompanha sozinho.
- O medidor da família e a auditoria de rapidez não foram rodados nesta versão.
