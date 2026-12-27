Criado em 26/12/2026 12:35

# Resumo comparativo · Vértice Docs v0.6.265 · Melhorias x Agente

Dois testes independentes do pacote de roteiros v0.6.172 a v0.6.265, feitos sem troca de informação entre os testadores:
- **Melhorias**: arquivos em `resultados-melhorias/` (prints em `prints-melhorias/`).
- **Agente**: arquivos em `resultados-agente/` (prints em `prints-agente/`).

Este resumo só compara o que cada lado escreveu. A aprovação de qualquer testador não vale como aprovação do Elias: quem decide é o Elias.

## Como ler os números

- Os totais abaixo foram contados linha por linha nos arquivos, não copiados dos cabeçalhos.
- Os dois lados não numeraram os itens do mesmo jeito em todas as pastas:
  - Pastas 2, 3, 6, 7 e 8: os códigos batem entre os dois lados.
  - Pasta 1: o Melhorias usou a numeração de 23/12 (38 itens, agrupados). O Agente numerou cada passo (87 itens). O mesmo código pode ser coisa diferente (exemplo: 228.5).
  - Pasta 4: o Melhorias usou a numeração de 23/12 (43 itens). O Agente numerou cada passo e as linhas "Outros" (71 itens).
  - Pasta 5: o Melhorias numerou do seu jeito, juntando passos (51 itens). O Agente usou a numeração de 23/12, com os itens "Outros erros" marcados com O (170 itens). Por isso, na pasta 5, o mesmo defeito aparece com códigos diferentes. Exemplo: o 187.2 do Melhorias é o 187.O2 do Agente.
  - Pasta 6: o Melhorias fez só os passos de "Como conferir" (118 itens). O Agente fez também "Outros erros" e "Revisão total" (143 itens).
- Nas pastas 1 a 4, o Melhorias refez só o que não tinha dado OK em 23/12 e manteve o OK antigo nos outros itens ("herdado de 23/12"). O Agente refez a pasta 1 inteira e, na pasta 5, reaproveitou os OK de 23/12.

## 1. Totais por pasta

| Pasta | Lado | Itens | OK | PARCIAL | FALHA | NÃO TESTADO |
|---|---|---:|---:|---:|---:|---:|
| 0 · No lugar do Elias (Partes A a C) | Melhorias | 68 | 35 | 30 | 0 | 3 |
| 0 · No lugar do Elias (Partes A a C) | Agente | 68 | 39 | 25 | 0 | 4 |
| 0 · Parte D | Melhorias | 1 | 0 | 0 | 0 | 1 (não feita, deixada ao Agente) |
| 0 · Parte D | Agente | 9 refeitos | 6 | 3 | 0 | 68 não refeitos |
| 1 · Tabela dinâmica, CSV e Quadro | Melhorias | 38 | 33 | 2 | 0 | 3 |
| 1 · Tabela dinâmica, CSV e Quadro | Agente | 87 | 59 | 23 | 0 | 5 |
| 2 · Revisões gerais | Melhorias | 29 | 25 | 2 | 2 | 0 |
| 2 · Revisões gerais | Agente | 29 | 21 | 6 | 1 | 1 |
| 3 · Documento como no Word | Melhorias | 41 | 40 | 1 | 0 | 0 |
| 3 · Documento como no Word | Agente | 42 | 34 | 2 | 4 | 2 |
| 4 · Planilha como no Excel | Melhorias | 43 | 41 | 0 | 0 | 2 |
| 4 · Planilha como no Excel | Agente | 71 | 55 | 11 | 4 | 1 |
| 5 · Pastas, Quadro, Registro e app | Melhorias | 51 | 31 | 13 | 3 | 4 |
| 5 · Pastas, Quadro, Registro e app | Agente | 170 | 140 | 17 | 10 | 3 |
| 6 · Planilha nova | Melhorias | 118 | 77 | 17 | 0 | 24 |
| 6 · Planilha nova | Agente | 143 | 93 | 31 | 6 | 13 |
| 7 · Documento novo | Melhorias | 47 | 15 | 8 | 0 | 24 |
| 7 · Documento novo | Agente | 49 | 27 | 15 | 0 | 7 |
| 8 · Quadro, app e revisões | Melhorias | 56 | 31 | 3 | 0 | 22 |
| 8 · Quadro, app e revisões | Agente | 56 | 38 | 11 | 6 | 1 |

