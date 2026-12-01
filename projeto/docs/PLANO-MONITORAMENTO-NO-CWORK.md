# Plano · Monitoramento dentro do EFCwork (decidido com o Elias em 30/11/2026, 12h42 a 13h30)

Etapa 0 publicada em 30/11; Etapa 1 (v0.6.24) publicada em 30/11 16:46; Etapa 2 (v0.6.25) aprovada e publicada em 30/11 20:0x (ITENS 500 a 507, efcwork e8d93cb); v0.6.26 (dividir uma parte) aprovada e publicada em 01/12 07:1x; o resto ainda não. Cada etapa: Modelo e Esforço em negrito, esperar "pode iniciar", página de aprovação fracionada, publicar só com "pode publicar".

## Decisões do Elias
1. O Monitoramento passa a morar numa PASTA dentro do repositório do Cwork (`efcwork/monitoramento`), como o Vértice (`efcwork/vertice`): manifesto, ícone e service worker próprios (instalador próprio). O repositório `EliasGrigori/Monitoramento` (hoje no ar a v0.6.21) vira cópia de guarda.
2. Acesso só àquela tela: nova ATRIBUIÇÃO "Monitoramento" em Administração › Pessoas (não / só ver / alterar). O colaborador entra no app do Monitoramento com o mesmo usuário e senha do Cwork; com só essa atribuição, o resto some. Achado nas regras do Firestore (v0.6.61): as atribuições só barram a GRAVAÇÃO de quem é "só ver" (campo `soVer`); a leitura das outras áreas não é barrada pelas regras. Para `mon_*` dá para exigir a atribuição também na leitura. Avisar o Elias disto.
3. Ler primeiro, gravar depois de provar: a v0.7.0 só entra e lê; a gravação só é liberada depois que o Elias colar as regras `mon_*` e provar no Simulador do Firebase (eu escrevo o passo a passo em linguagem simples). As regras da v0.6.61 do Cwork também ainda esperam o Simulador.
4. As ÁREAS (cadastro e desenho de talhões e pivôs) são feitas no Monitoramento. Os LANÇAMENTOS e a PROGRAMAÇÃO continuam no Cwork como hoje: NÃO criar tela de programação nem de tarefas no Monitoramento (o colaborador já sabe que o que fazer está no Cwork). Mais na frente: coleta de solo no mesmo app, reaproveitando o que foi feito para as pragas.
5. Dados de teste: as áreas e pontos criados até agora são fictícios, EXCETO RU01, RU02, RU03 e os pivôs encostados neles (nomes a informar quando chegar a hora). Na ligação com a nuvem só sobem as áreas escolhidas; as de teste nunca chegam à nuvem. Depois, um botão de limpeza só para o Administrador, que apaga de verdade, no aparelho, as áreas de teste marcadas, com confirmação e SEM registro de exclusão. O Elias deu o aval de que isso vale só para dado de teste (contraria as regras "nenhuma visita se perde" e "o histórico do desenho nunca se perde" só para esses dados). Os arquivos de cópia que ele já baixou continuam com esses dados: só ele apaga.
6. ITEM 479 respondido (30/11 17h59) e questionário: **um registro só** (cada parte do pivô é um talhão do cadastro do Cwork; o Monitoramento acrescenta o desenho; criar, mudar ou desativar num lugar vale no outro). Isso muda a Etapa 9: o Monitoramento também cria talhões e grava hectares e cultura em `sv2_talhoes`, não só `geo*` (ITEM 506, APROVADO em 30/11 19:49). Código digitado (ex.: JD08.1); cultura por parte; pousio = cultura POUSIO; hectares só os digitados ("contrato" saiu). JD08 (meio não plantado): o Elias manda o print para saber se é fatia ou anel.
7. Pivô em 2 etapas (fixar, depois as partes) e conferir a medida pelo "raio pelos hectares" (16 ha no campo deram 10 no app): v0.6.25 e v0.6.26 (escolha "2 versões").

## Ordem (leitura da última resposta do Elias, a confirmar)
**Renumerado de novo em 30/11 18h:** a calibração virou a v0.6.26 e a fila andou mais uma casa. **Antes, em 30/11 13:5x:** o tema do Cwork virou o Monitoramento v0.6.23; a fila andou uma casa (dados seguros = v0.6.24).

O Elias disse: "o ideal é a gente fazer o que ficou pendente da última conversa com a outra" e que o pacote pode ser fechado em conversa nova (decisão: SIM, esta conversa foi encerrada para ficar leve). Lido assim: primeiro a fila pendente do Monitoramento (`RESPOSTAS-E-PLANO-v0.6.22.md`, versões v0.6.24 a v0.6.29), depois a ligação com o Cwork. Se ele quis só os itens 452 e 453 antes da ligação, ele corrige ao colar o texto.