### Diferenças entre o cabeçalho e a contagem

1. Pasta 0, Melhorias: o cabeçalho diz Parte B com 30 OK e 12 PARCIAL, e total 34 OK e 31 PARCIAL. Contando as linhas, a Parte B tem 31 OK e 11 PARCIAL, e o total (com a Parte D) fica 35 OK e 30 PARCIAL.
2. Pasta 5, Melhorias: o cabeçalho diz 44 itens (25 OK, 12 PARCIAL, 3 FALHA, 4 NÃO TESTADO). As linhas somam 51 itens (31 OK, 13 PARCIAL, 3 FALHA, 4 NÃO TESTADO).
3. Pasta 5, Agente: o cabeçalho diz 169 itens e 139 OK. As linhas somam 170 itens e 140 OK.
4. Pasta 7, Agente: o cabeçalho diz 49 linhas e 27 OK, contando duas linhas extras (262.extra e 252.extra, as duas OK). Sem elas são 47 itens e 25 OK.
5. Os outros cabeçalhos batem com a contagem.



## 2. Comparação pasta por pasta

### Pasta 0 · No lugar do Elias

Totais das Partes A a C: Melhorias 35 OK, 30 PARCIAL, 0 FALHA, 3 NÃO TESTADO. Agente 39 OK, 25 PARCIAL, 0 FALHA, 4 NÃO TESTADO.
Na Parte A os dois marcaram os 16 arquivos como PARCIAL, só porque falta o Office de verdade ou o validador oficial da Microsoft.

(a) FALHAs que os dois viram: nenhuma. Nenhum lado marcou FALHA na pasta 0.

(b) FALHAs que só um lado viu: nenhuma.

(c) Diferenças de status (nenhuma é OK contra FALHA; são OK contra PARCIAL ou NÃO TESTADO):
1. V231-01: Melhorias OK, Agente PARCIAL. O Agente viu que a cópia do minigráfico fica vazia na tela quando os dados copiados estão vazios, e não abriu no Excel de verdade.
2. V232-03: Melhorias PARCIAL (não fez a inserção completa, a impressão e os dois cliques), Agente OK.
3. V233-04: Melhorias OK, Agente PARCIAL. O Agente mediu no celular emulado os períodos da linha do tempo com 38 px e as setas com 22x22 px, abaixo dos 44 px.
4. V233-05: Melhorias PARCIAL, Agente NÃO TESTADO. Os dois dizem que falta o Excel de verdade.
5. V258-04: Melhorias NÃO TESTADO (não há arquivo com fórmula ligada a outro arquivo), Agente OK (montou uma planilha inventada com ligação e valor guardado).
6. V259-01 e V259-03: Melhorias OK, Agente PARCIAL (não montou WMF nem EMF dentro de Documento).
7. V261-01 e V261-02: Melhorias PARCIAL (usou 50.000 células), Agente OK (usou 1 milhão de células).
8. V261-03: Melhorias OK, Agente PARCIAL (não reproduziu o arquivo com a diferença de 3 horas).
9. V262-02: Melhorias PARCIAL, Agente OK.
10. V264-01 e V264-03: Melhorias PARCIAL, Agente OK.
11. V264-02: Melhorias PARCIAL, Agente NÃO TESTADO (quadro com 3.000 post-its).
12. V265-04: Melhorias PARCIAL, Agente OK.
13. V265-08: Melhorias OK, Agente PARCIAL. O Agente mediu no Temporizador de reunião do Quadro botões de 40x40 px, abaixo dos 44 px.
14. E-C3 (dia 3): Melhorias PARCIAL (não arrastou setas), Agente OK, mas o Agente anotou que a ferramenta Seta não criou a seta na primeira tentativa.
15. E-C5 (dia 5): Melhorias PARCIAL (sem câmera), Agente OK, mas o Agente anotou que "Salvar como Word" no celular não baixou arquivo depois de inserir a foto.

Pontos pequenos que o Agente anotou sem marcar falha: no dia 2, a tabela inserida ficou antes do sumário; "Exportar PDF" não baixa arquivo e manda usar a janela de imprimir; no dia 4, "Botão de filtro" respondeu "Clique numa célula da tabela" mesmo com a célula dentro da tabela dinâmica. O Melhorias anotou que, num Word que começa com gráfico grande, clicar no meio da página escolhe o gráfico e digitar apaga o gráfico.

(d) Itens que só o Elias pode fazer:
1. Parte A, passo 4: abrir os arquivos salvos no Word e no Excel de verdade (os dois lados).
2. V231-T1: decidir se os Minigráficos entram nos dois testes automáticos (os dois lados, NÃO TESTADO).
3. V263-04: teste com os 4.073 documentos (os dois lados, NÃO TESTADO).
4. V233-05: ida e volta da tabela dinâmica no Excel de verdade.
5. V258-04: falta o arquivo com ligação externa, segundo o Melhorias.
6. V264-02: quadro com 3.000 post-its em computador lento.
7. E-C5: tirar foto com a câmera de verdade do celular.
8. Aprovar ou não as 11 páginas de aprovação. Nenhum testador aprova no lugar do Elias.
9. Parte D: o Melhorias não fez. O Agente refez 9 itens: 6 OK e 3 PARCIAL (146.2 sinônimos repetidos, 146.6 e 168.11 canetas com 28 px no celular). Ficaram 68 sem refazer.

### Pasta 1 · Tabela dinâmica, CSV e Quadro

Nenhum lado marcou FALHA.

(a) FALHAs que os dois viram: nenhuma.
(b) FALHAs que só um lado viu: nenhuma.
(c) Conflitos diretos: nenhum conflito de verdade. Atenção: os códigos não são os mesmos. O 228.5 do Melhorias (PARCIAL, gráfico e botões de filtro passam da tela no celular) corresponde ao 228.8 do Agente (PARCIAL, mesmo problema, e os botões de Data (mês) aparecem vazios). O 228.5 do Agente é outro passo e deu OK.
- 225.3: os dois PARCIAL. O código de 13 dígitos aparece como 7,89123E+12 na tela. O Melhorias diz que ele é salvo como número; o Agente diz que o valor guardado está certo e que a tela mostra assim porque a coluna é estreita, igual ao Excel. Vale o Elias olhar.
- Pontos que só o Agente anotou, como PARCIAL ou observação: 226.15 (linha em branco no meio da lista deixa linhas de fora do resumo, sem aviso), 228.6 (apagar o botão de filtro deixa o resumo filtrado; excluir a tabela dinâmica deixa o gráfico vazio), 228.3, 227.6, 227.9, 226.9.

(d) Só o Elias pode fazer:
1. Arrastar campos com o dedo em tela de toque: Melhorias 226.5 NÃO TESTADO, Agente 226.7 PARCIAL.
2. Conferir no Excel de verdade: Melhorias 227.5 e 228.6 NÃO TESTADO; Agente 227.11 PARCIAL.
3. Dentro do Cwork: Agente 225.11 NÃO TESTADO.

### Pasta 2 · Revisões gerais do Documento e da Planilha

(a) FALHAs que os dois viram:
1. V219-03: ao salvar como Excel, as células vazias gravadas como texto vazio continuam como texto vazio. Diferença: o Melhorias viu o CONT.VALORES dando 0 (melhorou); o Agente viu o CONT.VALORES dando 5. Os dois marcaram FALHA.

(b) FALHAs que só um lado viu:
1. V221-02, só o Melhorias (FALHA): a fórmula =SOMA(Estoque[Valor]) digitada no Vértice sai no Excel salvo como =SUM($C$2:$C$6). O Agente marcou PARCIAL e diz que a mesma fórmula saiu como SUM(Estoque[Valor]), certa. É um conflito: um viu errado e o outro viu certo.

(c) Conflitos diretos (OK de um lado, PARCIAL do outro):
1. V216-01: Melhorias OK (herdado de 23/12), Agente PARCIAL só porque não abriu no Word de verdade.
2. V217-05: Melhorias OK (herdado), Agente PARCIAL (faltam os "7 Word de exemplo" e o Word de verdade).
3. V219-04: Melhorias OK (herdado), Agente PARCIAL (faltam os "29 Excel de exemplo" e o Excel de verdade).
4. V220-03: Melhorias PARCIAL (a planilha atrás do Formatar gráfico continua escurecida), Agente OK (diz que a planilha fica à vista, sem escurecer). Conflito de verdade.
5. V220-04: Melhorias PARCIAL (no Formatar gráfico, clicar em "Estilos rápidos" não recolhe), Agente OK (mas testou no Formatar forma). Os painéis são diferentes, então fica ambíguo.
6. V221-01 e V221-03: Melhorias OK (herdado), Agente PARCIAL. No V221-03 o Agente viu a fórmula virar endereço ($B$2:$B$5) depois de trocar o nome da coluna.