| Etapa | O quê | Modelo · esforço |
|---|---|---|
| 0 | PUBLICADA (30/11 14:4x): Cwork v0.6.66 + pasta `efcwork/monitoramento` com o Monitoramento v0.6.23. Item do menu principal abaixo do Vértice Docs (igual ao Vértice; ITEM 483 reprovado e refeito no 487), janela com abas com GPS e câmera, sw do Cwork deixa a pasta passar, Monitoramento segue o tema do Cwork (v0.6.23, ITEM 488). ITENS 482, 484 a 488 aprovados. | Sonnet 5.5 · médio, refeito em Opus 5.5 · médio |
| 1 | PUBLICADA (30/11 16:46, efcwork 3947084, ITENS 489 a 499): Monitoramento v0.6.24 · dados seguros: 452 (demonstração diz "Salvo só neste celular"; cópia leva tudo; armazenamento persistente) e 453 (nome do banco fixo; mensagens para cópia de outro banco) | Opus 5.5 · alto |
| 2 | PUBLICADA (30/11 19:5x, ITENS 500 a 507 aprovados): v0.6.25 · pivô em 2 etapas (Fixar) e as partes (código digitado, cultura, Em pousio, hectares digitados, até 12); contrato e Ajustar saíram | Opus 5.5 · alto |
| 2b | PUBLICADA (01/12 07:1x, ITENS 508 a 511 aprovados): v0.6.26 · Dividir uma parte do pivô que já existe (2 ou 3 partes, código, cultura, pousio, hectares; a parte antiga desativada com motivo e histórico). Escolhida em 30/11 20:0x (print do PIVÔ 02C: fatia; a fatia vazia com código, Em pousio). A calibração saiu (a medida parece precisa) | Opus 5.5 · médio |
| 3 | PUBLICADA (01/12 09:0x, ITENS 512 a 515): v0.6.27 · Retomar o desenho (438) e hectares nas listas: os DIGITADOS (439 mudado por questionário em 01/12) | Opus 5.5 · médio |
| 4 | PRÓXIMA (conversa nova, decidida 01/12): v0.6.28 · consertos pequenos 454, 455, 456, 457, 458, 462, 463, 471 (em 454, o rótulo "Qual é a outra cultura?") | Sonnet 5.5 · médio |
| 5 | v0.6.29 · campo: 465 a 470, 472, 475, 476 (pode dividir em duas) | Opus 5.5 · médio |
| 6 | v0.6.30 · textos e PC: 474, 477, 478 | Sonnet 5.5 · médio |
| fora | 459 limpar features.csv e mapeamento; 460 fontes embutidas e termos do Esri; 461 arquivo LICENCAS; 464 o lugar da demonstração é do Elias? | Sonnet 5.5 · baixo |
| 7 | Ligação: v0.7.0 entrar com o login do Cwork e só LER os talhões + atribuição "Monitoramento" em Pessoas (Cwork) + regras `mon_*` de leitura para o Elias colar | Opus 5.5 · alto, trilho completo, revisor novo |
| 8 | v0.7.1 gravar visitas, pragas, anotações, pontos fixos e pivôs em `mon_*` (só depois do Simulador); fotos em documento próprio; fila da cópia de segurança | Opus 5.5 · alto, trilho completo |
| 9 | v0.7.2 gravar no cadastro (`sv2_talhoes`): o desenho (`geo*`) e, com o ITEM 506, também criar talhões e gravar hectares e cultura (um registro só); só líder ou Principal; só as áreas escolhidas | Opus 5.5 · alto, trilho completo |
| 10 | Prova com dois celulares de verdade no mesmo talhão (Grok + Elias) | — |
| depois | coleta de solo no Monitoramento; limpeza dos dados de teste; antiga v0.6.66 do Cwork (documentos ligados ao Vértice; nota `NOTA-DO-CWORK-para-o-Vertice-documentos-so-no-Vertice.md`) | a combinar |

## Cuidados que valem em tudo
- Dado real, senha e chave nunca no código nem no GitHub (o nome do dono também não). A pasta `carga/` do pacote do Monitoramento é dado da fazenda: não vai para o GitHub.
- Hoje o Monitoramento grava o talhão com `set` (sobrescreve): precisa virar `update`. O EFClaudian também edita talhões e pode sobrescrever campos `geo*`: não provado.
- Armazenamento do navegador: o login do Firebase fica por endereço (mesmo site, eliasgrigori.github.io); no Android o app instalado deve compartilhar com o Chrome, no iPhone costuma ser isolado: NÃO provado.
- Tudo do modo nuvem do Monitoramento nunca foi provado de ponta a ponta. Dizer sempre o que NÃO deu para provar.
- O Elias tem pouco limite de uso na outra conta: manter as versões enxutas.