(d) Só o Elias pode fazer:
1. Abrir no Word e no Excel de verdade os arquivos salvos (V216-01, V217-05, V219-04, V221).
2. V221-04: o Agente marcou NÃO TESTADO porque é mudança interna do código.

### Pasta 3 · Documento como no Word

(a) FALHAs que os dois viram: nenhuma.

(b) FALHAs que só um lado viu (todas só o Agente; o Melhorias manteve o OK de 23/12 nesses itens, sem refazer):
1. V201-01: Agente FALHA, Melhorias OK (herdado). Com um trecho escolhido e o menu do botão direito aberto, clicar em outro ponto do texto apaga o trecho.
2. V205-01: Agente FALHA, Melhorias OK (herdado). Na aba Revisão, alguns botões aparecem só com o ícone, sem o nome.
3. V208-01: Agente FALHA, Melhorias PARCIAL. O Agente viu que o Backspace guardado na macro não é repetido ao executar, e que renomear a macro tira os espaços do nome. O Melhorias viu que o Ctrl+B não entra na macro.
4. V212-02: Agente FALHA, Melhorias OK (herdado). "Desabilitar Estilos Vinculados" não muda nada.

(c) Conflitos diretos: os itens 1, 2 e 4 acima são OK contra FALHA. Também:
1. V207-01: Melhorias OK (herdado), Agente PARCIAL só porque falta o Word de verdade.

(d) Só o Elias pode fazer:
1. V202-03 e V206-03: testes internos do desenvolvedor. Agente NÃO TESTADO; Melhorias OK (herdado).
2. Conferir no Word de verdade (V207-01 e outros).
3. Celular de verdade: Agente 201.extra PARCIAL (o toque longo não abriu o menu na emulação).

### Pasta 4 · Planilha como no Excel

(a) FALHAs que os dois viram: nenhuma.

(b) FALHAs que só um lado viu (todas só o Agente; o Melhorias manteve o OK de 23/12 nesses itens, sem refazer):
1. V198-02: Transpor com fórmulas não ajusta as referências, e a segunda linha fica 0 e 0. Pode passar despercebido.
2. 200 "Outros": em janela com menos de 900 px (celular também), o Layout da Página não aparece.
3. V197-02: o botão Barra de Fórmulas não esconde a barra; só muda a altura.
4. V199-03: o botão de menos do zoom, depois de 10%, volta para 100%; Ctrl+roda para baixo para em 25%.

(c) Conflitos diretos: os quatro acima são OK (herdado) contra FALHA.
1. 190.1: Melhorias NÃO TESTADO, Agente PARCIAL (o Agente montou o arquivo da engrenagem).
2. V200-04: Melhorias NÃO TESTADO, Agente PARCIAL (falta só a pinça).
3. 191.3, 194.5, V195-03, V196-03, V197-03: Melhorias OK (herdado), Agente PARCIAL porque falta o Excel de verdade.

(d) Só o Elias pode fazer:
1. Abrir no Excel de verdade os arquivos salvos.
2. 190.1: forma de engrenagem feita no Excel de verdade.
3. Pinça no celular (199 e 200).
4. 191.7: Agente NÃO TESTADO.



### Pasta 5 · Pastas, Quadro, Registro e app

Os códigos do Melhorias não seguem os do Agente. A comparação abaixo foi feita pelo conteúdo de cada item.

(a) FALHAs que os dois viram:
1. Renomear a aba da planilha ligada a um gráfico do Quadro faz o gráfico perder a ligação: Melhorias 187.2 FALHA, Agente 187.O2 FALHA.
2. Dentro de uma tabela do Excel, Mesclar Através mescla as células em vez de recusar: Melhorias 176.3 FALHA, Agente 176.O3 FALHA.
3. A segunda aba abre com o zoom da primeira: Melhorias 177.2 FALHA, Agente 177.O1 FALHA.

(b) FALHAs que só um lado viu (todas só o Agente):
1. 173.O1: um clique numa caixa de texto escolhe a caixa, e digitar uma letra apaga a caixa inteira. O Melhorias não tem item para isso.
2. 173.O2 (novo): no rodapé, o número de página em algarismos romanos ou em letras aparece como número comum, e "Página X de Y" dentro de tabela ou caixa do rodapé mostra "Página 1 de 1". O Melhorias 173.3 ficou PARCIAL por falta do Word de verdade.
3. 186.O2: copiar um gráfico e colar em outro quadro põe uma forma "Início/Fim" no lugar do gráfico. O Melhorias 186.2 diz OK: colou o gráfico Pareto completo. É um conflito.
4. 185.O1: o aviso de pedido de impressão, com o Vértice aberto, só aparece depois de recarregar (pedido simulado). O Melhorias 185.1 ficou NÃO TESTADO por falta do Cwork.
5. 181.O5: com uma seta voltando à raiz, Organizar em árvore tira a raiz do lugar e corta o mapa na borda. O Melhorias 181.2 ficou PARCIAL e diz que não fez esse caso.
6. 181.O2: num grupo com um item travado, arrastar outro item move só ele. O Melhorias 181.2 ficou PARCIAL e diz que não fez esse caso.
7. 170.10: no Foco de Linha com Cinco Linhas, as bordas cortam linhas ao meio. O Melhorias 178.2 diz OK: viu 5 linhas inteiras, sem corte. É um conflito. Os documentos usados podem ter sido diferentes.

(c) Conflitos diretos: 186.O2 e 170.10, acima. Outros:
1. Nova Janela (174.1): os dois PARCIAL, com problemas diferentes. O Melhorias diz que o texto da janela 2 não apareceu na janela 1. O Agente diz que o texto escrito ao voltar para a janela 1 não apareceu na janela 2, e que pode ser efeito do navegador sem tela.
2. 174.3 do Melhorias (PARCIAL, Ctrl+L não abriu o Localizar) não tem par claro no Agente.

(d) Só o Elias pode fazer:
1. Conferir no Word e no Excel de verdade: Melhorias 172.3, 173.3; Agente 172.5, 173.2, 173.5, 175.4, 176.1, 177.2.
2. Cwork: 182.7 (Agente NÃO TESTADO), 185 (Melhorias 185.1 NÃO TESTADO).
3. 183.6: Documentos internos vazio na cópia local (Agente).
4. 184.6: não há PDF antigo de antes da validade (Agente).
5. Melhorias 174.2: colar print do sistema. Melhorias 178.3 e 180.4 não foram feitos.

### Pasta 6 · Planilha nova

(a) FALHAs que os dois viram: nenhuma.

(b) FALHAs que só um lado viu (todas só o Agente):
1. 251.5: com o filtro ligado, ordenar de Z a A pela seta da coluna só ordena as linhas 2 a 401. Melhorias: NÃO TESTADO (não fez).
2. 246.3: o PDF exportado sai sem a foto da função IMAGEM; no lugar aparece o texto. Melhorias: OK (diz que o PDF saiu válido, sem dizer se a foto aparece). Conflito.
3. 260.3: ao filtrar a tabela dinâmica, o Mapa de Árvore ligado desenha um bloco "Total geral" junto com os talhões. Melhorias: NÃO TESTADO.
4. 231.3: no Preenchimento Relâmpago, as iniciais de "Davi Nunes" saem "AN" em vez de "DN". Melhorias: OK (testou só nomes e sobrenomes). Conflito.
5. 231.8: Preenchimento Relâmpago com exemplo ambíguo inventa valores. Só o Agente tem esse item.
6. 246.4: =IMAGEM com endereço http mostra #VALOR! em vez do texto da descrição. Melhorias: OK (diz que manteve o texto). Conflito.

(c) Conflitos diretos: 246.3, 231.3 e 246.4, acima. Outros, OK contra PARCIAL:
1. 242.2: Melhorias OK, Agente PARCIAL (classificar numa aba protegida avisa "6 linhas em ordem" mesmo sem mudar a ordem).
2. 251.1, 254.1, 254.3: Melhorias OK, Agente PARCIAL (detalhes não conferidos, como a alça de preenchimento).
3. 258.2: Melhorias OK, Agente PARCIAL (a conta entre abas não se montou com Shift+clique; o Agente acha que pode ser limite do teste automático).
4. 261.4: Melhorias OK, Agente PARCIAL (não usou computador simples de verdade).
5. 247.4: Melhorias PARCIAL (o clique automático errou), Agente OK (mas o gráfico novo ficou em cima do que já existia).
6. 259.3: Melhorias OK (criou arquivos com filtro e linha escondida), Agente NÃO TESTADO (diz que os arquivos de apoio não têm esse caso).

(d) Só o Elias pode fazer:
1. Excel de verdade: 237.5, 238.2, 244.3, 247.2, 247.3, 251.6, 254.7, 260.4 e os passos de salvar (PARCIAL dos dois lados).
2. Google Planilhas: 243.4.
3. 259.1: colar figura como metarquivo no Office de verdade.
4. Arquivos de apoio sem o caso pedido: 233.9, 237.5, 259.3, 259.5.

### Pasta 7 · Documento novo

(a) FALHAs que os dois viram: nenhuma.
(b) FALHAs que só um lado viu: nenhuma.
(c) Conflitos diretos: nenhum OK contra FALHA. Diferenças:
1. Vários itens que o Melhorias deixou NÃO TESTADO foram feitos pelo Agente e deram OK: 236.4, 250.2, 250.3, 250.4, 250.5, 255.1, 255.2, 255.3, 255.4, 262.5.
2. 252.5: Melhorias PARCIAL, Agente OK.
3. 263.5: Melhorias OK, Agente PARCIAL (falta comparar com o Word antigo de verdade).
4. Observação do Agente em 250.4 (marcado OK): a cor posta numa coluna da tabela ligada, dentro do documento, some depois de atualizar pela planilha.

(d) Só o Elias pode fazer:
1. Word e Excel de verdade: 236.6, 248.2, 248.3, 248.6, 250.6, 252.1, 255.5, 256.1 a 256.5, 263.1, 263.3, 263.4.
2. 248.5: Instantâneo de Tela.
3. 252.1 e 252.2: faltam .xls, .doc e .ods com senha.
4. 262.6: computador simples.

### Pasta 8 · Quadro, app e revisões

(a) FALHAs que os dois viram: nenhuma.

(b) FALHAs que só um lado viu (todas só o Agente):
1. 232.4: mover a foto na célula (Ctrl+X e Ctrl+V) faz a foto sumir; copiar também não leva a foto. Melhorias: PARCIAL (só viu o botão; faltou o Excel 365).
2. 229.1: a conta digitada pela metade ("=SOMA(") some se sair sem Enter; numa célula com lista, o texto fora da lista também some. Melhorias: NÃO TESTADO (achou que precisava do Cwork).
3. 229.3: com o painel lateral aberto, o Voltar sai da planilha em vez de fechar só o painel. Melhorias: NÃO TESTADO.
4. 230.7: a nota de rodapé com uma palavra em negrito perde o negrito ao salvar como Word. Melhorias: NÃO TESTADO.
5. 230.3: com Controlar Alterações ligado, Ctrl+B não põe negrito (pelo botão funciona). Melhorias: OK (diz que o Ctrl+B registrou alterações). Conflito.
6. 265.4: a lista de Bordas não marca a borda escolhida. Melhorias: OK (só abriu o menu da Letra Capitular). Conflito.

(c) Conflitos diretos: 230.3 e 265.4, acima. OK contra PARCIAL:
1. 232.3: Melhorias OK, Agente PARCIAL (falta abrir no Excel de verdade).
2. 253.5: Melhorias OK, Agente PARCIAL (num Kanban de 520 cartões, a busca não leva a tela até um cartão fora da tela).
3. 257.1 a 257.4: Melhorias OK, Agente PARCIAL (comparou com o LibreOffice, não com o Excel de verdade).
4. 265.8: Melhorias OK, Agente PARCIAL (botões do Temporizador de reunião com 40x40 px no celular emulado).
5. 264.1: Melhorias PARCIAL, Agente OK.
6. 229.5: Melhorias NÃO TESTADO, Agente PARCIAL (mudar o tema numa aba não muda a outra aba).

(d) Só o Elias pode fazer:
1. Android de verdade: 229.4 (os dois NÃO TESTADO).
2. Cwork: 229.1 a 229.5, se o Elias quiser ver dentro do Cwork. O Agente testou na cópia local.
3. 232.2: faltam o .xls com senha e o .xls do Excel 95.
4. 257.6: comparar o horário do comentário com o Word de verdade.



## 3. Para o Claude corrigir

Defeitos confirmados pelos dois ou prováveis, do mais grave para o mais leve. "Os dois viram" quer dizer que os dois lados marcaram o problema. "Só um viu" quer dizer que só um lado marcou, e o outro não testou, não refez ou viu diferente. O Elias decide o que vai para o Claude.

1. Caixa de texto apagada: um clique escolhe a caixa e digitar uma letra apaga a caixa inteira (173.O1). Só um viu (Agente).
2. Foto na célula se perde ao mover ou copiar (232.4). Só um viu (Agente); o Melhorias deixou PARCIAL.
3. Conta digitada pela metade some se sair da célula sem Enter (229.1). Só um viu (Agente).
4. Menu do botão direito aberto: clicar em outro ponto do texto apaga o trecho escolhido (V201-01). Só um viu (Agente).
5. Gráfico do Quadro perde a ligação quando a aba da planilha ligada é renomeada (Melhorias 187.2, Agente 187.O2). Os dois viram.
6. Gráfico copiado e colado em outro quadro vira uma forma "Início/Fim" (186.O2). Só um viu (Agente); o Melhorias marcou OK.
7. Transpor com fórmulas não ajusta as referências e dá resultado errado (V198-02). Só um viu (Agente).
8. Com o filtro ligado, ordenar pela seta da coluna só ordena parte das linhas (251.5). Só um viu (Agente).
9. Dentro de tabela do Excel, Mesclar Através mescla em vez de recusar (Melhorias 176.3, Agente 176.O3). Os dois viram.
10. Células vazias gravadas como texto vazio voltam como texto vazio no Excel salvo (V219-03). Os dois viram. Os dois discordam sobre o CONT.VALORES: o Melhorias viu 0, o Agente viu 5.
11. =SOMA(Estoque[Valor]) sai no Excel salvo como =SUM($C$2:$C$6) (V221-02). Só um viu (Melhorias); o Agente viu a fórmula certa. Precisa conferir.
12. Segunda aba abre com o zoom da primeira (Melhorias 177.2, Agente 177.O1). Os dois viram.
13. Número de página no rodapé em algarismos romanos ou em letras, e dentro de tabela ou caixa do rodapé (173.O2). Só um viu (Agente).
14. Aviso de pedido de impressão só aparece depois de recarregar (185.O1). Só um viu (Agente).
15. Voltar do navegador com o painel lateral aberto sai da planilha (229.3). Só um viu (Agente).
16. Nota de rodapé perde o negrito ao salvar como Word (230.7). Só um viu (Agente).
17. Com Controlar Alterações ligado, Ctrl+B não põe negrito (230.3). Só um viu (Agente); o Melhorias marcou OK.
18. Macro não repete o Backspace ao executar (V208-01, Agente). O Melhorias viu que o Ctrl+B não entra na macro (PARCIAL). Os dois viram problemas na macro, mas diferentes.
19. "Desabilitar Estilos Vinculados" não muda nada (V212-02). Só um viu (Agente).
20. PDF exportado sai sem a foto da função IMAGEM (246.3). Só um viu (Agente); o Melhorias marcou OK.
21. Mapa de Árvore ligado à tabela dinâmica mostra um bloco "Total geral" depois de filtrar (260.3). Só um viu (Agente).
22. Organizar em árvore com seta voltando à raiz tira a raiz do lugar (181.O5). Só um viu (Agente).
23. Grupo com item travado: arrastar outro item move só ele (181.O2). Só um viu (Agente).
24. Foco de Linha com Cinco Linhas corta linhas ao meio (170.10). Só um viu (Agente); o Melhorias marcou OK.
25. Layout da Página não aparece em janela com menos de 900 px (200 "Outros"). Só um viu (Agente).
26. Botão Barra de Fórmulas não esconde a barra (V197-02). Só um viu (Agente).
27. Lista de Bordas não marca a borda escolhida (265.4). Só um viu (Agente); o Melhorias marcou OK.
28. Preenchimento Relâmpago erra as iniciais e inventa valores em exemplo ambíguo (231.3 e 231.8). Só um viu (Agente).
29. =IMAGEM com endereço http mostra #VALOR! (246.4). Só um viu (Agente); o Melhorias marcou OK.
30. Planilha atrás do Formatar gráfico fica escurecida (V220-03), e clicar no título da seção não recolhe (V220-04). Só um viu (Melhorias); o Agente marcou OK.
31. Botões da aba Revisão aparecem só com o ícone (V205-01). Só um viu (Agente).
32. Zoom: botão de menos depois de 10% volta para 100% (V199-03). Só um viu (Agente).
33. No celular, gráfico e botões de filtro da tabela dinâmica passam da tela (Melhorias 228.5, Agente 228.8), e botões do Temporizador de reunião com 40 px (Agente, V265-08 e pasta 0). Os dois viram o problema do celular na tabela dinâmica.
34. Código de 13 dígitos aparece como 7,89123E+12 no CSV (225.3). Os dois viram, mas discordam se o valor salvo fica como número.

## 4. Problemas nos roteiros

1. Pasta 0: falta arquivo com fórmula ligada a outro arquivo externo (V258-04). Melhorias.
2. Pasta 0: as páginas de aprovação v0.6.231 e v0.6.232 ainda usam o nome antigo "EFCdocs". Melhorias.
3. Pasta 0: itens de volume grande (V261-01/02, V262-01, V263-04, V264-02) pedem quantidades que não vêm no pacote. Melhorias.
4. Pasta 0: o passo 4 da Parte A pede Office de verdade ou o validador oficial da Microsoft. Os dois.
5. Pasta 1: o roteiro v0.6.226 ainda fala do aviso antigo ao salvar como Excel, que mudou na v0.6.227. Os dois.
6. Pasta 1: o roteiro v0.6.222 dizia que as janelas do Quadro ficavam claras no tema escuro; a v0.6.223 mudou isso. Agente.
7. Pasta 2: os "7 Word de exemplo" e os "29 Excel de exemplo" não estão nos arquivos de teste. Agente.
8. Pasta 2: V221-04 é mudança interna do código, que não dá para conferir pela tela. Agente.
9. Pasta 3: V202-03 e V206-03 são testes internos do desenvolvedor; V204-04 cita L-129, já resolvido. Melhorias.
10. Pasta 4: 190.1 precisa de um arquivo com forma de engrenagem; V196-06, V197-05 e V200-04 citam testes internos; v0.6.189 a 194 citam ramos antigos. Melhorias.
11. Pasta 5: os roteiros v0.6.172, 173, 175 e 179 citam programas que geram os arquivos de teste e não vieram no pacote. Melhorias. O Agente usou o gerar-quadro-grande.mjs.
12. Pasta 5: o roteiro v0.6.185 depende do Cwork. Melhorias.
13. Pasta 6: vários itens pedem Excel de verdade; 241.1 pede comparar com a v0.6.237 no ar; 261.5 pede arquivo com data de outro sistema, que não está no pacote. Melhorias.
14. Pasta 6: faltam arquivos de apoio para 233.9, 237.5, 259.3 e 259.5. Agente.
15. Pasta 7: o roteiro 256.1 cita Teste-word-antigo.doc, mas o arquivo se chama Teste-word-antigo-v0.6.257.doc. Os dois.
16. Pasta 7: faltam .xls, .doc e .ods com senha (252.1, 252.2) e arquivos do Word de verdade (256.2, 256.4, 256.6). Agente.
17. Pasta 8: o roteiro v0.6.229 pede o Cwork e um Android de verdade; o v0.6.232 cita .xls com senha e .xls do Excel 95 que não estão no pacote; o v0.6.230 usa números do relatório antigo da pasta 6. Melhorias.
18. Os dois lados numeraram os itens de jeitos diferentes nas pastas 1, 4, 5 e 6. Isso dificulta comparar item por item. Sugestão: pedir um código único por item nos próximos roteiros.

## 5. Observação final

Nenhum resultado foi inventado. Onde os códigos não batem, a comparação foi feita pelo conteúdo. Onde um lado não testou ou manteve o resultado de 23/12, isso está dito. A decisão sobre cada item é do Elias.

